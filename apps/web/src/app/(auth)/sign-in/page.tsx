// (auth)/sign-in/page.tsx
import { BrowseLink } from "./components/BrowseLink";
import { GoogleButton } from "./components/GoogleButton";
import { SignInBrand } from "./components/SignInBrand";

// Sign-in only places the sections (deck page 13, screen 1)
export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next } = await searchParams;
  const backTo = typeof next === "string" && next.startsWith("/") ? next : "/";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-white px-6 py-10">
      {/* BRAND */}
      <SignInBrand />

      {/* GOOGLE */}
      <GoogleButton backTo={backTo} />

      {/* BROWSE */}
      <BrowseLink />
    </main>
  );
}
