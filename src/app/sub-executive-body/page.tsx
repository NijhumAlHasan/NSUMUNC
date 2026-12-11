import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import ExecutiveAccordionShowcase from "@/components/ExecutiveAccordionShowcase";

export const instant = false;

export default async function SubExecutiveBodyPage() {
  await connection();
  const { team, settings } = await getLiveSiteContent();
  const subMembers = team.filter((m) => m.body_type === "sub_eb");

  return (
    <ExecutiveAccordionShowcase
      kicker={`GOVERNING PANEL · ${settings.team_tenure_label || "2026–2027"}`}
      title="Sub-Executive Board"
      subtitle="Departmental directors and coordinators powering Delegate Affairs, Academics, Logistics, and Media."
      members={subMembers}
      groupByWing
      footerLink={{ label: "← Back to Executive Board", href: "/executive-body" }}
    />
  );
}
