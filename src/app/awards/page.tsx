import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function AwardsPage() {
  await connection();
  const { achievements } = await getLiveSiteContent();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      {/* Hall Of Fame / Awards Header */}
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            HALL OF FAME
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            Awards &amp; <span className="text-[#6EC1E4]">Delegations</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Celebrating award-winning NSUMUNC delegations and individual diplomatic honors across national and international circuits.
          </p>
        </div>
      </section>

      {/* Awards & Delegations */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16" id="awards">
        <div className="mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] block mb-1">
            RECOGNITION
          </span>
          <h2 className="text-3xl font-extrabold text-[#001433]">Awards &amp; Delegations</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {achievements.map((a) => (
            <article key={a.id} className="liquid-glass rounded-xl overflow-hidden">
              <div className="relative aspect-[16/10] bg-slate-100">
                {a.image ? (
                  <Image src={a.image} alt={a.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                    NSUMUNC Honor
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                  {a.conference}
                </div>
                <h3 className="text-xl font-bold text-[#001433] mb-1">{a.name}</h3>
                <p className="text-sm font-semibold text-[#54595F]">{a.award}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/gallery"
            className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
          >
            Browse Photo Gallery ⇢
          </Link>
        </div>
      </section>
    </div>
  );
}
