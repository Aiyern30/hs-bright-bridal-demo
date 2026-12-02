"use client";

import { useSyncExternalStore } from "react";
import {
  articles,
  collections,
  gallery,
  gowns,
  packages,
  settings,
  slides,
} from "./content";
import type { CatalogueItem } from "./content";

export type Appointment = {
  id: string;
  type: string;
  event: string;
  weddingDate: string;
  date: string;
  time: string;
  attendees: string;
  colour: string;
  silhouette: string;
  size: string;
  collection: string;
  service: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  status: "Pending" | "Confirmed" | "Rescheduled" | "Cancelled";
  created: string;
  referenceItem?: string;
};
export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  created: string;
  status: "New" | "Resolved";
};
export type Profile = {
  name: string;
  email: string;
  phone: string;
  country: string;
};
export type Store = {
  settings: typeof settings;
  collections: typeof collections;
  gowns: CatalogueItem[];
  packages: typeof packages;
  gallery: typeof gallery;
  slides: typeof slides;
  articles: typeof articles;
  socialGallery: string[];
  appointments: Appointment[];
  enquiries: Enquiry[];
  saved: string[];
  savedCollections: string[];
  profile: Profile;
  customers: (Profile & { id: string })[];
  windows: string[];
  closedDates: string[];
};
export const initial: Store = {
  settings,
  collections,
  gowns,
  packages,
  gallery,
  slides,
  articles,
  socialGallery: ["detail-lace", "groom", "fitting", "detail-train"],
  appointments: [],
  enquiries: [],
  saved: [],
  savedCollections: [],
  profile: { name: "", email: "", phone: "", country: "Malaysia" },
  customers: [],
  windows: ["Morning", "Afternoon", "Flexible"],
  closedDates: [],
};
const key = "hs-bright-demo-v1";
const change = "hs-bright-change";
let lastRaw: string | null | undefined;
let lastValue = initial;
function read(): Store {
  if (typeof window === "undefined") return initial;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === lastRaw) return lastValue;
    const parsed = raw ? (JSON.parse(raw) as Partial<Store>) : {};
    lastValue = {
      ...initial,
      ...parsed,
      settings: { ...settings, ...parsed.settings },
    };
    lastRaw = raw;
    return lastValue;
  } catch {
    return initial;
  }
}
function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}
export function useStore() {
  return useSyncExternalStore(subscribe, read, () => initial);
}
export function updateStore(fn: (s: Store) => Store) {
  const next = fn(read());
  const changes = Object.fromEntries(
    Object.entries(next).filter(
      ([field, value]) => value !== initial[field as keyof Store],
    ),
  );
  window.localStorage.setItem(key, JSON.stringify(changes));
  window.dispatchEvent(new Event(change));
}
export function toggleSaved(field: "saved" | "savedCollections", id: string) {
  updateStore((s) => ({
    ...s,
    [field]: s[field].includes(id)
      ? s[field].filter((item) => item !== id)
      : [...s[field], id],
  }));
}
export function addAppointment(
  data: Omit<Appointment, "id" | "status" | "created">,
) {
  let id = "";
  updateStore((s) => {
    const sequence =
      Math.max(
        0,
        ...s.appointments.map((a) => Number(a.id.split("-").at(-1)) || 0),
      ) + 1;
    id = "HSB-APT-" + String(sequence).padStart(4, "0");
    return {
      ...s,
      appointments: [
        { ...data, id, status: "Pending", created: new Date().toISOString() },
        ...s.appointments,
      ],
    };
  });
  return id;
}
export function addEnquiry(data: Omit<Enquiry, "id" | "status" | "created">) {
  let id = "";
  updateStore((s) => {
    id = "HSB-ENQ-" + String(s.enquiries.length + 1).padStart(4, "0");
    return {
      ...s,
      enquiries: [
        { ...data, id, status: "New", created: new Date().toISOString() },
        ...s.enquiries,
      ],
    };
  });
  return id;
}
export function isoDay(date: Date) {
  return (
    String(date.getFullYear()).padStart(4, "0") +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}
export function malaysiaToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts();
  return ["year", "month", "day"]
    .map((key) => parts.find((p) => p.type === key)?.value)
    .join("-");
}
export function dateLabel(value: string, lang: "en" | "ms") {
  return value
    ? new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-MY", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(value + "T00:00:00Z"))
    : "";
}
export function appointmentDateAllowed(value: string, s: Store) {
  return (
    Boolean(value) &&
    value >= malaysiaToday() &&
    !s.closedDates.includes(value) &&
    !s.settings.closedDays.includes(new Date(value + "T12:00:00Z").getUTCDay())
  );
}
