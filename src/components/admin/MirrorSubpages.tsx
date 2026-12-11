"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type FacultyAdvisorData, defaultFacultyAdvisor } from "@/lib/advisor";
import type {
  Announcement,
  DbEvent,
  TeamMember,
  DbAchievement,
  DbGalleryItem,
  ContactMessage,
  NewsletterSubscriber,
} from "@/lib/db";

const INPUT_CLS =
  "w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white";
const LABEL_CLS =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5";

function safeJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type MirrorPageId =
  | "home"
  | "about"
  | "events"
  | "team"
  | "faculty"
  | "legacy"
  | "awards"
  | "gallery"
  | "mdps"
  | "registration"
  | "newsletter"
  | "contact";

export default function MirrorSubpages({
  activePage,
  settings,
  onSaveSubset,
  notify,
  events,
  setEvents,
  team,
  setTeam,
  achievements,
  setAchievements,
  gallery,
  setGallery,
  announcements,
  setAnnouncements,
  messages,
  setMessages,
  subscribers,
  uploadAsset,
}: {
  activePage: Exclude<MirrorPageId, "home">;
  settings: Record<string, string>;
  onSaveSubset: (updates: Record<string, string>, msg?: string) => Promise<void>;
  notify: (text: string, type?: "ok" | "err") => void;
  events: DbEvent[];
  setEvents: React.Dispatch<React.SetStateAction<DbEvent[]>>;
  team: TeamMember[];
  setTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  achievements: DbAchievement[];
  setAchievements: React.Dispatch<React.SetStateAction<DbAchievement[]>>;
  gallery: DbGalleryItem[];
  setGallery: React.Dispatch<React.SetStateAction<DbGalleryItem[]>>;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  messages: ContactMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ContactMessage[]>>;
  subscribers: NewsletterSubscriber[];
  uploadAsset: (file: File) => Promise<string | null>;
}) {
  const router = useRouter();
  const [modal, setModal] = useState<string | null>(null);

  // Header editor state
  const [hdrDraft, setHdrDraft] = useState<Record<string, string>>({});

  // About states
  const values = safeJson<{ title: string; icon?: string; description: string }[]>(
    settings.values_json,
    []
  );
  const founder = safeJson<{ name: string; title: string; motto: string; bio: string; image?: string }>(
    settings.founder_json,
    { name: "Founding Legacy", title: "NSUMUNC", motto: "", bio: "", image: "" }
  );
  const [missionDraft, setMissionDraft] = useState({
    mission_text: settings.mission_text || "",
    vision_text: settings.vision_text || "",
  });
  const [founderDraft, setFounderDraft] = useState(founder);
  const [valuesDraft, setValuesDraft] = useState(values);

  // Event modal state
  const [evDraft, setEvDraft] = useState<Partial<DbEvent>>({});

  // Team modal state
  const [teamDraft, setTeamDraft] = useState<Partial<TeamMember>>({});

  // Faculty Advisor state
  const advisor = safeJson<FacultyAdvisorData>(settings.faculty_advisor_json, defaultFacultyAdvisor);
  const [advDraft, setAdvDraft] = useState<FacultyAdvisorData>(advisor);

  // Achievement modal state
  const [achDraft, setAchDraft] = useState<Partial<DbAchievement>>({});

  // Past Boards (Legacy) state
  const [teamFilter, setTeamFilter] = useState<"all" | "executive" | "sub_eb">("all");
  const pastBoards = safeJson<{ tenure: string; summary: string; members: string[] }[]>(
    settings.past_boards_json,
    []
  );
  const [boardsDraft, setBoardsDraft] = useState(pastBoards);

  // Gallery modal state
  const [galDraft, setGalDraft] = useState<Partial<DbGalleryItem>>({});

  // MDPs state
  const mdps = safeJson<{ code: string; title: string; description: string }[]>(
    settings.mdps_modules_json,
    []
  );
  const [mdpsDraft, setMdpsDraft] = useState(mdps);

  // Registration pathways state
  const pathways = safeJson<{ tag: string; title: string; description: string; cta: string; href: string }[]>(
    settings.registration_pathways_json,
    []
  );
  const [pathDraft, setPathDraft] = useState(pathways);

  // Announcement state
  const [annDraft, setAnnDraft] = useState<Partial<Announcement>>({});

  // Contact info state
  const [contactDraft, setContactDraft] = useState({
    club_email: settings.club_email || "nsumunc@northsouth.edu",
    club_location: settings.club_location || "",
    club_facebook: settings.club_facebook || "",
    club_instagram: settings.club_instagram || "",
  });

  function openHeaderEditor(prefix: string, extraKeys: string[] = []) {
    const keys = [`${prefix}_tag`, `${prefix}_title`, `${prefix}_accent`, `${prefix}_subtitle`, ...extraKeys];
    const obj: Record<string, string> = {};
    for (const k of keys) obj[k] = settings[k] || "";
    setHdrDraft(obj);
    setModal(`header:${prefix}`);
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
      {/* ══════════════════════════════════════════════════════════════
          1. ABOUT PAGE MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "about" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <button
              type="button"
              onClick={() => openHeaderEditor("about_header")}
              className="absolute top-4 right-4 px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
            >
              Edit Banner
            </button>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.about_header_tag || "OUR IDENTITY & MISSION"}
            </span>
            <h1 className="text-4xl font-extrabold mb-3">
              {settings.about_header_title || "About"}{" "}
              <span className="text-[#6EC1E4]">{settings.about_header_accent || "NSUMUNC"}</span>
            </h1>
            <p className="text-sm text-white/80 max-w-2xl mx-auto">
              {settings.about_header_subtitle || "Cultivating future diplomats at North South University since 2012."}
            </p>
          </section>

          <section className="py-14 px-6 sm:px-10 bg-white border-b border-slate-200">
            <div className="max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-extrabold text-[#001433]">Mission &amp; Vision</h2>
                <button
                  type="button"
                  onClick={() => {
                    setMissionDraft({
                      mission_text: settings.mission_text || "",
                      vision_text: settings.vision_text || "",
                    });
                    setModal("aboutMission");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
                >
                  Edit Mission &amp; Vision
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-6">
                  <span className="text-xs font-bold uppercase text-[#09529E]">OUR MISSION</span>
                  <p className="text-sm text-[#54595F] mt-2">{settings.mission_text}</p>
                </div>
                <div className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-6">
                  <span className="text-xs font-bold uppercase text-[#09529E]">OUR VISION</span>
                  <p className="text-sm text-[#54595F] mt-2">{settings.vision_text}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="py-14 px-6 sm:px-10 bg-[#F7F8FA] border-b border-slate-200">
            <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-xl p-8 relative">
              <button
                type="button"
                onClick={() => {
                  setFounderDraft(founder);
                  setModal("aboutFounder");
                }}
                className="absolute top-4 right-4 px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Founder / Legacy
              </button>
              <span className="text-xs font-bold uppercase text-[#09529E]">{founder.title}</span>
              <h2 className="text-2xl font-extrabold text-[#001433] mt-1 mb-3">{founder.name}</h2>
              <blockquote className="text-base italic text-[#54595F] border-l-4 border-[#09529E] pl-4 mb-3">
                &ldquo;{founder.motto}&rdquo;
              </blockquote>
              <p className="text-sm text-[#54595F]">{founder.bio}</p>
            </div>
          </section>

          <section className="py-14 px-6 sm:px-10 bg-white">
            <div className="max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-extrabold text-[#001433]">Core Values</h2>
                <button
                  type="button"
                  onClick={() => {
                    setValuesDraft(values);
                    setModal("aboutValues");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
                >
                  Edit Core Values
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {values.map((v, i) => (
                  <div key={i} className="relative bg-[#F7F8FA] border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#001433] mb-1 pr-6">{v.title}</h3>
                      <p className="text-xs text-[#54595F]">{v.description}</p>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={async () => {
                          const next = values.filter((_, idx) => idx !== i);
                          setValuesDraft(next);
                          await onSaveSubset({ values_json: JSON.stringify(next) }, "Core value deleted.");
                        }}
                        className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          2. EVENTS PAGE MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "events" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("events_header")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setEvDraft({ year: "2026", title: "", short_title: "", theme: "", date_label: "", description: "", image: "/emun-team.jpg", type: "conference", status: "upcoming" });
                  setModal("event");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                + Add Event
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.events_header_tag || "CONFERENCES & WORKSHOPS"}
            </span>
            <h1 className="text-4xl font-extrabold mb-3">
              {settings.events_header_title || "Our"} {settings.events_header_accent || "Events"}
            </h1>
            <p className="text-sm text-white/80 max-w-2xl mx-auto">
              {settings.events_header_subtitle}
            </p>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA] space-y-6">
            {events.map((ev, idx) => (
              <div key={ev.id} className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs">
                <div className={`lg:col-span-6 relative min-h-[220px] bg-slate-100 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                  {ev.image && <Image src={ev.image} alt={ev.title} fill className="object-cover" />}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#001433]/85 text-white text-xs font-extrabold">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className={`lg:col-span-6 p-7 flex flex-col justify-between ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                  <div>
                    <div className="text-xs font-bold uppercase text-[#09529E] mb-1">
                      {ev.year} · {ev.theme || ev.type}
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#001433] mb-2">{ev.title}</h2>
                    <p className="text-sm text-[#54595F] mb-4">{ev.description}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#54595F]">{ev.date_label}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEvDraft(ev);
                          setModal("event");
                        }}
                        className="px-4 py-1.5 rounded bg-[#09529E] text-white text-xs font-bold cursor-pointer"
                      >
                        Edit Event
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/events/${ev.id}`, { method: "DELETE" });
                          setEvents(events.filter((x) => x.id !== ev.id));
                          notify("Event deleted.");
                          router.refresh();
                        }}
                        className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          3. TEAM & EXECUTIVE BOARD MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "team" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("team_header", ["team_tenure_label"])}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeamDraft({ role: "", name: "", description: "", body_type: "executive", wing: "" });
                  setModal("team");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                + Add Member
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.team_header_tag || "GOVERNING PANEL"} · {settings.team_tenure_label || "2026–2027"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.team_header_title || "Executive &"} {settings.team_header_accent || "Sub-Executive Board"}
            </h1>
          </section>

          <section className="nsu-executive-stage py-12 px-6">
            <div className="relative z-10 max-w-6xl mx-auto">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                {(
                  [
                    { id: "all", label: `All (${team.length})` },
                    {
                      id: "executive",
                      label: `Executive Board (${team.filter((m) => m.body_type !== "sub_eb").length})`,
                    },
                    {
                      id: "sub_eb",
                      label: `Sub-Executive Board (${team.filter((m) => m.body_type === "sub_eb").length})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTeamFilter(f.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      teamFilter === f.id
                        ? "bg-[#218CED] text-white shadow-md"
                        : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {team
                  .filter((m) =>
                    teamFilter === "all"
                      ? true
                      : teamFilter === "sub_eb"
                        ? m.body_type === "sub_eb"
                        : m.body_type !== "sub_eb"
                  )
                  .map((m) => (
                  <div
                    key={m.id}
                    className="relative h-[360px] rounded-xl overflow-hidden border border-white/10 bg-[#0d1d3a] shadow-lg group"
                  >
                    {m.image ? (
                      <Image
                        src={m.image}
                        alt={m.name}
                        fill
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#0F2752] to-[#07142B] text-3xl font-extrabold text-white/85">
                        {m.initial || m.name.charAt(0)}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030916]/95 via-[#030916]/30 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#09529E]/90 text-white backdrop-blur-sm">
                        {m.body_type === "sub_eb" ? `Sub-EB` : "EB"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTeamDraft(m);
                            setModal("team");
                          }}
                          className="px-2.5 py-1 rounded bg-[#09529E] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/team/${m.id}`, { method: "DELETE" });
                            setTeam(team.filter((x) => x.id !== m.id));
                            notify("Member deleted.");
                            router.refresh();
                          }}
                          className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-4 text-center z-10">
                      <div className="text-base font-bold text-white leading-tight">{m.name}</div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6EC1E4] mt-1">
                        {m.role}
                      </div>
                      {m.wing && (
                        <div className="text-[10px] text-white/65 mt-0.5 truncate">{m.wing}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          4. FACULTY ADVISOR MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "faculty" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <button
              type="button"
              onClick={() => openHeaderEditor("faculty_header")}
              className="absolute top-4 right-4 px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
            >
              Edit Banner
            </button>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.faculty_header_tag || "FACULTY LEADERSHIP"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.faculty_header_title || "Faculty"} {settings.faculty_header_accent || "Advisor"}
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-xl p-8 relative grid grid-cols-1 md:grid-cols-12 gap-8">
              <button
                type="button"
                onClick={() => {
                  setAdvDraft(advisor);
                  setModal("advisor");
                }}
                className="absolute top-4 right-4 px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Advisor Profile
              </button>
              <div className="md:col-span-4">
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-slate-100 border border-slate-200 mb-3">
                  {advisor.image ? (
                    <Image src={advisor.image} alt={advisor.name} fill className="object-cover object-top" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold">{advisor.name.charAt(0)}</div>
                  )}
                </div>
                <div className="font-bold text-lg text-[#001433]">{advisor.name}</div>
                <div className="text-xs font-bold uppercase text-[#09529E]">{advisor.title}</div>
                <div className="text-xs text-[#54595F] mt-1">{advisor.department}</div>
              </div>
              <div className="md:col-span-8 space-y-4">
                <blockquote className="text-base italic text-[#54595F] border-l-4 border-[#09529E] pl-4">
                  &ldquo;{advisor.quote}&rdquo;
                </blockquote>
                {advisor.message.map((p, i) => (
                  <p key={i} className="text-sm text-[#54595F]">{p}</p>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          5. HALL OF FAME / LEGACY MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "legacy" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("legacy_header")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setBoardsDraft(pastBoards);
                  setModal("pastBoards");
                }}
                className="px-3.5 py-1.5 rounded-md bg-[#218CED] text-white text-xs font-bold cursor-pointer"
              >
                Edit Past Boards
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.legacy_header_tag || "GOVERNING PANEL"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.legacy_header_title || "Past Boards ("}{" "}
              {settings.legacy_header_accent || "Legacy)"}
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-white">
            <h2 className="text-xl font-extrabold text-[#001433] mb-4">Past Executive Boards (Legacy)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {pastBoards.map((b, i) => (
                <div key={i} className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase text-[#09529E]">{b.tenure}</div>
                    <p className="text-xs text-[#54595F] my-2">{b.summary}</p>
                    <div className="text-xs font-semibold text-[#001433]">{b.members.join(" · ")}</div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = pastBoards.filter((_, idx) => idx !== i);
                        setBoardsDraft(next);
                        await onSaveSubset({ past_boards_json: JSON.stringify(next) }, "Past board deleted.");
                      }}
                      className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          5B. AWARDS & DELEGATIONS MIRROR (/awards)
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "awards" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAchDraft({ conference: "", name: "", award: "", image: "/emun-team.jpg" });
                  setModal("achievement");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                + Add Award
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              HALL OF FAME
            </span>
            <h1 className="text-4xl font-extrabold">Awards &amp; Delegations</h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((a) => (
                <div key={a.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="relative aspect-[16/10] bg-slate-100">
                    {a.image && <Image src={a.image} alt={a.name} fill className="object-cover" />}
                  </div>
                  <div className="p-5">
                    <div className="text-xs font-bold uppercase text-[#09529E]">{a.conference}</div>
                    <div className="text-lg font-bold text-[#001433]">{a.name}</div>
                    <div className="text-sm text-[#54595F] mb-3">{a.award}</div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAchDraft(a);
                          setModal("achievement");
                        }}
                        className="px-3.5 py-1.5 rounded bg-[#09529E] text-white text-xs font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/achievements/${a.id}`, { method: "DELETE" });
                          setAchievements(achievements.filter((x) => x.id !== a.id));
                          notify("Award deleted.");
                          router.refresh();
                        }}
                        className="text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          6. GALLERY MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "gallery" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("gallery_header")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setGalDraft({ src: "/emun-team.jpg", caption: "", category: "Conference", year: "2026" });
                  setModal("gallery");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                + Add Photo
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.gallery_header_tag || "PHOTO ARCHIVE"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.gallery_header_title || "Club"} {settings.gallery_header_accent || "Gallery"}
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.map((g) => (
                <div key={g.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Image src={g.src} alt={g.caption} fill className="object-cover" />
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-bold uppercase text-[#09529E]">
                      {g.category} · {g.year}
                    </div>
                    <div className="text-sm font-semibold text-[#001433] mb-3">{g.caption}</div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setGalDraft(g);
                          setModal("gallery");
                        }}
                        className="px-3 py-1 rounded bg-[#09529E] text-white text-xs font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/gallery/${g.id}`, { method: "DELETE" });
                          setGallery(gallery.filter((x) => x.id !== g.id));
                          notify("Photo removed.");
                          router.refresh();
                        }}
                        className="text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          7. MDPs MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "mdps" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("mdps_header")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setMdpsDraft(mdps);
                  setModal("mdps");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                Edit Modules
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.mdps_header_tag || "SKILL DEVELOPMENT & TRAINING"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.mdps_header_title || "Member Development"}{" "}
              <span className="text-[#6EC1E4]">{settings.mdps_header_accent || "Program"}</span>
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mdps.map((m, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase text-[#09529E]">{m.code}</span>
                    <h2 className="text-lg font-extrabold text-[#001433] mt-1 mb-2">{m.title}</h2>
                    <p className="text-sm text-[#54595F]">{m.description}</p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = mdps.filter((_, idx) => idx !== i);
                        setMdpsDraft(next);
                        await onSaveSubset({ mdps_modules_json: JSON.stringify(next) }, "MDP module deleted.");
                      }}
                      className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          8. REGISTRATION MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "registration" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("registration_header")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setPathDraft(pathways);
                  setModal("registration");
                }}
                className="px-3.5 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                Edit Pathways
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.registration_header_tag || "PORTAL · DELEGATE & MEMBER ONBOARDING"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.registration_header_title || "Registration &"}{" "}
              <span className="text-[#6EC1E4]">{settings.registration_header_accent || "Admissions"}</span>
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pathways.map((p, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase text-[#09529E]">{p.tag}</span>
                    <h2 className="text-lg font-extrabold text-[#001433] mt-1 mb-2">{p.title}</h2>
                    <p className="text-sm text-[#54595F] mb-4">{p.description}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="flex-1 text-center px-4 py-2 rounded bg-[#09529E] text-white text-xs font-bold">
                      {p.cta}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = pathways.filter((_, idx) => idx !== i);
                        setPathDraft(next);
                        await onSaveSubset({ registration_pathways_json: JSON.stringify(next) }, "Pathway deleted.");
                      }}
                      className="px-3 py-2 rounded bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          9. NEWSLETTER MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "newsletter" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => openHeaderEditor("newsletter")}
                className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
              >
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnnDraft({ category: "newsletter", title: "", body: "" });
                  setModal("annSub");
                }}
                className="px-4 py-1.5 rounded-md bg-white text-[#001433] text-xs font-bold cursor-pointer"
              >
                + Add Dispatch
              </button>
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.newsletter_header_tag || "PUBLICATIONS & DISPATCHES"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.newsletter_header_title || "NSUMUNC Newsletter"}
            </h1>
            {settings.newsletter_header_subtitle && (
              <p className="text-sm text-white/80 max-w-2xl mx-auto mt-2">
                {settings.newsletter_header_subtitle}
              </p>
            )}
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {announcements.map((a) => (
                <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold uppercase text-[#09529E]">{a.category}</span>
                    <div className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setAnnDraft(a);
                          setModal("annSub");
                        }}
                        className="font-bold text-[#09529E] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/announcements/${a.id}`, { method: "DELETE" });
                          setAnnouncements(announcements.filter((x) => x.id !== a.id));
                          notify("Dispatch deleted.");
                          router.refresh();
                        }}
                        className="font-bold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <h2 className="text-lg font-bold text-[#001433] mb-1">{a.title}</h2>
                  <p className="text-sm text-[#54595F]">{a.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          10. CONTACT & INBOX MIRROR
         ══════════════════════════════════════════════════════════════ */}
      {activePage === "contact" && (
        <div>
          <section className="relative bg-[#001433] text-white py-16 px-6 text-center">
            <button
              type="button"
              onClick={() => openHeaderEditor("contact_header")}
              className="absolute top-4 right-4 px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold cursor-pointer"
            >
              Edit Banner
            </button>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
              {settings.contact_header_tag || "GET IN TOUCH"}
            </span>
            <h1 className="text-4xl font-extrabold">
              {settings.contact_header_title || "Contact"} {settings.contact_header_accent || "NSUMUNC"}
            </h1>
          </section>

          <section className="p-6 sm:p-10 bg-[#F7F8FA] space-y-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-1 text-sm">
                <div className="text-xs font-bold uppercase text-[#09529E]">Secretariat Desk</div>
                <div className="font-bold text-[#001433]">{settings.club_email}</div>
                <div className="text-[#54595F]">{settings.club_location}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setContactDraft({
                    club_email: settings.club_email || "",
                    club_location: settings.club_location || "",
                    club_facebook: settings.club_facebook || "",
                    club_instagram: settings.club_instagram || "",
                  });
                  setModal("contactInfo");
                }}
                className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold self-start cursor-pointer"
              >
                Edit Contact Info
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#001433]">
                Incoming Messages ({messages.length})
              </h2>
              <div className="divide-y divide-slate-200">
                {messages.map((m) => (
                  <div key={m.id} className="py-3 flex justify-between gap-4">
                    <div>
                      <div className="font-bold text-sm text-[#001433]">
                        {m.name} <span className="font-normal text-xs text-slate-500">({m.email})</span>
                      </div>
                      <div className="text-xs font-semibold text-[#09529E]">{m.subject}</div>
                      <p className="text-xs text-[#54595F] mt-1">{m.message}</p>
                    </div>
                    <div className="flex gap-3 text-xs flex-shrink-0">
                      {!m.is_read && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/messages", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: m.id }),
                            });
                            setMessages(messages.map((x) => (x.id === m.id ? { ...x, is_read: 1 } : x)));
                          }}
                          className="font-bold text-[#09529E] cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/messages?id=${m.id}`, { method: "DELETE" });
                          setMessages(messages.filter((x) => x.id !== m.id));
                          notify("Message deleted.");
                        }}
                        className="font-bold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-extrabold text-[#001433] mb-3">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {subscribers.map((s) => (
                  <span key={s.id} className="px-3 py-1 rounded bg-[#F7F8FA] border border-slate-200 text-xs">
                    {s.email}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          SHARED SUBPAGE EDIT MODALS
         ══════════════════════════════════════════════════════════════ */}
      {modal && typeof document !== "undefined" && createPortal(
        <div
          onClick={() => setModal(null)}
          className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-extrabold text-[#001433]">Edit Content</h3>
              <button type="button" onClick={() => setModal(null)} className="text-xs font-bold text-slate-500 cursor-pointer">
                Close ✕
              </button>
            </div>

            {modal.startsWith("header:") && (
              <div className="space-y-3">
                {Object.entries(hdrDraft).map(([k, v]) => (
                  <div key={k}>
                    <label className={LABEL_CLS}>{k.replace(/_/g, " ")}</label>
                    <input
                      className={INPUT_CLS}
                      value={v}
                      onChange={(e) => setHdrDraft({ ...hdrDraft, [k]: e.target.value })}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveSubset(hdrDraft, "Banner updated.");
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Banner
                </button>
              </div>
            )}

            {modal === "aboutMission" && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLS}>Mission</label>
                  <textarea rows={3} className={INPUT_CLS} value={missionDraft.mission_text} onChange={(e) => setMissionDraft({ ...missionDraft, mission_text: e.target.value })} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Vision</label>
                  <textarea rows={3} className={INPUT_CLS} value={missionDraft.vision_text} onChange={(e) => setMissionDraft({ ...missionDraft, vision_text: e.target.value })} />
                </div>
                <button type="button" onClick={async () => { await onSaveSubset(missionDraft, "Mission & Vision saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save
                </button>
              </div>
            )}

            {modal === "aboutFounder" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={founderDraft.name} onChange={(e) => setFounderDraft({ ...founderDraft, name: e.target.value })} placeholder="Name" />
                <input className={INPUT_CLS} value={founderDraft.title} onChange={(e) => setFounderDraft({ ...founderDraft, title: e.target.value })} placeholder="Title" />
                <textarea rows={2} className={INPUT_CLS} value={founderDraft.motto} onChange={(e) => setFounderDraft({ ...founderDraft, motto: e.target.value })} placeholder="Quote / Motto" />
                <textarea rows={3} className={INPUT_CLS} value={founderDraft.bio} onChange={(e) => setFounderDraft({ ...founderDraft, bio: e.target.value })} placeholder="Bio" />
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setFounderDraft({ ...founderDraft, image: url }); }} className="text-xs" />
                <button type="button" onClick={async () => { await onSaveSubset({ founder_json: JSON.stringify(founderDraft) }, "Founder updated."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save
                </button>
              </div>
            )}

            {modal === "aboutValues" && (
              <div className="space-y-3">
                {valuesDraft.map((v, i) => (
                  <div key={i} className="p-3 bg-[#F7F8FA] rounded border border-slate-200 space-y-2">
                    <input className={INPUT_CLS} value={v.title} onChange={(e) => { const n = [...valuesDraft]; n[i] = { ...n[i], title: e.target.value }; setValuesDraft(n); }} />
                    <input className={INPUT_CLS} value={v.description} onChange={(e) => { const n = [...valuesDraft]; n[i] = { ...n[i], description: e.target.value }; setValuesDraft(n); }} />
                  </div>
                ))}
                <button type="button" onClick={async () => { await onSaveSubset({ values_json: JSON.stringify(valuesDraft) }, "Core Values saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save Values
                </button>
              </div>
            )}

            {modal === "event" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input className={INPUT_CLS} value={evDraft.year || ""} onChange={(e) => setEvDraft({ ...evDraft, year: e.target.value })} placeholder="Year" />
                  <input className={INPUT_CLS} value={evDraft.type || "conference"} onChange={(e) => setEvDraft({ ...evDraft, type: e.target.value })} placeholder="conference / workshop / recruitment" />
                </div>
                <input className={INPUT_CLS} value={evDraft.title || ""} onChange={(e) => setEvDraft({ ...evDraft, title: e.target.value })} placeholder="Title *" />
                <input className={INPUT_CLS} value={evDraft.short_title || ""} onChange={(e) => setEvDraft({ ...evDraft, short_title: e.target.value })} placeholder="Short Title *" />
                <input className={INPUT_CLS} value={evDraft.theme || ""} onChange={(e) => setEvDraft({ ...evDraft, theme: e.target.value })} placeholder="Theme" />
                <input className={INPUT_CLS} value={evDraft.date_label || ""} onChange={(e) => setEvDraft({ ...evDraft, date_label: e.target.value })} placeholder="Date Label" />
                <textarea rows={3} className={INPUT_CLS} value={evDraft.description || ""} onChange={(e) => setEvDraft({ ...evDraft, description: e.target.value })} placeholder="Description *" />
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setEvDraft({ ...evDraft, image: url }); }} className="text-xs" />
                <button
                  type="button"
                  onClick={async () => {
                    if (evDraft.id) {
                      await fetch(`/api/admin/events/${evDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(evDraft) });
                    } else {
                      await fetch("/api/admin/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(evDraft) });
                    }
                    const list = await (await fetch("/api/admin/events")).json();
                    setEvents(list.events || []);
                    notify("Event saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Event
                </button>
              </div>
            )}

            {modal === "team" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={teamDraft.role || ""} onChange={(e) => setTeamDraft({ ...teamDraft, role: e.target.value })} placeholder="Role *" />
                <input className={INPUT_CLS} value={teamDraft.name || ""} onChange={(e) => setTeamDraft({ ...teamDraft, name: e.target.value })} placeholder="Name *" />
                <select className={INPUT_CLS} value={teamDraft.body_type || "executive"} onChange={(e) => setTeamDraft({ ...teamDraft, body_type: e.target.value as "executive" | "sub_eb" })}>
                  <option value="executive">Executive Board</option>
                  <option value="sub_eb">Sub-Executive Board</option>
                </select>
                <input className={INPUT_CLS} value={teamDraft.wing || ""} onChange={(e) => setTeamDraft({ ...teamDraft, wing: e.target.value })} placeholder="Wing (for Sub-EB)" />
                <textarea rows={2} className={INPUT_CLS} value={teamDraft.description || ""} onChange={(e) => setTeamDraft({ ...teamDraft, description: e.target.value })} placeholder="Bio" />
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setTeamDraft({ ...teamDraft, image: url }); }} className="text-xs" />
                <button
                  type="button"
                  onClick={async () => {
                    if (teamDraft.id) {
                      await fetch(`/api/admin/team/${teamDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(teamDraft) });
                    } else {
                      await fetch("/api/admin/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(teamDraft) });
                    }
                    const list = await (await fetch("/api/admin/team")).json();
                    setTeam(list.team || []);
                    notify("Member saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Member
                </button>
              </div>
            )}

            {modal === "advisor" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={advDraft.name} onChange={(e) => setAdvDraft({ ...advDraft, name: e.target.value })} placeholder="Name" />
                <input className={INPUT_CLS} value={advDraft.title} onChange={(e) => setAdvDraft({ ...advDraft, title: e.target.value })} placeholder="Title" />
                <input className={INPUT_CLS} value={advDraft.department} onChange={(e) => setAdvDraft({ ...advDraft, department: e.target.value })} placeholder="Department" />
                <textarea rows={2} className={INPUT_CLS} value={advDraft.quote} onChange={(e) => setAdvDraft({ ...advDraft, quote: e.target.value })} placeholder="Quote" />
                <textarea rows={4} className={INPUT_CLS} value={advDraft.message.join("\n\n")} onChange={(e) => setAdvDraft({ ...advDraft, message: e.target.value.split(/\n\n+/) })} placeholder="Message paragraphs" />
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setAdvDraft({ ...advDraft, image: url }); }} className="text-xs" />

                <div className="pt-3 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className={LABEL_CLS}>Previous Advisors</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAdvDraft({
                          ...advDraft,
                          pastAdvisors: [
                            ...(advDraft.pastAdvisors || []),
                            { name: "Advisor Name", role: "2020–2022", dept: "Department" },
                          ],
                        })
                      }
                      className="text-xs font-bold text-[#09529E] cursor-pointer"
                    >
                      + Add Previous Advisor
                    </button>
                  </div>
                  {(advDraft.pastAdvisors || []).map((pa, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        className={`${INPUT_CLS} col-span-4`}
                        value={pa.name}
                        placeholder="Name"
                        onChange={(e) => {
                          const next = [...(advDraft.pastAdvisors || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setAdvDraft({ ...advDraft, pastAdvisors: next });
                        }}
                      />
                      <input
                        className={`${INPUT_CLS} col-span-3`}
                        value={pa.role}
                        placeholder="Role / Tenure"
                        onChange={(e) => {
                          const next = [...(advDraft.pastAdvisors || [])];
                          next[idx] = { ...next[idx], role: e.target.value };
                          setAdvDraft({ ...advDraft, pastAdvisors: next });
                        }}
                      />
                      <input
                        className={`${INPUT_CLS} col-span-4`}
                        value={pa.dept}
                        placeholder="Department"
                        onChange={(e) => {
                          const next = [...(advDraft.pastAdvisors || [])];
                          next[idx] = { ...next[idx], dept: e.target.value };
                          setAdvDraft({ ...advDraft, pastAdvisors: next });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAdvDraft({
                            ...advDraft,
                            pastAdvisors: (advDraft.pastAdvisors || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="col-span-1 text-xs font-bold text-red-600 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <button type="button" onClick={async () => { await onSaveSubset({ faculty_advisor_json: JSON.stringify(advDraft) }, "Advisor profile saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save Advisor
                </button>
              </div>
            )}

            {modal === "achievement" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={achDraft.conference || ""} onChange={(e) => setAchDraft({ ...achDraft, conference: e.target.value })} placeholder="Conference *" />
                <input className={INPUT_CLS} value={achDraft.name || ""} onChange={(e) => setAchDraft({ ...achDraft, name: e.target.value })} placeholder="Delegate / Team Name *" />
                <input className={INPUT_CLS} value={achDraft.award || ""} onChange={(e) => setAchDraft({ ...achDraft, award: e.target.value })} placeholder="Award *" />
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setAchDraft({ ...achDraft, image: url }); }} className="text-xs" />
                <button
                  type="button"
                  onClick={async () => {
                    if (achDraft.id) {
                      await fetch(`/api/admin/achievements/${achDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(achDraft) });
                    } else {
                      await fetch("/api/admin/achievements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(achDraft) });
                    }
                    const list = await (await fetch("/api/admin/achievements")).json();
                    setAchievements(list.achievements || []);
                    notify("Award saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Award
                </button>
              </div>
            )}

            {modal === "pastBoards" && (
              <div className="space-y-4">
                {boardsDraft.map((b, i) => (
                  <div key={i} className="p-3 bg-[#F7F8FA] rounded border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <input
                        className={INPUT_CLS}
                        value={b.tenure}
                        onChange={(e) => {
                          const n = [...boardsDraft];
                          n[i] = { ...n[i], tenure: e.target.value };
                          setBoardsDraft(n);
                        }}
                        placeholder="Tenure (e.g. 2025–2026)"
                      />
                      <button
                        type="button"
                        onClick={() => setBoardsDraft(boardsDraft.filter((_, idx) => idx !== i))}
                        className="text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      className={INPUT_CLS}
                      value={b.summary}
                      onChange={(e) => {
                        const n = [...boardsDraft];
                        n[i] = { ...n[i], summary: e.target.value };
                        setBoardsDraft(n);
                      }}
                      placeholder="Summary"
                    />
                    <input
                      className={INPUT_CLS}
                      value={b.members.join(", ")}
                      onChange={(e) => {
                        const n = [...boardsDraft];
                        n[i] = { ...n[i], members: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) };
                        setBoardsDraft(n);
                      }}
                      placeholder="Members (comma separated)"
                    />
                  </div>
                ))}
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setBoardsDraft([...boardsDraft, { tenure: "2022–2023", summary: "Executive Board.", members: ["President: [Name]"] }])
                    }
                    className="text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Past Board
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveSubset({ past_boards_json: JSON.stringify(boardsDraft) }, "Past Boards updated.");
                      setModal(null);
                    }}
                    className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Past Boards
                  </button>
                </div>
              </div>
            )}

            {modal === "gallery" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={galDraft.caption || ""} onChange={(e) => setGalDraft({ ...galDraft, caption: e.target.value })} placeholder="Caption *" />
                <div className="grid grid-cols-2 gap-3">
                  <input className={INPUT_CLS} value={galDraft.category || "Conference"} onChange={(e) => setGalDraft({ ...galDraft, category: e.target.value })} placeholder="Category" />
                  <input className={INPUT_CLS} value={galDraft.year || "2026"} onChange={(e) => setGalDraft({ ...galDraft, year: e.target.value })} placeholder="Year" />
                </div>
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await uploadAsset(f); if (url) setGalDraft({ ...galDraft, src: url }); }} className="text-xs" />
                <button
                  type="button"
                  onClick={async () => {
                    if (galDraft.id) {
                      await fetch(`/api/admin/gallery/${galDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(galDraft) });
                    } else {
                      await fetch("/api/admin/gallery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(galDraft) });
                    }
                    const list = await (await fetch("/api/admin/gallery")).json();
                    setGallery(list.gallery || []);
                    notify("Gallery photo saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Photo
                </button>
              </div>
            )}

            {modal === "mdps" && (
              <div className="space-y-3">
                {mdpsDraft.map((m, i) => (
                  <div key={i} className="p-3 bg-[#F7F8FA] rounded border border-slate-200 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <input className={INPUT_CLS} value={m.code} onChange={(e) => { const n = [...mdpsDraft]; n[i] = { ...n[i], code: e.target.value }; setMdpsDraft(n); }} />
                      <input className={`${INPUT_CLS} col-span-2`} value={m.title} onChange={(e) => { const n = [...mdpsDraft]; n[i] = { ...n[i], title: e.target.value }; setMdpsDraft(n); }} />
                    </div>
                    <input className={INPUT_CLS} value={m.description} onChange={(e) => { const n = [...mdpsDraft]; n[i] = { ...n[i], description: e.target.value }; setMdpsDraft(n); }} />
                  </div>
                ))}
                <button type="button" onClick={async () => { await onSaveSubset({ mdps_modules_json: JSON.stringify(mdpsDraft) }, "MDP modules saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save Modules
                </button>
              </div>
            )}

            {modal === "registration" && (
              <div className="space-y-3">
                {pathDraft.map((p, i) => (
                  <div key={i} className="p-3 bg-[#F7F8FA] rounded border border-slate-200 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input className={INPUT_CLS} value={p.tag} onChange={(e) => { const n = [...pathDraft]; n[i] = { ...n[i], tag: e.target.value }; setPathDraft(n); }} />
                      <input className={INPUT_CLS} value={p.title} onChange={(e) => { const n = [...pathDraft]; n[i] = { ...n[i], title: e.target.value }; setPathDraft(n); }} />
                    </div>
                    <input className={INPUT_CLS} value={p.description} onChange={(e) => { const n = [...pathDraft]; n[i] = { ...n[i], description: e.target.value }; setPathDraft(n); }} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className={INPUT_CLS} value={p.cta} onChange={(e) => { const n = [...pathDraft]; n[i] = { ...n[i], cta: e.target.value }; setPathDraft(n); }} />
                      <input className={INPUT_CLS} value={p.href} onChange={(e) => { const n = [...pathDraft]; n[i] = { ...n[i], href: e.target.value }; setPathDraft(n); }} />
                    </div>
                  </div>
                ))}
                <button type="button" onClick={async () => { await onSaveSubset({ registration_pathways_json: JSON.stringify(pathDraft) }, "Registration pathways saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save Pathways
                </button>
              </div>
            )}

            {modal === "annSub" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={annDraft.category || "newsletter"} onChange={(e) => setAnnDraft({ ...annDraft, category: e.target.value })} placeholder="Category" />
                <input className={INPUT_CLS} value={annDraft.title || ""} onChange={(e) => setAnnDraft({ ...annDraft, title: e.target.value })} placeholder="Title" />
                <textarea rows={3} className={INPUT_CLS} value={annDraft.body || ""} onChange={(e) => setAnnDraft({ ...annDraft, body: e.target.value })} placeholder="Body" />
                <button
                  type="button"
                  onClick={async () => {
                    if (annDraft.id) {
                      await fetch(`/api/admin/announcements/${annDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(annDraft) });
                    } else {
                      await fetch("/api/admin/announcements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(annDraft) });
                    }
                    const list = await (await fetch("/api/admin/announcements")).json();
                    setAnnouncements(list.announcements || []);
                    notify("Dispatch saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Dispatch
                </button>
              </div>
            )}

            {modal === "contactInfo" && (
              <div className="space-y-3">
                <input className={INPUT_CLS} value={contactDraft.club_email} onChange={(e) => setContactDraft({ ...contactDraft, club_email: e.target.value })} placeholder="Email" />
                <input className={INPUT_CLS} value={contactDraft.club_location} onChange={(e) => setContactDraft({ ...contactDraft, club_location: e.target.value })} placeholder="Location" />
                <input className={INPUT_CLS} value={contactDraft.club_facebook} onChange={(e) => setContactDraft({ ...contactDraft, club_facebook: e.target.value })} placeholder="Facebook URL" />
                <input className={INPUT_CLS} value={contactDraft.club_instagram} onChange={(e) => setContactDraft({ ...contactDraft, club_instagram: e.target.value })} placeholder="Instagram URL" />
                <button type="button" onClick={async () => { await onSaveSubset(contactDraft, "Contact info saved."); setModal(null); }} className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer">
                  Save Contact Info
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
