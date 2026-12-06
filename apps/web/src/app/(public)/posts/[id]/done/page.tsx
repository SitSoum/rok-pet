// (public)/posts/[id]/done/page.tsx
import { getPostDetail } from "@rokpet/core/posts/post.service";
import { getViewer } from "@/lib/viewer";
import { notFound } from "next/navigation";
import { MobilePage } from "@/components/layout/MobilePage";
import { DoneHeader } from "./components/DoneHeader";
import { DoneNext } from "./components/DoneNext";

// "Your post is live" / "Thank you for helping" (deck pages 4 and 5, screen 5)
export default async function PostDonePage({ params, searchParams }: PageProps<"/posts/[id]/done">) {
  const { id } = await params;
  const { guest, finish } = await searchParams;
  const viewer = await getViewer();
  const post = await getPostDetail(id, viewer).catch(() => notFound());

  return (
    <MobilePage>
      {/* HEADER */}
      <DoneHeader post={post} />

      {/* NEXT STEPS */}
      <DoneNext post={post} guest={guest === "1"} needsPhone={finish === "1"} />
    </MobilePage>
  );
}
