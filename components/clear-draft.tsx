"use client";

import * as React from "react";

import { draftStorageKey } from "@/lib/site";

/** Forgets the saved form entries once an order has gone through. */
export function ClearDraft() {
  React.useEffect(() => {
    try {
      sessionStorage.removeItem(draftStorageKey);
    } catch {
      // Nothing to clear.
    }
  }, []);
  return null;
}
