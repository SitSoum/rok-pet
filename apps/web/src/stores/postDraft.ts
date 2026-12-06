import { create } from "zustand";
import { persist } from "zustand/middleware";

// The only Zustand store: the unfinished post form.
// Saved to localStorage so it survives the Google sign-in redirect.

// =========================
// TYPES
// =========================
type Draft = {
  kind: "lost" | "found" | null;
  step: 1 | 2 | 3;
  fields: Record<string, string>;
  setKind: (kind: "lost" | "found") => void;
  setStep: (step: 1 | 2 | 3) => void;
  setField: (name: string, value: string) => void;
  clear: () => void;
};

// =========================
// STORE
// =========================
export const usePostDraft = create<Draft>()(
  persist(
    (set) => ({
      kind: null,
      step: 1,
      fields: {},
      setKind: (kind) => set({ kind, step: 1 }),
      setStep: (step) => set({ step }),
      setField: (name, value) => set((s) => ({ fields: { ...s.fields, [name]: value } })),
      clear: () => set({ kind: null, step: 1, fields: {} }),
    }),
    { name: "rokpet-post-draft" },
  ),
);
