"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, Menu, Moon, Sparkles, Sun, X } from "lucide-react";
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
    { href: "/builder", label: locale === "ar" ? "استوديو AI ✦" : "AI Builder ✦" },
    { href: "/experience", label: locale === "ar" ? "التجربة الحية" : "Live Sandbox" },
    { href: "/tools", label: locale === "ar" ? "فحص الموقع و ROI" : "Audit & ROI" },
    { href: "/#showcase", label: locale === "ar" ? "أعمالنا" : "Our Work" },
    { href: "/admin", label: locale === "ar" ? "لوحة CRM" : "CRM" },
  ];

  return (
    <header className="no-print sticky top-0 z-50 w-full bg-gradient-to-b from-[var(--bg-void)]/92 via-[var(--bg-void)]/70 to-transparent px-3 pb-2 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Official VR Mania Brand Logo & Identity */}
        <Link
          href="/"
          className="glass-panel group flex items-center gap-3 rounded-full px-3.5 py-1.5 transition-colors hover:border-[#00e5ff]/55"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#00e5ff]/35 bg-[#08090f] p-1 shadow-[0_0_16px_rgba(0,229,255,0.28)]">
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
              <span className="font-mono-tech text-xs font-bold tracking-[0.18em]">
                VR MANIA
              </span>
              <span className="rounded bg-gradient-to-r from-[#751fff] to-[#00e5ff] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold tracking-wider text-white">
                LABS
              </span>
            </div>
            <div className="font-mono-tech text-[9px] tracking-[0.14em] text-[var(--fg-muted)]">
              {t(UI_COPY.brand.sub, locale)}
            </div>
          </div>
        </Link>

        {/* Active Theory inspired floating dark-glass navigation pill */}
        <nav
          aria-label="Primary"
          className="glass-panel relative hidden items-center gap-1 rounded-full px-2 py-1.5 lg:flex"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#00e5ff]/80 to-transparent"
          />
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-all ${
                  active
                    ? "bg-[#0066ff]/20 text-[#00e5ff] shadow-[inset_0_0_0_1px_rgba(0,229,255,0.4)]"
                    : "text-[var(--fg-secondary)] hover:bg-white/5 hover:text-[var(--fg-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Currency + AR/EN + Theme + CTA */}
        <div className="flex items-center gap-2">
          <div className="glass-panel hidden items-center gap-1 rounded-full p-1 sm:flex">
            <button
              type="button"
              onClick={toggleCurrency}
              className="font-mono-tech rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#00e5ff] transition hover:bg-white/10 cursor-pointer"
              title="Switch Currency (KWD / AED)"
            >
              {currency}
            </button>
            <span className="h-3.5 w-px bg-[var(--border-hairline)]" />
            <button
              type="button"
              onClick={toggleLocale}
              className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--fg-secondary)] transition hover:bg-white/10 hover:text-[var(--fg-primary)] cursor-pointer"
              title="Switch Arabic / English"
            >
              <Globe className="h-3.5 w-3.5 text-[#00e5ff]" />
              <span>{locale === "en" ? "العربية" : "EN"}</span>
            </button>
            <span className="h-3.5 w-px bg-[var(--border-hairline)]" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark or Light Mode"
              className="rounded-full p-1.5 text-[var(--fg-secondary)] transition hover:bg-white/10 hover:text-[var(--fg-primary)] cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#751fff]" />
              )}
            </button>
          </div>

          <Link
            href="/builder"
            className="vrm-btn-primary hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white md:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t(UI_COPY.nav.start, locale)}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            className="glass-panel flex h-10 w-10 items-center justify-center rounded-full lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="glass-panel-strong animate-enter mx-auto mt-2 max-w-7xl rounded-2xl p-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--fg-secondary)] transition hover:bg-white/5 hover:text-[var(--fg-primary)]"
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
                className="font-mono-tech rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold text-[#00e5ff]"
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs"
              >
                {locale === "en" ? "العربية" : "English"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-full border border-[var(--border-hairline)] p-2"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-300" />
                ) : (
                  <Moon className="h-4 w-4 text-[#751fff]" />
                )}
              </button>
            </div>
            <Link
              href="/builder"
              onClick={() => setMobileOpen(false)}
              className="vrm-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t(UI_COPY.nav.start, locale)}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
