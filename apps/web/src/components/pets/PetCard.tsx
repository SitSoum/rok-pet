import { formatDistance } from "@rokpet/core/shared/geo";
import type { PostCard } from "@rokpet/core/posts/post.view";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { KindBadge } from "./Badges";
import { PetPhoto } from "./PetPhoto";
import { petTitle } from "./petTitle";

// =========================
// PET CARD
// =========================
// Pet first, then where and when. A reward is one small line, never the headline:
// a post without one looks just as complete.
export function PetCard({ post }: { post: PostCard }) {
  const t = useTranslations("pet");
  const tAll = useTranslations();
  const format = useFormatter();
  const title = petTitle(post, tAll as never);

  return (
    <Link href={`/posts/${post.id}`} className="block overflow-hidden rounded-xl bg-card shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/60">
      {/* PHOTO */}
      <PetPhoto src={post.photoUrl} alt={title} petType={post.petType}>
        <KindBadge kind={post.kind} className="absolute left-2 top-2" />
        {post.unchecked && (
          <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">{t("unchecked")}</span>
        )}
      </PetPhoto>

      {/* DETAILS */}
      <div className="space-y-0.5 p-2.5">
        <p className="line-clamp-2 text-sm font-semibold leading-snug">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{post.placeText}</p>
        <p className="flex justify-between gap-2 text-xs text-muted-foreground">
          <span>{format.relativeTime(new Date(post.seenAt))}</span>
          {post.distanceM != null && <span>{formatDistance(post.distanceM)}</span>}
        </p>
        {post.rewardUsd && <p className="text-xs text-secondary-foreground">{t("reward", { amount: post.rewardUsd })}</p>}
      </div>
    </Link>
  );
}

export function PetGrid({ posts }: { posts: PostCard[] }) {
  return (
    // 2 a row on a phone; 3 to 5 when the list itself is wider (tablet, desktop)
    <div className="@container">
      <ul className="grid grid-cols-2 gap-2.5 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @xl:gap-4">
        {posts.map((p) => (
          <li key={p.id}>
            <PetCard post={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
