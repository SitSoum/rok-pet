import Link from "next/link";

export function BrowseLink() {
  return (
    <section className="mt-auto pt-10 text-center">
      {/* JUST LOOKING */}
      <Link href="/" className="text-sm font-semibold text-[#c83c00]">
        Just looking? Browse without signing in
      </Link>
    </section>
  );
}
