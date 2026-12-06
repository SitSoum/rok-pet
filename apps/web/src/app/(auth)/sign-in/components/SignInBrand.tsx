import { getTranslations } from "next-intl/server";

export async function SignInBrand() {
  const t = await getTranslations();
  return (
    <section className="mt-12 text-center">
      {/* LOGO */}
      <h1 className="text-3xl font-bold text-primary">{t("common.appName")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("common.tagline")}</p>

      {/* WHY SIGN IN */}
      <p className="mt-10 font-semibold">{t("auth.whySignIn")}</p>
    </section>
  );
}
