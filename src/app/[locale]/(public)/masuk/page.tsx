import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import AuthBackdrop from "@/components/AuthBackdrop";
import AuthForm from "@/components/AuthForm";
import { getSession, safeNextPath } from "@/lib/auth";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);

  const target = safeNextPath(next);
  const fallback = `/${locale}/akun`;
  const user = await getSession();
  if (user) {
    redirect(target ?? (user.role === "admin" ? `/${locale}/admin/dashboard` : fallback));
  }

  return (
    <AuthBackdrop>
      <div className="mx-auto max-w-4xl">
        <AuthForm mode="login" next={target} />
      </div>
    </AuthBackdrop>
  );
}
