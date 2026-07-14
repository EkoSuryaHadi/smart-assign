import prisma from "@/lib/prisma";
import SupervisorClient from "@/components/SupervisorClient";
import type { WorkerStatus } from "@/lib/types";
import { getSession } from "@/lib/auth";

// Force Next.js to run this page as dynamic server-side rendered to get live DB updates
export const dynamic = "force-dynamic";

interface SupervisorPageProps {
  searchParams: Promise<{ project?: string }>;
}

export default async function SupervisorPage({ searchParams }: SupervisorPageProps) {
  // 0. Fetch Session and Role
  const session = await getSession();
  const userRole = session?.role || "SUPERVISOR";

  // Parse project filter from search params
  const { project: projectParam } = await searchParams;
  const projectId = projectParam ? parseInt(projectParam) : null;

  // Build project filter
  const projectFilter = projectId ? { projectId } : {};

  // Fetch active project name if filtered
  let activeProjectName: string | null = null;
  if (projectId) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { name: true }
    });
    activeProjectName = project?.name || null;
  }

  // 1. Fetch Workers (filtered by project if selected)
  const dbWorkers = await prisma.worker.findMany({
    where: { isActive: true, ...projectFilter }
  });

  const workers = dbWorkers.map((w) => ({
    id: w.id,
    fullName: w.fullName,
    position: w.position,
    competencyScore: w.competencyScore,
    status: w.status as WorkerStatus
  }));

  // 2. Fetch Active Safety Documents
  const dbDocuments = await prisma.safetyDocument.findMany({
    where: { isActive: true }
  });

  const documents = dbDocuments.map((d) => ({
    id: d.id,
    type: d.docType as "SOP" | "JSA",
    title: d.title,
    revisionNo: d.revisionNo || "N/A",
    content: d.content
  }));

  // 3. Compute Real-time KPIs from SQLite (filtered by project)
  const activeWo = await prisma.workOrder.count({
    where: { status: "ACTIVE", ...projectFilter }
  });

  const highRisk = await prisma.workOrder.count({
    where: {
      status: "ACTIVE",
      riskLevel: { in: ["HIGH", "CRITICAL"] },
      ...projectFilter
    }
  });

  // Pending approvals count
  const pendingApprovals = await prisma.approval.count({
    where: { status: "PENDING" }
  });

  // Signoff queries need to join through allocations -> work orders for project filter
  let pendingSignoff: number;
  let totalSignoffs: number;
  let completedSignoffs: number;

  if (projectId) {
    const projectAllocations = await prisma.taskAllocation.findMany({
      where: { workOrder: { projectId } },
      select: { id: true }
    });
    const allocationIds = projectAllocations.map(a => a.id);

    pendingSignoff = await prisma.workerSignoff.count({
      where: { hasRead: false, allocationId: { in: allocationIds } }
    });
    totalSignoffs = await prisma.workerSignoff.count({
      where: { allocationId: { in: allocationIds } }
    });
    completedSignoffs = await prisma.workerSignoff.count({
      where: { hasRead: true, allocationId: { in: allocationIds } }
    });
  } else {
    pendingSignoff = await prisma.workerSignoff.count({
      where: { hasRead: false }
    });
    totalSignoffs = await prisma.workerSignoff.count();
    completedSignoffs = await prisma.workerSignoff.count({
      where: { hasRead: true }
    });
  }

  const compliance = totalSignoffs > 0
    ? `${Math.round((completedSignoffs / totalSignoffs) * 100)}%`
    : "100%";

  // Signoffs today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let todaySignoffs: number;
  if (projectId) {
    const projectAllocations = await prisma.taskAllocation.findMany({
      where: { workOrder: { projectId } },
      select: { id: true }
    });
    const allocationIds = projectAllocations.map(a => a.id);
    todaySignoffs = await prisma.workerSignoff.count({
      where: {
        hasRead: true,
        signedAt: { gte: today },
        allocationId: { in: allocationIds }
      }
    });
  } else {
    todaySignoffs = await prisma.workerSignoff.count({
      where: {
        hasRead: true,
        signedAt: { gte: today }
      }
    });
  }

  // 4. Fetch Work Orders for the Registry and assignment panel
  const dbWorkOrders = await prisma.workOrder.findMany({
    where: projectFilter,
    include: {
      allocations: {
        include: {
          worker: true
        }
      },
      documents: {
        include: {
          document: true
        }
      },
      incidentCases: true,
      project: true
    },
    orderBy: { createdAt: "desc" }
  });

  const workOrders = dbWorkOrders.map((wo) => ({
    id: wo.id,
    woNumber: wo.woNumber,
    taskName: wo.taskName,
    assetLocation: wo.assetLocation,
    riskLevel: wo.riskLevel,
    status: wo.status,
    createdBy: wo.createdBy || "System",
    createdAt: wo.createdAt.toISOString(),
    sentAt: wo.sentAt ? wo.sentAt.toISOString() : null,
    workersCount: wo.allocations.length,
    workers: wo.allocations.map(a => a.worker.fullName),
    allocations: wo.allocations.map(a => ({
      workerId: a.workerId,
      fullName: a.worker.fullName,
      position: a.worker.position,
      status: a.worker.status as WorkerStatus,
      teamRole: a.teamRole
    })),
    documentsCount: wo.documents.length,
    documents: wo.documents.map(d => ({
      id: d.document.id,
      title: d.document.title,
      type: d.document.docType
    })),
    hasActiveIncident: wo.incidentCases.some(ic => ic.status !== "CLOSED"),
    incidentId: wo.incidentCases.find(ic => ic.status !== "CLOSED")?.id || null,
    projectName: wo.project?.name || null
  }));

  // 5. Fetch Audit Logs
  const dbAuditLogs = await prisma.auditLog.findMany({
    include: {
      workOrder: true
    },
    orderBy: { createdAt: "desc" },
    take: 10
  });

  const auditLogs = dbAuditLogs.map((log) => ({
    id: log.id,
    eventType: log.eventType,
    actorType: log.actorType,
    actorId: log.actorId || "System",
    workOrderNumber: log.workOrder?.woNumber || null,
    workOrderId: log.workOrderId,
    payload: log.payload,
    createdAt: log.createdAt.toISOString()
  }));

  // 6. Fetch Latest Incident with evidence and actions
  const latestIncidentDb = await prisma.incidentCase.findFirst({
    include: {
      evidence: true,
      actions: true,
      workOrder: true
    },
    orderBy: { incidentAt: "desc" }
  });

  const latestIncident = latestIncidentDb ? {
    id: latestIncidentDb.id,
    caseNumber: latestIncidentDb.caseNumber,
    incidentType: latestIncidentDb.incidentType,
    severity: latestIncidentDb.severity,
    status: latestIncidentDb.status,
    incidentAt: latestIncidentDb.incidentAt.toISOString(),
    reportedAt: latestIncidentDb.reportedAt.toISOString(),
    location: latestIncidentDb.location,
    description: latestIncidentDb.description,
    witnessNames: latestIncidentDb.witnessNames ? JSON.parse(latestIncidentDb.witnessNames) as string[] : [],
    immediateCause: latestIncidentDb.immediateCause || "",
    rootCause: latestIncidentDb.rootCause || "",
    workOrder: {
      id: latestIncidentDb.workOrder.id,
      woNumber: latestIncidentDb.workOrder.woNumber,
      taskName: latestIncidentDb.workOrder.taskName
    },
    evidence: latestIncidentDb.evidence.map(e => ({
      id: e.id,
      evidenceType: e.evidenceType,
      title: e.title,
      fileUrl: e.fileUrl,
      notes: e.notes || "",
      uploadedAt: e.uploadedAt.toISOString()
    })),
    actions: latestIncidentDb.actions.map(a => ({
      id: a.id,
      actionType: a.actionType,
      description: a.description,
      pic: a.pic,
      dueDate: a.dueDate.toISOString(),
      status: a.status
    }))
  } : null;

  // 7. Calculate Smart Pairing Alerts from Active Work Orders
  const activeWOs = dbWorkOrders.filter(wo => wo.status === "ACTIVE");
  const smartPairingAlerts = [];

  for (const wo of activeWOs) {
    const allocatedWorkers = wo.allocations.map(a => a.worker);
    const hasRed = allocatedWorkers.some(w => w.status === "MERAH");
    const hasGreen = allocatedWorkers.some(w => w.status === "HIJAU");

    if (hasRed && !hasGreen) {
      const redWorkers = allocatedWorkers.filter(w => w.status === "MERAH");
      smartPairingAlerts.push({
        workOrder: {
          id: wo.id,
          woNumber: wo.woNumber,
          taskName: wo.taskName
        },
        redWorkers: redWorkers.map(w => ({
          id: w.id,
          fullName: w.fullName,
          position: w.position,
          status: w.status as WorkerStatus
        }))
      });
    }
  }

  // 8. Fetch recent notifications
  const dbNotifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const recentNotifications = dbNotifications.map(n => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    link: n.link,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  }));

  return (
    <SupervisorClient
      workers={workers}
      documents={documents}
      workOrders={workOrders}
      auditLogs={auditLogs}
      latestIncident={latestIncident}
      smartPairingAlerts={smartPairingAlerts}
      recentNotifications={recentNotifications}
      kpis={{
        activeWo,
        highRisk,
        pendingSignoff,
        compliance,
        totalWorkers: workers.length,
        todaySignoffs,
        pendingApprovals
      }}
      activeProjectName={activeProjectName}
    />
  );
}
