"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { usePlatform } from "@/lib/platform-store";
import { UI_COPY, t } from "@/lib/i18n";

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

  const navItems = [
    { href: "/builder", label: locale === "ar" ? "استوديو AI" : "AI Builder" },
    { href: "/experience", label: locale === "ar" ? "التجربة الحية" : "Live Sandbox" },
    { href: "/tools", label: locale === "ar" ? "فحص الموقع و ROI" : "Audit & ROI" },
    { href: "/#showcase", label: locale === "ar" ? "أعمالنا" : "Our Work" },
    { href: "/admin", label: locale === "ar" ? "لوحة CRM" : "CRM" },
  ];

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-void)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Official VR Mania Brand Mark (Clean 0% AI architectural styling) */}
        <Link href="/" className="group flex items-center gap-3">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[#08090f] p-1">
            <Image
              src="/brand/vrmania-logo.png"
              alt="VR Mania Official Logo"
              width={32}
              height={32}
              priority
              className="h-full w-full object-contain"
            />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-mono-tech text-xs font-bold tracking-[0.16em] text-[var(--fg-primary)]">
                VR MANIA
              </span>
              <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold tracking-wider text-[var(--fg-secondary)]">
                LABS
              </span>
            </div>
            <div className="font-mono-tech text-[9px] tracking-[0.12em] text-[var(--fg-muted)]">
              {t(UI_COPY.brand.sub, locale)}
            </div>
          </div>
        </Link>

        {/* Clean Flat Architectural Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--fg-primary)] border border-[var(--border-hairline)]"
                    : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Currency + AR/EN + Theme + Primary CTA */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 sm:flex">
            <button
              type="button"
              onClick={toggleCurrency}
              className="font-mono-tech rounded-md px-2 py-1 text-[11px] font-semibold text-[var(--fg-primary)] transition hover:bg-white/5 cursor-pointer"
              title="Switch Currency (KWD / AED)"
            >
              {currency}
            </button>
            <span className="h-3.5 w-px bg-[var(--border-hairline)]" />
            <button
              type="button"
              onClick={toggleLocale}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--fg-secondary)] transition hover:text-[var(--fg-primary)] cursor-pointer"
              title="Switch Arabic / English"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "en" ? "العربية" : "EN"}</span>
            </button>
            <span className="h-3.5 w-px bg-[var(--border-hairline)]" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark or Light Mode"
              className="rounded-md p-1.5 text-[var(--fg-secondary)] transition hover:text-[var(--fg-primary)] cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>
          </div>

          <Link
            href="/builder"
            className="hidden items-center gap-1.5 rounded-lg bg-[var(--fg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--bg-void)] transition hover:opacity-90 md:inline-flex"
          >
            <span>{t(UI_COPY.nav.start, locale)}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-void)] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleCurrency}
                className="font-mono-tech rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold"
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs"
              >
                {locale === "en" ? "العربية" : "English"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg border border-[var(--border-hairline)] p-2"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" />
                )}
              </button>
            </div>
            <Link
              href="/builder"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--fg-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-void)]"
            >
              <span>{t(UI_COPY.nav.start, locale)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
