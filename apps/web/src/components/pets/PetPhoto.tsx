import { Cat, Dog } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

// =========================
// PET PHOTO
// =========================
// Square photo with a soft placeholder when there is none. Plain <img>: photos come from our
// own /api/files route (local folder) or R2, already shrunk to WebP on upload.
export function PetPhoto({
  src,
  alt,
  petType,
  className,
  children,
}: {
  src: string | null;
  alt: string;
  petType: "dog" | "cat";
  className?: string;
  children?: React.ReactNode;
}) {
  const Icon = petType === "cat" ? Cat : Dog;
  return (
    <div className={cn("relative aspect-square overflow-hidden bg-muted", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="grid size-full place-items-center text-muted-foreground" role="img" aria-label={alt}>
          <Icon className="size-1/3" weight="light" />
        </div>
      )}
      {children}
    </div>
  );
}
