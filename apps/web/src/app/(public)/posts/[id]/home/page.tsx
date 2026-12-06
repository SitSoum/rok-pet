// (public)/posts/[id]/home/page.tsx
import { getPostDetail } from "@rokpet/core/posts/post.service";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BottomBar } from "@/components/feedback/BottomBar";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/viewer";

// "Welcome home, Lucky!" after the owner marks the pet home (deck page 7, screen 5)
export default async function HomeAgainPage({ params }: PageProps<"/posts/[id]/home">) {
  const { id } = await params;
  const viewer = await requireViewer(`/posts/${id}/home`);
  const post = await getPostDetail(id, viewer).catch(() => notFound());
  const t = await getTranslations();
  const name = post.name ?? petTitle(post, t as never);

  return (
    <MobilePage>
      {/* HEADER */}
      <TopBar title={t("myPosts.homeTitle", { name })} backHref="/me/posts" />

      {/* PHOTO */}
      <PetPhoto src={post.photos[0] ?? null} alt={name} petType={post.petType} className="aspect-[4/3]" />

      {/* MESSAGE */}
      <section className="px-6 py-6 text-center">
        <h1 className="text-xl font-bold">{t("myPosts.homeTitle", { name })}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("myPosts.homeText")}</p>
      </section>

      <BottomBar>
        <Button asChild size="cta">
          <Link href="/me/posts">{t("claim.backToPosts")}</Link>
        </Button>
      </BottomBar>
    </MobilePage>
  );
}
