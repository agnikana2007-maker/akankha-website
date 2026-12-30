import { redirect } from "next/navigation";
import { auth } from "@/auth";
import PlannerClient from "@/components/PlannerClient";

export default async function Planner() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <PlannerClient />;
}
