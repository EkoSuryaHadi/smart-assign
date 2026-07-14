import type {
  AssignmentSnapshot,
  IncidentCase,
  IncidentEvidence,
  InvestigationAction,
  SafetyDocument,
  WorkOrder,
  Worker,
  WorkerSignoffRecord
} from "./types";

export const workers: Worker[] = [
  { id: 1, fullName: "Andi Pratama", position: "Sr. Mechanic", competencyScore: 92, status: "HIJAU" },
  { id: 2, fullName: "Budi Santoso", position: "Jr. Mechanic", competencyScore: 44, status: "MERAH" },
  { id: 3, fullName: "Citra Lestari", position: "Technician", competencyScore: 67, status: "KUNING" },
  { id: 4, fullName: "Dedi Kurniawan", position: "Welder", competencyScore: 83, status: "HIJAU" },
  { id: 5, fullName: "Eka Saputra", position: "Helper", competencyScore: 38, status: "MERAH" }
];

export const safetyDocuments: SafetyDocument[] = [
  {
    id: 1,
    type: "SOP",
    title: "SOP Perbaikan Separator V-102",
    revisionNo: "SOP-V102-REV-03",
    content:
      "Pastikan isolasi energi, lock-out tag-out, gas test, ventilasi area, dan verifikasi izin kerja sebelum membuka separator. Gunakan APD lengkap dan koordinasi dengan control room."
  },
  {
    id: 2,
    type: "JSA",
    title: "JSA Confined Space & Pressurized Vessel Maintenance",
    revisionNo: "JSA-CS-REV-05",
    content:
      "Bahaya utama: tekanan tersisa, gas beracun, kekurangan oksigen, permukaan licin, dan pinch point. Mitigasi: gas detector, standby man, rescue plan, permit valid, dan komunikasi radio aktif."
  }
];

export const workOrders: WorkOrder[] = [
  {
    id: 1,
    woNumber: "WO-2026-001",
    taskName: "Perbaikan Separator V-102",
    assetLocation: "Area Senipah - Train 2",
    riskLevel: "HIGH",
    status: "ACTIVE",
    workerIds: [1, 2, 3],
    documentIds: [1, 2],
    supervisor: "supervisor.demo",
    createdAt: "2026-06-23T08:00:00+08:00",
    sentAt: "2026-06-23T08:05:00+08:00",
    smartPairingResult: "PASS"
  }
];

export const assignmentSnapshots: AssignmentSnapshot[] = [
  {
    id: 1,
    workOrderId: 1,
    capturedAt: "2026-06-23T08:05:00+08:00",
    pairingResult: "PASS",
    riskLevel: "HIGH",
    team: [
      { workerId: 1, fullName: "Andi Pratama", role: "MENTOR", competencyScoreAtAssignment: 92, statusAtAssignment: "HIJAU" },
      { workerId: 2, fullName: "Budi Santoso", role: "MEMBER", competencyScoreAtAssignment: 44, statusAtAssignment: "MERAH" },
      { workerId: 3, fullName: "Citra Lestari", role: "MEMBER", competencyScoreAtAssignment: 67, statusAtAssignment: "KUNING" }
    ],
    requiredDocuments: [
      { documentId: 1, title: "SOP Perbaikan Separator V-102", type: "SOP", revisionNo: "SOP-V102-REV-03" },
      { documentId: 2, title: "JSA Confined Space & Pressurized Vessel Maintenance", type: "JSA", revisionNo: "JSA-CS-REV-05" }
    ]
  }
];

export const workerSignoffs: WorkerSignoffRecord[] = [
  {
    id: 1,
    workOrderId: 1,
    workerId: 1,
    documentId: 1,
    hasRead: true,
    readCompletedAt: "2026-06-23T08:12:00+08:00",
    signedAt: "2026-06-23T08:15:00+08:00",
    deviceInfo: "Chrome Mobile / Android",
    ipAddress: "10.10.8.21"
  },
  {
    id: 2,
    workOrderId: 1,
    workerId: 1,
    documentId: 2,
    hasRead: true,
    readCompletedAt: "2026-06-23T08:13:00+08:00",
    signedAt: "2026-06-23T08:15:00+08:00",
    deviceInfo: "Chrome Mobile / Android",
    ipAddress: "10.10.8.21"
  },
  {
    id: 3,
    workOrderId: 1,
    workerId: 2,
    documentId: 1,
    hasRead: true,
    readCompletedAt: "2026-06-23T08:18:00+08:00",
    signedAt: "2026-06-23T08:20:00+08:00",
    deviceInfo: "Chrome Mobile / Android",
    ipAddress: "10.10.8.34"
  },
  {
    id: 4,
    workOrderId: 1,
    workerId: 2,
    documentId: 2,
    hasRead: true,
    readCompletedAt: "2026-06-23T08:19:00+08:00",
    signedAt: "2026-06-23T08:20:00+08:00",
    deviceInfo: "Chrome Mobile / Android",
    ipAddress: "10.10.8.34"
  }
];

export const incidentCases: IncidentCase[] = [
  {
    id: 1,
    caseNumber: "INC-2026-0001",
    workOrderId: 1,
    incidentType: "NEAR_MISS",
    severity: "HIGH",
    incidentAt: "2026-06-23T10:40:00+08:00",
    reportedAt: "2026-06-23T10:55:00+08:00",
    location: "Area Senipah - Train 2 / Separator V-102",
    description:
      "Near miss saat pembukaan flange. Tekanan sisa terindikasi dari pelepasan gas minor. Pekerjaan dihentikan dan area diamankan.",
    impactedWorkerIds: [2],
    witnessNames: ["Andi Pratama", "Citra Lestari"],
    immediateCause: "Verifikasi zero energy belum terdokumentasi lengkap sebelum pembukaan flange.",
    rootCause: "Checklist LOTO dan gas test perlu digital interlock tambahan sebelum pekerjaan dimulai.",
    status: "INVESTIGATING"
  }
];

export const incidentEvidence: IncidentEvidence[] = [
  {
    id: 1,
    incidentCaseId: 1,
    evidenceType: "PHOTO",
    title: "Foto area kerja V-102 setelah stop work",
    fileUrl: "minio://smartassign-evidence/inc-2026-0001/photo-area-v102.jpg",
    uploadedBy: "hse.officer",
    uploadedAt: "2026-06-23T11:05:00+08:00",
    fileHash: "sha256-demo-1a7f",
    notes: "Area sudah dipasang barricade."
  },
  {
    id: 2,
    incidentCaseId: 1,
    evidenceType: "PERMIT",
    title: "Permit to Work PTW-778",
    fileUrl: "minio://smartassign-evidence/inc-2026-0001/ptw-778.pdf",
    uploadedBy: "supervisor.demo",
    uploadedAt: "2026-06-23T11:10:00+08:00",
    fileHash: "sha256-demo-9c2b",
    notes: "Permit masih valid saat kejadian."
  },
  {
    id: 3,
    incidentCaseId: 1,
    evidenceType: "GAS_TEST",
    title: "Gas test record sebelum pekerjaan",
    fileUrl: "minio://smartassign-evidence/inc-2026-0001/gas-test.csv",
    uploadedBy: "hse.officer",
    uploadedAt: "2026-06-23T11:15:00+08:00",
    fileHash: "sha256-demo-5e3a"
  }
];

export const investigationActions: InvestigationAction[] = [
  {
    id: 1,
    incidentCaseId: 1,
    actionType: "CORRECTIVE",
    description: "Tambahkan verifikasi digital LOTO dan zero energy sebelum tombol Start Work aktif.",
    pic: "HSE Lead",
    dueDate: "2026-06-30",
    status: "OPEN"
  },
  {
    id: 2,
    incidentCaseId: 1,
    actionType: "PREVENTIVE",
    description: "Refresh briefing confined space dan pressurized vessel untuk semua mekanik junior.",
    pic: "Training Coordinator",
    dueDate: "2026-07-05",
    status: "IN_PROGRESS"
  }
];
