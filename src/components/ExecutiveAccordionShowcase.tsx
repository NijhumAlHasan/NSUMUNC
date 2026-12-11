"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { TeamMember } from "@/lib/db";

function chunkMembers<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) {
    out.push(list.slice(i, i + size));
  }
  return out;
}

export default function ExecutiveAccordionShowcase({
  kicker,
  title,
  subtitle,
  members,
  groupByWing = false,
  footerLink,
  embedded = false,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  members: TeamMember[];
  groupByWing?: boolean;
  footerLink?: { label: string; href: string };
  embedded?: boolean;
}) {
  const presidentId =
    members.find((m) => /\bpresident\b/i.test(m.role) && !/\bvice\b/i.test(m.role))?.id ?? null;
  const [activeId, setActiveId] = useState<number | null>(presidentId);
  const [selectedWing, setSelectedWing] = useState<string>("All");

  const wingNames = groupByWing
    ? Array.from(
        new Set(members.map((m) => m.wing?.trim() || "Secretariat Operations"))
      )
    : [];

  const sections: { label?: string; rows: TeamMember[][] }[] = groupByWing
    ? (selectedWing === "All" ? wingNames : [selectedWing]).map((w) => ({
        label: w,
        rows: chunkMembers(
          members.filter((m) => (m.wing?.trim() || "Secretariat Operations") === w),
          6
        ),
      }))
    : [{ rows: chunkMembers(members, 6) }];

  return (
    <section
      className={`nsu-executive-stage ${embedded ? "py-14 px-4 sm:px-6" : "pt-28 pb-20 px-4 sm:px-6"}`}
    >
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#6EC1E4] block mb-2.5">
            {kicker}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">{subtitle}</p>
        </div>

        {groupByWing && wingNames.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {["All", ...wingNames].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setSelectedWing(w);
                  setActiveId(presidentId);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedWing === w
                    ? "bg-[#218CED] text-white shadow-md"
                    : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                }`}
              >
                {w === "All" ? "All Wings" : w}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-14">
          {sections.map((sec, sIdx) => (
            <div key={sec.label || sIdx} className="space-y-6">
              {sec.label && (
                <div className="text-center">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6EC1E4]/90">
                    DEPARTMENT WING
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {sec.label}
                  </h2>
                </div>
              )}

              {sec.rows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className={`nsu-executive-grid ${
                    row.some((m) => m.id === activeId) ? "has-active" : ""
                  }`}
                >
                  {row.map((m) => {
                    const isActive = activeId === m.id;
                    return (
                      <div
                        key={m.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`${m.name} — ${m.role}`}
                        onClick={() => setActiveId(isActive ? presidentId : m.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveId(isActive ? presidentId : m.id);
                          }
                        }}
                        className={`nsu-member-card ${isActive ? "is-active" : ""}`}
                      >
                        <div className="absolute inset-0">
                          {m.image ? (
                            <Image
                              src={m.image}
                              alt={m.name}
                              fill
                              className="nsu-member-img object-cover object-top"
                            />
                          ) : (
                            <div className="nsu-member-img w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#0F2752] to-[#07142B] text-white/85">
                              <span className="text-4xl font-extrabold tracking-tight">
                                {m.initial || m.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Subtle bottom label visible even before hover */}
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#030916]/90 to-transparent pointer-events-none" />

                        <div className="nsu-member-overlay text-center">
                          <h3 className="nsu-member-name text-lg font-bold text-white leading-tight mb-1">
                            {m.name}
                          </h3>
                          <div className="nsu-member-role text-[11px] font-semibold uppercase tracking-wider text-[#6EC1E4] mb-2">
                            {m.role}
                          </div>
                          {m.description && (
                            <p className="nsu-member-desc text-xs text-white/75 line-clamp-3 leading-relaxed">
                              {m.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        {footerLink && (
          <div className="mt-14 text-center">
            <Link
              href={footerLink.href}
              className="inline-block px-7 py-3 rounded-md bg-[#09529E] text-white text-sm font-semibold hover:bg-[#218CED] transition-colors shadow-lg"
            >
              {footerLink.label}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
