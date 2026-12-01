import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import DestinationCard from "@/components/DestinationCard";
import PageHero from "@/components/PageHero";
import { Eyebrow } from "@/components/ui";
import { DESTINATIONS } from "@/lib/destinations";
import { requireUserPage } from "@/lib/auth";
import { PHOTOS } from "@/lib/images";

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
      <PageHero
        image={PHOTOS.heroWisata}
        alt="Pemandangan udara Pulau Samosir dan Danau Toba"
        eyebrow={t("eyebrow")}
        eyebrowIcon="📍"
        title={t("title", { count: DESTINATIONS.length })}
        subtitle={t("subtitle")}
        breadcrumb={[tnav("wisata")]}
        homeLabel={tnav("home")}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-gold-700 shadow-sm backdrop-blur-sm">
          <span aria-hidden="true">✦</span>
          {t("count", { count: DESTINATIONS.length })}
        </span>
      </PageHero>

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
