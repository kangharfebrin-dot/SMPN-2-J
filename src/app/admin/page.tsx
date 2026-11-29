import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminIndexPage() {
  const session = await getCurrentSession();
  if (session) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
