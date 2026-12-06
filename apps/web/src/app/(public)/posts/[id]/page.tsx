// (public)/posts/[id]/page.tsx
import { getPostDetail } from "@rokpet/core/posts/post.service";
import { AppError } from "@rokpet/core/shared/errors";
import { notFound } from "next/navigation";
import { MobilePage } from "@/components/layout/MobilePage";
import { getViewer } from "@/lib/viewer";
import { PostActions } from "./components/PostActions";
import { PostGallery } from "./components/PostGallery";
import { PostPlace } from "./components/PostPlace";
import { PostSummary } from "./components/PostSummary";

// Pet page only places the sections (deck page 1, screen 2)
export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  const viewer = await getViewer();
  const post = await getPostDetail(id, viewer).catch((err) => {
    if (err instanceof AppError && err.status === 404) notFound();
    throw err;
  });

  return (
    <MobilePage width="detail">
      {/* From 1024 px: photos on the left (they stay in view), details on the right */}
      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        {/* PHOTOS */}
        <div className="md:overflow-hidden md:rounded-2xl lg:sticky lg:top-6">
          <PostGallery post={post} />
        </div>

        <div className="flex flex-1 flex-col md:mt-4 md:overflow-hidden md:rounded-2xl lg:mt-0">
          {/* SUMMARY */}
          <PostSummary post={post} />

          {/* PLACE */}
          <PostPlace post={post} />

          {/* ACTIONS */}
          <PostActions post={post} signedIn={!!viewer} />
        </div>
      </div>
    </MobilePage>
  );
}
