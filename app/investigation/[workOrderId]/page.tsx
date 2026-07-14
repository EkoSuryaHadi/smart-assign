import prisma from "@/lib/prisma";
import { AlertTriangle, ClipboardCheck, FileSearch, ShieldCheck, UserRoundCheck, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Makassar"
  }).format(new Date(value));
}

function statusClass(status: string) {
  if (["PASS", "CLOSED", "VERIFIED", "ACTIVE"].includes(status)) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (["OPEN", "HIGH", "CRITICAL", "INVESTIGATING", "BLOCKED"].includes(status)) return "bg-red-50 text-red-700 border-red-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export default async function InvestigationPage({ params }: { params: Promise<{ workOrderId: string }> }) {
  const resolvedParams = await params;
  const workOrderId = Number(resolvedParams.workOrderId);
  if (isNaN(workOrderId)) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12 text-center">
        <div className="rounded-3xl border bg-white p-8 shadow-sm max-w-md mx-auto">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h1 className="mt-4 text-2xl font-bold">ID Work Order Tidak Valid</h1>
          <p className="mt-2 text-slate-500">ID Work Order harus berupa angka.</p>
        </div>
      </main>
    );
  }

  // 1. Fetch work order with allocations & documents from SQLite DB
  const workOrder = await prisma.workOrder.findUnique({
    where: { id: workOrderId },
    include: {
      allocations: {
        include: {
          worker: true
        }
      },
      documents: {
        include: {
          document: true
        }
      }
    }
  });

  if (!workOrder) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12 text-center">
        <div className="rounded-3xl border bg-white p-8 shadow-sm max-w-md mx-auto">
          <AlertCircle className="h-12 w-12 text-amber-500 mx-auto" />
          <h1 className="mt-4 text-2xl font-bold">Work Order Tidak Ditemukan</h1>
          <p className="mt-2 text-slate-500">
            Work Order dengan ID {workOrderId} tidak terdaftar di database.
          </p>
        </div>
      </main>
    );
  }

  // 2. Fetch related snapshot, incident, and sign-offs
  const snapshot = await prisma.assignmentSnapshot.findFirst({
    where: { workOrderId: workOrder.id }
  });

  const incident = await prisma.incidentCase.findFirst({
    where: { workOrderId: workOrder.id },
    include: {
      impactedWorkers: {
        include: {
          worker: true
        }
      }
    }
  });

  const evidence = incident
    ? await prisma.incidentEvidence.findMany({
        where: { incidentCaseId: incident.id }
      })
    : [];

  const actions = incident
    ? await prisma.investigationAction.findMany({
        where: { incidentCaseId: incident.id }
      })
    : [];

  const signoffs = await prisma.workerSignoff.findMany({
    where: {
      allocation: {
        workOrderId: workOrder.id
      }
    },
    include: {
      allocation: {
        include: {
          worker: true
        }
      },
      document: true
    }
  });

  // 3. Parse JSON strings stored in DB
  const teamSnapshotParsed = snapshot?.teamSnapshot
    ? (JSON.parse(snapshot.teamSnapshot) as Array<{
        workerId: number;
        fullName: string;
        role: string;
        competencyScoreAtAssignment: number;
        statusAtAssignment: string;
      }>)
    : [];

  const witnessNamesParsed = incident?.witnessNames
    ? (JSON.parse(incident.witnessNames) as string[])
    : [];

  // 4. Construct chronological timeline
  const timeline: Array<{ time: Date | string; label: string; detail: string }> = [
    { time: workOrder.createdAt, label: "WO dibuat", detail: `${workOrder.woNumber} dibuat oleh ${workOrder.createdBy || "System"}` }
  ];

  if (workOrder.sentAt) {
    timeline.push({
      time: workOrder.sentAt,
      label: "Assignment dikirim",
      detail: `Smart Pairing Result: ${snapshot?.pairingResult || "PASS"}`
    });
  }

  // Add signoff events
  signoffs.forEach((s) => {
    if (s.signedAt) {
      timeline.push({
        time: s.signedAt,
        label: `Digital Handshake — ${s.document.docType}`,
        detail: `${s.allocation.worker.fullName} menandatangani ${s.document.title} (rev: ${s.document.revisionNo || "0"})`
      });
    }
  });

  // Add incident events
  if (incident) {
    timeline.push({
      time: incident.incidentAt,
      label: "Incident terjadi",
      detail: `${incident.incidentType} severity ${incident.severity}`
    });
    timeline.push({
      time: incident.reportedAt,
      label: "Incident dilaporkan",
      detail: incident.description
    });
  }

  // Add evidence upload events
  evidence.forEach((e) => {
    timeline.push({
      time: e.uploadedAt,
      label: `Evidence: ${e.evidenceType}`,
      detail: `${e.title} diunggah oleh ${e.uploadedBy}`
    });
  });

  // Sort timeline chronologically
  timeline.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-red-700">SmartAssign Evidence System</p>
          <h1 className="mt-2 text-3xl font-bold">Incident Investigation</h1>
          <p className="mt-2 text-slate-600">
            Data assignment, sign-off K3, evidence, dan action tracking untuk investigasi kecelakaan kerja.
          </p>
        </div>
        <div className={`rounded-full border px-4 py-2 text-sm font-bold ${statusClass(incident?.status ?? "NO INCIDENT")}`}>
          {incident ? incident.status : "NO INCIDENT"}
        </div>
      </div>

      {/* KPI Section */}
      <section className="mt-8 grid gap-4 md:grid-cols-4">
        {[
          [ClipboardCheck, "Work Order", workOrder.woNumber],
          [AlertTriangle, "Risk", workOrder.riskLevel],
          [UserRoundCheck, "Assigned Workers", String(workOrder.allocations.length)],
          [ShieldCheck, "Required Docs", String(workOrder.documents.length)]
        ].map(([Icon, label, value]) => {
          const IconComponent = Icon as typeof ClipboardCheck;
          return (
            <div key={String(label)} className="rounded-2xl border bg-white p-5 shadow-sm">
              <IconComponent className="h-5 w-5 text-slate-500" />
              <p className="mt-4 text-sm text-slate-500">{String(label)}</p>
              <p className="mt-1 text-xl font-bold">{String(value)}</p>
            </div>
          );
        })}
      </section>

      {/* Main Layout Grid */}
      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
        {/* Left Column - Snapshots & Timelines */}
        <div className="space-y-6">
          
          {/* Assignment Evidence Snapshot */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Assignment Evidence Snapshot</h2>
            <p className="mt-2 text-sm text-slate-600">
              Snapshot disimpan saat WO dikirim agar bukti tidak berubah walaupun skor kompetensi pekerja berubah di masa depan (Immutable Compliance).
            </p>
            
            {snapshot ? (
              <>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                    <p className="text-slate-500">Pekerjaan</p>
                    <p className="font-bold">{workOrder.taskName}</p>
                    <p className="mt-1 text-slate-600">{workOrder.assetLocation}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                    <p className="text-slate-500">Pairing Result</p>
                    <p className="font-bold text-indigo-700">{snapshot.pairingResult}</p>
                    <p className="mt-1 text-slate-600">Captured: {formatDateTime(snapshot.capturedAt)}</p>
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Pekerja</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Skor Saat Penugasan</th>
                        <th className="px-4 py-3">Status K3</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {teamSnapshotParsed.map((member) => (
                        <tr key={member.workerId}>
                          <td className="px-4 py-3 font-semibold">{member.fullName}</td>
                          <td className="px-4 py-3 text-xs font-bold text-slate-600">{member.role}</td>
                          <td className="px-4 py-3">{member.competencyScoreAtAssignment}%</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${statusClass(member.statusAtAssignment)}`}>
                              {member.statusAtAssignment}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 text-center border">
                Belum ada snapshot yang diambil. Work Order masih dalam status DRAFT.
              </div>
            )}
          </div>

          {/* Digital Sign-off Evidence */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Digital Sign-Off Evidence</h2>
            <p className="text-sm text-slate-500 mt-1">Bukti audit Digital Handshake dan persetujuan SOP/JSA.</p>
            
            {signoffs.length > 0 ? (
              <div className="mt-4 overflow-hidden rounded-2xl border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Pekerja</th>
                      <th className="px-4 py-3">Dokumen</th>
                      <th className="px-4 py-3">Signed At</th>
                      <th className="px-4 py-3">Device / IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {signoffs.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-semibold">{item.allocation.worker.fullName}</td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-slate-500">{item.document.docType}</span> — {item.document.revisionNo || "rev N/A"}
                        </td>
                        <td className="px-4 py-3">
                          {item.signedAt ? (
                            <span className="font-semibold text-emerald-700">{formatDateTime(item.signedAt)}</span>
                          ) : (
                            <span className="text-amber-600 font-medium">Belum sign-off</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {item.deviceInfo ? (
                            <div>
                              <p className="truncate max-w-[150px]">{item.deviceInfo}</p>
                              <p className="font-mono text-[10px] text-slate-400">{item.ipAddress}</p>
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 text-center bg-slate-50 border p-4 rounded-xl">
                Belum ada data sign-off untuk pekerjaan ini.
              </p>
            )}
          </div>

          {/* Investigation Timeline */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Investigation Timeline</h2>
            <div className="mt-4 space-y-3">
              {timeline.map((item, index) => (
                <div key={`${item.time}-${index}`} className="rounded-2xl border bg-slate-50 p-4 text-sm">
                  <p className="font-bold">
                    {formatDateTime(item.time)} — <span className="text-slate-800">{item.label}</span>
                  </p>
                  <p className="mt-1 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Incident Case & Actions */}
        <aside className="space-y-6">
          
          {/* Incident Case Detail */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-slate-600" />
              <h2 className="text-xl font-bold">Incident Case</h2>
            </div>
            {incident ? (
              <div className="mt-4 space-y-3 text-sm">
                <p><span className="font-semibold text-slate-600">Case No:</span> {incident.caseNumber}</p>
                <p>
                  <span className="font-semibold text-slate-600">Type:</span>{" "}
                  <span className="inline-block px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-800">
                    {incident.incidentType}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-slate-600">Severity:</span>{" "}
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${statusClass(incident.severity)}`}>
                    {incident.severity}
                  </span>
                </p>
                <p><span className="font-semibold text-slate-600">Incident At:</span> {formatDateTime(incident.incidentAt)}</p>
                <p><span className="font-semibold text-slate-600">Lokasi:</span> {incident.location}</p>
                
                <div className="rounded-2xl bg-red-50/50 border border-red-100 p-3 mt-2 text-slate-700">
                  <span className="font-bold text-xs text-red-800 uppercase block mb-1">Deskripsi</span>
                  {incident.description}
                </div>

                {/* Impacted Workers mapping */}
                {incident.impactedWorkers && incident.impactedWorkers.length > 0 && (
                  <div className="mt-2 border-t pt-3">
                    <span className="font-semibold text-slate-600 block mb-1">Pekerja Terdampak:</span>
                    <ul className="list-disc pl-5 space-y-1">
                      {incident.impactedWorkers.map((iw) => (
                        <li key={iw.id}>
                          <span className="font-bold">{iw.worker.fullName}</span> ({iw.worker.position})
                          {iw.impactNote && <p className="text-xs text-slate-500 italic mt-0.5">{iw.impactNote}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Witness list */}
                {witnessNamesParsed.length > 0 && (
                  <div className="mt-2 border-t pt-3">
                    <span className="font-semibold text-slate-600 block mb-1">Saksi Mata:</span>
                    <p className="text-slate-700">{witnessNamesParsed.join(", ")}</p>
                  </div>
                )}

                <div className="mt-3 border-t pt-3 space-y-2">
                  {incident.immediateCause && (
                    <p>
                      <span className="font-semibold text-slate-600 block">Immediate Cause:</span>
                      <span className="text-slate-700 text-xs">{incident.immediateCause}</span>
                    </p>
                  )}
                  {incident.rootCause && (
                    <p>
                      <span className="font-semibold text-slate-600 block">Root Cause:</span>
                      <span className="text-slate-700 text-xs">{incident.rootCause}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 text-center bg-slate-50 border p-4 rounded-xl">
                Belum ada incident case untuk WO ini.
              </p>
            )}
          </div>

          {/* Evidence Registry */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Evidence Registry</h2>
            
            {evidence.length > 0 ? (
              <div className="mt-4 space-y-3">
                {evidence.map((item) => (
                  <div key={item.id} className="rounded-2xl border p-4 text-sm hover:bg-slate-50 transition-colors">
                    <p className="font-bold text-slate-900">{item.title}</p>
                    <p className="mt-1 text-slate-500 text-xs">
                      <span className="font-bold uppercase">{item.evidenceType}</span> • {formatDateTime(item.uploadedAt)}
                    </p>
                    <p className="mt-1 text-slate-500 text-xs">Uploaded by: {item.uploadedBy}</p>
                    {item.notes && <p className="mt-2 text-slate-600 italic bg-slate-50 p-2 rounded-xl text-xs">{item.notes}</p>}
                    {item.fileHash && (
                      <p className="mt-2 rounded-xl bg-slate-100/50 p-2 font-mono text-[9px] text-slate-400 break-all">
                        HASH: {item.fileHash}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 text-center bg-slate-50 border p-4 rounded-xl">
                Belum ada file bukti yang terunggah.
              </p>
            )}
          </div>

          {/* Corrective & Preventive Action Tracker */}
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">Corrective / Preventive Actions</h2>
            
            {actions.length > 0 ? (
              <div className="mt-4 space-y-3">
                {actions.map((item) => (
                  <div key={item.id} className="rounded-2xl border p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                        {item.actionType}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-slate-700 font-medium leading-relaxed">{item.description}</p>
                    <div className="mt-2 border-t pt-2 text-[10px] text-slate-500 flex justify-between">
                      <p>PIC: <span className="font-semibold text-slate-700">{item.pic}</span></p>
                      <p>Due: <span className="font-semibold text-slate-700">{formatDateTime(item.dueDate).split(" ")[0]}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 text-center bg-slate-50 border p-4 rounded-xl">
                Belum ada tindakan CAPA yang didefinisikan.
              </p>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
