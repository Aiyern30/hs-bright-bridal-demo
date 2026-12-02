"use client";

import { useSyncExternalStore } from "react";
import { staffSeed, type StaffData } from "./staff";

const key = "hs-bright-staff-demo-v1";
const event = "hs-bright-staff-change";
let snapshot: StaffData = staffSeed;
let cached: string | null | undefined;

function read() {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw !== cached) {
      snapshot = raw ? (JSON.parse(raw) as StaffData) : staffSeed;
      cached = raw;
    }
  } catch {
    // The in-memory snapshot keeps the UI usable when browser storage is disabled.
  }
  return snapshot;
}

function subscribe(listener: () => void) {
  window.addEventListener(event, listener);
  return () => window.removeEventListener(event, listener);
}

export function useStaffData() {
  return useSyncExternalStore(subscribe, read, () => staffSeed);
}

export function updateStaff(change: (data: StaffData) => StaffData) {
  snapshot = change(read());
  try {
    const raw = JSON.stringify(snapshot);
    window.sessionStorage.setItem(key, raw);
    cached = raw;
  } catch {
    // Data remains available during navigation in this tab.
  }
  window.dispatchEvent(new Event(event));
}
