// SmartAssign v2 — Seed: Competencies + Work Types + Workers + Tasks
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SmartAssign v2...");

  // 1. Create tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "default" },
    update: {},
    create: { name: "Default", slug: "default", client: "Demo Oil & Gas" },
  });

  // 2. Create admin users
  const hashed = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "admin@smartassign.id" } },
    update: {},
    create: { tenantId: tenant.id, email: "admin@smartassign.id", name: "Admin", role: "SUPERVISOR", password: hashed },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "manager@smartassign.id" } },
    update: {},
    create: { tenantId: tenant.id, email: "manager@smartassign.id", name: "Manager HSE", role: "MANAGER", password: hashed },
  });

  // 3. Create competencies
  const comps = [
    { code: "WELD-SMAW-1", name: "Welding SMAW Level 1", category: "TECHNICAL", validityMonths: 24 },
    { code: "WELD-SMAW-2", name: "Welding SMAW Level 2", category: "TECHNICAL", validityMonths: 24 },
    { code: "WELD-SMAW-3", name: "Welding SMAW Level 3", category: "TECHNICAL", validityMonths: 24 },
    { code: "WELD-TIG", name: "Welding TIG", category: "TECHNICAL", validityMonths: 24 },
    { code: "PRESS-VESSEL", name: "Pressure Vessel Inspection", category: "TECHNICAL", validityMonths: 36 },
    { code: "MECH-SEAL", name: "Mechanical Seal Maintenance", category: "TECHNICAL", validityMonths: 24 },
    { code: "CONF-SPACE", name: "Confined Space Entry", category: "SAFETY", validityMonths: 12 },
    { code: "H2S", name: "H2S / Gas Safety", category: "SAFETY", validityMonths: 12 },
    { code: "WORK-HEIGHT", name: "Working at Height", category: "SAFETY", validityMonths: 12 },
    { code: "ELEC-SAFETY", name: "Electrical Safety / LOTO", category: "SAFETY", validityMonths: 12 },
    { code: "NDT-1", name: "NDT Level 1", category: "TECHNICAL", validityMonths: 36 },
    { code: "NDT-2", name: "NDT Level 2", category: "TECHNICAL", validityMonths: 36 },
    { code: "RIGGING", name: "Rigging & Lifting", category: "TECHNICAL", validityMonths: 24 },
    { code: "CRANE-OP", name: "Crane Operation", category: "TECHNICAL", validityMonths: 24 },
    { code: "FIRST-AID", name: "First Aid / CPR", category: "SAFETY", validityMonths: 24 },
    { code: "FIRE-WATCH", name: "Fire Watch", category: "SAFETY", validityMonths: 12 },
    { code: "PERMIT-WORK", name: "Permit to Work", category: "REGULATORY", validityMonths: 12 },
    { code: "HOT-WORK", name: "Hot Work Permit", category: "REGULATORY", validityMonths: 12 },
  ];

  const compMap: Record<string, number> = {};
  for (const c of comps) {
    const comp = await prisma.competency.upsert({
      where: { code: c.code },
      update: {},
      create: { tenantId: tenant.id, ...c },
    });
    compMap[c.code] = comp.id;
  }
  console.log(`  ${Object.keys(compMap).length} competencies seeded`);

  // 4. Create work types
  const workTypes = [
    {
      code: "COMP-OVERHAUL", name: "Compressor Overhaul",
      description: "Complete overhaul of reciprocating or centrifugal compressor systems", riskLevel: "HIGH",
      competencies: ["PRESS-VESSEL", "MECH-SEAL", "CONF-SPACE", "ELEC-SAFETY", "H2S"],
    },
    {
      code: "BOILER-REPAIR", name: "Boiler Repair",
      description: "Repair and maintenance of industrial steam boilers", riskLevel: "HIGH",
      competencies: ["WELD-SMAW-2", "PRESS-VESSEL", "CONF-SPACE", "H2S", "FIRE-WATCH"],
    },
    {
      code: "PIPE-WELD", name: "Pipeline Welding",
      description: "Welding and repair of high-pressure pipelines", riskLevel: "CRITICAL",
      competencies: ["WELD-SMAW-3", "NDT-1", "H2S", "HOT-WORK", "CONF-SPACE"],
    },
    {
      code: "TANK-INSPECT", name: "Storage Tank Inspection",
      description: "Internal inspection and maintenance of storage tanks", riskLevel: "HIGH",
      competencies: ["CONF-SPACE", "H2S", "WORK-HEIGHT", "NDT-1", "FIRE-WATCH"],
    },
    {
      code: "ELEC-SUB", name: "Electrical Substation",
      description: "Maintenance and repair of electrical substations", riskLevel: "MEDIUM",
      competencies: ["ELEC-SAFETY", "PERMIT-WORK", "FIRE-WATCH", "FIRST-AID"],
    },
    {
      code: "CRANE-LIFT", name: "Crane Operation",
      description: "Heavy lifting operations using mobile or tower cranes", riskLevel: "HIGH",
      competencies: ["CRANE-OP", "RIGGING", "WORK-HEIGHT", "PERMIT-WORK"],
    },
    {
      code: "ROUTINE-MAINT", name: "Routine Maintenance",
      description: "Standard preventive and corrective maintenance tasks", riskLevel: "LOW",
      competencies: ["PERMIT-WORK", "FIRST-AID", "FIRE-WATCH"],
    },
    {
      code: "EMERG-REPAIR", name: "Emergency Repair",
      description: "Urgent repair operations requiring immediate response", riskLevel: "CRITICAL",
      competencies: ["WELD-SMAW-2", "CONF-SPACE", "H2S", "ELEC-SAFETY", "FIRE-WATCH", "FIRST-AID", "PERMIT-WORK"],
    },
  ];

  for (const wt of workTypes) {
    const { competencies, ...typeData } = wt;
    const workType = await prisma.workType.upsert({
      where: { code: typeData.code },
      update: {},
      create: { tenantId: tenant.id, ...typeData },
    });
    for (const compCode of competencies) {
      await prisma.workTypeCompetency.upsert({
        where: { workTypeId_competencyId: { workTypeId: workType.id, competencyId: compMap[compCode] } },
        update: {},
        create: { tenantId: tenant.id, workTypeId: workType.id, competencyId: compMap[compCode], isMandatory: true },
      });
    }
  }
  console.log(`  ${workTypes.length} work types seeded`);

  // 5. Create workers with certifications
  const now = new Date();
  const futureDate = (months: number) => new Date(now.getTime() + months * 30 * 24 * 60 * 60 * 1000);
  const pastDate = (months: number) => new Date(now.getTime() - months * 30 * 24 * 60 * 60 * 1000);

  const workers = [
    {
      fullName: "Budi Santoso", position: "Senior Welder", status: "HIJAU", nik: "W001",
      certs: [
        { code: "WELD-SMAW-3", expiresAt: futureDate(18), certNumber: "WLD-2025-001" },
        { code: "WELD-TIG", expiresAt: futureDate(12), certNumber: "WLD-2025-002" },
        { code: "CONF-SPACE", expiresAt: futureDate(8), certNumber: "CS-2025-001" },
        { code: "H2S", expiresAt: futureDate(6), certNumber: "H2S-2025-001" },
        { code: "HOT-WORK", expiresAt: futureDate(4), certNumber: "HW-2025-001" },
        { code: "FIRE-WATCH", expiresAt: futureDate(3), certNumber: "FW-2025-001" },
      ],
    },
    {
      fullName: "Andi Pratama", position: "Mechanical Technician", status: "HIJAU", nik: "W002",
      certs: [
        { code: "PRESS-VESSEL", expiresAt: futureDate(20), certNumber: "PV-2025-001" },
        { code: "MECH-SEAL", expiresAt: futureDate(15), certNumber: "MS-2025-001" },
        { code: "CONF-SPACE", expiresAt: futureDate(6), certNumber: "CS-2025-002" },
        { code: "ELEC-SAFETY", expiresAt: pastDate(1), certNumber: "ES-2024-001" }, // EXPIRED
      ],
    },
    {
      fullName: "Cici Nurhayati", position: "Safety Officer", status: "HIJAU", nik: "W003",
      certs: [
        { code: "H2S", expiresAt: futureDate(10), certNumber: "H2S-2025-002" },
        { code: "CONF-SPACE", expiresAt: futureDate(8), certNumber: "CS-2025-003" },
        { code: "FIRST-AID", expiresAt: futureDate(12), certNumber: "FA-2025-001" },
        { code: "FIRE-WATCH", expiresAt: futureDate(6), certNumber: "FW-2025-002" },
        { code: "PERMIT-WORK", expiresAt: futureDate(4), certNumber: "PW-2025-001" },
        { code: "WORK-HEIGHT", expiresAt: futureDate(3), certNumber: "WH-2025-001" },
      ],
    },
    {
      fullName: "Dedi Kurniawan", position: "NDT Inspector", status: "KUNING", nik: "W004",
      certs: [
        { code: "NDT-2", expiresAt: futureDate(24), certNumber: "NDT-2025-001" },
        { code: "CONF-SPACE", expiresAt: futureDate(2), certNumber: "CS-2025-004" }, // EXPIRING SOON
        { code: "H2S", expiresAt: futureDate(5), certNumber: "H2S-2025-003" },
      ],
    },
    {
      fullName: "Eko Widodo", position: "Crane Operator", status: "HIJAU", nik: "W005",
      certs: [
        { code: "CRANE-OP", expiresAt: futureDate(30), certNumber: "CO-2025-001" },
        { code: "RIGGING", expiresAt: futureDate(24), certNumber: "RG-2025-001" },
        { code: "WORK-HEIGHT", expiresAt: futureDate(8), certNumber: "WH-2025-002" },
        { code: "PERMIT-WORK", expiresAt: futureDate(6), certNumber: "PW-2025-002" },
        { code: "FIRST-AID", expiresAt: futureDate(4), certNumber: "FA-2025-002" },
      ],
    },
  ];

  for (const w of workers) {
    const { certs, ...workerData } = w;
    const worker = await prisma.worker.create({
      data: {
        tenantId: tenant.id,
        ...workerData,
        competencyScore: certs.length * 10,
        joinDate: pastDate(6),
      },
    });
    for (const c of certs) {
      await prisma.workerCertification.create({
        data: {
          tenantId: tenant.id,
          workerId: worker.id,
          competencyId: compMap[c.code],
          certNumber: c.certNumber,
          issuedBy: "Migas Academy",
          issuedAt: pastDate(3),
          expiresAt: c.expiresAt,
          status: "ACTIVE",
        },
      });
    }
    console.log(`  Worker: ${w.fullName} (${certs.length} certs)`);
  }

  // 6. Create sample work order with required competencies
  const workOrder = await prisma.workOrder.create({
    data: {
      tenantId: tenant.id,
      woNumber: "WO-2026-001",
      taskName: "Perbaikan Compressor System PT. Petro Indo",
      assetLocation: "Plant A - Compressor Station 3",
      riskLevel: "HIGH",
      status: "DRAFT",
      createdBy: "admin@smartassign.id",
    },
  });

  // Auto-link competencies from Compressor Overhaul work type
  const compOverhaul = await prisma.workType.findUnique({ where: { code: "COMP-OVERHAUL" } });
  if (compOverhaul) {
    const links = await prisma.workTypeCompetency.findMany({ where: { workTypeId: compOverhaul.id } });
    for (const link of links) {
      await prisma.taskRequiredCompetency.create({
        data: { tenantId: tenant.id, workOrderId: workOrder.id, competencyId: link.competencyId },
      });
    }
    console.log(`  Work order: ${workOrder.woNumber} (${links.length} competencies required)`);
  }

  // 5. Seed safety documents for worker briefing/signoff
  console.log("\n-- Safety Documents --");
  const safetyDocs = [
    { docType: "SAFETY_BRIEFING", title: "Safety Briefing Umum", content: "Konfirmasi bahwa pekerja telah menerima briefing keselamatan kerja, memahami risiko pekerjaan, dan menyatakan kesiapan untuk melaksanakan tugas.", revisionNo: "1.0" },
    { docType: "JSA", title: "Job Safety Analysis (JSA)", content: "Analisis keselamatan kerja — identifikasi bahaya, penilaian risiko, dan tindakan pengendalian untuk pekerjaan ini.", revisionNo: "1.0" },
    { docType: "PERMIT", title: "Permit to Work", content: "Izin kerja yang mencakup isolasi energi, confined space entry, hot work permit, dan working at height.", revisionNo: "1.0" },
  ];

  for (const doc of safetyDocs) {
    await prisma.safetyDocument.upsert({
      where: { id: safetyDocs.indexOf(doc) + 1 },
      update: {},
      create: { tenantId: tenant.id, ...doc, fileUrl: "", isActive: true },
    });
    console.log(`  ${doc.title}`);
  }

  console.log("\n✅ Seed complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
