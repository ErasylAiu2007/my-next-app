import type { ReactNode } from "react";
import { requireRole } from "../../lib/auth";
import { db } from "../../lib/db";
import { AdminShell } from "../_components/admin-shell";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("admin");
  const pendingReports = await db.report.count({ where: { status: "pending" } });
  return <AdminShell user={{ name: user.name, email: user.email }} pendingReports={pendingReports}>{children}</AdminShell>;
}
