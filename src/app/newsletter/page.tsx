import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function NewsletterPage() {
  await connection();
  const { settings, announcements } = await getLiveSiteContent();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.newsletter_header_tag || "PUBLICATIONS & DISPATCHES"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.newsletter_header_title || "NSUMUNC Newsletter"}
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.newsletter_header_subtitle ||
              "Official club bulletins, conference dispatches, delegate spotlights, and diplomatic commentary from North South University Model United Nations Club."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {announcements.map((item) => (
            <article
              key={item.id}
              className="liquid-glass rounded-xl p-6 flex flex-col justify-between shadow-xs"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#09529E] mb-2">
                  {item.category}
                </span>
                <h2 className="text-xl font-bold text-[#001433] mb-2">{item.title}</h2>
                <p className="text-sm text-[#54595F] leading-relaxed">{item.body}</p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 text-xs text-slate-400">
                Published {new Date(item.created_at).toLocaleDateString()}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/contact"
            className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#001433] transition-colors"
          >
            Contact Editorial Team
          </Link>
        </div>
      </section>
    </div>
  );
}
