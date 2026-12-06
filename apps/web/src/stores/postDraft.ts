import type { Colour } from "@rokpet/core/posts/post.rules";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PlaceValue } from "@/components/map/PlacePicker";

// The only Zustand store: the unfinished post forms, one per kind.
// Saved to localStorage so it survives the Google sign-in and the phone check (NFR-2).

// =========================
// TYPES
// =========================
export type DraftPhoto = { key: string; url: string };

export type Draft = {
  step: 1 | 2 | 3 | 4; // 4 is the check screen
  photos: DraftPhoto[];
  petType: "dog" | "cat" | null;
  sex: "male" | "female" | "unknown";
  colours: Colour[];
  hasCollar: boolean | null;
  name: string;
  breed: string;
  publicMarks: string;
  secretMark: string;
  rewardUsd: string;
  petNow: "with_finder" | "still_there" | "vet_or_shelter" | "ran_off";
  place: PlaceValue;
  seenAt: string; // ISO, UTC
  guestEmail: string;
};

export const emptyDraft = (): Draft => ({
  step: 1,
  photos: [],
  petType: null,
  sex: "unknown",
  colours: [],
  hasCollar: null,
  name: "",
  breed: "",
  publicMarks: "",
  secretMark: "",
  rewardUsd: "",
  petNow: "with_finder",
  place: { point: null, placeText: "", landmarkId: null, fromGpsCollar: false },
  seenAt: new Date().toISOString(),
  guestEmail: "",
});

type Store = {
  drafts: Record<"lost" | "found", Draft>;
  update: (kind: "lost" | "found", patch: Partial<Draft>) => void;
  reset: (kind: "lost" | "found") => void;
};

// =========================
// STORE
// =========================
export const usePostDraft = create<Store>()(
  persist(
    (set) => ({
      drafts: { lost: emptyDraft(), found: emptyDraft() },
      update: (kind, patch) => set((s) => ({ drafts: { ...s.drafts, [kind]: { ...s.drafts[kind], ...patch } } })),
      reset: (kind) => set((s) => ({ drafts: { ...s.drafts, [kind]: emptyDraft() } })),
    }),
    { name: "rokpet-post-draft", version: 2 },
  ),
);
