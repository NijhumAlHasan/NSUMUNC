import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function AboutPage() {
  await connection();
  const { settings, values, founder } = await getLiveSiteContent();

  return (
    <div className="min-h-screen bg-white text-[#1B1C1E] pt-[70px]">
      {/* Page Banner */}
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.about_header_tag || "OUR IDENTITY & MISSION"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.about_header_title || "About"}{" "}
            <span className="text-[#6EC1E4]">{settings.about_header_accent || "NSUMUNC"}</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.about_header_subtitle ||
              "Cultivating future diplomats, leaders, and global citizens at North South University since 2012."}
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="liquid-glass rounded-xl p-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
              OUR MISSION
            </span>
            <h2 className="text-2xl font-extrabold text-[#001433] mb-3">
              Diplomatic Excellence
            </h2>
            <p className="text-sm sm:text-base text-[#54595F] leading-relaxed">
              {settings.mission_text ||
                "To empower university students with the art of public speaking, parliamentary procedure, and multilateral policy research."}
            </p>
          </div>
          <div className="liquid-glass rounded-xl p-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
              OUR VISION
            </span>
            <h2 className="text-2xl font-extrabold text-[#001433] mb-3">
              Global Leadership
            </h2>
            <p className="text-sm sm:text-base text-[#54595F] leading-relaxed">
              {settings.vision_text ||
                "To establish North South University as Bangladesh's foremost collegiate hub for international affairs and Model United Nations."}
            </p>
          </div>
        </div>
      </section>

      {/* Founder / Leadership Note */}
      <section className="py-16 bg-[#F7F8FA] border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="liquid-glass rounded-xl p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {founder.image && (
              <div className="md:col-span-4">
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-slate-200">
                  <Image src={founder.image} alt={founder.name} fill className="object-cover object-top" />
                </div>
              </div>
            )}
            <div className={founder.image ? "md:col-span-8" : "md:col-span-12"}>
              <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
                {founder.title || "FOUNDING LEGACY"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433] mb-4">
                {founder.name}
              </h2>
              <blockquote className="text-base sm:text-lg text-[#54595F] italic leading-relaxed border-l-4 border-[#09529E] pl-5 mb-4">
                &ldquo;{founder.motto}&rdquo;
              </blockquote>
              {founder.bio && (
                <p className="text-sm text-[#54595F] leading-relaxed">{founder.bio}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] block mb-2">
              PILLARS
            </span>
            <h2 className="text-3xl font-extrabold text-[#001433]">Core Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div key={i} className="liquid-glass rounded-xl p-6">
                <h3 className="text-lg font-bold text-[#001433] mb-2">{v.title}</h3>
                <p className="text-sm text-[#54595F] leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/registration"
              className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
            >
              Join NSUMUNC
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
