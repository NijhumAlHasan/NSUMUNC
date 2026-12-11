import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";

export const instant = false;

type PastBoard = {
  tenure: string;
  summary: string;
  members: string[];
};

const DEFAULT_PAST_BOARDS: PastBoard[] = [
  {
    tenure: "2025–2026",
    summary: "Executive Board leading NSUMUNC through national circuits and Eastern MUN 2026.",
    members: ["President: [Name]", "Vice-President: [Name]", "General Secretary: [Name]"],
  },
  {
    tenure: "2024–2025",
    summary: "Executive Board organizing intra-university simulations and delegate workshops.",
    members: ["President: [Name]", "Vice-President: [Name]", "General Secretary: [Name]"],
  },
];

export default async function LegacyPage() {
  await connection();
  const { achievements, settings } = await getLiveSiteContent();

  let pastBoards: PastBoard[] = DEFAULT_PAST_BOARDS;
  try {
    if (settings.past_boards_json) {
      pastBoards = JSON.parse(settings.past_boards_json);
    }
  } catch {
    pastBoards = DEFAULT_PAST_BOARDS;
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      {/* Hall Of Fame Header */}
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {settings.legacy_header_tag || "HALL OF FAME"}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            {settings.legacy_header_title || "Hall Of Fame &"}{" "}
            <span className="text-[#6EC1E4]">{settings.legacy_header_accent || "Past Boards"}</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {settings.legacy_header_subtitle ||
              "Honoring past Executive Boards, alumni leaders, and award-winning NSUMUNC delegations."}
          </p>
        </div>
      </section>

      {/* Past Boards (Legacy) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-slate-200" id="past-boards">
        <div className="mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] block mb-1">
            PAST LEGACY
          </span>
          <h2 className="text-3xl font-extrabold text-[#001433]">Past Executive Boards</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {pastBoards.map((board, idx) => (
            <article key={`${board.tenure}-${idx}`} className="liquid-glass rounded-xl p-7">
              <div className="text-xs font-bold uppercase tracking-wider text-[#09529E] mb-1">
                TENURE
              </div>
              <h3 className="text-2xl font-extrabold text-[#001433] mb-2">{board.tenure}</h3>
              {board.summary && (
                <p className="text-sm text-[#54595F] leading-relaxed mb-4">{board.summary}</p>
              )}
              <ul className="space-y-1.5 pt-3 border-t border-slate-200 text-xs font-semibold text-[#001433]">
                {board.members.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </article>
          ))}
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
            <article
              key={a.id}
              className="liquid-glass rounded-xl overflow-hidden"
            >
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
