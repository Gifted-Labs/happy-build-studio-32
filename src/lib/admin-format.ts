import { useSyncExternalStore } from "react";

import { cfImage, resolveImage } from "./media";

/**
 * Small formatting helpers for the admin area, kept apart from its components so
 * those files export only components (which fast refresh needs).
 */

/** Two letters for an avatar: initials of a name, or the start of an address. */
export function initials(name: string | null, email: string): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

/**
 * "5 min ago", "Yesterday", "3 Oct" — how recent something is matters more in a
 * list than the exact minute, which the detail view still shows. Stored
 * timestamps are UTC without a zone, so the `Z` is added when missing.
 */
export function relativeTime(value: string, now = Date.now()): string {
  const date = new Date(value.endsWith("Z") ? value : `${value}Z`);
  const time = date.getTime();
  if (Number.isNaN(time)) return value;

  const minutes = Math.round((now - time) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === new Date(now).getFullYear() ? undefined : "numeric",
  });
}

/**
 * A photograph at a given width. Admin pages are rendered per request on the
 * live zone, so thumbnails go through image transformations like the site's
 * own images do; a 65-photograph gallery is otherwise 30 MB of originals.
 */
export function thumbnail(src: string, width: number): string {
  const url = resolveImage(src);
  return url ? cfImage(url, { width, fit: "cover", quality: 75 }) : "";
}

const noSubscription = () => () => {};

/**
 * False while rendering on the server and hydrating, true after. Anything that
 * depends on the reader's clock or time zone — "2 h ago", "Good morning" —
 * waits for it, because the server's answer would differ and break hydration.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}
