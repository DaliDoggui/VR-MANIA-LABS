"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  FolderOpen,
  Globe,
  Home,
  LayoutGrid,
  Mail,
  MapPin,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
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
    { href: "/", label: isAr ? "الرئيسية" : "Home", icon: Home },
    { href: "/builder", label: isAr ? "استوديو AI" : "AI Studio", icon: Sparkles },
    { href: "/#services", label: isAr ? "الخدمات" : "Services", icon: LayoutGrid },
    { href: "/#showcase", label: isAr ? "أعمالنا" : "Our Work", icon: FolderOpen },
    { href: "/experience", label: isAr ? "التجربة" : "Live Demo", icon: Activity },
    { href: "/#contact", label: isAr ? "تواصل" : "Contact", icon: Mail },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("#")) return false;
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* TOP-RIGHT FLOATING ARCHITECTURAL THEME + CONTROLS PILL (Matches Reference Exactly!) */}
      <div className="no-print fixed top-4 end-4 z-50 hidden lg:flex items-center gap-2">
        <button
          type="button"
          onClick={toggleCurrency}
          className="h-9 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono-tech text-[11px] font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-coral)] transition cursor-pointer"
          title="Switch Currency (KWD / AED)"
        >
          {currency}
        </button>
        <button
          type="button"
          onClick={toggleLocale}
          className="h-9 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[11px] font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-coral)] transition cursor-pointer"
          title="Switch Language (EN / AR)"
        >
          <Globe className="w-3.5 h-3.5 text-[var(--accent-sky)]" />
          <span>{isAr ? "EN" : "العربية"}</span>
        </button>
        {/* Signature Dual Sun / Moon Pill */}
        <div
          role="group"
          aria-label="Theme Switcher"
          className="inline-flex h-9 items-center rounded-full border border-[var(--border-strong)] bg-[#142038]/90 p-1 shadow-sm"
        >
          <button
            type="button"
            onClick={() => {
              if (theme !== "light") toggleTheme();
            }}
            aria-label="Light Mode"
            className={`flex h-7 w-7 items-center justify-center rounded-full transition cursor-pointer ${
              theme === "light"
                ? "bg-[#FDF8E8] text-[#3C538B] shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (theme !== "dark") toggleTheme();
            }}
            aria-label="Dark Mode"
            className={`flex h-7 w-7 items-center justify-center rounded-full transition cursor-pointer ${
              theme === "dark"
                ? "bg-[#0B101B] text-[#F46B84] shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* DESKTOP LEFT VERTICAL ARCHITECTURAL SIDEBAR RAIL (Exact Match to Reference Mockups!) */}
      <aside
        aria-label="Q8 Tech Labs Primary Navigation"
        className="no-print fixed inset-y-0 start-0 z-50 hidden lg:flex w-[116px] flex-col justify-between bg-[var(--bg-rail)] text-white border-e border-white/10 py-6 px-3 select-none"
      >
        {/* Top Brand Identity: Official Q8 Tech Logo + Labs Wordmark */}
        <Link href="/" className="flex flex-col items-center gap-2 group text-center">
          <div className="w-full max-w-[92px] rounded-xl bg-white/10 border border-white/15 px-2 py-2 flex items-center justify-center transition group-hover:border-[#F46B84]/70">
            <Image
              src="/brand/q8tech-logo.png"
              alt="Q8 Tech Labs Official Logo"
              width={84}
              height={32}
              priority
              className="h-7 w-auto object-contain"
            />
          </div>
          <div className="leading-tight">
            <div className="font-display text-[13px] font-extrabold tracking-tight text-white">
              Q8Tech
            </div>
            <div className="font-mono-tech text-[10px] font-semibold tracking-[0.14em] text-[#5DB4F5] uppercase">
              Labs
            </div>
          </div>
        </Link>

        {/* Vertical Navigation Stack with Coral Active Bar */}
        <nav className="flex flex-col gap-1.5 my-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center gap-1 rounded-xl py-2.5 px-2 text-center transition-colors ${
                  active
                    ? "text-[#F46B84] bg-white/[0.06]"
                    : "text-white/75 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute start-0 top-2 bottom-2 w-[3px] rounded-full bg-[#F46B84]"
                  />
                )}
                <Icon className="h-4 w-4 stroke-[1.75]" />
                <span className="text-[10.5px] font-medium tracking-wide">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Location & Socials */}
        <div className="flex flex-col items-center gap-3 border-t border-white/10 pt-4">
          <div className="inline-flex items-center gap-1 text-[10.5px] text-white/75">
            <MapPin className="h-3 w-3 text-[#F46B84]" />
            <span>{isAr ? "الكويت" : "Kuwait"}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[11px] font-mono-tech font-bold text-white/60">
            <a
              href="https://q8techstore.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
              title="Q8 Tech Store"
            >
              in
            </a>
            <Link
              href="/tools"
              className="hover:text-white transition"
              title="Audit & ROI Tools"
            >
              ROI
            </Link>
          </div>
        </div>
      </aside>

      {/* MOBILE / TABLET TOP BAR (<1024px) */}
      <header className="no-print sticky top-0 z-50 flex lg:hidden items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-rail)] px-4 py-3 text-white">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="rounded-lg bg-white/10 px-2 py-1">
            <Image
              src="/brand/q8tech-logo.png"
              alt="Q8 Tech Labs Logo"
              width={72}
              height={26}
              priority
              className="h-6 w-auto object-contain"
            />
          </div>
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#5DB4F5] uppercase">
            LABS
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#FDF8E8]" />
            ) : (
              <Moon className="h-4 w-4 text-[#F46B84]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="no-print fixed inset-x-0 top-[57px] z-50 border-b border-white/15 bg-[var(--bg-rail)] p-4 text-white shadow-2xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold hover:border-[#F46B84]"
                >
                  <Icon className="h-4 w-4 text-[#F46B84]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleCurrency}
                className="rounded-lg border border-white/15 px-3 py-1.5 font-mono-tech text-xs font-semibold"
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold"
              >
                {isAr ? "English" : "العربية"}
              </button>
            </div>
            <Link
              href="/builder"
              onClick={() => setMobileOpen(false)}
              className="q8-cta-primary rounded-lg px-4 py-2 text-xs"
            >
              {isAr ? "ابدأ مشروعك" : "Start a project →"}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
