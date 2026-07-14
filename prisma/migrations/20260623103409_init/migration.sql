-- CreateTable
CREATE TABLE "Worker" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fullName" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "competencyScore" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "WorkOrder" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "woNumber" TEXT NOT NULL,
    "taskName" TEXT NOT NULL,
    "assetLocation" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" DATETIME
);

-- CreateTable
CREATE TABLE "TaskAllocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "workOrderId" INTEGER NOT NULL,
    "workerId" INTEGER NOT NULL,
    "teamRole" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TaskAllocation_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TaskAllocation_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "Worker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SafetyDocument" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "docType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "revisionNo" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "WorkOrderDocument" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "workOrderId" INTEGER NOT NULL,
    "documentId" INTEGER NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "WorkOrderDocument_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WorkOrderDocument_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "SafetyDocument" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WorkerSignoff" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "allocationId" INTEGER NOT NULL,
    "documentId" INTEGER NOT NULL,
    "hasRead" BOOLEAN NOT NULL DEFAULT false,
    "readCompletedAt" DATETIME,
    "signedAt" DATETIME,
    "deviceInfo" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkerSignoff_allocationId_fkey" FOREIGN KEY ("allocationId") REFERENCES "TaskAllocation" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WorkerSignoff_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "SafetyDocument" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AssignmentSnapshot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "workOrderId" INTEGER NOT NULL,
    "capturedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "riskLevel" TEXT NOT NULL,
    "pairingResult" TEXT NOT NULL,
    "teamSnapshot" TEXT NOT NULL,
    "documentSnapshot" TEXT NOT NULL,
    "createdBy" TEXT,
    CONSTRAINT "AssignmentSnapshot_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IncidentCase" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "caseNumber" TEXT NOT NULL,
    "workOrderId" INTEGER NOT NULL,
    "incidentType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "incidentAt" DATETIME NOT NULL,
    "reportedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "location" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "witnessNames" TEXT,
    "immediateCause" TEXT,
    "basicCause" TEXT,
    "rootCause" TEXT,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "IncidentCase_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IncidentImpactedWorker" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "incidentCaseId" INTEGER NOT NULL,
    "workerId" INTEGER NOT NULL,
    "impactNote" TEXT,
    CONSTRAINT "IncidentImpactedWorker_incidentCaseId_fkey" FOREIGN KEY ("incidentCaseId") REFERENCES "IncidentCase" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "IncidentImpactedWorker_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "Worker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IncidentEvidence" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "incidentCaseId" INTEGER NOT NULL,
    "evidenceType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fileHash" TEXT,
    "notes" TEXT,
    CONSTRAINT "IncidentEvidence_incidentCaseId_fkey" FOREIGN KEY ("incidentCaseId") REFERENCES "IncidentCase" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InvestigationAction" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "incidentCaseId" INTEGER NOT NULL,
    "actionType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "pic" TEXT NOT NULL,
    "dueDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "closedAt" DATETIME,
    "verifiedAt" DATETIME,
    CONSTRAINT "InvestigationAction_incidentCaseId_fkey" FOREIGN KEY ("incidentCaseId") REFERENCES "IncidentCase" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eventType" TEXT NOT NULL,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT,
    "workOrderId" INTEGER,
    "payload" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "WorkOrder_woNumber_key" ON "WorkOrder"("woNumber");

-- CreateIndex
CREATE UNIQUE INDEX "TaskAllocation_workOrderId_workerId_key" ON "TaskAllocation"("workOrderId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkOrderDocument_workOrderId_documentId_key" ON "WorkOrderDocument"("workOrderId", "documentId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerSignoff_allocationId_documentId_key" ON "WorkerSignoff"("allocationId", "documentId");

-- CreateIndex
CREATE INDEX "AssignmentSnapshot_workOrderId_idx" ON "AssignmentSnapshot"("workOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentCase_caseNumber_key" ON "IncidentCase"("caseNumber");

-- CreateIndex
CREATE INDEX "IncidentCase_workOrderId_idx" ON "IncidentCase"("workOrderId");

-- CreateIndex
CREATE INDEX "IncidentCase_status_idx" ON "IncidentCase"("status");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentImpactedWorker_incidentCaseId_workerId_key" ON "IncidentImpactedWorker"("incidentCaseId", "workerId");

-- CreateIndex
CREATE INDEX "IncidentEvidence_incidentCaseId_idx" ON "IncidentEvidence"("incidentCaseId");

-- CreateIndex
CREATE INDEX "InvestigationAction_incidentCaseId_idx" ON "InvestigationAction"("incidentCaseId");
