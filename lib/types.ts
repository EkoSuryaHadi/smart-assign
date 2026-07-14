export type WorkerStatus = "HIJAU" | "KUNING" | "MERAH";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IncidentType = "NEAR_MISS" | "FIRST_AID" | "MEDICAL_TREATMENT" | "LTI" | "FATALITY" | "ASSET_DAMAGE" | "ENVIRONMENTAL";
export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type EvidenceType = "PHOTO" | "VIDEO" | "REPORT" | "WITNESS_STATEMENT" | "PERMIT" | "GAS_TEST" | "LOTO" | "CHECKLIST" | "OTHER";
export type ActionStatus = "OPEN" | "IN_PROGRESS" | "CLOSED" | "VERIFIED";

export type Worker = {
  id: number;
  fullName: string;
  position: string;
  competencyScore: number;
  status: WorkerStatus;
  nik?: string | null;
  phone?: string | null;
  photo?: string | null;
  site?: string | null;
  joinDate?: string | null;
  projectId?: number | null;
  project?: { id: number; name: string } | null;
  isActive?: boolean;
  createdAt?: string;
};

export type Project = {
  id: number;
  name: string;
  client?: string | null;
  location?: string | null;
  status: string;
};

export type SafetyDocument = {
  id: number;
  type: "SOP" | "JSA";
  title: string;
  revisionNo: string;
  content: string;
};

export type WorkOrder = {
  id: number;
  woNumber: string;
  taskName: string;
  assetLocation: string;
  riskLevel: RiskLevel;
  status: "DRAFT" | "ACTIVE" | "COMPLETED";
  workerIds: number[];
  documentIds: number[];
  supervisor: string;
  createdAt: string;
  sentAt: string;
  smartPairingResult: "PASS" | "BLOCKED" | "OVERRIDE";
};

export type AssignmentSnapshot = {
  id: number;
  workOrderId: number;
  capturedAt: string;
  pairingResult: "PASS" | "BLOCKED" | "OVERRIDE";
  riskLevel: RiskLevel;
  team: Array<{
    workerId: number;
    fullName: string;
    role: "LEAD" | "MENTOR" | "MEMBER";
    competencyScoreAtAssignment: number;
    statusAtAssignment: WorkerStatus;
  }>;
  requiredDocuments: Array<{
    documentId: number;
    title: string;
    type: "SOP" | "JSA";
    revisionNo: string;
  }>;
};

export type WorkerSignoffRecord = {
  id: number;
  workOrderId: number;
  workerId: number;
  documentId: number;
  hasRead: boolean;
  readCompletedAt?: string;
  signedAt?: string;
  deviceInfo?: string;
  ipAddress?: string;
};

export type IncidentCase = {
  id: number;
  caseNumber: string;
  workOrderId: number;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  incidentAt: string;
  reportedAt: string;
  location: string;
  description: string;
  impactedWorkerIds: number[];
  witnessNames: string[];
  immediateCause?: string;
  rootCause?: string;
  status: "OPEN" | "INVESTIGATING" | "ACTION_TRACKING" | "CLOSED";
};

export type IncidentEvidence = {
  id: number;
  incidentCaseId: number;
  evidenceType: EvidenceType;
  title: string;
  fileUrl: string;
  uploadedBy: string;
  uploadedAt: string;
  fileHash: string;
  notes?: string;
};

export type InvestigationAction = {
  id: number;
  incidentCaseId: number;
  actionType: "CORRECTIVE" | "PREVENTIVE";
  description: string;
  pic: string;
  dueDate: string;
  status: ActionStatus;
};

export type InvestigationTimelineItem = {
  time: string;
  label: string;
  detail: string;
};
