import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { notifyIncidentHigh } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const session = await requireRole(["HSE_OFFICER", "SUPERVISOR"]);
    const payload = await request.json();
    const {
      workOrderId,
      incidentType,
      severity,
      incidentAt,
      location,
      description,
      impactedWorkerIds,
      witnessNames,
      immediateCause,
      rootCause
    } = payload;

    if (!workOrderId || !incidentType || !severity || !incidentAt || !location || !description) {
      return NextResponse.json(
        { error: "Missing required incident fields." },
        { status: 400 }
      );
    }

    const woId = Number(workOrderId);
    if (isNaN(woId)) {
      return NextResponse.json({ error: "Invalid Work Order ID." }, { status: 400 });
    }

    // 1. Create Incident Case in a transaction; derive caseNumber from row id to avoid races
    const actorId = session.email || String(session.id);
    const newIncidentCase = await prisma.$transaction(async (tx) => {
      const caseRecord = await tx.incidentCase.create({
        data: {
          caseNumber: `INC-2026-TMP-${Date.now()}`,
          workOrderId: woId,
          incidentType,
          severity,
          status: "OPEN",
          incidentAt: new Date(incidentAt),
          location,
          description,
          witnessNames: witnessNames ? JSON.stringify(witnessNames) : null,
          immediateCause,
          rootCause,
          createdBy: actorId
        }
      });

      const caseNumber = `INC-2026-${String(caseRecord.id).padStart(4, "0")}`;
      await tx.incidentCase.update({ where: { id: caseRecord.id }, data: { caseNumber } });
      caseRecord.caseNumber = caseNumber;

      // Create impacted workers mapping
      if (impactedWorkerIds && impactedWorkerIds.length > 0) {
        await tx.incidentImpactedWorker.createMany({
          data: impactedWorkerIds.map((workerId: number) => ({
            incidentCaseId: caseRecord.id,
            workerId,
            impactNote: "Impacted in work order incident."
          }))
        });
      }

      // Log Audit Event
      await tx.auditLog.create({
        data: {
          eventType: "INCIDENT_REPORTED",
          actorType: session.role,
          actorId,
          workOrderId: woId,
          payload: JSON.stringify({
            caseNumber: caseRecord.caseNumber,
            incidentType,
            severity
          })
        }
      });

      return caseRecord;
    });

    // Fire-and-forget: create high-priority notifications for HSE + Managers
    notifyIncidentHigh({
      caseNumber: newIncidentCase.caseNumber,
      incidentType: newIncidentCase.incidentType,
      severity: newIncidentCase.severity,
      location: newIncidentCase.location,
      id: newIncidentCase.id,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Incident case successfully reported and saved.",
      data: newIncidentCase
    });
  } catch (error) {
    const authResp = authErrorResponse(error);
    if (authResp) return authResp;
    console.error("Error creating incident:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
