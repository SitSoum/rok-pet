// (auth)/sign-in/page.tsx
import { MobilePage } from "@/components/layout/MobilePage";
import { DEV_LOGIN } from "@/lib/auth";
import { BrowseLink } from "./components/BrowseLink";
import { DevSignIn } from "./components/DevSignIn";
import { GoogleButton } from "./components/GoogleButton";
import { SignInBrand } from "./components/SignInBrand";

// Sign-in only places the sections (deck page 13, screen 1)
export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next } = await searchParams;
  const backTo = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";

  return (
    <MobilePage className="bg-card px-6 py-10">
      {/* BRAND */}
      <SignInBrand />

      {/* GOOGLE */}
      <GoogleButton backTo={backTo} />

      {/* LOCAL TEST ACCOUNTS (DEV_LOGIN=on, never in production) */}
      {DEV_LOGIN && <DevSignIn backTo={backTo} />}

      {/* BROWSE */}
      <BrowseLink />
    </MobilePage>
  );
}
