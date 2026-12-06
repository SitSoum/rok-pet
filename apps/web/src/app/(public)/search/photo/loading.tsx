import { PageSkeleton } from "@/components/feedback/Skeletons";

// Shown while this page loads
export default function Loading() {
  return <PageSkeleton rows={2} withTabs width="feed" />;
}
