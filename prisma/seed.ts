import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding 3 tenants...\n');

  // ========================
  // TENANT 1: PT Karya Mandiri Sejahtera
  // ========================
  const t1 = await prisma.tenant.upsert({
    where: { slug: 'kms' },
    update: {},
    create: {
      name: 'PT Karya Mandiri Sejahtera',
      slug: 'kms',
      client: 'KMS Group',
      location: 'RU III - Balongan',
    },
  });

  // Users
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t1.id, email: 'supervisor@smartassign.com' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, email: 'supervisor@smartassign.com', name: 'Dian Supervisor', role: 'SUPERVISOR', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t1.id, email: 'hse@smartassign.com' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, email: 'hse@smartassign.com', name: 'Rian HSE Officer', role: 'HSE_OFFICER', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t1.id, email: 'auditor@smartassign.com' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, email: 'auditor@smartassign.com', name: 'Santi Auditor', role: 'AUDITOR', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t1.id, email: 'manager@smartassign.com' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, email: 'manager@smartassign.com', name: 'Hendra Manager', role: 'MANAGER', password: 'password123' },
  });

  // Workers
  const w1a = await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t1.id, nik: 'NIK-001' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, fullName: 'Andi Pratama', position: 'Sr. Mechanic', competencyScore: 92, status: 'HIJAU', nik: 'NIK-001', site: 'RU III - Balongan' },
  });
  const w1b = await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t1.id, nik: 'NIK-002' } },
    update: { tenantId: t1.id },
    create: { tenantId: t1.id, fullName: 'Budi Santoso', position: 'Jr. Mechanic', competencyScore: 44, status: 'MERAH', nik: 'NIK-002', site: 'RU III - Balongan' },
  });
  console.log(`  ✅ ${t1.name} (${t1.slug}) — 4 users, 2 workers`);

  // ========================
  // TENANT 2: PT Energi Konstruksi Nusantara
  // ========================
  const t2 = await prisma.tenant.upsert({
    where: { slug: 'ekn' },
    update: {},
    create: {
      name: 'PT Energi Konstruksi Nusantara',
      slug: 'ekn',
      client: 'EKN Energy',
      location: 'RU IV - Cilacap',
    },
  });

  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t2.id, email: 'supervisor@ekn.com' } },
    update: { tenantId: t2.id },
    create: { tenantId: t2.id, email: 'supervisor@ekn.com', name: 'Agus Supervisor', role: 'SUPERVISOR', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t2.id, email: 'hse@ekn.com' } },
    update: { tenantId: t2.id },
    create: { tenantId: t2.id, email: 'hse@ekn.com', name: 'Dewi HSE', role: 'HSE_OFFICER', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t2.id, email: 'manager@ekn.com' } },
    update: { tenantId: t2.id },
    create: { tenantId: t2.id, email: 'manager@ekn.com', name: 'Bayu Manager', role: 'MANAGER', password: 'password123' },
  });

  await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t2.id, nik: 'EKN-001' } },
    update: { tenantId: t2.id },
    create: { tenantId: t2.id, fullName: 'Dedi Kurniawan', position: 'Welder', competencyScore: 83, status: 'HIJAU', nik: 'EKN-001', site: 'RU IV - Cilacap' },
  });
  await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t2.id, nik: 'EKN-002' } },
    update: { tenantId: t2.id },
    create: { tenantId: t2.id, fullName: 'Citra Lestari', position: 'Technician', competencyScore: 67, status: 'KUNING', nik: 'EKN-002', site: 'RU IV - Cilacap' },
  });
  console.log(`  ✅ ${t2.name} (${t2.slug}) — 3 users, 2 workers`);

  // ========================
  // TENANT 3: PT Mitra Sarana Perkasa
  // ========================
  const t3 = await prisma.tenant.upsert({
    where: { slug: 'msp' },
    update: {},
    create: {
      name: 'PT Mitra Sarana Perkasa',
      slug: 'msp',
      client: 'MSP Industri',
      location: 'RU V - Balikpapan',
    },
  });

  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t3.id, email: 'supervisor@msp.com' } },
    update: { tenantId: t3.id },
    create: { tenantId: t3.id, email: 'supervisor@msp.com', name: 'Rudi Supervisor', role: 'SUPERVISOR', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t3.id, email: 'hse@msp.com' } },
    update: { tenantId: t3.id },
    create: { tenantId: t3.id, email: 'hse@msp.com', name: 'Fitri HSE', role: 'HSE_OFFICER', password: 'password123' },
  });
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: t3.id, email: 'manager@msp.com' } },
    update: { tenantId: t3.id },
    create: { tenantId: t3.id, email: 'manager@msp.com', name: 'Irfan Manager', role: 'MANAGER', password: 'password123' },
  });

  await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t3.id, nik: 'MSP-001' } },
    update: { tenantId: t3.id },
    create: { tenantId: t3.id, fullName: 'Eka Saputra', position: 'Helper', competencyScore: 38, status: 'MERAH', nik: 'MSP-001', site: 'RU V - Balikpapan' },
  });
  await prisma.worker.upsert({
    where: { tenantId_nik: { tenantId: t3.id, nik: 'MSP-002' } },
    update: { tenantId: t3.id },
    create: { tenantId: t3.id, fullName: 'Fajar Gunawan', position: 'Rigger', competencyScore: 76, status: 'KUNING', nik: 'MSP-002', site: 'RU V - Balikpapan' },
  });
  console.log(`  ✅ ${t3.name} (${t3.slug}) — 3 users, 2 workers`);

  // ========================
  // Safety Documents (shared)
  // ========================
  await prisma.safetyDocument.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, docType: 'JSA', title: 'JSA Confined Space & Pressurized Vessel Maintenance', fileUrl: '/docs/jsa-cs.pdf', content: '1. Potensi Bahaya Teridentifikasi: - Kandungan Oksigen Rendah (< 19.5%): Bahaya asfiksia. - Gas Beracun Terperangkap (H2S / CO): Bahaya keracunan fatal.', revisionNo: 'JSA-CS-REV-05' },
  });
  await prisma.safetyDocument.upsert({
    where: { id: 2 },
    update: {},
    create: { id: 2, docType: 'SOP', title: 'SOP Perbaikan Separator V-102', fileUrl: '/docs/sop-v102.pdf', content: '1. Persiapan Area Kerja: Lakukan isolasi energi secara menyeluruh (LOTO) pada semua inlet/outlet separator.', revisionNo: 'SOP-V102-REV-03' },
  });

  console.log(`\n🎉 Seed complete: 3 tenants, 10 users, 6 workers`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
