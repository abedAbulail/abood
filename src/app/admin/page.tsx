import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdmin } from "@/lib/auth";
import { Dashboard } from "@/components/dashboard";
export const metadata: Metadata = { title: "Private dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!await getAdmin()) redirect("/admin/login");
  return <Dashboard/>;
}
