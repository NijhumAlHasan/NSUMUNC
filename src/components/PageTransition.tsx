"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

export type PageTransitionStyle = "dissolve" | "progress" | "curtain" | "slide";

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/about": "About NSUMUNC",
  "/events": "Events",
  "/mdps": "Training (MDPs)",
  "/executive-body": "Executive Board",
  "/sub-executive-body": "Sub-Executive Board",
  "/legacy": "Past Boards (Legacy)",
  "/awards": "Awards & Delegations",
  "/faculty-advisor": "Faculty Advisor",
  "/gallery": "Gallery",
  "/newsletter": "Newsletter",
  "/registration": "Registration",
  "/contact": "Contact",
  "/team": "Team",
};

function getRouteLabel(pathname: string): string {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  const clean = pathname.replace(/^\//, "").split("/")[0] || "Home";
  return clean
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function PageTransition({
  children,
  transitionStyle = "dissolve",
  logoImage = "/uploads/nsumun-logo-official.jpg",
  shortName = "NSUMUNC",
}: {
  children: React.ReactNode;
  transitionStyle?: PageTransitionStyle;
  logoImage?: string;
  shortName?: string;
}) {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);
  const [transitionKey, setTransitionKey] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (pathname.startsWith("/admin") || transitionStyle === "slide") {
      const clearTimer = setTimeout(() => setShowOverlay(false), 0);
      return () => clearTimeout(clearTimer);
    }

    const startTimer = setTimeout(() => {
      setTransitionKey((k) => k + 1);
      setShowOverlay(true);
    }, 0);
    const duration = transitionStyle === "progress" ? 480 : 520;
    const endTimer = setTimeout(() => setShowOverlay(false), duration);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [pathname, transitionStyle]);

  const label = getRouteLabel(pathname);

  return (
    <>
      {showOverlay && transitionStyle === "dissolve" && (
        <div
          key={`dissolve-${transitionKey}`}
          aria-hidden="true"
          className="fixed inset-0 z-[9999] pointer-events-none bg-white/60 backdrop-blur-xl flex items-center justify-center animate-frosted-dissolve"
        >
          <div className="px-6 py-2.5 rounded-full bg-white/90 border border-slate-200/80 shadow-lg text-[#001433] text-sm font-extrabold tracking-wide flex items-center gap-2.5 animate-pill-pop">
            <span className="w-2 h-2 rounded-full bg-[#09529E] animate-pulse" />
            <span>{label}</span>
          </div>
        </div>
      )}

      {showOverlay && transitionStyle === "progress" && (
        <div
          key={`progress-${transitionKey}`}
          aria-hidden="true"
          className="fixed top-0 inset-x-0 z-[9999] h-[3px] pointer-events-none bg-gradient-to-r from-[#09529E] via-[#218CED] to-[#6EC1E4] shadow-[0_0_10px_rgba(33,140,237,0.65)] animate-top-progress"
        />
      )}

      {showOverlay && transitionStyle === "curtain" && (
        <div
          key={`curtain-${transitionKey}`}
          aria-hidden="true"
          className="fixed inset-0 z-[9999] pointer-events-none bg-[#000B1D] flex flex-col items-center justify-center gap-3 animate-curtain-sweep"
        >
          <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white/25 shadow-2xl animate-preloader-logo bg-[#001433]">
            {logoImage ? (
              <Image src={logoImage} alt={shortName} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white font-extrabold text-lg">
                {shortName}
              </div>
            )}
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/75">
            {shortName}
          </span>
        </div>
      )}

      <div key={pathname} className="animate-page-enter">
        {children}
      </div>
    </>
  );
}
