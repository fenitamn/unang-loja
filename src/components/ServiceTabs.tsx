"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SERVICES, formatIDR, type ServiceKey } from "@/lib/data";
import { MYSTERY_THEME_PHOTO, SERVICE_PHOTO } from "@/lib/images";
import { StarRow } from "@/components/ui";

type TabKey = "all" | "storage" | "guide" | "bundle";

const TAB_OF: Record<ServiceKey, TabKey> = {
  pemanduan: "guide",
  pemanduanFull: "guide",
  penitipan: "storage",
  antarDekat: "storage",
  antarLintas: "storage",
  fleksibel: "bundle",
  mystery: "bundle",
};

const MYSTERY_THEMES = ["situs", "senja"] as const;

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function ServiceTabs() {
  const t = useTranslations("services");
  const tc = useTranslations("common");
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const visible = SERVICES.filter((s) => {
    const matchTab = tab === "all" || TAB_OF[s.key] === tab;
    if (!matchTab) return false;
    if (!needle) return true;

    const itemText = JSON.stringify(t.raw(`items.${s.key}`));
    const themeText =
      s.key === "mystery" ? JSON.stringify(t.raw("mysteryThemes")) : "";
    const categoryText = `${t(`tabs.${TAB_OF[s.key]}`)} ${t(`badges.${s.key}`)}`;
    return `${itemText} ${themeText} ${categoryText}`.toLowerCase().includes(needle);
  });

  return (
    <div>
      {/* Pencarian & filter kategori */}
      <div className="rounded-2xl border border-line bg-white/90 p-3 shadow-sm backdrop-blur-sm md:p-4">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search.placeholder")}
            aria-label={t("search.placeholder")}
            className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-24 text-sm text-navy-900 outline-none transition placeholder:text-ink-soft/70 focus:border-gold-500 focus:ring-2 focus:ring-gold-200/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("search.clear")}
              className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg bg-cream px-2.5 py-1.5 text-[10px] font-bold text-ink-soft transition hover:bg-gold-50 hover:text-gold-700"
            >
              <span aria-hidden="true" className="text-sm leading-none">
                ×
              </span>
              {t("search.clear")}
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(Object.keys(t.raw("tabs")) as TabKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === key
                  ? "bg-navy-900 text-white shadow"
                  : "border border-line bg-white text-ink-soft hover:border-gold-500 hover:text-navy-800"
              }`}
            >
              {t(`tabs.${key}`)}
            </button>
          ))}
          <span
            aria-live="polite"
            className="ml-auto text-[10px] font-semibold text-ink-soft"
          >
            {t("search.resultCount", { count: visible.length })}
          </span>
        </div>
      </div>

      {/* Kartu layanan */}
      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-5 py-12 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-cream text-gold-600">
            <SearchIcon className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-serif text-lg font-bold text-navy-900">
            {t("search.emptyTitle")}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-soft">
            {t("search.emptyDesc")}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTab("all");
            }}
            className="mt-5 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-800"
          >
            {t("search.reset")}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((s) => (
            <div key={s.key} className="card flex flex-col overflow-hidden">
              {/* Foto lokasi/aktivitas */}
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={SERVICE_PHOTO[s.key]}
                  alt={t(`items.${s.key}.name`)}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-navy-900/85 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
                  {t(`items.${s.key}.code`)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-600">
                    {t(`badges.${s.key}`)}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-navy-900">
                  {t(`items.${s.key}.name`)}
                </h3>
                <div className="mt-1 flex items-center gap-1.5">
                  <StarRow value={5} className="text-xs" />
                  <span className="text-[11px] font-semibold text-ink-soft">
                    {t(`items.${s.key}.rating`)}
                  </span>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                  {t(`items.${s.key}.desc`)}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {(["0", "1", "2"] as const).map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-ink">
                      <span className="mt-0.5 text-gold-600" aria-hidden="true">
                        ✓
                      </span>
                      {t(`items.${s.key}.bullets.${b}`)}
                    </li>
                  ))}
                </ul>

                {s.key === "mystery" && (
                  <div className="mt-4 rounded-xl border border-gold-200 bg-gold-50/80 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold-700">
                        {t("mysteryThemes.label")}
                      </p>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[8px] font-bold text-gold-700">
                        {t("mysteryThemes.revealShort")}
                      </span>
                    </div>
                    <div className="mt-2 space-y-2">
                      {MYSTERY_THEMES.map((theme) => (
                        <Link
                          key={theme}
                          href={`/pesan?service=mystery&theme=${theme}`}
                          className="group flex items-center gap-2.5 rounded-lg border border-gold-100 bg-white p-2 transition hover:border-gold-400 hover:shadow-sm"
                        >
                          <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md">
                            <Image
                              src={MYSTERY_THEME_PHOTO[theme]}
                              alt=""
                              fill
                              sizes="64px"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] font-bold text-navy-900">
                              {t(`mysteryThemes.${theme}`)}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-[9px] leading-snug text-ink-soft">
                              {t(`mysteryThemes.${theme}Desc`)}
                            </span>
                          </span>
                          <span aria-hidden="true" className="text-sm text-gold-600">
                            →
                          </span>
                        </Link>
                      ))}
                    </div>
                    <p className="mt-2 text-[9px] leading-snug text-gold-700">
                      {t("mysteryThemes.reveal")}
                    </p>
                  </div>
                )}

                <div className="mt-auto pt-4">
                  <div className="flex items-end justify-between border-t border-line pt-4">
                    <p>
                      <span className="text-lg font-extrabold text-brand-600">
                        {formatIDR(s.price)}
                      </span>
                      <span className="ml-1 text-[11px] text-ink-soft">{tc(s.unit)}</span>
                    </p>
                    {s.key === "fleksibel" && (
                      <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700">
                        {t("items.fleksibel.saveLabel")}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/pesan?service=${s.key}`}
                    className="mt-3 block rounded-lg bg-brand-600 px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-brand-700"
                  >
                    {tc("bookNow")}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
