import { redirect } from "next/navigation";

export default async function MasukRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { next, error } = await searchParams;
  const qs = new URLSearchParams();
  if (next) qs.set("next", next);
  if (error) qs.set("error", error);
  const query = qs.toString();
  redirect(`/${locale}/login${query ? `?${query}` : ""}`);
}
