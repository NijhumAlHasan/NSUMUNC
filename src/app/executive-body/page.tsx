import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function ExecutiveBodyPage() {
  await connection();
  const { team, settings } = await getLiveSiteContent();
  const members = team.filter((m) => m.body_type === "executive" || !m.body_type);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            GOVERNING PANEL · {settings.team_tenure_label || "2026–2027"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">Executive Board</h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            The elected Executive Board leading North South University Model United Nations Club.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {members.map((m) => (
            <article
              key={m.id}
              className="liquid-glass rounded-xl overflow-hidden shadow-xs"
            >
              <div className="relative aspect-square bg-slate-100">
                {m.image ? (
                  <Image src={m.image} alt={m.name} fill className="object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-[#001433]">
                    {m.initial || m.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                  {m.role}
                </div>
                <h2 className="text-xl font-bold text-[#001433] mb-2">{m.name}</h2>
                {m.description && (
                  <p className="text-sm text-[#54595F] leading-relaxed">{m.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/sub-executive-body"
            className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
          >
            View Sub-Executive Board ⇢
          </Link>
        </div>
      </section>
    </div>
  );
}
