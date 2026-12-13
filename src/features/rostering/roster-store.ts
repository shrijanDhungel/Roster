"use client";

import { createPreviewStore } from "@/lib/preview-store";

import type { Shift } from "./roster-types";

const rosterStore = createPreviewStore<Shift[]>([]);

export function useRosterShifts() {
  const shifts = rosterStore.useStore();

  return [shifts, rosterStore.update] as const;
}
