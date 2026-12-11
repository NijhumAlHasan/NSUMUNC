import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import ExecutiveAccordionShowcase from "@/components/ExecutiveAccordionShowcase";

export const instant = false;

export default async function ExecutiveBodyPage() {
  await connection();
  const { team, settings } = await getLiveSiteContent();
  const members = team.filter((m) => m.body_type === "executive" || !m.body_type);

  return (
    <ExecutiveAccordionShowcase
      kicker={`GOVERNING PANEL · ${settings.team_tenure_label || "2026–2027"}`}
      title="Executive Board"
      subtitle="The elected Executive Board leading North South University Model United Nations Club."
      members={members}
      footerLink={{ label: "View Sub-Executive Board ⇢", href: "/sub-executive-body" }}
    />
  );
}
