import Image from "next/image";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

export default async function FacultyAdvisorPage() {
  await connection();
  const { facultyAdvisor, settings } = await getLiveSiteContent();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.faculty_header_tag || "FACULTY LEADERSHIP"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.faculty_header_title || "Faculty"} {settings.faculty_header_accent || "Advisor"}
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Academic mentorship and institutional guidance supporting North South University Model United Nations Club.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        {/* Current Advisor Profile (NSU MUN 2-column split) */}
        <div className="liquid-glass rounded-xl p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-slate-100 border border-slate-200 mb-4">
              {facultyAdvisor.image ? (
                <Image
                  src={facultyAdvisor.image}
                  alt={facultyAdvisor.name}
                  fill
                  className="object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-[#001433]">
                  {facultyAdvisor.name.charAt(0)}
                </div>
              )}
            </div>
            <h2 className="text-xl font-extrabold text-[#001433]">{facultyAdvisor.name}</h2>
            <p className="text-xs font-bold uppercase tracking-wider text-[#09529E] mt-1">
              {facultyAdvisor.title}
            </p>
            {facultyAdvisor.department && (
              <p className="text-xs text-[#54595F] mt-1">{facultyAdvisor.department}</p>
            )}
          </div>

          <div className="md:col-span-8 space-y-6" id="voices">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
                LEADERSHIP VOICES
              </span>
              <h3 className="text-2xl font-extrabold text-[#001433] mb-3">
                Message from the Faculty Advisor
              </h3>
              <blockquote className="text-base text-[#54595F] italic leading-relaxed border-l-4 border-[#09529E] pl-5">
                &ldquo;{facultyAdvisor.quote}&rdquo;
              </blockquote>
            </div>

            {facultyAdvisor.message && facultyAdvisor.message.length > 0 && (
              <div className="space-y-4">
                {facultyAdvisor.message.map((para, i) => (
                  <p key={i} className="text-sm sm:text-base text-[#54595F] leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Previous Advisors */}
        {facultyAdvisor.pastAdvisors && facultyAdvisor.pastAdvisors.length > 0 && (
          <div className="liquid-glass rounded-xl p-8" id="previous">
            <span className="text-xs font-bold uppercase tracking-wider text-[#09529E] block mb-2">
              PAST MENTORS
            </span>
            <h2 className="text-2xl font-extrabold text-[#001433] mb-6">Previous Advisors</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {facultyAdvisor.pastAdvisors.map((pa, idx) => (
                <div key={idx} className="bg-[#F7F8FA] border border-slate-200 rounded-lg p-4">
                  <div className="font-bold text-[#001433]">{pa.name}</div>
                  <div className="text-xs text-[#09529E] font-semibold mt-0.5">{pa.role}</div>
                  {pa.dept && <div className="text-xs text-[#54595F] mt-1">{pa.dept}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
