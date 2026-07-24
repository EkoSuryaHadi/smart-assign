# PRD — SmartAssign v2
## Competency-Based Work Authorization System

| Meta | Detail |
|---|---|
| **Versi** | 2.0 |
| **Status** | MVP Complete — Build Verified |
| **Tanggal** | 16 Juli 2026 |
| **Platform** | Web (Next.js 16 App Router) |
| **Database** | SQLite (dev) → PostgreSQL (production-ready) |
| **Repo** | `/home/ubuntu/smarthse/smartassign-v2` |
| **Live Dev** | `http://localhost:3000/login` |

---

## 1. Ringkasan Produk

SmartAssign v2 adalah sistem otorisasi kerja berbasis kompetensi untuk industri oil & gas. Sistem memastikan bahwa **hanya pekerja dengan sertifikasi valid** yang dapat ditugaskan ke pekerjaan berisiko tinggi. Supervisor memilih tipe pekerjaan (WorkType), dan sistem secara otomatis memetakan sertifikasi wajib yang diperlukan — lalu memvalidasi setiap pekerja sebelum assignment.

**Masalah yang diselesaikan:**
- Pekerja tanpa sertifikasi yang tepat sering ditugaskan ke task berbahaya
- Tidak ada sistem otomatis yang memetakan tipe pekerjaan → kompetensi wajib
- Audit trail assignment tidak immutable (bisa diubah setelah insiden)

---

## 2. User Persona

| Role | Deskripsi | Kebutuhan Utama |
|---|---|---|
| **Supervisor** | Pengawas lapangan yang membuat work order dan menugaskan pekerja | Auto-deteksi kompetensi, filter pekerja qualified, approval cepat |
| **Manager HSE** | Manajer Health, Safety & Environment | Dashboard KPI, pantau sertifikasi kadaluarsa, compliance report |
| **Worker** | Teknisi lapangan (welder, mekanik, inspector, dll) | Lihat task yang di-assign, lihat status sertifikasi sendiri |
| **Auditor** | Auditor internal/eksternal | Akses immutable audit trail (AssignmentSnapshot) |

---

## 3. Fitur Utama

### 3.1 WorkType Auto-Detection 🔥
Supervisor memilih tipe pekerjaan dari dropdown → sistem otomatis menampilkan semua sertifikasi wajib dan disarankan.

**8 WorkType built-in:**
| Kode | Nama | Risk Level | Kompetensi Wajib |
|---|---|---|---|
| COMP-OVERHAUL | Compressor Overhaul | HIGH | WELD-SMAW-2, MECH-SEAL, H2S, CONF-SPACE, PERMIT-WORK |
| BOILER-REPAIR | Boiler Repair | HIGH | WELD-SMAW-2, PRESS-VESSEL, HOT-WORK, PERMIT-WORK |
| PIPE-WELD | Pipeline Welding | CRITICAL | WELD-SMAW-3, H2S, HOT-WORK, PERMIT-WORK |
| TANK-INSPECT | Storage Tank Inspection | HIGH | PRESS-VESSEL, NDT-2, CONF-SPACE, WORK-HEIGHT |
| ELEC-SUBS | Electrical Substation | HIGH | ELEC-SAFETY, PERMIT-WORK |
| CRANE-LIFT | Crane Operation | MEDIUM | CRANE-OP, RIGGING, WORK-HEIGHT |
| ROUTINE-MAINT | Routine Maintenance | LOW | FIRST-AID, FIRE-WATCH, PERMIT-WORK |
| EMERGENCY | Emergency Repair | CRITICAL | FIRST-AID, FIRE-WATCH, H2S, PERMIT-WORK |

### 3.2 Competency Validation Engine
7 fungsi di `lib/services/competency.ts`:
- `getWorkTypeRequirements()` — ambil semua kompetensi wajib dari WorkType
- `checkWorkerCompetency()` — cek apakah worker punya kompetensi spesifik
- `findQualifiedWorkers()` — filter semua worker yang qualified untuk task
- `getWorkerCertifications()` — daftar sertifikasi worker + status expired
- `validateAssignment()` — validasi penuh sebelum assignment (block/reject jika tidak qualified)
- `getExpiringCerts()` — deteksi sertifikasi yang akan kadaluarsa (30/60/90 hari)
- `auditSnapshot()` — log immutable setiap assignment ke `AssignmentSnapshot`

### 3.3 Immutable Audit Trail
Setiap assignment worker ke task dicatat di `AssignmentSnapshot` dengan:
- Worker ID, Work Order ID, timestamp
- Daftar kompetensi yang divalidasi
- Status setiap sertifikasi saat assignment
- Tidak bisa diubah/dihapus setelah dibuat

### 3.4 Supervisor Dashboard
- **Stats Row**: Total Workers, Certified %, Expiring Certs, Active Tasks
- **Expiring Certifications Table**: Semua sertifikasi kadaluarsa dalam 90 hari (color-coded)
- **Recent Work Orders**: 5 WO terbaru dengan risk badge dan competency count

### 3.5 Worker Profile & Status
Setiap worker punya:
- Profil dengan foto, NIK, posisi, site
- Daftar sertifikasi aktif + tanggal kadaluarsa
- **Competency Score** (0-100) berdasarkan jumlah dan level sertifikasi
- **Status Warna**: HIJAU (score ≥ 50), KUNING (25-49), MERAH (< 25)

### 3.6 Multi-Login
- **Supervisor/Admin**: Email + password → `/supervisor`
- **Worker**: Phone + PIN (NIK) → `/worker/:id`

---

## 4. Data Model

### 4.1 Core Tables (Prisma)
```
Tenant          → Multi-tenant isolation
User            → Supervisor/Admin/Manager login
Worker          → Teknisi lapangan (NIK, position, competencyScore, status warna)
WorkOrder       → Task yang perlu dikerjakan (woNumber, riskLevel, status)
TaskAllocation  → Assignment worker ke WO (teamRole)
Competency      → Master daftar kompetensi (code, category, validityMonths)
WorkerCertification → Sertifikasi yang dimiliki worker (certNumber, expiresAt)
WorkType        → Template tipe pekerjaan (code, riskLevel)
WorkTypeRequiredCompetency → Mapping WorkType → Competency (isMandatory)
WorkOrderRequiredCompetency → Snapshot kompetensi saat WO dibuat
AssignmentSnapshot → Immutable audit log setiap assignment
```

### 4.2 Kompetensi (18 items)
| Kode | Nama | Kategori | Validitas |
|---|---|---|---|
| WELD-SMAW-1 | Welding SMAW Level 1 | TECHNICAL | 24 bulan |
| WELD-SMAW-2 | Welding SMAW Level 2 | TECHNICAL | 24 bulan |
| WELD-SMAW-3 | Welding SMAW Level 3 | TECHNICAL | 24 bulan |
| WELD-TIG | Welding TIG | TECHNICAL | 24 bulan |
| PRESS-VESSEL | Pressure Vessel Inspection | TECHNICAL | 36 bulan |
| MECH-SEAL | Mechanical Seal Maintenance | TECHNICAL | 24 bulan |
| CONF-SPACE | Confined Space Entry | SAFETY | 12 bulan |
| H2S | H2S / Gas Safety | SAFETY | 12 bulan |
| WORK-HEIGHT | Working at Height | SAFETY | 12 bulan |
| ELEC-SAFETY | Electrical Safety / LOTO | SAFETY | 12 bulan |
| RIGGING | Rigging & Lifting | TECHNICAL | 24 bulan |
| CRANE-OP | Crane Operation | TECHNICAL | 24 bulan |
| NDT-2 | NDT Level 2 | TECHNICAL | 36 bulan |
| FIRST-AID | First Aid / CPR | SAFETY | 24 bulan |
| FIRE-WATCH | Fire Watch | SAFETY | 12 bulan |
| PERMIT-WORK | Permit to Work | REGULATORY | 12 bulan |
| HOT-WORK | Hot Work Permit | REGULATORY | 12 bulan |
| LOCKOUT-TAGOUT | Lockout / Tagout | SAFETY | 12 bulan |

---

## 5. API Endpoints

| Method | Path | Auth | Deskripsi |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login supervisor (email+pass) atau worker (phone+PIN) |
| GET | `/api/work-types` | Role | List WorkType + required competencies |
| GET | `/api/workers?taskId=X` | Role | Filter workers qualified for task |
| GET | `/api/workers?expiring=1&days=30` | Role | Workers with expiring certs |
| POST | `/api/tasks` | Role | Create WO dari WorkType (auto-mapping kompetensi) |
| POST | `/api/workorders/[id]/assign` | Role | Assign worker + competency validation + audit snapshot |

---

## 6. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2 (App Router + Turbopack) |
| Language | TypeScript 5 |
| CSS | Tailwind CSS 4 + Batik Gold theme |
| UI Components | Shadcn/ui + Lucide React icons |
| ORM | Prisma 5.22.0 |
| Database | SQLite (dev), PostgreSQL-ready (production) |
| Auth | JWT (jose) + HTTP-only cookies |
| Password | bcryptjs |

---

## 7. Theme: Batik Gold

```
--batik-bg:       #0D0D1A    (background gelap)
--batik-surface:  #1A1A2E    (card / panel)
--batik-border:   #2A2A3E    (border)
--batik-text:     #E8E0D5    (teks utama)
--batik-muted:    #8B8B9E    (teks redup)
--batik-gold:     #D4A574    (aksen emas)
--batik-danger:   #EF4444    (error / expired)
--batik-success:  #22C55E    (qualified)
--batik-warning:  #F59E0B    (warning / expiring soon)
```

---

## 8. MVP Scope — Completed

- [x] Prisma schema + migration + seed (18 competencies, 8 work types, 5 workers)
- [x] Competency engine: 7 functions
- [x] Auth: JWT login (supervisor + worker), role-based middleware
- [x] API: work-types, workers (qualified check), tasks (auto-competency), assign (validation)
- [x] Pages: Login, Supervisor Dashboard, Create WO, WO Detail + Assign, Worker Detail
- [x] Auto-detection: WorkType → competency mapping
- [x] Immutable audit snapshot on assignment
- [x] Batik Gold theme
- [x] Build verified (0 errors)

---

## 9. Next Phase (v2.1)

| Fitur | Prioritas |
|---|---|
| Worker self-service portal (`/worker/:id` dengan list task + upload sertifikat) | HIGH |
| Email/SMS notification untuk sertifikasi expiring | HIGH |
| File upload untuk sertifikat (PDF/image) | MEDIUM |
| Report export (PDF/Excel compliance report) | MEDIUM |
| Multi-tenant production setup (PostgreSQL) | MEDIUM |
| Real-time WebSocket untuk status task update | LOW |
| Mobile PWA support | LOW |

---

## 10. Deployment

| Environment | URL / IP | Status |
|---|---|---|
| **Dev Local** | `localhost:3000` | ✅ Running |
| **Production** | TBD (VPS 206.237.98.72) | Pending |

Credential dev: `admin@smartassign.id` / `admin123`

---

**Dibuat:** 16 Juli 2026  
**Author:** Hermes Agent + Eko Hadi
