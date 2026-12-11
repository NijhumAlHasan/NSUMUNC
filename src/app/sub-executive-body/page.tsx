import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { type TeamMember } from "@/lib/db";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function SubExecutiveBodyPage() {
  await connection();
  const { team } = await getLiveSiteContent();
  const subMembers = team.filter((m) => m.body_type === "sub_eb");

  const wings = new Map<string, TeamMember[]>();
  for (const m of subMembers) {
    const w = m.wing?.trim() || "Secretariat Operations";
    if (!wings.has(w)) wings.set(w, []);
    wings.get(w)!.push(m);
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            GOVERNING PANEL
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">Sub-Executive Board</h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Departmental directors and coordinators powering Delegate Affairs, Academics, Logistics, and Media.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-14">
        {Array.from(wings.entries()).map(([wingName, members]) => (
          <div key={wingName}>
            <div className="border-b border-slate-200 pb-3 mb-7">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                DEPARTMENT WING
              </span>
              <h2 className="text-2xl font-extrabold text-[#001433] mt-1">{wingName}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {members.map((m) => (
                <article
                  key={m.id}
                  className="liquid-glass rounded-xl p-6 flex items-start gap-4"
                >
                  <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#001433] text-white flex items-center justify-center font-bold flex-shrink-0">
                    {m.image ? (
                      <Image src={m.image} alt={m.name} fill className="object-cover" />
                    ) : (
                      m.initial || m.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                      {m.role}
                    </div>
                    <h3 className="text-lg font-bold text-[#001433] mb-1">{m.name}</h3>
                    {m.description && (
                      <p className="text-xs text-[#54595F] leading-relaxed">{m.description}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}

        <div className="text-center pt-4">
          <Link
            href="/executive-body"
            className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
          >
            View Executive Board ⇢
          </Link>
        </div>
      </section>
    </div>
  );
}
