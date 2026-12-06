// (user)/me/posts/page.tsx
import { getMyPosts } from "@rokpet/core/posts/post.service";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Note } from "@/components/feedback/Note";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { LinkTabs } from "@/components/pets/LinkTabs";
import { requireViewer } from "@/lib/viewer";
import { MyPostRow } from "./components/MyPostRow";

// My posts: open and closed (deck page 9, screens 4 and 5)
export default async function MyPostsPage({ searchParams }: PageProps<"/me/posts">) {
  const viewer = await requireViewer("/me/posts");
  const { tab } = await searchParams;
  const t = await getTranslations("myPosts");
  const posts = await getMyPosts(viewer);
  const open = posts.filter((p) => p.status === "live" || p.status === "matched");
  const closed = posts.filter((p) => p.status === "home" || p.status === "closed");
  const showClosed = tab === "closed";
  const list = showClosed ? closed : open;

  return (
    <MobilePage withTabs width="feed">
      {/* HEADER */}
      <TopBar title={t("title")} backHref="/me" />
      <LinkTabs
        tabs={[
          { href: "/me/posts", label: t("open", { count: open.length }), active: !showClosed },
          { href: "/me/posts?tab=closed", label: t("closed", { count: closed.length }), active: showClosed },
        ]}
      />

      {/* LIST */}
      {list.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <ul className="space-y-2.5 p-3">
          {list.map((p) => (
            <li key={p.id}>
              <MyPostRow post={p} />
            </li>
          ))}
        </ul>
      )}

      {!showClosed && open.length > 0 && <Note className="mx-3">{t("stillLooking")}</Note>}
    </MobilePage>
  );
}
