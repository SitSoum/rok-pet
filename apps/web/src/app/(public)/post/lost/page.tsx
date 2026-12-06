// (public)/post/lost/page.tsx
import { MobilePage } from "@/components/layout/MobilePage";
import { PostForm } from "../components/PostForm";

// Post a lost pet (deck page 4)
export default function PostLostPage() {
  return (
    <MobilePage>
      {/* FORM */}
      <PostForm kind="lost" />
    </MobilePage>
  );
}
