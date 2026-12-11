import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

type MdpModule = { code: string; title: string; description: string };

const DEFAULT_MODULES: MdpModule[] = [
  {
    code: "MODULE 01",
    title: "Rules of Procedure & Diplomatic Protocol",
    description:
      "Master formal UN parliamentary procedure, points, motions, moderated and unmoderated caucuses, and speakers' list strategy.",
  },
  {
    code: "MODULE 02",
    title: "Foreign Policy Research & Position Papers",
    description:
      "Learn structured country-policy analysis, treaty referencing, and concise academic position paper drafting.",
  },
  {
    code: "MODULE 03",
    title: "Draft Resolutions & Bloc Negotiation",
    description:
      "Build consensus across diverse blocs, structure operative clauses, and defend amendments under formal questioning.",
  },
  {
    code: "MODULE 04",
    title: "Crisis Simulations & Rapid Directives",
    description:
      "Respond to real-time geopolitical developments with strategic directives, cabinet coordination, and persuasive floor speeches.",
  },
];

export default async function MdpsPage() {
  await connection();
  const { settings } = await getLiveSiteContent();

  let modules: MdpModule[] = DEFAULT_MODULES;
  try {
    if (settings.mdps_modules_json) {
      modules = JSON.parse(settings.mdps_modules_json);
    }
  } catch {
    modules = DEFAULT_MODULES;
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.mdps_header_tag || "SKILL DEVELOPMENT & TRAINING"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.mdps_header_title || "Member Development"}{" "}
            <span className="text-[#6EC1E4]">{settings.mdps_header_accent || "Program"}</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.mdps_header_subtitle ||
              "Transforming new members into confident delegates through structured training drills and workshops."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {modules.map((m, idx) => (
            <div
              key={`${m.code}-${idx}`}
              className="liquid-glass rounded-xl p-8 shadow-xs"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
                {m.code}
              </span>
              <h2 className="text-xl font-extrabold text-[#001433] mb-3">{m.title}</h2>
              <p className="text-sm text-[#54595F] leading-relaxed">{m.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/registration"
            className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
          >
            Join Next Training Cycle ⇢
          </Link>
        </div>
      </section>
    </div>
  );
}
