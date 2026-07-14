# SkillSync — Product Requirements Document (PRD)

> **Target Segmen:** Kontraktor Kecil-Menengah Indonesia (Migas, Manufaktur, Konstruksi)
> **Versi:** v2.0 — "Kontraktor Edition"
> **Tanggal:** 26 Juni 2026
> **Status:** Draft v1

---

## 1. Executive Summary

SkillSync adalah **SaaS workforce management & K3 compliance** yang membantu kontraktor kecil-menengah mengelola pekerja, work order, kompetensi, dan kepatuhan K3 dalam satu platform. Unique selling point: **AI Smart Pairing** — automated worker assignment dengan validasi K3 compliance.

Target: kontraktor migas/manufaktur/konstruksi dengan 10-200 pekerja yang selama ini pakai Excel/WA buat manajemen operasional.

---

## 2. Problem Statement

| Pain Point Kontraktor | Dampak | Solusi SkillSync |
|------------------------|--------|------------------|
| Alokasi pekerja manual → salah assignment | Kecelakaan kerja, denda K3, shutdown | Smart Pairing AI validasi K3 otomatis |
| Sertifikasi pekerja expired nggak ketahuan | Gagal audit, ditolak tender | Tracker + reminder auto |
| Timesheet manual rawan mark-up | Overbudget, dispute client | Digital timesheet per WO terverifikasi |
| SOP/JSA fisik hilang di lapangan | Pekerja kerja tanpa prosedur | SOP digital + sign-off mobile |
| Incident tidak terdokumentasi | RCA nggak ada, ulangi kesalahan | Incident + evidence log + corrective action |
| Multi-proyek nggak terpantau | Satu tools buat semua | Multi-project dashboard |
| Laporan ke client manual (Copy-paste Excel) | Lama, nggak profesional | Auto-generate PDF report |

---

## 3. Target Users & Personas

### 👷 Persona 1: Supervisor Lapangan (Dian)
- **Umur:** 35-45
- **Tech literacy:** Medium (bisa pakai WA, Google Form)
- **Pain:** Harus cek sertifikat manual sebelum assign pekerja. Sering lupa.
- **Goal:** 1 klik assign pekerja yang pasti comply K3
- **Device:** Android mid-range

### 👨‍💼 Persona 2: Project Manager (Rudi)
- **Umur:** 40-50
- **Tech literacy:** Medium
- **Pain:** Nggak bisa pantau 3 proyek sekaligus. Laporan ke client lama.
- **Goal:** Dashboard multi-proyek + 1 klik export laporan PDF
- **Device:** Laptop kantor + iPad

### 🔒 Persona 3: HSE Officer (Sari)
- **Umur:** 28-35
- **Tech literacy:** High
- **Pain:** Investigasi incident manual, bukti tercecer di WA
- **Goal:** Incident log + evidence upload + RCA digital
- **Device:** Laptop + iPhone

### 💰 Persona 4: Owner/Direktur (Hendra)
- **Umur:** 45-55
- **Tech literacy:** Low-Medium
- **Pain:** Nggak tahu profit/loss per proyek, berapa man-hour terpakai
- **Goal:** Dashboard P&L sederhana per proyek
- **Device:** iPad / Android tablet

---

## 4. Product Vision

> "Satu aplikasi untuk semua operasional kontraktor — dari assign pekerja, tracking K3, sampai laporan ke client."

**Brand Positioning:**

```
SkillSync = Workforce + Safety + Compliance
Bukan sekadar HR tool → ini operational command center kontraktor
```

---

## 5. Fitur Breakdown

### 📊 Fase 1 — MVP Kontraktor (4 Minggu)
What's needed before first sale:

| ID | Fitur | User Story | Prio |
|----|-------|-----------|------|
| F1 | **CRUD Pekerja** | Supervisor bisa tambah/edit/hapus data pekerja lengkap (nama, jabatan, sertifikasi, foto, status) | 🔴 P0 |
| F2 | **Search & Filter Pekerja** | Filter by jabatan, kompetensi, status, site | 🔴 P0 |
| F3 | **Detail Pekerja** | Halaman profil: data diri, sertifikasi, history WO, log aktivitas | 🔴 P0 |
| F4 | **Multi-Site/Project** | Switch antar project/site. Dashboard per project. | 🔴 P0 |
| F5 | **Fix Sidebar Navigation** | SOP & JSA, Incident, Audit, Kompetensi, Pengaturan → halaman sendiri (bukan 404) | 🔴 P0 |
| F6 | **Export PDF Report** | Laporan harian/mingguan/bulanan per project → PDF siap kirim ke client | 🔴 P0 |
| F7 | **Upload Dokumen** | Upload & attach sertifikat, foto, permit, kontrak ke pekerja/WO/incident | 🟡 P1 |
| F8 | **CRUD Work Order** | Form WO lengkap: deskripsi, lokasi, priority, deadline, kru assigned, SOP terkait | 🟡 P1 |

### 📋 Fase 2 — Operational Core (4 Minggu)

| ID | Fitur | User Story | Prio |
|----|-------|-----------|------|
| F9 | **Digital Timesheet** | Pekerja clock-in/out per WO. Supervisor approve. | 🔴 P0 |
| F10 | **Man-Hour Tracking** | Total jam per pekerja, per WO, per project. Dashboard man-hour. | 🟡 P1 |
| F11 | **Approval Workflow** | WO → Supervisor → HSE → Manager. Status tracking tiap stage. | 🟡 P1 |
| F12 | **KPI Dashboard Pekerja** | Skor keselamatan, attendance, productivity per pekerja | 🟢 P2 |
| F13 | **Notification System** | WA/Telegram alert: sertifikat expired, WO overdue, incident HIGH, sign-off pending | 🟡 P1 |
| F14 | **SOP & JSA Builder** | Form builder untuk bikin SOP/JSA digital. Template library. | 🟡 P1 |
| F15 | **Incident Form** | Lapor insiden + upload foto + severity + saksi → auto-assign investigator | 🟡 P1 |

### 🚀 Fase 3 — Scale & Monetize (4 Minggu)

| ID | Fitur | User Story | Prio |
|----|-------|-----------|------|
| F16 | **Mobile PWA** | App bisa di-install di HP. UX mobile-first. | 🟡 P1 |
| F17 | **Offline Mode** | Input data tanpa sinyal → auto-sync saat online | 🟢 P2 |
| F18 | **Client Portal** | Client bisa pantau progress WO + download laporan (read-only) | 🟢 P2 |
| F19 | **Multi-Bahasa** | Bahasa Indonesia (default) + English | 🟢 P2 |
| F20 | **Material/Tools Tracking** | Catat alat & material dipakai per WO. Inventory sederhana. | 🟢 P2 |
| F21 | **Project P&L Dashboard** | Owner lihat revenue vs cost per project (dari man-hour + material) | 🟢 P2 |
| F22 | **Billing & Invoice** | Generate invoice dari WO completed + man-hour | 🟢 P2 |
| F23 | **Custom Report Builder** | Drag-drop builder untuk bikin laporan custom | 🟢 P3 |
| F24 | **API & Webhook** | Integrasi dengan SAP/ERP client | 🟢 P3 |

---

## 6. User Stories Detail (Fase 1)

### F1: CRUD Pekerja
```
Sebagai Supervisor,
Saya ingin menambah, mengedit, dan menonaktifkan data pekerja
Sehingga data tim selalu up-to-date

Acceptance Criteria:
- [ ] Form tambah pekerja: Nama, NIK, Jabatan, Site, Tanggal Masuk, Foto
- [ ] Edit pekerja: semua field editable
- [ ] Nonaktifkan/hapus pekerja (soft delete)
- [ ] Validasi NIK unik
- [ ] Bulk import dari Excel/CSV
```

### F2: Search & Filter Pekerja
```
Sebagai Supervisor dengan 100+ pekerja,
Saya ingin mencari dan memfilter pekerja dengan cepat
Sehingga saya tidak scroll manual

Acceptance Criteria:
- [ ] Search by nama, NIK, jabatan (type-ahead)
- [ ] Filter: Status (aktif/nonaktif), Site, Jabatan, Level Kompetensi
- [ ] Sort: Nama, Jabatan, Skor Kompetensi
- [ ] Hasil filter muncul <500ms untuk 200 data
```

### F3: Detail Pekerja (Profil)
```
Sebagai Supervisor,
Saya ingin melihat profil lengkap pekerja dalam satu halaman
Sehingga saya bisa evaluasi sebelum assign ke WO

Acceptance Criteria:
- [ ] Foto + info dasar (nama, NIK, jabatan, site, tgl masuk)
- [ ] Sertifikasi list (nama, issuer, tgl terbit, tgl expired, status)
- [ ] Kompetensi matrix (skill, level, skor)
- [ ] History WO (WO yang pernah di-assign, complete/incomplete)
- [ ] Log aktivitas (sign-off, incident, training)
- [ ] Attachment (foto, sertifikat scan)
```

### F4: Multi-Site / Multi-Project
```
Sebagai Project Manager dengan 3 proyek,
Saya ingin switch antar proyek tanpa logout
Sehingga saya pantau semua proyek dari satu dashboard

Acceptance Criteria:
- [ ] Project selector di sidebar (dropdown)
- [ ] Setiap project punya: pekerja, WO, dashboard stats sendiri
- [ ] Dashboard otomatis filter by project selected
- [ ] Bisa bandingkan 2+ project side-by-side (opsional)
```

### F5: Fix Sidebar Pages
```
Sebagai user,
Saya ingin klik menu sidebar dan sampai ke halaman yang benar
Sehingga saya bisa akses semua fitur

Acceptance Criteria:
- [ ] /supervisor/sop — SOP & JSA list + detail (bukan 404)
- [ ] /supervisor/incident — Incident list + form lapor
- [ ] /supervisor/audit — Audit log + compliance report
- [ ] /supervisor/kompetensi — Kompetensi matrix management
- [ ] /supervisor/pengaturan — User settings + role management
```

### F6: Export PDF Report
```
Sebagai Project Manager,
Saya ingin meng-export laporan proyek ke PDF
Sehingga saya bisa kirim ke client/owner dengan profesional

Acceptance Criteria:
- [ ] Template laporan: header perusahaan, periode, ringkasan
- [ ] Section: WO completed, man-hour, incident, compliance rate
- [ ] Grafik & tabel ter-render di PDF
- [ ] Download 1 klik
- [ ] Opsi: harian / mingguan / bulanan
```

---

## 7. Technical Architecture

```
Frontend:  Next.js 15 (React) + Tailwind CSS
Backend:   Next.js API Routes (tRPC opsional)
Database:  SQLite (dev) → PostgreSQL (production)
Auth:      JWT (jose) + HMAC-SHA256 session
Storage:   Local filesystem → S3/MinIO (production)
Mobile:    PWA (service worker + manifest)
Hosting:   VPS (43.129.40.180) + Nginx reverse proxy
```

---

## 8. Data Model (Extended)

```prisma
// === CORE ===
model Project {
  id        String   @id @default(cuid())
  name      String
  client    String?
  location  String?
  startDate DateTime?
  endDate   DateTime?
  status    String   @default("active") // active, completed, archived
  workers   Worker[]
  workOrders WorkOrder[]
}

model Worker {
  id           String   @id @default(cuid())
  nik          String   @unique
  name         String
  position     String
  photo        String?
  phone        String?
  status       String   @default("active") // active, inactive
  projectId    String
  project      Project  @relation(fields: [projectId], references: [id])
  certifications Certification[]
  competencies  WorkerCompetency[]
  timesheets    Timesheet[]
  workOrderAssignments WorkOrderAssignment[]
  createdAt    DateTime @default(now())
}

model Certification {
  id        String   @id @default(cuid())
  name      String
  issuer    String
  issuedAt  DateTime
  expiresAt DateTime
  document  String?  // file path
  workerId  String
  worker    Worker   @relation(fields: [workerId], references: [id])
}

model WorkerCompetency {
  id        String  @id @default(cuid())
  skill     String
  level     Int     // 1-5
  score     Float   // 0-100
  workerId  String
  worker    Worker  @relation(fields: [workerId], references: [id])
}

model WorkOrder {
  id          String   @id @default(cuid())
  woNumber    String   @unique
  title       String
  description String?
  location    String?
  priority    String   // LOW, MEDIUM, HIGH, CRITICAL
  status      String   @default("draft") // draft, pending_approval, approved, in_progress, completed, cancelled
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  startDate   DateTime?
  endDate     DateTime?
  sopRefs     String?  // comma-separated SOP IDs
  assignments WorkOrderAssignment[]
  incidents   Incident[]
}

model WorkOrderAssignment {
  id         String    @id @default(cuid())
  workerId   String
  worker     Worker    @relation(fields: [workerId], references: [id])
  workOrderId String
  workOrder  WorkOrder @relation(fields: [workOrderId], references: [id])
  role       String    // leader, member, safety
}

// === OPERATIONAL ===
model Timesheet {
  id        String   @id @default(cuid())
  workerId  String
  worker    Worker   @relation(fields: [workerId], references: [id])
  workOrderId String?
  clockIn   DateTime
  clockOut  DateTime?
  status    String   @default("pending") // pending, approved, rejected
  approvedBy String?
}

model Incident {
  id          String   @id @default(cuid())
  incNumber   String   @unique
  title       String
  description String
  severity    String   // LOW, MEDIUM, HIGH, CRITICAL
  status      String   @default("reported") // reported, investigating, resolved, closed
  workOrderId String?
  workOrder   WorkOrder? @relation(fields: [workOrderId], references: [id])
  evidence    Evidence[]
  rca         String?
  correctiveAction String?
  reportedAt  DateTime @default(now())
}

model Evidence {
  id         String   @id @default(cuid())
  incidentId String
  incident   Incident @relation(fields: [incidentId], references: [id])
  type       String   // photo, document, video
  filePath   String
  note       String?
}

// === COMPLIANCE ===
model SOP {
  id        String   @id @default(cuid())
  title     String
  category  String
  content   String   // markdown
  projectId String?
  version   Int      @default(1)
  status    String   @default("active")
}
```

---

## 9. Milestones & Timeline

### 🔴 Milestone 1: MVP Siap Jual (Week 1-4)

| Week | Deliverable |
|------|-------------|
| **W1** | CRUD Pekerja + Search/Filter + Detail Profil + Multi-Project |
| **W2** | Fix Sidebar (SOP, Incident, Audit, Kompetensi, Pengaturan) + Export PDF |
| **W3** | Timesheet + Upload Dokumen + Approval Workflow |
| **W4** | Notifikasi WA + Mobile responsive + Bug fixing |

**Go/No-Go Jual:** Week 4 — demo ke 3 kontraktor, kumpulin feedback.

### 🟡 Milestone 2: Operational Excellence (Week 5-8)

| Week | Deliverable |
|------|-------------|
| W5 | PWA + Offline mode |
| W6 | Incident form + RCA + Evidence upload |
| W7 | SOP/JSA builder + template library |
| W8 | KPI Dashboard + Client portal (read-only) |

### 🟢 Milestone 3: Growth (Week 9-12)

| Week | Deliverable |
|------|-------------|
| W9 | Project P&L + Material tracking |
| W10 | Billing/Invoice + Custom report builder |
| W11 | Multi-bahasa + API docs |
| W12 | Onboarding flow + tutorial video |

---

## 10. Success Metrics

| Metric | Target (6 bulan) |
|--------|-----------------|
| Active contractors | 15-20 |
| Monthly Recurring Revenue | Rp 50-80jt |
| DAU (Daily Active Users) | 100+ |
| WO created/month | 200+ |
| Incident reported | 50+ |
| NPS Score | >40 |
| Churn rate | <5%/bulan |

---

## 11. Pricing (Kontraktor Edition)

| Paket | Harga/Bulan | User | Fitur |
|-------|-------------|------|-------|
| **Starter** | Rp 1.5jt | up to 20 | Pekerja, WO, Kompetensi, Dashboard |
| **Professional** | Rp 3.5jt | up to 50 | + Smart Pairing, SOP/JSA, Timesheet, Export PDF |
| **Enterprise** | Rp 7.5jt | up to 200 | + Incident/RCA, Audit, Multi-project, Client portal |

> **Alternatif:** Per-proyek pricing (Rp 3jt/8jt/15jt per proyek)

---

## 12. Competitive Landscape

| Kompetitor | Harga | Keunggulan Mereka | Keunggulan SkillSync |
|------------|-------|-------------------|---------------------|
| Excel + WA | Gratis | Familiar | Otomatis, nggak human error |
| SAP EHS | $50+/user | Enterprise grade | 100x lebih murah, simpel |
| SafetyCulture (iAuditor) | $19/user | Form builder bagus | Fokus kontraktor Indonesia, Smart Pairing AI |
| Sistem custom | Rp 200-500jt | Tailored | Siap pakai, update terus |

---

## 13. Risiko

| Risiko | Probability | Impact | Mitigasi |
|--------|------------|--------|----------|
| Kontraktor nggak mau bayar SaaS | High | High | Pricing per-proyek + freemium 5 user |
| Adopsi rendah (tech literacy) | Medium | High | Mobile-first, UI sesimpel WA |
| Data security concern | Medium | Medium | SSL, encryption, backup harian |
| Churn tinggi | Medium | High | Onboarding call personal, training gratis |

---

## 14. Appendix

### A. Referensi Regulasi
- UU No. 1 Tahun 1970 — Keselamatan Kerja
- Permenaker No. 5 Tahun 1996 — SMK3
- Permenaker No. 8 Tahun 2020 — Pesawat Angkat & Angkut

### B. Tech Debt Known
- [ ] Migrasi SQLite → PostgreSQL untuk production
- [ ] Implementasi rate limiting API
- [ ] Backup strategy (daily + weekly)
- [ ] Monitoring & alerting (UptimeRobot + Grafana)

### C. Glossary
- **WO** = Work Order (Perintah Kerja)
- **K3** = Keselamatan dan Kesehatan Kerja
- **SOP** = Standard Operating Procedure
- **JSA** = Job Safety Analysis
- **RCA** = Root Cause Analysis
- **HSE** = Health, Safety, Environment
- **SMK3** = Sistem Manajemen Keselamatan dan Kesehatan Kerja
