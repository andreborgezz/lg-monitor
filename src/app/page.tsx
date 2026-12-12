import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    redirect("/login");
  }

  return <DashboardClient />;
}
