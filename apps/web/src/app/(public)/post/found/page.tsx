// (public)/post/found/page.tsx
import { MobilePage } from "@/components/layout/MobilePage";
import { PostForm } from "../components/PostForm";

// Report a found pet (deck page 5): no account needed to send
export default function PostFoundPage() {
  return (
    <MobilePage>
      {/* FORM */}
      <PostForm kind="found" />
    </MobilePage>
  );
}
