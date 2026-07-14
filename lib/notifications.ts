import prisma from "@/lib/prisma";

type NotifType = "INFO" | "WARNING" | "CRITICAL" | "SUCCESS";

interface CreateNotifParams {
  userId?: number | null;
  type: NotifType;
  title: string;
  message: string;
  link?: string;
}

/** Create a single notification */
export async function createNotification(params: CreateNotifParams) {
  return prisma.notification.create({
    data: {
      userId: params.userId ?? null,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link ?? null,
    },
  });
}

/** Create notifications for multiple users (bulk) */
export async function createBulkNotifications(
  userIds: (number | null)[],
  params: Omit<CreateNotifParams, "userId">
) {
  return prisma.notification.createMany({
    data: userIds.map((uid) => ({
      userId: uid ?? null,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link ?? null,
    })),
  });
}

/** Get users by roles */
async function getUserIdsByRoles(roles: string[]): Promise<number[]> {
  const users = await prisma.user.findMany({
    where: { role: { in: roles } },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

// --- Domain-specific helpers ---

/** When an incident is created — CRITICAL notification for HSE + Managers */
export async function notifyIncidentHigh(incident: {
  caseNumber: string;
  incidentType: string;
  severity: string;
  location: string;
  id: number;
}) {
  const userIds = await getUserIdsByRoles(["HSE_OFFICER", "MANAGER"]);
  if (userIds.length === 0) return;
  await createBulkNotifications(userIds, {
    type: "CRITICAL",
    title: `Insiden Baru: ${incident.caseNumber}`,
    message: `Insiden ${incident.incidentType} dengan severity ${incident.severity} terjadi di ${incident.location}.`,
    link: `/supervisor/incidents`,
  });
}

/** When approval is submitted — WARNING for next pending stage */
export async function notifyApprovalPending(
  wo: { id: number; woNumber: string; taskName: string },
  nextStage: string
) {
  // Map approval stage to user roles
  const stageRoleMap: Record<string, string> = {
    SUPERVISOR: "SUPERVISOR",
    HSE: "HSE_OFFICER",
    MANAGER: "MANAGER",
  };
  const role = stageRoleMap[nextStage];
  if (!role) return;

  const userIds = await getUserIdsByRoles([role]);
  if (userIds.length === 0) return;
  await createBulkNotifications(userIds, {
    type: "WARNING",
    title: `Approval Menunggu: ${wo.woNumber}`,
    message: `Work Order "${wo.taskName}" membutuhkan persetujuan ${nextStage}.`,
    link: `/supervisor/workorders/${wo.id}`,
  });
}

/** When a certification is expiring — WARNING for supervisors */
export async function notifyCertExpiring(worker: { id: number; fullName: string }) {
  const userIds = await getUserIdsByRoles(["SUPERVISOR"]);
  if (userIds.length === 0) return;
  await createBulkNotifications(userIds, {
    type: "WARNING",
    title: `Sertifikasi Hampir Kadaluarsa`,
    message: `Sertifikasi ${worker.fullName} akan segera kadaluarsa. Harap diperbarui.`,
    link: `/supervisor/pekerja/${worker.id}`,
  });
}

/** When a work order is overdue — WARNING for supervisors */
export async function notifyWOOverdue(wo: { id: number; woNumber: string; taskName: string }) {
  const userIds = await getUserIdsByRoles(["SUPERVISOR"]);
  if (userIds.length === 0) return;
  await createBulkNotifications(userIds, {
    type: "WARNING",
    title: `WO Overdue: ${wo.woNumber}`,
    message: `Work Order "${wo.taskName}" telah melewati batas waktu.`,
    link: `/supervisor/workorders/${wo.id}`,
  });
}

/** When a worker completes signoff — SUCCESS notification for supervisors */
export async function notifySignoffComplete(
  worker: { id: number; fullName: string },
  doc: { title: string }
) {
  const userIds = await getUserIdsByRoles(["SUPERVISOR"]);
  if (userIds.length === 0) return;
  await createBulkNotifications(userIds, {
    type: "SUCCESS",
    title: `Handshake SOP Selesai`,
    message: `${worker.fullName} menandatangani dokumen ${doc.title}.`,
    link: `/supervisor/pekerja/${worker.id}`,
  });
}

/** When WO status changes — notify the creator */
export async function notifyWOStatusChange(
  wo: { id: number; woNumber: string; taskName: string; createdBy: string | null },
  newStatus: string
) {
  if (!wo.createdBy) return;
  // Find user by email
  const user = await prisma.user.findFirst({
    where: { email: wo.createdBy },
    select: { id: true },
  });
  if (!user) return;

  await createNotification({
    userId: user.id,
    type: "INFO",
    title: `Status WO Berubah: ${wo.woNumber}`,
    message: `Work Order "${wo.taskName}" berubah status menjadi ${newStatus}.`,
    link: `/supervisor/workorders/${wo.id}`,
  });
}
