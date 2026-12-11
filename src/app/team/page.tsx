import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import ExecutiveAccordionShowcase from "@/components/ExecutiveAccordionShowcase";

export const instant = false;

export default async function TeamPage() {
  await connection();
  const { team, settings } = await getLiveSiteContent();
  const eb = team.filter((m) => m.body_type === "executive" || !m.body_type);
  const subEb = team.filter((m) => m.body_type === "sub_eb");

  return (
    <div>
      <ExecutiveAccordionShowcase
        kicker={`${settings.team_header_tag || "GOVERNING PANEL"} · ${settings.team_tenure_label || "2026–2027"}`}
        title={`${settings.team_header_title || "Executive"} ${settings.team_header_accent || "Board"}`}
        subtitle="Meet the Executive Board steering North South University Model United Nations Club."
        members={eb}
        footerLink={{ label: "Dedicated Executive Board View ⇢", href: "/executive-body" }}
      />

      {subEb.length > 0 && (
        <div className="border-t border-white/10">
          <ExecutiveAccordionShowcase
            embedded
            kicker="DEPARTMENTAL LEADERSHIP"
            title="Sub-Executive Board"
            subtitle="Directors and coordinators across Delegate Affairs, Academics, Logistics, and Media."
            members={subEb}
            groupByWing
            footerLink={{ label: "View Sub-Executive Board ⇢", href: "/sub-executive-body" }}
          />
        </div>
      )}
    </div>
  );
}
