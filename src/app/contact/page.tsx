import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import ContactFormClient from "@/components/ContactFormClient";

export const instant = false;

export default async function ContactPage() {
  await connection();
  const { settings, contactSubjects } = await getLiveSiteContent();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.contact_header_tag || "GET IN TOUCH"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.contact_header_title || "Contact"}{" "}
            <span className="text-[#6EC1E4]">{settings.contact_header_accent || "NSUMUNC"}</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.contact_header_subtitle ||
              "Reach out to the Secretariat for delegate registrations, sponsorships, or club inquiries."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 liquid-glass rounded-xl p-8 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-1">
                SECRETARIAT DESK
              </span>
              <h2 className="text-2xl font-extrabold text-[#001433]">Direct Contact</h2>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <div className="text-xs font-bold uppercase text-slate-400">Email</div>
                <a
                  href={`mailto:${settings.club_email || "nsumunc@northsouth.edu"}`}
                  className="font-semibold text-[#09529E] hover:underline"
                >
                  {settings.club_email || "nsumunc@northsouth.edu"}
                </a>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-slate-400">Location</div>
                <div className="text-[#54595F]">
                  {settings.club_location || "Plot 15, Block B, Bashundhara R/A, Dhaka 1229"}
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={settings.club_facebook || "https://facebook.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-md border border-slate-200 text-xs font-bold text-[#001433] hover:border-[#09529E]"
                >
                  Facebook
                </a>
                <a
                  href={settings.club_instagram || "https://instagram.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-md border border-slate-200 text-xs font-bold text-[#001433] hover:border-[#09529E]"
                >
                  Instagram
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 liquid-glass rounded-xl p-8">
            <h2 className="text-2xl font-extrabold text-[#001433] mb-6">Send a Message</h2>
            <ContactFormClient subjects={contactSubjects} />
          </div>
        </div>
      </section>
    </div>
  );
}
