"use client";

import { useState } from "react";
import Image from "next/image";
import type { DbGalleryItem } from "@/lib/db";

export default function GalleryClientView({
  items,
  headerTag = "PHOTO ARCHIVE",
  headerTitle = "Gallery",
  headerSubtitle = "Moments from conferences, orientation sessions, and international delegations.",
}: {
  items: DbGalleryItem[];
  headerTag?: string;
  headerTitle?: string;
  headerSubtitle?: string;
}) {
  const [cat, setCat] = useState("All");
  const [lightbox, setLightbox] = useState<DbGalleryItem | null>(null);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];
  const filtered = cat === "All" ? items : items.filter((i) => i.category === cat);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1B1C1E] pt-[70px]">
      <section className="bg-[#001433] text-white py-20 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6EC1E4] block mb-2">
            {headerTag}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">{headerTitle}</h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">{headerSubtitle}</p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                cat === c
                  ? "bg-[#09529E] text-white"
                  : "bg-white text-[#001433] border border-slate-200 hover:border-[#09529E]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="text-left bg-white border border-slate-200 hover:border-[#09529E] transition-colors rounded-xl overflow-hidden group cursor-pointer shadow-xs"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.caption}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#09529E]">
                  {item.category} · {item.year}
                </div>
                <div className="text-sm font-semibold text-[#001433] mt-1">{item.caption}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[16/10] bg-slate-100">
              <Image src={lightbox.src} alt={lightbox.caption} fill className="object-contain" />
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase text-[#09529E]">
                  {lightbox.category} · {lightbox.year}
                </div>
                <div className="text-base font-bold text-[#001433]">{lightbox.caption}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="px-4 py-2 rounded-md bg-[#001433] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
