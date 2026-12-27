"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, Menu, Moon, Sun, User, X } from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

export function Navbar() {
  const pathname = usePathname();
  const {
    locale,
    toggleLocale,
    currency,
    toggleCurrency,
    theme,
    toggleTheme,
  } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname.startsWith("/demos/")) {
    return null;
  }

  const isAr = locale === "ar";

  const navItems = [
    { href: "/", label: isAr ? "الرئيسية" : "Home" },
    { href: "/#showcase", label: isAr ? "أعمالنا" : "Our Work" },
    { href: "/#challenges", label: isAr ? "التحديات" : "Challenges" },
    { href: "/#visions", label: isAr ? "الرؤى" : "3 Visions" },
    { href: "/lab", label: isAr ? "المختبر" : "Lab" },
    { href: "/builder", label: isAr ? "استوديو التصور" : "Concept Studio" },
    { href: "/experience", label: isAr ? "التجربة" : "Live Demo" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("#")) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-white/10 bg-[#05070E]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* LEFT: Rounded square emblem badge with vermilion border glow + stacked two-line Michroma wordmark */}
        <Link href="/" className="group flex items-center gap-3 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2563EB]/65 bg-[#0F152B] p-1.5 shadow-[0_0_20px_rgba(37,99,235,0.34)] transition group-hover:border-[#00E5FF]">
            <Image
              src="/brand/q8tech-logo.png"
              alt="Q8 Tech Labs Official Logo"
              width={32}
              height={32}
              priority
              className="h-full w-full object-contain"
            />
          </span>
          <div className="font-display leading-[1.12] uppercase">
            <div className="text-[12px] tracking-[0.06em] text-white">Q8 TECH</div>
            <div className="text-[11px] tracking-[0.1em] text-[#00E5FF]">LABS</div>
          </div>
        </Link>

        {/* CENTER: Dark outlined pill links (glowing orange border when active) */}
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-1.5">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-[#00E5FF] bg-[#2563EB]/15 text-white shadow-[0_0_18px_rgba(37,99,235,0.35)]"
                    : "border-white/12 bg-[#0B1021]/75 text-white/75 hover:border-[#00E5FF]/60 hover:bg-[#2563EB]/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT: Compact language/currency switcher pill + outlined account/CRM pill button */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0B1021]/80 px-1.5 py-1">
            <button
              type="button"
              onClick={toggleCurrency}
              className="font-mono-tech rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#00E5FF] hover:bg-white/10 transition cursor-pointer"
              title="Switch Currency (KWD / AED)"
            >
              {currency}
            </button>
            <span className="h-3.5 w-px bg-white/15" />
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white/80 hover:bg-white/10 hover:text-white transition cursor-pointer"
              title="Switch Language (EN / AR)"
            >
              <Globe className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span>{isAr ? "EN" : "العربية"}</span>
            </button>
            <span className="h-3.5 w-px bg-white/15" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark or Light Mode"
              className="rounded-full p-1 text-white/75 hover:bg-white/10 hover:text-[#00E5FF] transition cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-[#93C5FD]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#2563EB]" />
              )}
            </button>
          </div>

          <Link
            href="/admin"
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/24 bg-[#0B1021]/75 px-4 py-2 text-xs font-medium text-white transition hover:border-[#00E5FF] hover:bg-[#2563EB]/15"
          >
            <User className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>{isAr ? "بوابة الإدارة" : "Studio Portal"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Navigation"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0B1021]/80 text-white xl:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#05070E]/95 px-4 py-4 backdrop-blur-xl xl:hidden">
          <div className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-full border px-3.5 py-2 text-xs font-medium ${
                  isActive(item.href)
                    ? "border-[#00E5FF] bg-[#2563EB]/15 text-white"
                    : "border-white/15 bg-[#0B1021] text-white/80"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleCurrency}
                className="font-mono-tech rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#00E5FF]"
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white"
              >
                {isAr ? "English" : "العربية"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-full border border-white/15 p-2 text-white"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-[#93C5FD]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[#2563EB]" />
                )}
              </button>
            </div>
            <Link
              href="/builder"
              onClick={() => setMobileOpen(false)}
              className="obs-btn-primary px-4 py-2 text-xs"
            >
              {isAr ? "ابدأ مشروعك" : "Start a project"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
