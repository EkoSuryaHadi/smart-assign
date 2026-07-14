import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ManagementLayoutClient from "@/components/ManagementLayoutClient";

export const dynamic = "force-dynamic";

export default async function ManagementLayout({
  children
}: {
  children: React.ReactNode;
}) {
  // 1. Authenticate session
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  // 2. Authorize admin roles only
  const ALLOWED_ROLES = ["SUPERVISOR", "HSE_OFFICER", "MANAGER", "AUDITOR"];
  if (!ALLOWED_ROLES.includes(session.role)) {
    redirect("/unauthorized");
  }

  return (
    <ManagementLayoutClient session={session}>
      {children}
    </ManagementLayoutClient>
  );
}
