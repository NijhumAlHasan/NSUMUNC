"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { DbEvent } from "@/lib/db";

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

  const filtered = events.filter((e) => {
    if (filter === "all") return true;
    return e.type === filter;
  });

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      {/* Header Banner */}
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {headerTag}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">{headerTitle}</h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">{headerSubtitle}</p>
        </div>
      </section>

      {/* Filter & Alternating Event Blocks (NSU MUN events style) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {[
            { id: "all", label: "All Events" },
            { id: "conference", label: "Conferences" },
            { id: "recruitment", label: "Recruitment & Orientation" },
            { id: "workshop", label: "Workshops & MDPs" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[#09529E] text-white"
                  : "bg-white text-[#001433] border border-slate-200 hover:border-[#09529E]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {filtered.map((ev, idx) => {
            const isReversed = idx % 2 === 1;
            const panelBg = idx % 2 === 1 ? "bg-[#09529E]/90 backdrop-blur-xl" : "liquid-glass-dark";
            return (
              <article
                key={ev.id}
                id={ev.short_title?.toLowerCase().replace(/\s+/g, "-") || `event-${ev.id}`}
                className="bg-white border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden p-2 gap-2"
              >
                <div
                  className={`lg:col-span-6 relative min-h-[260px] sm:min-h-[320px] rounded-xl overflow-hidden bg-slate-100 ${
                    isReversed ? "lg:order-2" : ""
                  }`}
                >
                  {ev.image ? (
                    <Image src={ev.image} alt={ev.title} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                      NSUMUNC Event
                    </div>
                  )}
                </div>

                <div
                  className={`lg:col-span-6 ${panelBg} text-white rounded-xl p-8 sm:p-12 flex flex-col justify-center ${
                    isReversed ? "lg:order-1" : ""
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#6EC1E4] mb-2">
                    {ev.year} · {ev.theme || ev.type}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
                    {ev.title}
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-5">
                    {ev.description}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-white/75 mb-6">
                    <span>Date: {ev.date_label}</span>
                    {ev.delegates && <span>· Delegates: {ev.delegates}</span>}
                    {ev.committees && <span>· Committees: {ev.committees}</span>}
                  </div>
                  <div>
                    <Link
                      href="/registration"
                      className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-[#6EC1E4] transition-colors"
                    >
                      Register / Learn More ⇢
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
