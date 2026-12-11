"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { DbEvent } from "@/lib/db";

const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "conference", label: "Conferences" },
  { id: "recruitment", label: "Recruitment" },
  { id: "workshop", label: "Workshops & MDPs" },
  { id: "delegation", label: "Delegations" },
];

export default function EventsClientView({
  events,
  headerTag = "CONFERENCES & WORKSHOPS",
  headerTitle = "Our Events",
  headerSubtitle = "Flagship conferences, intra-university simulations, and delegate workshops organized by NSUMUNC.",
}: {
  events: DbEvent[];
  headerTag?: string;
  headerTitle?: string;
  headerSubtitle?: string;
}) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<DbEvent | null>(null);

  const featured = events[0] || null;
  const filtered = events.filter((e) => (filter === "all" ? true : e.type === filter));

  const countFor = (id: string) =>
    id === "all" ? events.length : events.filter((e) => e.type === id).length;

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E]">
      {/* Asymmetric Featured Flagship Spotlight Hero */}
      <section className="nsu-executive-stage pt-28 pb-16 px-4 sm:px-6">
        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6EC1E4] block">
              {headerTag}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {headerTitle}
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
              {headerSubtitle}
            </p>
            {featured && (
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-5 text-xs text-white/80">
                <div>
                  <span className="text-[#6EC1E4] font-bold uppercase tracking-wider block text-[10px]">
                    Latest Edition
                  </span>
                  <span className="font-bold text-white text-sm">{featured.short_title || featured.title}</span>
                </div>
                {featured.date_label && (
                  <div>
                    <span className="text-[#6EC1E4] font-bold uppercase tracking-wider block text-[10px]">
                      Date
                    </span>
                    <span className="font-semibold text-white">{featured.date_label}</span>
                  </div>
                )}
                {featured.delegates && (
                  <div>
                    <span className="text-[#6EC1E4] font-bold uppercase tracking-wider block text-[10px]">
                      Delegates
                    </span>
                    <span className="font-semibold text-white">{featured.delegates}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {featured && (
            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setSelected(featured)}
                className="w-full text-left group relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 shadow-2xl cursor-pointer block"
              >
                {featured.image ? (
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    priority
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0A1D3F] flex items-center justify-center text-white/60 text-sm">
                    {featured.title}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#030916]/90 via-[#030916]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6EC1E4]">
                    Featured · {featured.year}
                  </span>
                  <div className="text-xl font-extrabold text-white mt-1">{featured.title}</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Filter Bar + Numbered Alternating Spreads */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-slate-200">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((tab) => {
              const count = countFor(tab.id);
              if (tab.id !== "all" && count === 0) return null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    filter === tab.id
                      ? "bg-[#09529E] text-white shadow-sm"
                      : "bg-white text-[#001433] border border-slate-200 hover:border-[#09529E]"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
          <Link
            href="/registration"
            className="text-xs font-bold uppercase tracking-wider text-[#09529E] hover:text-[#001433] transition-colors"
          >
            Open Registration Portal ⇢
          </Link>
        </div>

        <div className="space-y-8">
          {filtered.map((ev, idx) => {
            const isReversed = idx % 2 === 1;
            const num = String(idx + 1).padStart(2, "0");
            return (
              <article
                key={ev.id}
                id={ev.short_title?.toLowerCase().replace(/\s+/g, "-") || `event-${ev.id}`}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs hover:border-[#09529E]/50 transition-colors"
              >
                <div
                  className={`lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] bg-slate-100 overflow-hidden ${
                    isReversed ? "lg:order-2" : ""
                  }`}
                >
                  {ev.image ? (
                    <Image
                      src={ev.image}
                      alt={ev.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                      NSUMUNC Event
                    </div>
                  )}
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#001433]/85 backdrop-blur-sm text-white text-xs font-extrabold tracking-widest">
                    {num}
                  </span>
                </div>

                <div
                  className={`lg:col-span-6 p-8 sm:p-11 flex flex-col justify-between ${
                    isReversed ? "lg:order-1" : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#09529E] mb-3">
                      <span>{ev.year}</span>
                      <span>·</span>
                      <span>{ev.theme || ev.type}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#001433] mb-4 leading-snug">
                      {ev.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[#54595F] leading-relaxed mb-6">
                      {ev.description}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-4 text-xs font-medium text-[#54595F]">
                      <span>{ev.date_label}</span>
                      {ev.delegates && <span>· {ev.delegates} Delegates</span>}
                      {ev.committees && <span>· {ev.committees} Committees</span>}
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setSelected(ev)}
                        className="text-xs font-bold uppercase tracking-wider text-[#09529E] hover:text-[#001433] cursor-pointer"
                      >
                        Details
                      </button>
                      <Link
                        href="/registration"
                        className="px-4 py-2 rounded-md bg-[#09529E] hover:bg-[#001433] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        Register ⇢
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Event Details Modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            {selected.image && (
              <div className="relative h-60 w-full bg-slate-100">
                <Image src={selected.image} alt={selected.title} fill className="object-cover" />
              </div>
            )}
            <div className="p-7 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#09529E]">
                    {selected.year} · {selected.theme || selected.type}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#001433] mt-1">{selected.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-3 py-1 rounded-md border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
              <p className="text-sm text-[#54595F] leading-relaxed">{selected.description}</p>
              <div className="flex flex-wrap gap-4 pt-3 border-t border-slate-100 text-xs font-semibold text-[#001433]">
                <span>Date: {selected.date_label}</span>
                {selected.delegates && <span>Delegates: {selected.delegates}</span>}
                {selected.committees && <span>Committees: {selected.committees}</span>}
              </div>
              <div className="pt-2">
                <Link
                  href="/registration"
                  className="inline-block px-6 py-2.5 rounded-md bg-[#09529E] hover:bg-[#001433] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Proceed to Registration ⇢
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
