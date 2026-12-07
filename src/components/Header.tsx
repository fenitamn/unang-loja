"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const NAV = [
  { href: "/", key: "home" },
  { href: "/layanan", key: "services" },
  { href: "/wisata", key: "wisata" },
  { href: "/pemandu", key: "guides" },
  { href: "/status", key: "status" },
  { href: "/bantuan", key: "help" },
] as const;

type HeaderUser = { name: string; role: "admin" | "customer" } | null;

function LangSwitch({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const locale = useLocale();
  const other = locale === "id" ? "en" : "id";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1.5 text-[10px] font-bold text-navy-800 ${className}`}
    >
      <span>{locale.toUpperCase()}</span>
      <span className="text-line">|</span>
      <Link href={pathname} locale={other} className="text-ink-soft hover:text-navy-700">
        {other.toUpperCase()}
      </Link>
    </span>
  );
}

export default function Header({ user = null }: { user?: HeaderUser }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign(`/${locale}/masuk`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="Logo UNANG LOJA"
            width={48}
            height={48}
            priority
            className="h-11 w-11 rounded-lg border border-line object-cover shadow-sm"
          />
          <span className="ml-2.5 hidden leading-none sm:block">
            <span className="block font-serif text-[15px] font-bold tracking-[0.06em] text-navy-900">
              UNANG LOJA
            </span>
            <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Samosir · Danau Toba
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative rounded-full px-3 py-2 text-[12px] font-semibold transition hover:bg-cream hover:text-navy-700 ${
                isActive(item.href) ? "text-navy-900" : "text-ink"
              }`}
            >
              {t(item.key)}
              {isActive(item.href) && (
                <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold-500" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href="tel:+6285143180788"
            className="hidden items-center gap-2 rounded-lg border border-line bg-cream px-3 py-1.5 transition hover:border-gold-500 xl:flex"
          >
            <span
              className="grid h-7 w-7 place-items-center rounded-full bg-brand-50 text-brand-600"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block text-[8px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                Bantuan Darurat 24 Jam
              </span>
              <span className="block text-[10px] font-bold text-navy-900">Bantuan Darurat 24 Jam: +62 851-4318-0788</span>
            </span>
          </a>

          {user ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <Link
                href={user.role === "admin" ? "/admin/dashboard" : "/akun"}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-navy-800"
                title={user.name}
              >
                <span className="grid h-4 w-4 place-items-center rounded-full bg-gold-500 text-[9px] font-black text-navy-950">
                  {user.name.trim().charAt(0).toUpperCase() || "U"}
                </span>
                {user.name.split(" ")[0]}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-line p-2 text-ink-soft transition hover:border-brand-300 hover:text-brand-600"
                aria-label={t("logout")}
                title={t("logout")}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5M21 12H9" />
                </svg>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-bold text-navy-800 transition hover:border-navy-700 md:block"
            >
              {t("login")}
            </Link>
          )}

          <LangSwitch className="hidden md:inline-flex" />
          <Link
            href="/pesan"
            className="hidden rounded-lg bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 md:block"
          >
            {t("bookCta")}
          </Link>
          <button
            type="button"
            aria-label={t("menu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-line p-2 text-navy-800 lg:hidden"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="max-h-[75vh] overflow-y-auto border-t border-line bg-white px-4 py-2 lg:hidden">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-cream ${
                isActive(item.href) ? "bg-cream text-navy-900" : "text-ink"
              }`}
            >
              {t(item.key)}
            </Link>
          ))}
          <div className="my-2 border-t border-line" />
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin/dashboard" : "/akun"}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-800 hover:bg-cream"
              >
                {t("account")} · {user.name}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-brand-600 hover:bg-brand-50"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-800 hover:bg-cream"
              >
                {t("login")}
              </Link>
              <Link
                href="/daftar"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream"
              >
                {t("register")}
              </Link>
            </>
          )}
          <Link
            href="/pesan"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-lg bg-brand-600 px-3 py-2.5 text-center text-sm font-bold text-white"
          >
            {t("bookCta")}
          </Link>
          <div className="flex items-center gap-1 px-3 py-2 text-xs">
            <span className="font-bold text-navy-800">{locale.toUpperCase()}</span>
            <span className="text-line">|</span>
            <OtherLocaleLink />
          </div>
        </nav>
      )}
    </header>
  );
}

function OtherLocaleLink() {
  const pathname = usePathname();
  const locale = useLocale();
  const other = locale === "id" ? "en" : "id";
  return (
    <Link href={pathname} locale={other} className="text-ink-soft hover:text-navy-700">
      {other.toUpperCase()}
    </Link>
  );
}
