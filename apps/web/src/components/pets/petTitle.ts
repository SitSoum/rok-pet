import type { PostCard } from "@rokpet/core/posts/post.view";

type T = (key: string, values?: Record<string, string | number>) => string;

// "Lucky, brown dog" or "Brown dog, red collar"-style line built from what we know.
// Works the same with no name, no breed and no reward.
export function petTitle(post: Pick<PostCard, "name" | "petType" | "colours" | "breed">, tPet: T): string {
  const colour = post.colours[0] ? tPet(`colours.${post.colours[0]}`).toLowerCase() : "";
  const type = tPet(post.petType).toLowerCase();
  const what = [colour, post.breed ?? "", type].filter(Boolean).join(" ");
  return post.name ? `${post.name}, ${what}` : what.charAt(0).toUpperCase() + what.slice(1);
}
