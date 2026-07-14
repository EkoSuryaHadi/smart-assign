import prisma from "@/lib/prisma";
import LoginClient from "@/components/LoginClient";
import type { WorkerStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  // Fetch active workers to populate the login selector dropdown
  const dbWorkers = await prisma.worker.findMany({
    where: { isActive: true },
    orderBy: { fullName: "asc" }
  });

  const workers = dbWorkers.map((w) => ({
    id: w.id,
    fullName: w.fullName,
    position: w.position,
    competencyScore: w.competencyScore,
    status: w.status as WorkerStatus
  }));

  return <LoginClient workers={workers} />;
}
