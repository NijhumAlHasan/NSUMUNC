import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function TeamPage() {
  await connection();
  const { team, settings } = await getLiveSiteContent();
  const eb = team.filter((m) => m.body_type === "executive" || !m.body_type);
  const subEb = team.filter((m) => m.body_type === "sub_eb");

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.team_header_tag || "GOVERNING PANEL"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.team_header_title || "Executive &"} {settings.team_header_accent || "Sub-Executive Board"}
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Meet the Executive Board and Sub-Executive Board steering NSUMUNC.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-16">
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">Executive Board</h2>
            <Link href="/executive-body" className="text-sm font-bold text-[#09529E] hover:underline">
              Dedicated View ⇢
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {eb.map((m) => (
              <div key={m.id} className="liquid-glass rounded-xl overflow-hidden">
                <div className="relative aspect-square bg-slate-100">
                  {m.image ? (
                    <Image src={m.image} alt={m.name} fill className="object-cover object-top" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-[#001433]">
                      {m.initial || m.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                    {m.role}
                  </div>
                  <div className="text-lg font-bold text-[#001433]">{m.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {subEb.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                Sub-Executive Board
              </h2>
              <Link href="/sub-executive-body" className="text-sm font-bold text-[#09529E] hover:underline">
                View by Wing ⇢
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {subEb.map((m) => (
                <div key={m.id} className="liquid-glass rounded-xl p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                    {m.role}
                  </div>
                  <div className="text-base font-bold text-[#001433]">{m.name}</div>
                  {m.wing && <div className="text-xs text-[#54595F] mt-1">{m.wing}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
