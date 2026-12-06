import type { PostDetail } from "@rokpet/core/posts/post.view";
import { formatLocalTagged } from "@rokpet/core/shared/time";
import { getFormatter, getTranslations } from "next-intl/server";
import { Note } from "@/components/feedback/Note";
import { StatusBadge, Tag } from "@/components/pets/Badges";
import { petTitle } from "@/components/pets/petTitle";

// What the pet looks like and when it was seen. The reward, if any, is one small line.
export async function PostSummary({ post }: { post: PostDetail }) {
  const t = await getTranslations();
  const format = await getFormatter();
  const when = format.relativeTime(new Date(post.seenAt));

  return (
    <section className="space-y-3 bg-card px-4 py-4">
      {/* TITLE */}
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-lg font-semibold leading-snug">{petTitle(post, t as never)}</h1>
        {post.status !== "live" && <StatusBadge status={post.status} />}
      </div>
      <p className="text-sm text-muted-foreground">
        {post.kind === "lost" ? t("postPage.lostAgo", { when }) : t("postPage.foundAgo", { when })}
        <span className="block">{formatLocalTagged(new Date(post.seenAt))}</span>
      </p>

      {/* TAGS */}
      <div className="flex flex-wrap gap-1.5">
        <Tag>{t(`pet.${post.petType}`)}</Tag>
        {post.sex !== "unknown" && <Tag>{t(`pet.${post.sex}`)}</Tag>}
        {post.colours.map((c) => (
          <Tag key={c}>{t(`pet.colours.${c}` as never)}</Tag>
        ))}
        {post.hasCollar === true && <Tag>{t("pet.collar")}</Tag>}
      </div>

      {/* DETAILS */}
      <dl className="space-y-1.5 text-sm">
        {post.publicMarks && (
          <div>
            <dt className="inline font-medium">{t("postPage.marks")}: </dt>
            <dd className="inline">{post.publicMarks}</dd>
          </div>
        )}
        {post.petNow && (
          <div>
            <dt className="inline font-medium">{t("postPage.petNowLabel")}: </dt>
            <dd className="inline text-found">{t(`pet.petNow.${post.petNow}` as never)}</dd>
          </div>
        )}
      </dl>
      {post.rewardUsd && <p className="text-sm text-secondary-foreground">{t("pet.reward", { amount: post.rewardUsd })}</p>}

      {/* NOTES */}
      {post.unchecked && <Note>{t("postPage.uncheckedNote")}</Note>}
      {post.closedAt && <Note>{t("postPage.closedNote")}</Note>}
    </section>
  );
}
