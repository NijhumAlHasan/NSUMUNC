import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

type Pathway = { tag: string; title: string; description: string; cta: string; href: string };

const DEFAULT_PATHWAYS: Pathway[] = [
  {
    tag: "NSU STUDENTS",
    title: "Club Member Recruitment",
    description:
      "Open to undergraduate students of North South University during fall and spring recruitment cycles. Includes access to MDP workshops and intra-campus Mini MUNs.",
    cta: "Apply via Contact Portal",
    href: "/contact",
  },
  {
    tag: "DELEGATES & INSTITUTIONS",
    title: "NSUIMUN Conference Registration",
    description:
      "Open to national and international university and high school delegates. Apply individually or as an institutional delegation.",
    cta: "Inquire for Delegate Slot",
    href: "/contact",
  },
  {
    tag: "PREPARATION",
    title: "Delegate Training & Resources",
    description:
      "Review Rules of Procedure, study guides, and past conference archives before your committee session begins.",
    cta: "Explore MDP Training",
    href: "/mdps",
  },
];

export default async function RegistrationPage() {
  await connection();
  const { settings } = await getLiveSiteContent();

  let pathways: Pathway[] = DEFAULT_PATHWAYS;
  try {
    if (settings.registration_pathways_json) {
      pathways = JSON.parse(settings.registration_pathways_json);
    }
  } catch {
    pathways = DEFAULT_PATHWAYS;
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.registration_header_tag || "PORTAL · DELEGATE & MEMBER ONBOARDING"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.registration_header_title || "Registration &"}{" "}
            <span className="text-[#6EC1E4]">
              {settings.registration_header_accent || "Admissions"}
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.registration_header_subtitle ||
              "Select your registration pathway below to join NSUMUNC or apply for upcoming conferences."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {pathways.map((p, idx) => (
            <div
              key={`${p.title}-${idx}`}
              className="liquid-glass rounded-xl p-8 flex flex-col justify-between shadow-xs"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
                  {p.tag}
                </span>
                <h2 className="text-xl font-extrabold text-[#001433] mb-3">{p.title}</h2>
                <p className="text-sm text-[#54595F] leading-relaxed mb-6">{p.description}</p>
              </div>
              <Link
                href={p.href || "/contact"}
                className="inline-block text-center px-5 py-2.5 rounded-md bg-[#09529E] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#001433] transition-colors"
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
