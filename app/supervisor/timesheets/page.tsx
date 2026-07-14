import prisma from "@/lib/prisma";
import { TimesheetClient } from "./TimesheetClient";

export const dynamic = "force-dynamic";

export default async function TimesheetPage() {
  const timesheets = await prisma.timesheet.findMany({
    include: {
      worker: { select: { id: true, fullName: true, position: true, status: true } },
      workOrder: { select: { id: true, woNumber: true, taskName: true } }
    },
    orderBy: { clockIn: "desc" },
    take: 200
  });

  const workers = await prisma.worker.findMany({
    select: { id: true, fullName: true },
    orderBy: { fullName: "asc" }
  });

  const workOrders = await prisma.workOrder.findMany({
    select: { id: true, woNumber: true, taskName: true },
    orderBy: { woNumber: "asc" }
  });

  // Calculate stats
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  let totalHoursToday = 0;
  let totalHoursWeek = 0;

  for (const t of timesheets) {
    const hours = t.clockOut
      ? (new Date(t.clockOut).getTime() - new Date(t.clockIn).getTime()) / (1000 * 60 * 60)
      : (now.getTime() - new Date(t.clockIn).getTime()) / (1000 * 60 * 60);

    if (new Date(t.clockIn) >= todayStart) {
      totalHoursToday += hours;
    }
    if (new Date(t.clockIn) >= weekStart) {
      totalHoursWeek += hours;
    }
  }

  // Serialize dates for client
  const serialized = timesheets.map((t) => ({
    ...t,
    clockIn: t.clockIn.toISOString(),
    clockOut: t.clockOut?.toISOString() || null,
    createdAt: t.createdAt.toISOString()
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">Digital Timesheet</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Catat jam kerja pekerja lapangan — Clock In / Clock Out
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-bold text-[var(--text-muted)]">Total Jam Hari Ini</p>
          <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">
            {totalHoursToday.toFixed(1)} jam
          </p>
        </div>
        <div className="glass rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-bold text-[var(--text-muted)]">Total Jam Minggu Ini</p>
          <p className="text-3xl font-extrabold text-[var(--text-primary)] mt-1">
            {totalHoursWeek.toFixed(1)} jam
          </p>
        </div>
      </div>

      {/* Timesheet Table */}
      <TimesheetClient
        timesheets={serialized as any}
        workers={workers}
        workOrders={workOrders}
      />
    </div>
  );
}
