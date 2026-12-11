"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { NSUMUN_DATA } from "@/lib/nsumun-site-data";
import { type NavItem, defaultNavItems } from "@/lib/nav";
import type {
  Announcement,
  DbEvent,
  TeamMember,
  DbAchievement,
  DbGalleryItem,
  ContactMessage,
  NewsletterSubscriber,
} from "@/lib/db";
import MirrorSubpages, { type MirrorPageId } from "./MirrorSubpages";
import type {
  HomeAboutData,
  HomeRecentEvent,
  HomeBrochure,
  HomeAffiliate,
} from "@/components/HomeNsuMunClient";

type HeroBtn = { label: string; href: string; variant?: string };

function safeJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const INPUT_CLS =
  "w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white";
const LABEL_CLS =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5";

type ModalKind =
  | null
  | "navbar"
  | "hero"
  | "buttons"
  | "about"
  | "recentEvents"
  | "brochures"
  | "affiliates"
  | "updatesMeta"
  | "footer"
  | "announcement"
  | "password";

export default function MirrorAdminEditor({
  settings,
  onSaveSubset,
  notify,
  announcements,
  setAnnouncements,
  initialEvents,
  initialTeam,
  initialAchievements,
  initialGallery,
  initialMessages,
  initialSubscribers,
  onOpenClassicTab,
}: {
  settings: Record<string, string>;
  onSaveSubset: (updates: Record<string, string>, msg?: string) => Promise<void>;
  notify: (text: string, type?: "ok" | "err") => void;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  initialEvents: DbEvent[];
  initialTeam: TeamMember[];
  initialAchievements: DbAchievement[];
  initialGallery: DbGalleryItem[];
  initialMessages: ContactMessage[];
  initialSubscribers: NewsletterSubscriber[];
  onOpenClassicTab?: (tab: "navigation" | "home" | "about" | "events" | "faculty" | "team" | "awards" | "gallery" | "contact" | "branding") => void;
}) {
  void onOpenClassicTab;
  const router = useRouter();
  const [activePage, setActivePage] = useState<MirrorPageId>("home");
  const [events, setEvents] = useState<DbEvent[]>(initialEvents);
  const [team, setTeam] = useState<TeamMember[]>(initialTeam);
  const [achievements, setAchievements] = useState<DbAchievement[]>(initialAchievements);
  const [gallery, setGallery] = useState<DbGalleryItem[]>(initialGallery);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [modal, setModal] = useState<ModalKind>(null);
  const [busy, setBusy] = useState(false);
  const [tintPct, setTintPct] = useState<number>(() =>
    Math.min(90, Math.max(0, Number(settings.hero_overlay_opacity ?? 40) || 40))
  );
  const [heroHeightVh, setHeroHeightVh] = useState<number>(() =>
    Math.min(100, Math.max(40, Number(settings.hero_height_vh ?? 84) || 84))
  );
  const tintAlpha = (tintPct / 100).toFixed(2);
  const tintTopAlpha = ((tintPct * 0.55) / 100).toFixed(2);

  // Parsed state for modals
  const headline = settings.hero_headline_1
    ? `${settings.hero_headline_1}${settings.hero_headline_2 ? ` ${settings.hero_headline_2}` : ""}`
    : NSUMUN_DATA.hero.title;
  const tagline = settings.hero_tagline || NSUMUN_DATA.hero.tagline;
  const heroDesc = settings.hero_subtext || NSUMUN_DATA.hero.description;
  const heroImage = settings.hero_image || NSUMUN_DATA.hero.image;
  const clubLogo = settings.club_logo_image || "/uploads/nsumun-logo-official.jpg";
  const nsuLogo = settings.nsu_logo_image || "/nsu-monogram.svg";
  const nsuLogoShow = settings.nsu_logo_show !== "false";

  const navItems = safeJson<NavItem[]>(settings.nav_items_json, defaultNavItems).filter(
    (i) => i.is_active !== false
  );
  const heroButtons = safeJson<HeroBtn[]>(settings.hero_buttons_json, [
    { label: "Explore NSUIMUN", href: "/events", variant: "blue" },
    { label: "Join the Club", href: "/contact", variant: "gold" },
  ]);
  const about = safeJson<HomeAboutData>(settings.home_about_json, {
    ...NSUMUN_DATA.about,
    image: "/recruitment14-orientation.jpg",
  });
  const aboutLogoSize = Math.min(360, Math.max(100, Number(about.logo_size ?? 220) || 220));
  const recentEvents = safeJson<HomeRecentEvent[]>(
    settings.home_recent_events_json,
    NSUMUN_DATA.recentEvents
  );
  const brochures = safeJson<HomeBrochure[]>(
    settings.home_brochures_json,
    NSUMUN_DATA.brochures
  );
  const affiliates = safeJson<HomeAffiliate[]>(
    settings.home_affiliates_json,
    NSUMUN_DATA.affiliates
  );

  // Drafts inside modals
  const [navDraft, setNavDraft] = useState({
    club_short_name: settings.club_short_name || "NSUMUNC",
    club_university: settings.club_university || "North South University",
    club_logo_image: clubLogo,
    nsu_logo_image: nsuLogo,
    nav_cta_label: settings.nav_cta_label || "Join Us",
    nav_cta_href: settings.nav_cta_href || "/contact",
  });
  const [navItemsDraft, setNavItemsDraft] = useState<NavItem[]>(navItems);
  const [heroDraft, setHeroDraft] = useState({
    hero_headline_1: settings.hero_headline_1 || "NSUMUN",
    hero_headline_2: settings.hero_headline_2 || "",
    hero_tagline: tagline,
    hero_subtext: heroDesc,
    hero_image: heroImage,
    hero_slides_json:
      settings.hero_slides_json ||
      JSON.stringify(["/emun-team.jpg", "/recruitment14-orientation.jpg", "/un-day.jpg"]),
    hero_greeting_show: settings.hero_greeting_show || "true",
  });
  const [buttonsDraft, setButtonsDraft] = useState<HeroBtn[]>(heroButtons);
  const [aboutDraft, setAboutDraft] = useState<HomeAboutData>(about);
  const [aboutLogoDraft, setAboutLogoDraft] = useState(clubLogo);
  const [eventsDraft, setEventsDraft] = useState<HomeRecentEvent[]>(recentEvents);
  const [eventsMeta, setEventsMeta] = useState({
    kicker: settings.home_events_kicker || "EVENTS",
    heading: settings.home_events_heading || "RECENT EVENTS",
  });
  const [brochuresDraft, setBrochuresDraft] = useState<HomeBrochure[]>(brochures);
  const [brochuresMeta, setBrochuresMeta] = useState({
    kicker: settings.home_brochures_kicker || "PUBLICATIONS",
    heading: settings.home_brochures_heading || "BROCHURES",
  });
  const [affiliatesDraft, setAffiliatesDraft] = useState<HomeAffiliate[]>(affiliates);
  const [affiliatesMeta, setAffiliatesMeta] = useState({
    kicker: settings.home_affiliates_kicker || "PARTNERS & HOST",
    heading: settings.home_affiliates_heading || "OUR AFFILIATES",
  });
  const [updatesMeta, setUpdatesMeta] = useState({
    kicker: settings.home_updates_kicker || "BULLETIN BOARD",
    heading: settings.home_updates_heading || "LATEST UPDATES",
  });
  const [footerDraft, setFooterDraft] = useState({
    footer_bio_extra: settings.footer_bio_extra || "",
    club_email: settings.club_email || "nsumunc@northsouth.edu",
    club_facebook: settings.club_facebook || "https://facebook.com",
    club_instagram: settings.club_instagram || "https://instagram.com",
    footer_copyright: settings.footer_copyright || "© 2026 NSUMUNC. All rights reserved.",
  });
  const [annDraft, setAnnDraft] = useState<{
    id?: number;
    category: string;
    title: string;
    body: string;
  }>({ category: "announcement", title: "", body: "" });
  const [pwDraft, setPwDraft] = useState({ next: "", confirm: "" });

  async function uploadAsset(file: File): Promise<string | null> {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Upload failed.", "err");
        return null;
      }
      return data.url as string;
    } catch {
      notify("Upload failed.", "err");
      return null;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Mirror Page Switcher Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#54595F]">
            Live Website Mirror — select any page below and click <strong className="text-[#09529E]">Edit</strong> on any element.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Liquid Glass vs Solid Look Switcher */}
            <div className="flex items-center p-0.5 rounded-md bg-[#F7F8FA] border border-slate-200">
              <button
                type="button"
                onClick={() => onSaveSubset({ surface_style: "liquid" }, "Switched site to Liquid Glass look.")}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                  (settings.surface_style || "liquid") === "liquid"
                    ? "bg-[#09529E] text-white"
                    : "text-[#54595F] hover:text-[#001433]"
                }`}
              >
                ✨ Liquid Glass
              </button>
              <button
                type="button"
                onClick={() => onSaveSubset({ surface_style: "solid" }, "Switched site to Solid look.")}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                  settings.surface_style === "solid"
                    ? "bg-[#09529E] text-white"
                    : "text-[#54595F] hover:text-[#001433]"
                }`}
              >
                Solid Look
              </button>
            </div>
            {/* Floating vs Normal Navbar Switcher */}
            <div className="flex items-center p-0.5 rounded-md bg-[#F7F8FA] border border-slate-200">
              <button
                type="button"
                onClick={() => onSaveSubset({ navbar_style: "floating" }, "Switched to Floating Navbar.")}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                  (settings.navbar_style || "floating") === "floating"
                    ? "bg-[#09529E] text-white"
                    : "text-[#54595F] hover:text-[#001433]"
                }`}
              >
                Floating Navbar
              </button>
              <button
                type="button"
                onClick={() => onSaveSubset({ navbar_style: "normal" }, "Switched to Normal Navbar.")}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                  settings.navbar_style === "normal"
                    ? "bg-[#09529E] text-white"
                    : "text-[#54595F] hover:text-[#001433]"
                }`}
              >
                Normal Navbar
              </button>
            </div>
            {/* Tab Transition Style Switcher */}
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#F7F8FA] border border-slate-200">
              <span className="text-[11px] font-bold text-[#54595F] px-2">Tab Transition:</span>
              {(
                [
                  { id: "dissolve", label: "Dissolve Pill" },
                  { id: "progress", label: "Progress Bar" },
                  { id: "curtain", label: "Curtain Sweep" },
                  { id: "slide", label: "Slide Only" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onSaveSubset({ page_transition_style: opt.id }, `Tab transition set to ${opt.label}.`)
                  }
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                    (settings.page_transition_style || "dissolve") === opt.id
                      ? "bg-[#09529E] text-white"
                      : "text-[#54595F] hover:text-[#001433]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setPwDraft({ next: "", confirm: "" });
                setModal("password");
              }}
              className="px-3 py-1 rounded text-xs font-semibold text-[#09529E] border border-[#09529E]/30 hover:bg-[#09529E]/5 cursor-pointer"
            >
              🔐 Admin Password
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "home", label: "Home" },
              { id: "about", label: "About Us" },
              { id: "events", label: `Events (${events.length})` },
              { id: "team", label: `Team & EB (${team.length})` },
              { id: "faculty", label: "Faculty Advisor" },
              { id: "legacy", label: "Past Boards" },
              { id: "awards", label: `Awards (${achievements.length})` },
              { id: "gallery", label: `Gallery (${gallery.length})` },
              { id: "mdps", label: "MDPs" },
              { id: "registration", label: "Registration" },
              { id: "newsletter", label: "Newsletter" },
              { id: "contact", label: `Contact & Inbox (${messages.length})` },
            ] as { id: MirrorPageId; label: string }[]
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePage(p.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                activePage === p.id
                  ? "bg-[#09529E] text-white"
                  : "bg-[#F7F8FA] text-[#001433] border border-slate-200 hover:border-[#09529E]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          LIVE SITE MIRROR CONTAINER (Top to Bottom)
         ═══════════════════════════════════════════════════════════════════ */}
      {activePage !== "home" ? (
        <div key={activePage} className="mirror-canvas animate-page-enter">
        <MirrorSubpages
          activePage={activePage}
          settings={settings}
          onSaveSubset={onSaveSubset}
          notify={notify}
          events={events}
          setEvents={setEvents}
          team={team}
          setTeam={setTeam}
          achievements={achievements}
          setAchievements={setAchievements}
          gallery={gallery}
          setGallery={setGallery}
          announcements={announcements}
          setAnnouncements={setAnnouncements}
          messages={messages}
          setMessages={setMessages}
          subscribers={initialSubscribers}
          uploadAsset={uploadAsset}
        />
        </div>
      ) : (
      <div key="home" className="mirror-canvas animate-page-enter rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
        {/* 1. NAVBAR MIRROR */}
        <div className="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full border border-slate-200 overflow-hidden bg-[#001433]">
              <Image src={clubLogo} alt="Club Logo" fill className="object-cover" />
            </div>
            {nsuLogoShow && (
              <div className="relative w-8 h-8 rounded-full border border-slate-200 overflow-hidden bg-white p-0.5">
                <Image src={nsuLogo} alt="NSU Logo" fill className="object-contain" />
              </div>
            )}
            <div>
              <div className="text-sm font-extrabold text-[#001433] leading-none">
                {settings.club_short_name || "NSUMUNC"}
              </div>
              <div className="text-[11px] text-[#54595F]">
                {settings.club_university || "North South University"}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs font-semibold text-[#1B1C1E]">
            {navItems.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  const map: Record<string, MirrorPageId> = {
                    home: "home",
                    activities: "events",
                    "governing-panel": "team",
                    "faculty-advisor": "faculty",
                    "hall-of-fame": "awards",
                    newsletter: "newsletter",
                    contact: "contact",
                  };
                  if (map[n.id]) setActivePage(map[n.id]);
                }}
                className="px-2 py-1 rounded hover:text-[#09529E] cursor-pointer"
              >
                {n.label} {n.children?.length ? "▾" : ""}
              </button>
            ))}
            <span className="px-3.5 py-1.5 rounded bg-[#09529E] text-white">
              {settings.nav_cta_label || "Join Us"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setNavDraft({
                club_short_name: settings.club_short_name || "NSUMUNC",
                club_university: settings.club_university || "North South University",
                club_logo_image: clubLogo,
                nsu_logo_image: nsuLogo,
                nav_cta_label: settings.nav_cta_label || "Join Us",
                nav_cta_href: settings.nav_cta_href || "/contact",
              });
              setNavItemsDraft(safeJson<NavItem[]>(settings.nav_items_json, defaultNavItems));
              setModal("navbar");
            }}
            className="px-3.5 py-1.5 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#001433] cursor-pointer"
          >
            Edit Navbar &amp; Logos
          </button>
        </div>

        {/* 2. HERO MIRROR */}
        <section
          className="relative flex items-center justify-center bg-[#111827] text-white overflow-hidden"
          style={{ minHeight: `${heroHeightVh}vh` }}
        >
          <Image src={heroImage} alt={headline} fill className="object-cover opacity-90" />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(10,15,24,${tintTopAlpha}) 0%, rgba(10,15,24,${tintAlpha}) 100%)`,
            }}
          />

          {/* Photo Tint & Height Adjust Bars */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white/85 backdrop-blur-md border border-white/60 text-[#001433] shadow-sm">
              <label htmlFor="hero-tint-slider" className="text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                Photo Tint: {tintPct}%
              </label>
              <input
                id="hero-tint-slider"
                type="range"
                min={0}
                max={90}
                value={tintPct}
                onChange={(e) => setTintPct(Number(e.target.value))}
                className="w-24 sm:w-32 accent-[#09529E] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => onSaveSubset({ hero_overlay_opacity: String(tintPct) }, `Photo tint saved (${tintPct}%).`)}
                className="px-2.5 py-1 rounded bg-[#09529E] text-white text-[11px] font-bold hover:bg-[#001433] cursor-pointer"
              >
                Save
              </button>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white/85 backdrop-blur-md border border-white/60 text-[#001433] shadow-sm">
              <label htmlFor="hero-height-slider" className="text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                Photo Height: {heroHeightVh}vh
              </label>
              <input
                id="hero-height-slider"
                type="range"
                min={40}
                max={100}
                value={heroHeightVh}
                onChange={(e) => setHeroHeightVh(Number(e.target.value))}
                className="w-24 sm:w-32 accent-[#09529E] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => onSaveSubset({ hero_height_vh: String(heroHeightVh) }, `Photo height saved (${heroHeightVh}vh).`)}
                className="px-2.5 py-1 rounded bg-[#09529E] text-white text-[11px] font-bold hover:bg-[#001433] cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

          <div className="absolute top-4 right-4 z-20 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setHeroDraft({
                  hero_headline_1: settings.hero_headline_1 || "NSUMUN",
                  hero_headline_2: settings.hero_headline_2 || "",
                  hero_tagline: tagline,
                  hero_subtext: heroDesc,
                  hero_image: heroImage,
                  hero_slides_json:
                    settings.hero_slides_json ||
                    JSON.stringify(["/emun-team.jpg", "/recruitment14-orientation.jpg", "/un-day.jpg"]),
                  hero_greeting_show: settings.hero_greeting_show || "true",
                });
                setModal("hero");
              }}
              className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#218CED] shadow cursor-pointer"
            >
              Edit Hero
            </button>
            <button
              type="button"
              onClick={() => {
                setButtonsDraft(heroButtons);
                setModal("buttons");
              }}
              className="px-4 py-2 rounded-md bg-white text-[#001433] text-xs font-bold hover:bg-slate-100 shadow cursor-pointer"
            >
              Manage Hero Buttons (+ Add Button)
            </button>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto px-6 py-16 text-center">
            <div className="flex items-center justify-center gap-4 mb-5">
              <Image
                src={clubLogo}
                alt="Club Logo"
                width={60}
                height={60}
                className="rounded-full object-cover border-2 border-white/30"
              />
              {nsuLogoShow && (
                <Image
                  src={nsuLogo}
                  alt="NSU Logo"
                  width={54}
                  height={54}
                  className="rounded-full object-contain bg-white p-1"
                />
              )}
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3">{headline}</h1>
            <div className="text-xl font-bold text-[#6EC1E4] mb-4">{tagline}</div>
            <p className="text-sm sm:text-base text-white/85 mb-8">{heroDesc}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {heroButtons.map((btn, i) => (
                <div key={i} className="inline-flex items-center gap-1.5">
                  <span
                    className={
                      i === 0
                        ? "px-6 py-3 rounded-md bg-[#09529E] text-white text-xs font-bold uppercase tracking-wider"
                        : "px-6 py-3 rounded-md border border-white/40 text-white text-xs font-semibold"
                    }
                  >
                    {btn.label}
                  </span>
                  <button
                    type="button"
                    title="Delete button"
                    onClick={async () => {
                      const next = heroButtons.filter((_, idx) => idx !== i);
                      setButtonsDraft(next);
                      await onSaveSubset({ hero_buttons_json: JSON.stringify(next) }, "Hero button deleted.");
                    }}
                    className="w-7 h-7 rounded-full bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. ABOUT US MIRROR */}
        <section className={`nsu-executive-stage py-16 border-b border-white/10 px-6 sm:px-10 ${settings.home_show_about === "false" ? "opacity-55" : ""}`}>
          <div className="relative z-10 max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#6EC1E4]">
                    {about.label}
                  </span>
                  {settings.home_show_about === "false" && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden on Live Site
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {about.heading}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveSubset(
                      { home_show_about: settings.home_show_about === "false" ? "true" : "false" },
                      settings.home_show_about === "false" ? "About section shown on live site." : "About section hidden from live site."
                    )
                  }
                  className="px-3.5 py-2 rounded-md border border-white/25 bg-white/10 text-white text-xs font-bold hover:border-white cursor-pointer"
                >
                  {settings.home_show_about === "false" ? "Show Section" : "Hide Section"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutDraft(about);
                    setAboutLogoDraft(clubLogo);
                    setModal("about");
                  }}
                  className="px-4 py-2 rounded-md bg-[#218CED] text-white text-xs font-bold hover:bg-[#09529E] cursor-pointer"
                >
                  Edit About Us
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-3 text-sm text-white/80 leading-relaxed">
                {about.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <div className="flex flex-wrap gap-2 pt-3">
                  {about.socials.map((s, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded border border-white/20 bg-white/5 text-xs font-semibold text-white"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-xl">
                  <div
                    className="relative max-w-full"
                    style={{ width: `${aboutLogoSize}px`, height: `${aboutLogoSize}px` }}
                  >
                    <Image
                      src={clubLogo}
                      alt="NSUMUNC Club Logo"
                      fill
                      className="object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. RECENT EVENTS MIRROR */}
        <section className={`py-16 bg-[#F7F8FA] border-b border-slate-200 px-6 sm:px-10 ${settings.home_show_recent_events === "false" ? "opacity-55" : ""}`}>
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                    {settings.home_events_kicker || "EVENTS"}
                  </span>
                  {settings.home_show_recent_events === "false" && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden on Live Site
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                  {settings.home_events_heading || "RECENT EVENTS"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveSubset(
                      { home_show_recent_events: settings.home_show_recent_events === "false" ? "true" : "false" },
                      settings.home_show_recent_events === "false" ? "Recent Events section shown." : "Recent Events section hidden."
                    )
                  }
                  className="px-3.5 py-2 rounded-md border border-slate-300 text-[#001433] text-xs font-bold hover:border-[#09529E] cursor-pointer"
                >
                  {settings.home_show_recent_events === "false" ? "Show Section" : "Hide Section"}
                </button>
                {recentEvents.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      setEventsDraft([]);
                      await onSaveSubset({ home_recent_events_json: JSON.stringify([]) }, "All recent event cards deleted.");
                    }}
                    className="px-3.5 py-2 rounded-md bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Delete All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEventsDraft(recentEvents);
                    setEventsMeta({
                      kicker: settings.home_events_kicker || "EVENTS",
                      heading: settings.home_events_heading || "RECENT EVENTS",
                    });
                    setModal("recentEvents");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#001433] cursor-pointer"
                >
                  Edit Recent Events
                </button>
              </div>
            </div>

            {recentEvents.length > 0 && (
              <div className="space-y-6">
                {/* Lead Featured Event (01) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-[#07142B] text-white">
                  <div className="lg:col-span-7 relative min-h-[240px]">
                    <Image src={recentEvents[0].image} alt={recentEvents[0].title} fill className="object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[10px] font-bold uppercase tracking-widest text-white">
                      01 · Featured
                    </span>
                  </div>
                  <div className="lg:col-span-5 p-7 flex flex-col justify-between bg-[#07142B]">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#6EC1E4] mb-1">
                        {recentEvents[0].subtitle}
                      </div>
                      <h3 className="text-2xl font-extrabold text-white mb-2">{recentEvents[0].title}</h3>
                      <p className="text-sm text-white/85 mb-4">{recentEvents[0].description}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <span className="text-xs font-bold text-white">Explore Event ⇢</span>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = recentEvents.filter((_, i) => i !== 0);
                          setEventsDraft(next);
                          await onSaveSubset({ home_recent_events_json: JSON.stringify(next) }, "Recent event deleted.");
                        }}
                        className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>

                {/* Secondary Events Grid (02, 03...) */}
                {recentEvents.length > 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {recentEvents.slice(1).map((ev, idx) => (
                      <div key={idx + 1} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                        <div>
                          <div className="relative aspect-[16/10] bg-slate-100">
                            <Image src={ev.image} alt={ev.title} fill className="object-cover" />
                            <span className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#001433]/85 text-white text-xs font-extrabold flex items-center justify-center">
                              {String(idx + 2).padStart(2, "0")}
                            </span>
                          </div>
                          <div className="p-6">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#09529E] mb-1">
                              {ev.subtitle}
                            </div>
                            <h3 className="text-xl font-extrabold text-[#001433] mb-2">{ev.title}</h3>
                            <p className="text-sm text-[#54595F]">{ev.description}</p>
                          </div>
                        </div>
                        <div className="px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#09529E]">See More ⇢</span>
                          <button
                            type="button"
                            onClick={async () => {
                              const next = recentEvents.filter((_, i) => i !== idx + 1);
                              setEventsDraft(next);
                              await onSaveSubset({ home_recent_events_json: JSON.stringify(next) }, "Recent event deleted.");
                            }}
                            className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 5. BROCHURES MIRROR */}
        <section className={`py-16 bg-white border-b border-slate-200 px-6 sm:px-10 ${settings.home_show_brochures === "false" ? "opacity-55" : ""}`}>
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                    {settings.home_brochures_kicker || "PUBLICATIONS"}
                  </span>
                  {settings.home_show_brochures === "false" && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden on Live Site
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                  {settings.home_brochures_heading || "BROCHURES"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveSubset(
                      { home_show_brochures: settings.home_show_brochures === "false" ? "true" : "false" },
                      settings.home_show_brochures === "false" ? "Brochures section shown." : "Brochures section hidden."
                    )
                  }
                  className="px-3.5 py-2 rounded-md border border-slate-300 text-[#001433] text-xs font-bold hover:border-[#09529E] cursor-pointer"
                >
                  {settings.home_show_brochures === "false" ? "Show Section" : "Hide Section"}
                </button>
                {brochures.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      setBrochuresDraft([]);
                      await onSaveSubset({ home_brochures_json: JSON.stringify([]) }, "All brochure cards deleted.");
                    }}
                    className="px-3.5 py-2 rounded-md bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Delete All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setBrochuresDraft(brochures);
                    setBrochuresMeta({
                      kicker: settings.home_brochures_kicker || "PUBLICATIONS",
                      heading: settings.home_brochures_heading || "BROCHURES",
                    });
                    setModal("brochures");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#001433] cursor-pointer"
                >
                  Edit Brochures
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {brochures.map((b, i) => (
                <div key={i} className="bg-[#F7F8FA] border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#09529E] mb-1">
                      {b.subtitle}
                    </div>
                    <h3 className="text-lg font-bold text-[#001433] mb-2">{b.title}</h3>
                    <p className="text-sm text-[#54595F] mb-4">{b.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-[#09529E]">View Brochure ⇢</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = brochures.filter((_, idx) => idx !== i);
                        setBrochuresDraft(next);
                        await onSaveSubset({ home_brochures_json: JSON.stringify(next) }, "Brochure deleted.");
                      }}
                      className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. LATEST UPDATES (ANNOUNCEMENTS) MIRROR */}
        <section className={`py-16 bg-white border-b border-slate-200 px-6 sm:px-10 ${settings.home_show_updates === "false" ? "opacity-55" : ""}`}>
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                    {settings.home_updates_kicker || "BULLETIN BOARD"}
                  </span>
                  {settings.home_show_updates === "false" && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden on Live Site
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                  {settings.home_updates_heading || "LATEST UPDATES"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveSubset(
                      { home_show_updates: settings.home_show_updates === "false" ? "true" : "false" },
                      settings.home_show_updates === "false" ? "Latest Updates section shown." : "Latest Updates section hidden."
                    )
                  }
                  className="px-3.5 py-2 rounded-md border border-slate-300 text-[#001433] text-xs font-bold hover:border-[#09529E] cursor-pointer"
                >
                  {settings.home_show_updates === "false" ? "Show Section" : "Hide Section"}
                </button>
                {announcements.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await Promise.all(
                        announcements.map((a) => fetch(`/api/admin/announcements/${a.id}`, { method: "DELETE" }))
                      );
                      setAnnouncements([]);
                      notify("All updates deleted.");
                      router.refresh();
                    }}
                    className="px-3.5 py-2 rounded-md bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Delete All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUpdatesMeta({
                      kicker: settings.home_updates_kicker || "BULLETIN BOARD",
                      heading: settings.home_updates_heading || "LATEST UPDATES",
                    });
                    setModal("updatesMeta");
                  }}
                  className="px-3.5 py-2 rounded-md border border-[#09529E]/30 text-[#09529E] text-xs font-bold hover:bg-[#09529E]/5 cursor-pointer"
                >
                  Edit Heading
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnnDraft({ category: "announcement", title: "", body: "" });
                    setModal("announcement");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#001433] cursor-pointer"
                >
                  + Add Update
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className={`p-5 rounded-xl border ${
                    a.is_active ? "bg-[#F7F8FA] border-slate-200" : "bg-red-50 border-red-200 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#09529E]">
                      {a.category}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`/api/admin/announcements/${a.id}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              title: a.title,
                              body: a.body,
                              category: a.category,
                              is_active: a.is_active ? 0 : 1,
                            }),
                          });
                          if (!res.ok) {
                            notify("Failed to update visibility.", "err");
                            return;
                          }
                          setAnnouncements(
                            announcements.map((x) =>
                              x.id === a.id ? { ...x, is_active: a.is_active ? 0 : 1 } : x
                            )
                          );
                          notify(a.is_active ? "Hidden from public." : "Visible on public site.");
                          router.refresh();
                        }}
                        className="font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        {a.is_active ? "Visible" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAnnDraft({
                            id: a.id,
                            category: a.category,
                            title: a.title,
                            body: a.body,
                          });
                          setModal("announcement");
                        }}
                        className="font-semibold text-[#09529E] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/announcements/${a.id}`, { method: "DELETE" });
                          setAnnouncements(announcements.filter((x) => x.id !== a.id));
                          notify("Announcement deleted.");
                          router.refresh();
                        }}
                        className="font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <h3 className="font-bold text-[#001433] text-base mb-1">{a.title}</h3>
                  <p className="text-xs text-[#54595F] line-clamp-3">{a.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. OUR AFFILIATES MIRROR */}
        <section className={`py-16 bg-[#F7F8FA] border-b border-slate-200 px-6 sm:px-10 ${settings.home_show_affiliates === "false" ? "opacity-55" : ""}`}>
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                    {settings.home_affiliates_kicker || "PARTNERS & HOST"}
                  </span>
                  {settings.home_show_affiliates === "false" && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden on Live Site
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                  {settings.home_affiliates_heading || "OUR AFFILIATES"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveSubset(
                      { home_show_affiliates: settings.home_show_affiliates === "false" ? "true" : "false" },
                      settings.home_show_affiliates === "false" ? "Affiliates section shown." : "Affiliates section hidden."
                    )
                  }
                  className="px-3.5 py-2 rounded-md border border-slate-300 text-[#001433] text-xs font-bold hover:border-[#09529E] cursor-pointer"
                >
                  {settings.home_show_affiliates === "false" ? "Show Section" : "Hide Section"}
                </button>
                {affiliates.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      setAffiliatesDraft([]);
                      await onSaveSubset({ home_affiliates_json: JSON.stringify([]) }, "All affiliate cards deleted.");
                    }}
                    className="px-3.5 py-2 rounded-md bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Delete All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAffiliatesDraft(affiliates);
                    setAffiliatesMeta({
                      kicker: settings.home_affiliates_kicker || "PARTNERS & HOST",
                      heading: settings.home_affiliates_heading || "OUR AFFILIATES",
                    });
                    setModal("affiliates");
                  }}
                  className="px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#001433] cursor-pointer"
                >
                  Edit Affiliates
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {affiliates.map((aff, i) => (
                <div key={i} className="relative bg-white border border-slate-200 rounded-xl p-4 text-center flex flex-col items-center gap-2">
                  <button
                    type="button"
                    title="Delete affiliate"
                    onClick={async () => {
                      const next = affiliates.filter((_, idx) => idx !== i);
                      setAffiliatesDraft(next);
                      await onSaveSubset({ home_affiliates_json: JSON.stringify(next) }, "Affiliate deleted.");
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    ✕
                  </button>
                  {aff.logo ? (
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 p-1">
                      <Image src={aff.logo} alt={aff.name} fill className="object-contain p-0.5" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-[#09529E]/10 text-[#09529E] text-xs font-extrabold flex items-center justify-center">
                      {aff.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="text-sm font-bold text-[#001433]">{aff.name}</div>
                  <div className="text-[11px] uppercase text-[#54595F]">{aff.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. EXACT 4-COLUMN FOOTER MIRROR */}
        <footer className="bg-[#001433] text-white px-6 sm:px-10 py-12 relative">
          <button
            type="button"
            onClick={() => {
              setFooterDraft({
                footer_bio_extra: settings.footer_bio_extra || "",
                club_email: settings.club_email || "nsumunc@northsouth.edu",
                club_facebook: settings.club_facebook || "https://facebook.com",
                club_instagram: settings.club_instagram || "https://instagram.com",
                footer_copyright: settings.footer_copyright || "© 2026 NSUMUNC. All rights reserved.",
              });
              setModal("footer");
            }}
            className="absolute top-4 right-4 px-4 py-2 rounded-md bg-[#09529E] text-white text-xs font-bold hover:bg-[#218CED] cursor-pointer"
          >
            Edit Footer &amp; Contact
          </button>

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/15">
            <div className="md:col-span-4 space-y-3">
              <div className="font-extrabold text-lg text-white">{settings.club_short_name || "NSUMUNC"}</div>
              <p className="text-xs text-white/75 leading-relaxed">
                {settings.footer_bio_extra ||
                  "North South University Model United Nations Club — cultivating diplomacy, leadership, and international dialogue."}
              </p>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-6 text-xs text-white/75">
              <div>
                <div className="font-bold text-white uppercase tracking-wider mb-2">Activities</div>
                <div>Events · MDPs · Registration · Newsletter</div>
                <div className="font-bold text-white uppercase tracking-wider mt-4 mb-2">Faculty Advisor</div>
                <div>Current Advisor · About NSUMUNC</div>
              </div>
              <div>
                <div className="font-bold text-white uppercase tracking-wider mb-2">Governing Panel</div>
                <div>Executive Board · Sub-EB · Past Boards (Legacy)</div>
                <div className="font-bold text-white uppercase tracking-wider mt-4 mb-2">Hall Of Fame</div>
                <div>Awards &amp; Delegations · Gallery</div>
              </div>
            </div>
            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-bold text-sm text-white">Contact Us</div>
              <div className="text-[#6EC1E4]">{settings.club_email || "nsumunc@northsouth.edu"}</div>
              <div className="px-3 py-1.5 rounded bg-white/10 text-white/50">Inline Contact Form</div>
            </div>
          </div>
          <div className="max-w-6xl mx-auto pt-4 text-xs text-white/60">
            {settings.footer_copyright || "© 2026 NSUMUNC. All rights reserved."}
          </div>
        </footer>
      </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          EDIT MODALS
         ═══════════════════════════════════════════════════════════════════ */}
      {modal && typeof document !== "undefined" && createPortal(
        <div
          onClick={() => setModal(null)}
          className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-xl font-extrabold text-[#001433] capitalize">
                Edit {modal.replace(/([A-Z])/g, " $1")}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="text-xs font-bold text-slate-500 hover:text-[#001433] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {modal === "navbar" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>Short Name</label>
                    <input
                      className={INPUT_CLS}
                      value={navDraft.club_short_name}
                      onChange={(e) => setNavDraft({ ...navDraft, club_short_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>University</label>
                    <input
                      className={INPUT_CLS}
                      value={navDraft.club_university}
                      onChange={(e) => setNavDraft({ ...navDraft, club_university: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>CTA Button Label</label>
                    <input
                      className={INPUT_CLS}
                      value={navDraft.nav_cta_label}
                      onChange={(e) => setNavDraft({ ...navDraft, nav_cta_label: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>CTA Link</label>
                    <input
                      className={INPUT_CLS}
                      value={navDraft.nav_cta_href}
                      onChange={(e) => setNavDraft({ ...navDraft, nav_cta_href: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLS}>Navigation Tabs</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {navItemsDraft.map((item, idx) => (
                      <div key={item.id + idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          className={`${INPUT_CLS} col-span-5`}
                          value={item.label}
                          onChange={(e) => {
                            const n = [...navItemsDraft];
                            n[idx] = { ...n[idx], label: e.target.value };
                            setNavItemsDraft(n);
                          }}
                          placeholder="Tab Label"
                        />
                        <input
                          className={`${INPUT_CLS} col-span-5`}
                          value={item.href || ""}
                          onChange={(e) => {
                            const n = [...navItemsDraft];
                            n[idx] = { ...n[idx], href: e.target.value };
                            setNavItemsDraft(n);
                          }}
                          placeholder="/path"
                        />
                        <button
                          type="button"
                          onClick={() => setNavItemsDraft(navItemsDraft.filter((_, i) => i !== idx))}
                          className="col-span-2 text-xs font-bold text-red-600 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNavItemsDraft([
                        ...navItemsDraft,
                        { id: `tab-${Date.now()}`, label: "New Tab", href: "/", is_active: true },
                      ])
                    }
                    className="mt-2 text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Navigation Tab
                  </button>
                </div>
                <div>
                  <label className={LABEL_CLS}>Upload Club Logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadAsset(f);
                      if (url) setNavDraft({ ...navDraft, club_logo_image: url });
                    }}
                    className="text-xs"
                  />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onSaveSubset(
                      { ...navDraft, nav_items_json: JSON.stringify(navItemsDraft) },
                      "Navbar, Tabs & Logos updated."
                    );
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Navbar
                </button>
              </div>
            )}

            {modal === "hero" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>Headline Part 1</label>
                    <input
                      className={INPUT_CLS}
                      value={heroDraft.hero_headline_1}
                      onChange={(e) => setHeroDraft({ ...heroDraft, hero_headline_1: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Headline Part 2</label>
                    <input
                      className={INPUT_CLS}
                      value={heroDraft.hero_headline_2}
                      onChange={(e) => setHeroDraft({ ...heroDraft, hero_headline_2: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLS}>Tagline</label>
                  <input
                    className={INPUT_CLS}
                    value={heroDraft.hero_tagline}
                    onChange={(e) => setHeroDraft({ ...heroDraft, hero_tagline: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Description</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLS}
                    value={heroDraft.hero_subtext}
                    onChange={(e) => setHeroDraft({ ...heroDraft, hero_subtext: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Slideshow Photos</label>
                  <div className="grid grid-cols-3 gap-2.5 mb-3">
                    {safeJson<string[]>(heroDraft.hero_slides_json, []).map((src, i) => (
                      <div key={i} className="relative aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <Image src={src} alt={`Slide ${i + 1}`} fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            const next = safeJson<string[]>(heroDraft.hero_slides_json, []).filter((_, idx) => idx !== i);
                            setHeroDraft({ ...heroDraft, hero_slides_json: JSON.stringify(next) });
                          }}
                          className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadAsset(f);
                      if (url) {
                        const next = [...safeJson<string[]>(heroDraft.hero_slides_json, []), url];
                        setHeroDraft({ ...heroDraft, hero_slides_json: JSON.stringify(next), hero_image: url });
                      }
                    }}
                    className="text-xs"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#001433] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={heroDraft.hero_greeting_show !== "false"}
                    onChange={(e) =>
                      setHeroDraft({ ...heroDraft, hero_greeting_show: e.target.checked ? "true" : "false" })
                    }
                  />
                  Show time-based greeting pill in top-right corner
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onSaveSubset(heroDraft, "Hero section updated.");
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Hero
                </button>
              </div>
            )}

            {modal === "buttons" && (
              <div className="space-y-4">
                {buttonsDraft.map((btn, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      className={`${INPUT_CLS} col-span-5`}
                      value={btn.label}
                      onChange={(e) => {
                        const next = [...buttonsDraft];
                        next[i] = { ...next[i], label: e.target.value };
                        setButtonsDraft(next);
                      }}
                      placeholder="Label"
                    />
                    <input
                      className={`${INPUT_CLS} col-span-5`}
                      value={btn.href}
                      onChange={(e) => {
                        const next = [...buttonsDraft];
                        next[i] = { ...next[i], href: e.target.value };
                        setButtonsDraft(next);
                      }}
                      placeholder="/events"
                    />
                    <button
                      type="button"
                      onClick={() => setButtonsDraft(buttonsDraft.filter((_, idx) => idx !== i))}
                      className="col-span-2 text-xs font-bold text-red-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setButtonsDraft([...buttonsDraft, { label: "New Button", href: "/contact", variant: "blue" }])
                    }
                    className="text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Button
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveSubset({ hero_buttons_json: JSON.stringify(buttonsDraft) }, "Hero buttons saved.");
                      setModal(null);
                    }}
                    className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Buttons
                  </button>
                </div>
              </div>
            )}

            {modal === "about" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>Section Label</label>
                    <input
                      className={INPUT_CLS}
                      value={aboutDraft.label}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, label: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Heading</label>
                    <input
                      className={INPUT_CLS}
                      value={aboutDraft.heading}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heading: e.target.value })}
                    />
                  </div>
                </div>
                {aboutDraft.paragraphs.map((p, i) => (
                  <div key={i}>
                    <label className={LABEL_CLS}>Paragraph {i + 1}</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLS}
                      value={p}
                      onChange={(e) => {
                        const next = [...aboutDraft.paragraphs];
                        next[i] = e.target.value;
                        setAboutDraft({ ...aboutDraft, paragraphs: next });
                      }}
                    />
                  </div>
                ))}
                <div>
                  <label className={LABEL_CLS}>
                    Club Logo Size: {Math.min(360, Math.max(100, Number(aboutDraft.logo_size ?? 220) || 220))}px
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={360}
                    step={4}
                    value={Math.min(360, Math.max(100, Number(aboutDraft.logo_size ?? 220) || 220))}
                    onChange={(e) =>
                      setAboutDraft({ ...aboutDraft, logo_size: Number(e.target.value) })
                    }
                    className="w-full accent-[#09529E]"
                  />
                  <div className="mt-3 p-4 rounded-xl bg-[#07142b] flex items-center justify-center">
                    <div
                      className="relative max-w-full"
                      style={{
                        width: `${Math.min(200, Math.max(80, Math.round((aboutDraft.logo_size ?? 220) * 0.6)))}px`,
                        height: `${Math.min(200, Math.max(80, Math.round((aboutDraft.logo_size ?? 220) * 0.6)))}px`,
                      }}
                    >
                      <Image
                        src={aboutLogoDraft || clubLogo}
                        alt="Club Logo Preview"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLS}>Replace Club Logo (Optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadAsset(f);
                      if (url) setAboutLogoDraft(url);
                    }}
                    className="text-xs"
                  />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const payload: Record<string, string> = {
                      home_about_json: JSON.stringify(aboutDraft),
                    };
                    if (aboutLogoDraft && aboutLogoDraft !== clubLogo) {
                      payload.club_logo_image = aboutLogoDraft;
                    }
                    await onSaveSubset(payload, "About Us updated.");
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save About Us
                </button>
              </div>
            )}

            {modal === "recentEvents" && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className={INPUT_CLS}
                    value={eventsMeta.kicker}
                    onChange={(e) => setEventsMeta({ ...eventsMeta, kicker: e.target.value })}
                    placeholder="Kicker"
                  />
                  <input
                    className={INPUT_CLS}
                    value={eventsMeta.heading}
                    onChange={(e) => setEventsMeta({ ...eventsMeta, heading: e.target.value })}
                    placeholder="Heading"
                  />
                </div>
                {eventsDraft.map((ev, i) => (
                  <div key={i} className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-2.5">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className={INPUT_CLS}
                        value={ev.subtitle}
                        onChange={(e) => {
                          const next = [...eventsDraft];
                          next[i] = { ...next[i], subtitle: e.target.value };
                          setEventsDraft(next);
                        }}
                        placeholder="Subtitle"
                      />
                      <input
                        className={INPUT_CLS}
                        value={ev.title}
                        onChange={(e) => {
                          const next = [...eventsDraft];
                          next[i] = { ...next[i], title: e.target.value };
                          setEventsDraft(next);
                        }}
                        placeholder="Title"
                      />
                    </div>
                    <textarea
                      rows={2}
                      className={INPUT_CLS}
                      value={ev.description}
                      onChange={(e) => {
                        const next = [...eventsDraft];
                        next[i] = { ...next[i], description: e.target.value };
                        setEventsDraft(next);
                      }}
                    />
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await uploadAsset(f);
                          if (url) {
                            const next = [...eventsDraft];
                            next[i] = { ...next[i], image: url };
                            setEventsDraft(next);
                          }
                        }}
                        className="text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setEventsDraft(eventsDraft.filter((_, idx) => idx !== i))}
                        className="text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setEventsDraft([
                        ...eventsDraft,
                        {
                          subtitle: "EVENT",
                          title: "New Event",
                          description: "Event summary.",
                          image: "/emun-team.jpg",
                          href: "/events",
                        },
                      ])
                    }
                    className="text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Event Block
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      await onSaveSubset(
                        {
                          home_events_kicker: eventsMeta.kicker,
                          home_events_heading: eventsMeta.heading,
                          home_recent_events_json: JSON.stringify(eventsDraft),
                        },
                        "Recent Events updated."
                      );
                      setModal(null);
                    }}
                    className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Recent Events
                  </button>
                </div>
              </div>
            )}

            {modal === "brochures" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className={INPUT_CLS}
                    value={brochuresMeta.kicker}
                    onChange={(e) => setBrochuresMeta({ ...brochuresMeta, kicker: e.target.value })}
                  />
                  <input
                    className={INPUT_CLS}
                    value={brochuresMeta.heading}
                    onChange={(e) => setBrochuresMeta({ ...brochuresMeta, heading: e.target.value })}
                  />
                </div>
                {brochuresDraft.map((b, i) => (
                  <div key={i} className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className={INPUT_CLS}
                        value={b.subtitle}
                        onChange={(e) => {
                          const next = [...brochuresDraft];
                          next[i] = { ...next[i], subtitle: e.target.value };
                          setBrochuresDraft(next);
                        }}
                      />
                      <input
                        className={INPUT_CLS}
                        value={b.title}
                        onChange={(e) => {
                          const next = [...brochuresDraft];
                          next[i] = { ...next[i], title: e.target.value };
                          setBrochuresDraft(next);
                        }}
                      />
                    </div>
                    <input
                      className={INPUT_CLS}
                      value={b.description}
                      onChange={(e) => {
                        const next = [...brochuresDraft];
                        next[i] = { ...next[i], description: e.target.value };
                        setBrochuresDraft(next);
                      }}
                    />
                    <div className="flex items-center gap-3">
                      <input
                        className={INPUT_CLS}
                        value={b.href}
                        onChange={(e) => {
                          const next = [...brochuresDraft];
                          next[i] = { ...next[i], href: e.target.value };
                          setBrochuresDraft(next);
                        }}
                        placeholder="/registration or PDF URL"
                      />
                      <button
                        type="button"
                        onClick={() => setBrochuresDraft(brochuresDraft.filter((_, idx) => idx !== i))}
                        className="text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setBrochuresDraft([
                        ...brochuresDraft,
                        { subtitle: "PUBLICATION", title: "New Brochure", description: "Details.", href: "/registration" },
                      ])
                    }
                    className="text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Brochure
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveSubset(
                        {
                          home_brochures_kicker: brochuresMeta.kicker,
                          home_brochures_heading: brochuresMeta.heading,
                          home_brochures_json: JSON.stringify(brochuresDraft),
                        },
                        "Brochures updated."
                      );
                      setModal(null);
                    }}
                    className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Brochures
                  </button>
                </div>
              </div>
            )}

            {modal === "affiliates" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className={INPUT_CLS}
                    value={affiliatesMeta.kicker}
                    onChange={(e) => setAffiliatesMeta({ ...affiliatesMeta, kicker: e.target.value })}
                  />
                  <input
                    className={INPUT_CLS}
                    value={affiliatesMeta.heading}
                    onChange={(e) => setAffiliatesMeta({ ...affiliatesMeta, heading: e.target.value })}
                  />
                </div>
                {affiliatesDraft.map((a, i) => (
                  <div key={i} className="p-3 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-2.5">
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <input
                        className={`${INPUT_CLS} col-span-5`}
                        value={a.name}
                        placeholder="Partner / Organization Name"
                        onChange={(e) => {
                          const next = [...affiliatesDraft];
                          next[i] = { ...next[i], name: e.target.value };
                          setAffiliatesDraft(next);
                        }}
                      />
                      <input
                        className={`${INPUT_CLS} col-span-5`}
                        value={a.role}
                        placeholder="Role (e.g. Host, Partner)"
                        onChange={(e) => {
                          const next = [...affiliatesDraft];
                          next[i] = { ...next[i], role: e.target.value };
                          setAffiliatesDraft(next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setAffiliatesDraft(affiliatesDraft.filter((_, idx) => idx !== i))}
                        className="col-span-2 text-xs font-bold text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {a.logo ? (
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-white border border-slate-200 flex-shrink-0">
                          <Image src={a.logo} alt={a.name} fill className="object-contain p-1" />
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-white border border-dashed border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0">
                          Logo
                        </div>
                      )}
                      <label className="px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs font-semibold text-[#001433] hover:border-[#09529E] cursor-pointer">
                        Upload Photo / Logo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await uploadAsset(f);
                            if (url) {
                              const next = [...affiliatesDraft];
                              next[i] = { ...next[i], logo: url };
                              setAffiliatesDraft(next);
                            }
                          }}
                        />
                      </label>
                      {a.logo && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...affiliatesDraft];
                            next[i] = { ...next[i], logo: "" };
                            setAffiliatesDraft(next);
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          Remove Logo
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setAffiliatesDraft([...affiliatesDraft, { name: "New Partner", role: "Partner", logo: "" }])
                    }
                    className="text-xs font-bold text-[#09529E] hover:underline cursor-pointer"
                  >
                    + Add Affiliate
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveSubset(
                        {
                          home_affiliates_kicker: affiliatesMeta.kicker,
                          home_affiliates_heading: affiliatesMeta.heading,
                          home_affiliates_json: JSON.stringify(affiliatesDraft),
                        },
                        "Affiliates updated."
                      );
                      setModal(null);
                    }}
                    className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                  >
                    Save Affiliates
                  </button>
                </div>
              </div>
            )}

            {modal === "updatesMeta" && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLS}>Section Kicker</label>
                  <input
                    className={INPUT_CLS}
                    value={updatesMeta.kicker}
                    onChange={(e) => setUpdatesMeta({ ...updatesMeta, kicker: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Section Heading</label>
                  <input
                    className={INPUT_CLS}
                    value={updatesMeta.heading}
                    onChange={(e) => setUpdatesMeta({ ...updatesMeta, heading: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveSubset(
                      {
                        home_updates_kicker: updatesMeta.kicker,
                        home_updates_heading: updatesMeta.heading,
                      },
                      "Latest Updates heading updated."
                    );
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Heading
                </button>
              </div>
            )}

            {modal === "footer" && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLS}>Footer Bio</label>
                  <textarea
                    rows={2}
                    className={INPUT_CLS}
                    value={footerDraft.footer_bio_extra}
                    onChange={(e) => setFooterDraft({ ...footerDraft, footer_bio_extra: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>Contact Email</label>
                    <input
                      className={INPUT_CLS}
                      value={footerDraft.club_email}
                      onChange={(e) => setFooterDraft({ ...footerDraft, club_email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Copyright</label>
                    <input
                      className={INPUT_CLS}
                      value={footerDraft.footer_copyright}
                      onChange={(e) => setFooterDraft({ ...footerDraft, footer_copyright: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Facebook URL</label>
                    <input
                      className={INPUT_CLS}
                      value={footerDraft.club_facebook}
                      onChange={(e) => setFooterDraft({ ...footerDraft, club_facebook: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Instagram URL</label>
                    <input
                      className={INPUT_CLS}
                      value={footerDraft.club_instagram}
                      onChange={(e) => setFooterDraft({ ...footerDraft, club_instagram: e.target.value })}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveSubset(footerDraft, "Footer updated.");
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Footer
                </button>
              </div>
            )}

            {modal === "announcement" && (
              <div className="space-y-4">
                <div>
                  <label className={LABEL_CLS}>Category</label>
                  <input
                    className={INPUT_CLS}
                    value={annDraft.category}
                    onChange={(e) => setAnnDraft({ ...annDraft, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Title</label>
                  <input
                    className={INPUT_CLS}
                    value={annDraft.title}
                    onChange={(e) => setAnnDraft({ ...annDraft, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Body</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLS}
                    value={annDraft.body}
                    onChange={(e) => setAnnDraft({ ...annDraft, body: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!annDraft.title.trim()) return notify("Title is required.", "err");
                    if (annDraft.id) {
                      await fetch(`/api/admin/announcements/${annDraft.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(annDraft),
                      });
                    } else {
                      await fetch("/api/admin/announcements", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(annDraft),
                      });
                    }
                    const list = await (await fetch("/api/admin/announcements")).json();
                    setAnnouncements(list.announcements || []);
                    notify("Update saved.");
                    setModal(null);
                    router.refresh();
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Save Update
                </button>
              </div>
            )}

            {modal === "password" && (
              <div className="space-y-4">
                <p className="text-xs text-[#54595F]">
                  Update the password used to log in at <code>/admin/login</code>.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>New Password</label>
                    <input
                      type="password"
                      className={INPUT_CLS}
                      value={pwDraft.next}
                      onChange={(e) => setPwDraft({ ...pwDraft, next: e.target.value })}
                      placeholder="At least 4 characters"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Confirm Password</label>
                    <input
                      type="password"
                      className={INPUT_CLS}
                      value={pwDraft.confirm}
                      onChange={(e) => setPwDraft({ ...pwDraft, confirm: e.target.value })}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy || !pwDraft.next.trim()}
                  onClick={async () => {
                    if (pwDraft.next.trim().length < 4) {
                      return notify("Password must be at least 4 characters.", "err");
                    }
                    if (pwDraft.next !== pwDraft.confirm) {
                      return notify("Passwords do not match.", "err");
                    }
                    await onSaveSubset({ admin_password: pwDraft.next.trim() }, "Admin password updated.");
                    setPwDraft({ next: "", confirm: "" });
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-md bg-[#09529E] text-white text-sm font-bold cursor-pointer"
                >
                  Update Admin Password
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
