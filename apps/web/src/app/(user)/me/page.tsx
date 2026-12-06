// (user)/me/page.tsx
import { getMyPosts } from "@rokpet/core/posts/post.service";
import { isStaff } from "@rokpet/core/shared/viewer";
import { MobilePage } from "@/components/layout/MobilePage";
import { getViewer } from "@/lib/viewer";
import { MeHeader } from "./components/MeHeader";
import { MeLinks } from "./components/MeLinks";
import { MeSignedOut } from "./components/MeSignedOut";

// Me only places the sections (deck page 9, screen 3)
export default async function MePage() {
  const viewer = await getViewer();
  if (!viewer) {
    return (
      <MobilePage withTabs>
        <MeSignedOut />
      </MobilePage>
    );
  }
  const posts = await getMyPosts(viewer);
  const open = posts.filter((p) => p.status === "live" || p.status === "matched").length;

  return (
    <MobilePage withTabs>
      {/* HEADER */}
      <MeHeader viewer={viewer} />

      {/* LINKS */}
      <MeLinks openPosts={open} staff={isStaff(viewer)} />
    </MobilePage>
  );
}
