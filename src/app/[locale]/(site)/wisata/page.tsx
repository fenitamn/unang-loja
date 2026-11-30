import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import DestinationCard from "@/components/DestinationCard";
import { Breadcrumb, Eyebrow } from "@/components/ui";
import { DESTINATIONS } from "@/lib/destinations";
import { requireUserPage } from "@/lib/auth";

export default async function WisataPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUserPage(locale, `/${locale}/wisata`);

  const t = await getTranslations("wisata");
  const tnav = await getTranslations("nav");

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden border-b border-line bg-cream-deep">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-gold-100 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8">
          <Breadcrumb items={[tnav("wisata")]} homeLabel={tnav("home")} />
          <div className="mt-5 max-w-3xl">
            <Eyebrow icon="📍">{t("eyebrow")}</Eyebrow>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-navy-900 md:text-[40px] md:leading-[1.1]">
              {t("title", { count: DESTINATIONS.length })}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
              {t("subtitle")}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-white px-3 py-1.5 text-[11px] font-bold text-gold-700">
              <span aria-hidden="true">✦</span>
              {t("count", { count: DESTINATIONS.length })}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((destination, index) => (
            <DestinationCard
              key={destination.slug}
              destination={destination}
              index={index}
              name={t(`items.${destination.slug}.name`)}
              location={t(`items.${destination.slug}.location`)}
              description={t(`items.${destination.slug}.description`)}
              bookingLabel={t("bookingCta")}
              mapsLabel={t("mapsCta")}
              newLabel={destination.isNew ? t("newLabel") : undefined}
            />
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-[11px] leading-relaxed text-ink-soft">
          {t("sourceNote")}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="overflow-hidden rounded-2xl bg-navy-800 px-6 py-8 text-white md:px-10 md:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <Eyebrow tone="outline" icon="🧭">
                {t("cta.eyebrow")}
              </Eyebrow>
              <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-white md:text-3xl">
                {t("cta.title")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-100">{t("cta.description")}</p>
            </div>
            <Link
              href="/pesan?service=pemanduan"
              className="shrink-0 rounded-lg bg-gold-500 px-6 py-3 text-center text-sm font-bold text-navy-950 transition hover:bg-gold-400"
            >
              {t("cta.button")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
