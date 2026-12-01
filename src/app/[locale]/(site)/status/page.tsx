import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import StatusLookup from "@/components/StatusLookup";
import { requireUserPage } from "@/lib/auth";
import { normalizeResi } from "@/lib/data";
import { PHOTOS } from "@/lib/images";

export default async function StatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; resi?: string }>;
}) {
  const { locale } = await params;
  const { q, resi } = await searchParams;
  setRequestLocale(locale);

  const cleanQuery = normalizeResi(resi ?? q ?? "");
  const nextParams = new URLSearchParams();
  if (cleanQuery) nextParams.set("resi", cleanQuery);
  const nextQuery = nextParams.toString();
  await requireUserPage(
    locale,
    `/${locale}/status${nextQuery ? `?${nextQuery}` : ""}`,
  );

  const t = await getTranslations("status");
  const tnav = await getTranslations("nav");

  return (
    <div className="pb-16">
      <PageHero
        image={PHOTOS.heroStatus}
        alt="Danau Toba dengan perbukitan dan seseorang berdiri di tepi bukit"
        eyebrow={t("badge")}
        eyebrowIcon="📍"
        title={t("title")}
        subtitle={t("subtitle")}
        breadcrumb={[tnav("status")]}
        homeLabel={tnav("home")}
        imagePosition="object-[center_68%]"
      />
      <div className="mx-auto max-w-6xl px-4 pt-10">
        <StatusLookup initialQuery={cleanQuery} />
      </div>
    </div>
  );
}
