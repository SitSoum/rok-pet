// (user)/alerts/page.tsx
import { listAlerts } from "@rokpet/core/matching/match.service";
import { getMyPosts } from "@rokpet/core/posts/post.service";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SafetyNote } from "@/components/feedback/Note";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { LinkTabs } from "@/components/pets/LinkTabs";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/viewer";
import { AlertCard } from "./components/AlertCard";

// Possible matches for my lost posts: All / New / Checked (deck page 7, screen 2)
export default async function AlertsPage({ searchParams }: PageProps<"/alerts">) {
  const viewer = await requireViewer("/alerts");
  const { tab: rawTab } = await searchParams;
  const tab = rawTab === "new" || rawTab === "checked" ? rawTab : "all";
  const t = await getTranslations("alerts");
  const tc = await getTranslations("claim");

  const all = await listAlerts(viewer, "all");
  const list = tab === "all" ? all : all.filter((a) => a.status === tab);
  const hasLostPosts = (await getMyPosts(viewer)).some((p) => p.kind === "lost" && (p.status === "live" || p.status === "matched"));

  return (
    <MobilePage withTabs width="feed">
      {/* HEADER */}
      <TopBar title={t("title")} />
      <LinkTabs
        tabs={[
          { href: "/alerts", label: t("all", { count: all.length }), active: tab === "all" },
          { href: "/alerts?tab=new", label: t("new"), active: tab === "new" },
          { href: "/alerts?tab=checked", label: t("checked"), active: tab === "checked" },
        ]}
      />

      {/* LIST */}
      {!hasLostPosts ? (
        <EmptyState title={t("noPostsTitle")} text={t("noPostsText")}>
          <Button asChild size="cta">
            <Link href="/post/lost">{tc("postLost")}</Link>
          </Button>
        </EmptyState>
      ) : list.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <>
          <ul className="space-y-2.5 p-3">
            {list.map((a) => (
              <li key={a.matchId}>
                <AlertCard alert={a} />
              </li>
            ))}
          </ul>
          <SafetyNote className="px-4 pb-4" />
        </>
      )}
    </MobilePage>
  );
}
