"use client";

import { useEffect, useState } from "react";

// True after the first render in the browser: localStorage drafts are only read then,
// so the server page and the first browser render match.
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
