// SmartAssign v2 — Competency Matching Engine
import { prisma } from "../prisma";

// ============================================================
// Types
// ============================================================

export interface CompetencyCheck {
  qualified: boolean;
  missing: { code: string; name: string }[];
  expired: { code: string; name: string; expiresAt: Date }[];
  valid: { code: string; name: string; certNumber: string | null; expiresAt: Date }[];
}

export interface ExpiringCert {
  workerId: number;
  workerName: string;
  competencyCode: string;
  competencyName: string;
  certNumber: string | null;
  expiresAt: Date;
  daysRemaining: number;
}

// ============================================================
// Core Functions
// ============================================================

/** Check if a specific worker can do a specific task */
export async function canWorkerDoTask(workerId: number, workOrderId: number): Promise<CompetencyCheck> {
  const [taskCompetencies, workerCerts] = await Promise.all([
    prisma.taskRequiredCompetency.findMany({
      where: { workOrderId },
      include: { competency: true },
    }),
    prisma.workerCertification.findMany({
      where: { workerId, status: "ACTIVE" },
      include: { competency: true },
    }),
  ]);

  const now = new Date();
  const valid: CompetencyCheck["valid"] = [];
  const expired: CompetencyCheck["expired"] = [];
  const missing: CompetencyCheck["missing"] = [];

  for (const tc of taskCompetencies) {
    const cert = workerCerts.find((wc) => wc.competencyId === tc.competencyId);
    if (!cert) {
      missing.push({ code: tc.competency.code, name: tc.competency.name });
    } else if (cert.expiresAt < now) {
      expired.push({
        code: tc.competency.code,
        name: tc.competency.name,
        expiresAt: cert.expiresAt,
      });
    } else {
      valid.push({
        code: tc.competency.code,
        name: tc.competency.name,
        certNumber: cert.certNumber,
        expiresAt: cert.expiresAt,
      });
    }
  }

  return {
    qualified: missing.length === 0 && expired.length === 0,
    missing,
    expired,
    valid,
  };
}

/** Get all workers qualified for a task, sorted by cert count */
export async function getQualifiedWorkers(workOrderId: number) {
  const taskCompetencies = await prisma.taskRequiredCompetency.findMany({
    where: { workOrderId },
    include: { competency: true },
  });

  if (taskCompetencies.length === 0) return [];

  const allWorkers = await prisma.worker.findMany({
    where: { isActive: true },
    include: {
      certifications: {
        where: { status: "ACTIVE" },
        include: { competency: true },
      },
    },
  });

  const now = new Date();
  const requiredIds = new Set(taskCompetencies.map((tc) => tc.competencyId));

  const results = allWorkers.map((worker) => {
    const validCerts = worker.certifications.filter((c) => c.expiresAt >= now);
    const validIds = new Set(validCerts.map((c) => c.competencyId));
    const requiredArr = Array.from(requiredIds);
    const matchedCount = requiredArr.filter((id) => validIds.has(id)).length;
    const missing = taskCompetencies
      .filter((tc) => !validIds.has(tc.competencyId))
      .map((tc) => ({ code: tc.competency.code, name: tc.competency.name }));

    return {
      worker,
      qualified: matchedCount === requiredIds.size,
      matchCount: matchedCount,
      totalRequired: requiredIds.size,
      missing,
    };
  });

  // Sort: qualified first, then by match percentage
  return results.sort((a, b) => {
    if (a.qualified !== b.qualified) return a.qualified ? -1 : 1;
    return b.matchCount / b.totalRequired - a.matchCount / a.totalRequired;
  });
}

/** Get upcoming expiring certifications */
export async function getExpiringCerts(tenantId: number, days: number = 30): Promise<ExpiringCert[]> {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + days);

  const certs = await prisma.workerCertification.findMany({
    where: {
      tenantId,
      status: "ACTIVE",
      expiresAt: { lte: threshold },
    },
    include: {
      worker: { select: { fullName: true } },
      competency: { select: { code: true, name: true } },
    },
    orderBy: { expiresAt: "asc" },
  });

  const now = new Date();
  return certs.map((c) => ({
    workerId: c.workerId,
    workerName: c.worker.fullName,
    competencyCode: c.competency.code,
    competencyName: c.competency.name,
    certNumber: c.certNumber,
    expiresAt: c.expiresAt,
    daysRemaining: Math.ceil((c.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
  }));
}

/** Bulk validate workers against a task */
export async function validateTaskAssignments(workOrderId: number, workerIds: number[]) {
  const taskCompetencies = await prisma.taskRequiredCompetency.findMany({
    where: { workOrderId },
    include: { competency: true },
  });

  const requiredIds = new Set(taskCompetencies.map((tc) => tc.competencyId));
  const now = new Date();

  const workers = await prisma.worker.findMany({
    where: { id: { in: workerIds }, isActive: true },
    include: {
      certifications: {
        where: { status: "ACTIVE" },
        include: { competency: true },
      },
    },
  });

  const valid: typeof workers = [];
  const blocked: { worker: typeof workers[0]; reason: string; missing: { code: string; name: string }[] }[] = [];

  for (const worker of workers) {
    const validCerts = worker.certifications.filter((c) => c.expiresAt >= now);
    const validIds = new Set(validCerts.map((c) => c.competencyId));
    const missing = taskCompetencies
      .filter((tc) => !validIds.has(tc.competencyId))
      .map((tc) => ({ code: tc.competency.code, name: tc.competency.name }));

    const hasExpired = worker.certifications.some(
      (c) => requiredIds.has(c.competencyId) && c.expiresAt < now
    );

    if (missing.length > 0 || hasExpired) {
      blocked.push({
        worker,
        reason: hasExpired ? "One or more certifications expired" : `Missing ${missing.length} required certifications`,
        missing,
      });
    } else {
      valid.push(worker);
    }
  }

  return { valid, blocked };
}

/** Get competencies required for a work type */
export async function getCompetenciesForWorkType(workTypeId: number) {
  const links = await prisma.workTypeCompetency.findMany({
    where: { workTypeId },
    include: { competency: true },
    orderBy: { isMandatory: "desc" },
  });

  return links.map((l) => ({
    ...l.competency,
    isMandatory: l.isMandatory,
  }));
}

/** Get all work types with their competencies */
export async function getAllWorkTypes() {
  return prisma.workType.findMany({
    include: {
      requiredCompetencies: {
        include: { competency: true },
      },
    },
    orderBy: { riskLevel: "asc" },
  });
}

/** Create a task from a work type — auto-link required competencies */
export async function createTaskFromWorkType(
  tenantId: number,
  workTypeId: number,
  data: { woNumber: string; taskName: string; assetLocation: string; createdBy?: string }
) {
  const workType = await prisma.workType.findUnique({
    where: { id: workTypeId },
    include: { requiredCompetencies: { include: { competency: true } } },
  });

  if (!workType) throw new Error("Work type not found");

  const workOrder = await prisma.workOrder.create({
    data: {
      tenantId,
      woNumber: data.woNumber,
      taskName: data.taskName,
      assetLocation: data.assetLocation,
      riskLevel: workType.riskLevel,
      status: "DRAFT",
      createdBy: data.createdBy,
      requiredCompetencies: {
        create: workType.requiredCompetencies
          .filter((wc) => wc.isMandatory)
          .map((wc) => ({
            tenantId,
            competencyId: wc.competencyId,
          })),
      },
    },
    include: {
      requiredCompetencies: { include: { competency: true } },
    },
  });

  return workOrder;
}

/** Log immutable assignment snapshot for audit trail */
export async function logAssignmentSnapshot(
  tenantId: number,
  workOrderId: number,
  workerId: number,
  check: CompetencyCheck,
  createdBy?: string
) {
  return prisma.assignmentSnapshot.create({
    data: {
      tenantId,
      workOrderId,
      riskLevel: "HIGH",
      pairingResult: check.qualified ? "QUALIFIED" : "BLOCKED",
      teamSnapshot: JSON.stringify({ workerId }),
      documentSnapshot: JSON.stringify({}),
      competenciesMatched: JSON.stringify(check.valid),
      allValid: check.qualified,
      createdBy,
    },
  });
}
