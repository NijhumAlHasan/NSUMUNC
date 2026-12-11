"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NSUMUN_DATA } from "@/lib/nsumun-site-data";
import type { Announcement, TeamMember } from "@/lib/db";

export type HomeAboutData = {
  label: string;
  heading: string;
  paragraphs: string[];
  image: string;
  logo_size?: number;
  socials: { name: string; href: string }[];
};

export type HomeRecentEvent = {
  subtitle: string;
  title: string;
  description: string;
  image: string;
  href: string;
};

export type HomeBrochure = {
  subtitle: string;
  title: string;
  description: string;
  href: string;
};

export type HomeAffiliate = {
  name: string;
  role: string;
  logo?: string;
};

function safeJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function HomeNsuMunClient({
  settings = {},
  heroButtons,
  announcements = [],
}: {
  settings?: Record<string, string>;
  heroButtons: { label: string; href: string }[];
  executiveMembers: TeamMember[];
  announcements?: Announcement[];
}) {
  const headline = settings.hero_headline_1
    ? `${settings.hero_headline_1}${settings.hero_headline_2 ? ` ${settings.hero_headline_2}` : ""}`
    : NSUMUN_DATA.hero.title;
  const tagline = settings.hero_tagline || NSUMUN_DATA.hero.tagline;
  const heroDesc = settings.hero_subtext || NSUMUN_DATA.hero.description;
  const heroImage = settings.hero_image || NSUMUN_DATA.hero.image;
  const clubLogo = settings.club_logo_image || "/uploads/nsumun-logo-official.jpg";
  const nsuLogo = settings.nsu_logo_image || "/nsu-monogram.svg";
  const nsuLogoShow = settings.nsu_logo_show !== "false";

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

  const [greeting, setGreeting] = useState<string>("");
  useEffect(() => {
    const updateGreeting = () => {
      const h = new Date().getHours();
      if (h >= 5 && h < 12) setGreeting("Good Morning");
      else if (h >= 12 && h < 17) setGreeting("Good Afternoon");
      else if (h >= 17 && h < 21) setGreeting("Good Evening");
      else setGreeting("Good Night");
    };
    updateGreeting();
    const timer = setInterval(updateGreeting, 60000);
    return () => clearInterval(timer);
  }, []);

  const showGreeting = settings.hero_greeting_show !== "false";
  const tintPct = Math.min(90, Math.max(0, Number(settings.hero_overlay_opacity ?? 40) || 40));
  const tintAlpha = (tintPct / 100).toFixed(2);
  const tintTopAlpha = ((tintPct * 0.55) / 100).toFixed(2);
  const heroHeightVh = Math.min(100, Math.max(40, Number(settings.hero_height_vh ?? 84) || 84));

  const parsedSlides = safeJson<string[]>(settings.hero_slides_json, []);
  const slides = parsedSlides.length > 0 ? parsedSlides : [heroImage];
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [slides.length]);

  return (
    <div className="bg-white text-[#1B1C1E]">
      {/* 1. HERO (Crossfading Photo Slideshow + Adjustable Scrim, bleeds under floating navbar) */}
      <section
        className="relative flex items-center justify-center bg-[#111827] text-white overflow-hidden group pt-24"
        style={{ minHeight: `${heroHeightVh}vh` }}
      >
        {slides.map((src, idx) => (
          <Image
            key={`${src}-${idx}`}
            src={src}
            alt={`${headline} slide ${idx + 1}`}
            fill
            priority={idx === 0}
            className={`object-cover object-center transition-opacity duration-1000 ease-in-out ${
              idx === slideIdx ? "opacity-90 animate-hero-zoom-out" : "opacity-0 scale-110"
            }`}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(10,15,24,${tintTopAlpha}) 0%, rgba(10,15,24,${tintAlpha}) 100%)`,
          }}
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/25 cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/25 cursor-pointer"
            >
              ›
            </button>
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {showGreeting && greeting && (
          <div
            aria-label="Time-based greeting"
            className="absolute top-24 right-5 sm:top-24 sm:right-8 z-20 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold tracking-wide shadow-sm animate-page-enter"
          >
            {greeting}
          </div>
        )}

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            {clubLogo && (
              <Image
                src={clubLogo}
                alt="NSUMUN Logo"
                width={68}
                height={68}
                className="rounded-full object-cover border-2 border-white/30 shadow-lg"
              />
            )}
            {nsuLogoShow && nsuLogo && (
              <Image
                src={nsuLogo}
                alt="North South University Logo"
                width={60}
                height={60}
                className="rounded-full object-contain bg-white p-1.5 shadow-lg"
              />
            )}
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-4">
            {headline}
          </h1>
          <div className="text-xl sm:text-2xl font-bold text-[#6EC1E4] tracking-wide mb-5">
            {tagline}
          </div>
          <p className="text-base sm:text-lg text-white/85 leading-relaxed mb-9 max-w-2xl mx-auto">
            {heroDesc}
          </p>

          <div className="flex flex-wrap justify-center gap-3.5">
            {heroButtons.length > 0 ? (
              heroButtons.map((btn, idx) => (
                <Link
                  key={idx}
                  href={btn.href || "/registration"}
                  className={
                    idx === 0
                      ? "px-7 py-3.5 rounded-md bg-[#09529E] text-white text-sm font-bold uppercase tracking-wider hover:bg-[#218CED] transition-colors"
                      : "px-7 py-3.5 rounded-md border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                  }
                >
                  {btn.label}
                </Link>
              ))
            ) : (
              <Link
                href="/registration"
                className="px-7 py-3.5 rounded-md bg-[#09529E] text-white text-sm font-bold uppercase tracking-wider hover:bg-[#218CED] transition-colors"
              >
                Join Us
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. ABOUT US */}
      {settings.home_show_about !== "false" && (
      <section className="nsu-executive-stage py-20 border-b border-white/10" id="about">
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#6EC1E4] mb-2">
                {about.label}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
                {about.heading}
              </h2>

              <div className="space-y-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-[65ch] mb-8">
                {about.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  Follow Us:
                </span>
                <div className="flex items-center gap-3">
                  {about.socials.map((soc) => (
                    <a
                      key={soc.name}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-md border border-white/20 bg-white/5 text-xs font-semibold text-white hover:border-[#218CED] hover:bg-[#218CED] transition-colors"
                    >
                      {soc.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-8 shadow-2xl">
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
      )}

      {/* 3. RECENT EVENTS (Asymmetric Lead Spread + Numbered Editorial Grid) */}
      {settings.home_show_recent_events !== "false" && (
      <section className="py-20 bg-[#F7F8FA] border-b border-slate-200" id="events">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-10 border-b border-slate-200">
            <div>
              <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#09529E] mb-2">
                {settings.home_events_kicker || "EVENTS"}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#001433] tracking-tight">
                {settings.home_events_heading || "RECENT EVENTS"}
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#09529E] hover:text-[#001433] transition-colors"
            >
              See All Events ⇢
            </Link>
          </div>

          {recentEvents.length > 0 && (
            <div className="space-y-8">
              {/* Lead Featured Event Spread (01) */}
              <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200/80 bg-[#07142B] text-white shadow-lg">
                <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] overflow-hidden">
                  <Image
                    src={recentEvents[0].image}
                    alt={recentEvents[0].title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#07142B]/40" />
                  <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold tracking-widest uppercase text-white">
                    01 · Featured
                  </span>
                </div>
                <div className="lg:col-span-5 p-8 sm:p-11 flex flex-col justify-between bg-gradient-to-b from-[#0A1D3F] to-[#07142B]">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] mb-3">
                      {recentEvents[0].subtitle}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-4">
                      {recentEvents[0].title}
                    </h3>
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
                      {recentEvents[0].description}
                    </p>
                  </div>
                  <div className="pt-5 border-t border-white/10">
                    <Link
                      href={recentEvents[0].href || "/events"}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#09529E] hover:bg-[#218CED] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Explore Event ⇢
                    </Link>
                  </div>
                </div>
              </article>

              {/* Secondary Events Editorial Grid (02, 03...) */}
              {recentEvents.length > 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recentEvents.slice(1).map((ev, idx) => (
                    <article
                      key={idx + 1}
                      className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#09529E]/50 transition-colors"
                    >
                      <div>
                        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                          <Image
                            src={ev.image}
                            alt={ev.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <span className="absolute top-4 left-4 w-9 h-9 rounded-full bg-[#001433]/85 backdrop-blur-sm text-white text-xs font-extrabold flex items-center justify-center">
                            {String(idx + 2).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="p-7">
                          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#09529E] mb-2">
                            {ev.subtitle}
                          </div>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-[#001433] mb-3 leading-snug">
                            {ev.title}
                          </h3>
                          <p className="text-sm text-[#54595F] leading-relaxed">
                            {ev.description}
                          </p>
                        </div>
                      </div>
                      <div className="px-7 pb-6 pt-3 border-t border-slate-100">
                        <Link
                          href={ev.href || "/events"}
                          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#09529E] hover:text-[#001433] transition-colors"
                        >
                          See More ⇢
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      )}

      {/* 4. BROCHURES */}
      {settings.home_show_brochures !== "false" && (
      <section className="py-20 bg-white border-b border-slate-200" id="brochures">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-12">
            <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] mb-2">
              {settings.home_brochures_kicker || "PUBLICATIONS"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#001433]">
              {settings.home_brochures_heading || "BROCHURES"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {brochures.map((b, idx) => (
              <div
                key={idx}
                className="liquid-glass rounded-xl p-7 flex flex-col justify-between hover:border-[#09529E]"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#09529E] mb-2">
                    {b.subtitle}
                  </div>
                  <h3 className="text-lg font-bold text-[#001433] mb-2">{b.title}</h3>
                  <p className="text-sm text-[#54595F] leading-relaxed mb-6">{b.description}</p>
                </div>
                <Link
                  href={b.href || "/registration"}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#09529E] hover:text-[#001433] transition-colors"
                >
                  View Brochure ⇢
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 5. LATEST ANNOUNCEMENTS */}
      {settings.home_show_updates !== "false" && announcements.length > 0 && (
        <section className="py-16 bg-[#F4F7FB] border-b border-slate-200" id="updates">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] mb-1">
                {settings.home_updates_kicker || "BULLETIN BOARD"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
                {settings.home_updates_heading || "LATEST UPDATES"}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="liquid-glass rounded-xl p-6"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#09529E] mb-1.5">
                    {a.category}
                  </div>
                  <h3 className="text-lg font-bold text-[#001433] mb-2">{a.title}</h3>
                  <p className="text-sm text-[#54595F] leading-relaxed">{a.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. OUR AFFILIATES */}
      {settings.home_show_affiliates !== "false" && (
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] mb-2">
              {settings.home_affiliates_kicker || "PARTNERS & HOST"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433]">
              {settings.home_affiliates_heading || "OUR AFFILIATES"}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {affiliates.map((aff, idx) => (
              <div
                key={idx}
                className="liquid-glass rounded-xl p-5 text-center flex flex-col items-center justify-center gap-2.5"
              >
                {aff.logo ? (
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-slate-100 p-1.5 flex-shrink-0">
                    <Image src={aff.logo} alt={aff.name} fill className="object-contain p-1" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#09529E]/10 text-[#09529E] font-extrabold text-sm flex items-center justify-center flex-shrink-0">
                    {aff.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-[#001433] mb-0.5">{aff.name}</div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#54595F]">
                    {aff.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
