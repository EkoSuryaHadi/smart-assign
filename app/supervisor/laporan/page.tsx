import prisma from "@/lib/prisma";
import PrintButton from "@/components/PrintButton";

// Force dynamic rendering for live DB data
export const dynamic = "force-dynamic";

interface LaporanPageProps {
  searchParams: Promise<{
    project?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "HIJAU":
      return "glass-badge glass-badge-success";
    case "KUNING":
      return "glass-badge glass-badge-warning";
    case "MERAH":
      return "glass-badge glass-badge-danger";
    default:
      return "glass-badge";
  }
}

function getSeverityBadgeClass(severity: string) {
  switch (severity) {
    case "CRITICAL":
      return "glass-badge glass-badge-danger";
    case "HIGH":
      return "glass-badge glass-badge-danger";
    case "MEDIUM":
      return "glass-badge glass-badge-warning";
    case "LOW":
      return "glass-badge";
    default:
      return "glass-badge";
  }
}

function getRiskBadgeClass(risk: string) {
  switch (risk) {
    case "CRITICAL":
      return "glass-badge glass-badge-danger";
    case "HIGH":
      return "glass-badge glass-badge-danger";
    case "MEDIUM":
      return "glass-badge glass-badge-warning";
    case "LOW":
      return "glass-badge glass-badge-success";
    default:
      return "glass-badge";
  }
}

function getWoStatusBadgeClass(stat: string) {
  switch (stat) {
    case "ACTIVE":
      return "glass-badge";
    case "COMPLETED":
      return "glass-badge glass-badge-success";
    case "DRAFT":
      return "glass-badge";
    case "CANCELLED":
      return "glass-badge glass-badge-danger";
    default:
      return "glass-badge";
  }
}

function getIncidentStatusBadgeClass(status: string) {
  switch (status) {
    case "OPEN":
      return "glass-badge glass-badge-danger";
    case "INVESTIGATING":
      return "glass-badge glass-badge-warning";
    case "ACTION_TRACKING":
      return "glass-badge";
    case "CLOSED":
      return "glass-badge glass-badge-success";
    default:
      return "glass-badge";
  }
}

export default async function LaporanPage({ searchParams }: LaporanPageProps) {
  const { project: projectParam, startDate, endDate } = await searchParams;
  const projectId = projectParam ? parseInt(projectParam) : null;

  // Build date filter
  const dateFilter: any = {};
  if (startDate) {
    dateFilter.gte = new Date(startDate);
  }
  if (endDate) {
    // Set to end of day
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateFilter.lte = end;
  }
  const hasDateFilter = startDate || endDate;
  const createdAtFilter = Object.keys(dateFilter).length > 0 ? dateFilter : undefined;

  // Build project filter
  const projectFilter = projectId ? { projectId } : {};

  // Fetch active project name
  let activeProjectName = "Semua Proyek";
  if (projectId) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { name: true },
    });
    activeProjectName = project?.name || "Proyek";
  }

  // Fetch workers
  const allWorkers = await prisma.worker.findMany({
    where: { isActive: true, ...projectFilter },
    orderBy: { fullName: "asc" },
  });

  const workersByStatus = {
    HIJAU: allWorkers.filter((w) => w.status === "HIJAU").length,
    KUNING: allWorkers.filter((w) => w.status === "KUNING").length,
    MERAH: allWorkers.filter((w) => w.status === "MERAH").length,
  };

  // Fetch work orders
  const woWhere: any = { ...projectFilter };
  if (createdAtFilter) {
    woWhere.createdAt = createdAtFilter;
  }
  const allWorkOrders = await prisma.workOrder.findMany({
    where: woWhere,
    include: {
      allocations: { include: { worker: true } },
      project: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const woByStatus = {
    ACTIVE: allWorkOrders.filter((w) => w.status === "ACTIVE").length,
    DRAFT: allWorkOrders.filter((w) => w.status === "DRAFT").length,
    COMPLETED: allWorkOrders.filter((w) => w.status === "COMPLETED").length,
    CANCELLED: allWorkOrders.filter((w) => w.status === "CANCELLED").length,
  };

  // Fetch incidents
  const incWhere: any = { ...projectFilter };
  if (createdAtFilter) {
    incWhere.createdAt = createdAtFilter;
  }
  const allIncidents = await prisma.incidentCase.findMany({
    where: incWhere,
    include: { workOrder: true },
    orderBy: { incidentAt: "desc" },
  });

  const incidentBySeverity = {
    LOW: allIncidents.filter((i) => i.severity === "LOW").length,
    MEDIUM: allIncidents.filter((i) => i.severity === "MEDIUM").length,
    HIGH: allIncidents.filter((i) => i.severity === "HIGH").length,
    CRITICAL: allIncidents.filter((i) => i.severity === "CRITICAL").length,
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const dateRangeLabel = startDate || endDate
    ? `${startDate ? new Date(startDate).toLocaleDateString("id-ID") : "..."} – ${endDate ? new Date(endDate).toLocaleDateString("id-ID") : "..."}`
    : "Semua Waktu";

  return (
    <>
      {/* Print Styles */}
      <style>{`
        @media print {
          /* Hide layout chrome */
          aside, header, nav, .print\\:hidden {
            display: none !important;
          }
          /* Reset layout for print */
          body, html {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Ensure the main content fills the page */
          .flex.h-screen {
            display: block !important;
            height: auto !important;
          }
          .flex-1.flex.flex-col {
            display: block !important;
            overflow: visible !important;
          }
          main {
            overflow: visible !important;
            padding: 0 !important;
            background: white !important;
          }
          /* Page break handling */
          .page-break {
            page-break-before: always;
          }
          /* Ensure tables don't break mid-row */
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
          /* A4 sizing */
          @page {
            size: A4;
            margin: 1.5cm;
          }
        }
      `}</style>

      <div className="glass-sm text-[var(--text-primary)] max-w-[210mm] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-[var(--glass-border)]">
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Laporan K3 &amp; Operasional
            </h1>
            <p className="text-sm font-semibold text-[var(--text-muted)] mt-1">
              Proyek: {activeProjectName}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Rentang Tanggal: {dateRangeLabel}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-[var(--text-secondary)]">SkillSync</div>
            <div className="text-xs text-[var(--text-muted)]">{dateStr}</div>
            <div className="mt-3 print:hidden">
              <PrintButton />
            </div>
          </div>
        </div>

        {/* Ringkasan Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 mb-8">
          <div className="glass-sm rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Total Pekerja</p>
            <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">{allWorkers.length}</p>
            <div className="flex justify-center gap-3 mt-2 text-xs font-semibold">
              <span className="text-[var(--accent-success)]">Hijau: {workersByStatus.HIJAU}</span>
              <span className="text-[var(--accent-warning)]">Kuning: {workersByStatus.KUNING}</span>
              <span className="text-[var(--accent-danger)]">Merah: {workersByStatus.MERAH}</span>
            </div>
          </div>

          <div className="glass-sm rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Total Work Order</p>
            <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">{allWorkOrders.length}</p>
            <div className="flex justify-center gap-2 mt-2 text-xs font-semibold">
              <span className="text-[var(--accent-primary)]">Aktif: {woByStatus.ACTIVE}</span>
              <span className="text-[var(--accent-success)]">Selesai: {woByStatus.COMPLETED}</span>
            </div>
          </div>

          <div className="glass-sm rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Total Insiden</p>
            <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">{allIncidents.length}</p>
            <div className="flex justify-center gap-2 mt-2 text-xs font-semibold">
              {incidentBySeverity.HIGH + incidentBySeverity.CRITICAL > 0 && (
                <span className="text-[var(--accent-danger)]">Tinggi/Kritis: {incidentBySeverity.HIGH + incidentBySeverity.CRITICAL}</span>
              )}
              {allIncidents.length === 0 && (
                <span className="text-[var(--accent-success)]">Zero Incident</span>
              )}
            </div>
          </div>

          <div className="glass-sm rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Tingkat Kepatuhan</p>
            <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">
              {workersByStatus.HIJAU + workersByStatus.KUNING > 0
                ? Math.round(((workersByStatus.HIJAU + workersByStatus.KUNING) / Math.max(allWorkers.length, 1)) * 100)
                : 0}%
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-2">Pekerja Hijau + Kuning</p>
          </div>
        </div>

        {/* Tabel Kompetensi Pekerja */}
        <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-3 mt-8">
          1. Tabel Kompetensi Pekerja
        </h2>
        <div className="overflow-x-auto">
        <table className="w-full border-collapse mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--glass-border)]">
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">No</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Nama Pekerja</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Jabatan</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Skor Kompetensi</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Status</th>
            </tr>
          </thead>
          <tbody>
            {allWorkers.map((w, idx) => (
              <tr key={w.id} className="border-b border-[var(--glass-border)]">
                <td className="py-2 px-3 text-[var(--text-muted)]">{idx + 1}</td>
                <td className="py-2 px-3 font-bold text-[var(--text-primary)]">{w.fullName}</td>
                <td className="py-2 px-3 text-[var(--text-secondary)]">{w.position}</td>
                <td className="py-2 px-3 text-center font-bold text-[var(--text-primary)]">{w.competencyScore}%</td>
                <td className="py-2 px-3 text-center">
                  <span className={`inline-block border rounded-full px-2.5 py-0.5 text-xs font-extrabold ${getStatusBadgeClass(w.status)}`}>
                    {w.status}
                  </span>
                </td>
              </tr>
            ))}
            {allWorkers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-[var(--text-muted)] italic">Tidak ada data pekerja.</td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {/* Tabel Work Order */}
        <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-3 mt-8 page-break">
          2. Tabel Work Order
        </h2>
        <div className="overflow-x-auto">
        <table className="w-full border-collapse mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--glass-border)]">
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">No</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">No. WO</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Tugas</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Risiko</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Status</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Kru</th>
            </tr>
          </thead>
          <tbody>
            {allWorkOrders.map((wo, idx) => (
              <tr key={wo.id} className="border-b border-[var(--glass-border)]">
                <td className="py-2 px-3 text-[var(--text-muted)]">{idx + 1}</td>
                <td className="py-2 px-3 font-bold text-[var(--text-primary)] font-mono text-xs">{wo.woNumber}</td>
                <td className="py-2 px-3 text-[var(--text-secondary)]">{wo.taskName}</td>
                <td className="py-2 px-3 text-center">
                  <span className={`inline-block border rounded-full px-2 py-0.5 text-xs font-extrabold ${getRiskBadgeClass(wo.riskLevel)}`}>
                    {wo.riskLevel}
                  </span>
                </td>
                <td className="py-2 px-3 text-center">
                  <span className={`inline-block border rounded-full px-2 py-0.5 text-xs font-extrabold ${getWoStatusBadgeClass(wo.status)}`}>
                    {wo.status}
                  </span>
                </td>
                <td className="py-2 px-3 text-[var(--text-muted)] text-xs">
                  {wo.allocations.map((a) => a.worker.fullName).join(", ") || "—"}
                </td>
              </tr>
            ))}
            {allWorkOrders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-[var(--text-muted)] italic">Tidak ada data work order.</td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {/* Tabel Insiden */}
        <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-3 mt-8 page-break">
          3. Tabel Insiden / Incident
        </h2>
        <div className="overflow-x-auto">
        <table className="w-full border-collapse mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--glass-border)]">
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">No</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">No. Kasus</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Tipe</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Severity</th>
              <th className="text-center py-2 px-3 font-extrabold text-[var(--text-secondary)]">Status</th>
              <th className="text-left py-2 px-3 font-extrabold text-[var(--text-secondary)]">Lokasi</th>
            </tr>
          </thead>
          <tbody>
            {allIncidents.map((inc, idx) => (
              <tr key={inc.id} className="border-b border-[var(--glass-border)]">
                <td className="py-2 px-3 text-[var(--text-muted)]">{idx + 1}</td>
                <td className="py-2 px-3 font-bold text-[var(--text-primary)] font-mono text-xs">{inc.caseNumber}</td>
                <td className="py-2 px-3 text-[var(--text-secondary)]">{inc.incidentType.replace(/_/g, " ")}</td>
                <td className="py-2 px-3 text-center">
                  <span className={`inline-block border rounded-full px-2 py-0.5 text-xs font-extrabold ${getSeverityBadgeClass(inc.severity)}`}>
                    {inc.severity}
                  </span>
                </td>
                <td className="py-2 px-3 text-center">
                  <span className={`inline-block border rounded-full px-2 py-0.5 text-xs font-extrabold ${getIncidentStatusBadgeClass(inc.status)}`}>
                    {inc.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="py-2 px-3 text-[var(--text-muted)] text-xs">{inc.location}</td>
              </tr>
            ))}
            {allIncidents.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-[var(--text-muted)] italic">Tidak ada data insiden — Zero Incident.</td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-4 border-t-2 border-[var(--glass-border)] text-center text-xs text-[var(--text-muted)]">
          <p>Dicetak dari SkillSync — {dateStr}</p>
          <p className="mt-0.5">Sistem Intelijen Alokasi Pekerja &amp; Kepatuhan K3</p>
        </div>
      </div>
    </>
  );
}
