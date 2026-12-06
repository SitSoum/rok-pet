import Link from "next/link";
import { PetPhoto } from "@/components/pets/PetPhoto";

type P = { id: string; kind: string; petType: "dog" | "cat"; name: string | null; colours: string[]; breed: string | null; photoUrl: string | null; placeText: string };

// "Lucky, brown dog" in plain English for staff (the panel is English only)
export function adminPetTitle(p: Pick<P, "name" | "colours" | "breed" | "petType">) {
  const what = [p.colours[0], p.breed, p.petType].filter(Boolean).join(" ");
  return p.name ? `${p.name}, ${what}` : what.charAt(0).toUpperCase() + what.slice(1);
}

// Thumbnail, title and place, linking to the staff post page
export function PostCell({ post }: { post: P }) {
  return (
    <Link href={`/admin/posts/${post.id}`} className="flex items-center gap-3 hover:underline">
      <PetPhoto src={post.photoUrl} alt="" petType={post.petType} className="size-12 shrink-0 rounded-md" />
      <span className="min-w-0">
        <span className="block truncate font-medium">
          <span className={post.kind === "lost" ? "text-lost" : "text-found"}>{post.kind === "lost" ? "Lost" : "Found"}</span> {adminPetTitle(post)}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{post.placeText}</span>
      </span>
    </Link>
  );
}
