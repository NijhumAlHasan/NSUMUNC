"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { clubInfo } from "@/lib/data";

export default function Footer({
  settings = {},
}: {
  settings?: Record<string, string>;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [name, setName] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");

  const handleSecretTrigger = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      router.push("/admin");
    } else {
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 1500);
    }
  };

  async function handleQuickContact(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !emailInput.trim()) return;
    setSendStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: emailInput,
          subject: "Footer Quick Inquiry",
          message: "Submitted via website footer contact form.",
        }),
      });
      if (res.ok) {
        setSendStatus("ok");
        setName("");
        setEmailInput("");
      } else {
        setSendStatus("err");
      }
    } catch {
      setSendStatus("err");
    }
  }

  const shortName = settings.club_short_name || clubInfo.shortName;
  const university = settings.club_university || clubInfo.university;
  const logoImage = settings.club_logo_image || "";
  const bioExtra =
    settings.footer_bio_extra ||
    "North South University Model United Nations Club — cultivating diplomacy, leadership, and international dialogue since 2012.";
  const email = settings.club_email || clubInfo.email;
  const facebook = settings.club_facebook || clubInfo.facebook;
  const instagram = settings.club_instagram || clubInfo.instagram;
  const copyright = settings.footer_copyright || `© 2026 ${clubInfo.name}. All rights reserved.`;

  return (
    <footer className="bg-[#001433] text-white border-t border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand & Bio */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-full border border-white/25 overflow-hidden bg-white flex-shrink-0">
                {logoImage ? (
                  <Image src={logoImage} alt={shortName} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-extrabold text-[#001433]">
                    UN
                  </div>
                )}
              </div>
              <div>
                <div className="font-extrabold text-lg text-white leading-tight">{shortName}</div>
                <div className="text-xs text-white/70">{university}</div>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">{bioExtra}</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-white/10 text-xs font-semibold text-white hover:bg-[#218CED] transition-colors"
              >
                Facebook
              </a>
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-white/10 text-xs font-semibold text-white hover:bg-[#218CED] transition-colors"
              >
                Instagram
              </a>
              <a
                href={`mailto:${email}`}
                className="px-3 py-1.5 rounded bg-white/10 text-xs font-semibold text-white hover:bg-[#218CED] transition-colors"
              >
                Email
              </a>
            </div>
          </div>

          {/* 4 Navigation Columns for NSU MUN */}
          <div className="md:col-span-5 grid grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-bold text-white uppercase text-xs tracking-wider mb-3">
                Activities
              </h4>
              <ul className="space-y-2 text-white/75 text-xs">
                <li><Link href="/events" className="hover:text-[#6EC1E4]">Events</Link></li>
                <li><Link href="/mdps" className="hover:text-[#6EC1E4]">Training (MDPs)</Link></li>
                <li><Link href="/registration" className="hover:text-[#6EC1E4]">Registration</Link></li>
                <li><Link href="/newsletter" className="hover:text-[#6EC1E4]">Newsletter</Link></li>
              </ul>

              <h4 className="font-bold text-white uppercase text-xs tracking-wider mt-6 mb-3">
                Faculty Advisor
              </h4>
              <ul className="space-y-2 text-white/75 text-xs">
                <li><Link href="/faculty-advisor" className="hover:text-[#6EC1E4]">Current Advisor</Link></li>
                <li><Link href="/about" className="hover:text-[#6EC1E4]">About NSUMUNC</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase text-xs tracking-wider mb-3">
                Governing Panel
              </h4>
              <ul className="space-y-2 text-white/75 text-xs">
                <li><Link href="/executive-body" className="hover:text-[#6EC1E4]">Executive Board</Link></li>
                <li><Link href="/sub-executive-body" className="hover:text-[#6EC1E4]">Sub-Executive Board</Link></li>
                <li><Link href="/legacy" className="hover:text-[#6EC1E4]">Past Boards (Legacy)</Link></li>
              </ul>

              <h4 className="font-bold text-white uppercase text-xs tracking-wider mt-6 mb-3">
                Hall Of Fame
              </h4>
              <ul className="space-y-2 text-white/75 text-xs">
                <li><Link href="/legacy#awards" className="hover:text-[#6EC1E4]">Awards &amp; Delegations</Link></li>
                <li><Link href="/gallery" className="hover:text-[#6EC1E4]">Gallery</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact Us Inline Form (NSU MUN footer) */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-bold text-base text-white">Contact Us</h3>
            <p className="text-xs text-white/75">{email}</p>
            <form onSubmit={handleQuickContact} className="space-y-2.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full px-3 py-2 rounded text-xs bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-[#218CED]"
              />
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Email"
                className="w-full px-3 py-2 rounded text-xs bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-[#218CED]"
              />
              <button
                type="submit"
                disabled={sendStatus === "sending"}
                className="w-full py-2 rounded bg-[#09529E] hover:bg-[#218CED] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {sendStatus === "sending" ? "Sending..." : "Send"}
              </button>
              {sendStatus === "ok" && (
                <p className="text-[11px] text-[#6EC1E4]">Message sent to Secretariat.</p>
              )}
              {sendStatus === "err" && (
                <p className="text-[11px] text-red-300">Unable to send. Use Contact page.</p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <span onClick={handleSecretTrigger} className="cursor-default select-none">
            {copyright}
          </span>
        </div>
      </div>
    </footer>
  );
}
