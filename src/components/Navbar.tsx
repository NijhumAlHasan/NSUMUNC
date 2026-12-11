"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavItem, defaultNavItems, normalizeNavItems } from "@/lib/nav";

export default function Navbar({
  shortName = "NSUMUNC",
  university = "North South University",
  logoImage = "",
  nsuLogoImage = "/nsu-monogram.svg",
  nsuLogoShow = true,
  ctaLabel = "Join Us",
  ctaHref = "/contact",
  ctaShow = true,
  navbarStyle = "floating",
  navItems,
}: {
  shortName?: string;
  university?: string;
  logoImage?: string;
  nsuLogoImage?: string;
  nsuLogoShow?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  ctaShow?: boolean;
  navbarStyle?: "floating" | "normal";
  navItems?: NavItem[];
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setActiveDropdown(null);
  }

  const items = normalizeNavItems(
    navItems && navItems.length > 0 ? navItems : defaultNavItems
  ).filter((item) => item.is_active !== false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const toggleMobileAccordion = (id: string) => {
    setMobileExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isAttached = navbarStyle === "normal" || scrolled;

  return (
    <header
      className={`fixed inset-x-0 z-50 pointer-events-none transition-all duration-300 ease-out ${
        isAttached ? "top-0 px-0" : "top-3 px-3 sm:px-6"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className={`pointer-events-auto mx-auto navbar-glass transition-all duration-300 ease-out ${
          isAttached
            ? "max-w-full rounded-none py-2 px-4 sm:px-8 shadow-[0_14px_40px_rgba(0,20,51,0.14)]"
            : "max-w-7xl rounded-2xl py-2.5 px-4 sm:px-6"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Refined Brand Lockup */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group flex-shrink-0">
            <div className="relative w-10 h-10 rounded-full border border-white/80 shadow-sm flex items-center justify-center overflow-hidden bg-[#001433] flex-shrink-0 group-hover:scale-105 transition-transform">
              {logoImage ? (
                <Image src={logoImage} alt={shortName} fill className="object-cover" />
              ) : (
                <span className="text-xs font-extrabold text-white">UN</span>
              )}
            </div>

            {nsuLogoShow && (
              <div
                className="relative w-9 h-9 rounded-full border border-slate-200/80 shadow-sm flex items-center justify-center overflow-hidden bg-white p-1 flex-shrink-0"
                title={university}
              >
                <Image
                  src={nsuLogoImage || "/nsu-monogram.svg"}
                  alt={university}
                  fill
                  className="object-contain p-0.5"
                />
              </div>
            )}

            <div>
              <div className="text-[#001433] font-extrabold text-base leading-none tracking-tight">
                {shortName}
              </div>
              <div className="text-[11px] leading-none mt-1 font-medium text-[#54595F]">
                {university}
              </div>
            </div>
          </Link>

          {/* Center/Right: Interactive Pill Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {items.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isChildActive = hasChildren && item.children?.some((c) => pathname === c.href);
              const isSelfActive = item.href ? pathname === item.href : false;
              const isActive = isSelfActive || isChildActive;

              if (hasChildren) {
                const isOpen = activeDropdown === item.id;
                const activeChildren = item.children?.filter((c) => c.is_active !== false) || [];

                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(item.id)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveDropdown(isOpen ? null : item.id)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? "bg-white/65 backdrop-blur-md border border-white/80 shadow-xs text-[#09529E]"
                          : "text-[#1B1C1E] hover:bg-white/45 hover:backdrop-blur-md hover:text-[#09529E]"
                      }`}
                      aria-expanded={isOpen}
                    >
                      <span>{item.label}</span>
                      <svg
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#09529E]" : "text-slate-400"
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isOpen && (
                      <div className="absolute top-full left-0 pt-2 min-w-[230px] z-50 animate-dropdown-enter">
                        <div className="liquid-glass rounded-2xl p-1.5 space-y-0.5">
                          {activeChildren.map((child, idx) => {
                            const childActive = pathname === child.href;
                            return (
                              <Link
                                key={child.href + idx}
                                href={child.href}
                                onClick={() => setActiveDropdown(null)}
                                className={`block px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                                  childActive
                                    ? "bg-[#09529E]/12 text-[#09529E] font-semibold"
                                    : "text-[#1B1C1E] hover:bg-white/70 hover:text-[#09529E] hover:translate-x-0.5"
                                }`}
                              >
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href || "/"}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-white/65 backdrop-blur-md border border-white/80 shadow-xs text-[#09529E]"
                      : "text-[#1B1C1E] hover:bg-white/45 hover:backdrop-blur-md hover:text-[#09529E]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {ctaShow && (
              <Link
                href={ctaHref || "/contact"}
                className="ml-2 px-5 py-2 rounded-full bg-[#09529E] text-white text-sm font-semibold shadow-[0_4px_14px_rgba(9,82,158,0.28)] hover:bg-[#001433] hover:-translate-y-0.5 transition-all inline-flex items-center gap-1.5"
              >
                <span>{ctaLabel || "Join Us"}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-xl border border-slate-200/80 bg-white/60 text-[#001433]"
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {open && (
          <div className="lg:hidden mt-3 pt-4 border-t border-slate-200/70 space-y-2 max-h-[75vh] overflow-y-auto">
            {items.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const expanded = mobileExpanded[item.id];
              const activeChildren = item.children?.filter((c) => c.is_active !== false) || [];

              if (hasChildren) {
                return (
                  <div key={item.id} className="border-b border-slate-200/60 pb-2">
                    <button
                      type="button"
                      onClick={() => toggleMobileAccordion(item.id)}
                      className="w-full py-2 flex items-center justify-between text-base font-bold text-[#001433]"
                    >
                      <span>{item.label}</span>
                      <span className="text-[#09529E]">{expanded ? "−" : "+"}</span>
                    </button>
                    {expanded && (
                      <div className="pl-3 space-y-1 pb-2">
                        {activeChildren.map((c, idx) => (
                          <Link
                            key={c.href + idx}
                            href={c.href}
                            className="block py-1.5 text-sm text-[#54595F] hover:text-[#09529E]"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href || "/"}
                  className="block py-2 border-b border-slate-200/60 text-base font-bold text-[#001433]"
                >
                  {item.label}
                </Link>
              );
            })}

            {ctaShow && (
              <div className="pt-2">
                <Link
                  href={ctaHref || "/contact"}
                  className="block w-full text-center py-3 rounded-full bg-[#09529E] text-white font-semibold"
                >
                  {ctaLabel || "Join Us"} →
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
