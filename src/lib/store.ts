import { useSyncExternalStore } from "react";
import { createSeedState } from "./cafes";
import { applyVisit, toggleSaved, type VisitInput } from "./ranking";
import type { AppState, DrinkPhoto } from "./types";

const KEY = "one-piece-cafe:v1";
/** Photos are large, so they get their own entry: a full store must not lose the rankings. */
const PHOTOS_KEY = "one-piece-cafe:photos:v1";

let state: AppState | null = null;
const listeners = new Set<() => void>();

function readPhotos(): DrinkPhoto[] {
  try {
    const raw = window.localStorage.getItem(PHOTOS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) return parsed as DrinkPhoto[];
  } catch {
    // Unreadable photos: start with none.
  }
  return [];
}

function read(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> | null;
      if (parsed && parsed.version === 1 && parsed.lists && Array.isArray(parsed.visits)) {
        return {
          version: 1,
          lists: parsed.lists,
          visits: parsed.visits,
          gameMode: parsed.gameMode === true,
          // Saved cafés were added later: older saved states have none.
          saved: Array.isArray(parsed.saved) ? parsed.saved : [],
          photos: readPhotos(),
        };
      }
    }
  } catch {
    // Unreadable storage falls back to the demo data.
  }
  return { ...createSeedState(Date.now()), photos: readPhotos() };
}

function getSnapshot(): AppState | null {
  if (state === null) state = read();
  return state;
}

function getServerSnapshot(): AppState | null {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function commit(next: AppState) {
  state = next;
  try {
    const { photos: _photos, ...rest } = next;
    window.localStorage.setItem(KEY, JSON.stringify(rest));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((l) => l());
}

/** False when the device has no room left for the photos. */
function commitPhotos(current: AppState, photos: DrinkPhoto[]): boolean {
  try {
    window.localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
  } catch {
    return false;
  }
  commit({ ...current, photos });
  return true;
}

/** null on the server and during hydration; the saved (or seeded) state after. */
export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function recordVisit(input: VisitInput) {
  const current = getSnapshot();
  if (current) commit(applyVisit(current, input, Date.now()));
}

export function setGameMode(on: boolean) {
  const current = getSnapshot();
  if (current) commit({ ...current, gameMode: on });
}

export function toggleSave(cafeId: string) {
  const current = getSnapshot();
  if (current) commit({ ...current, saved: toggleSaved(current.saved, cafeId) });
}

/** Returns false when the photo could not be kept (device storage is full). */
export function addDrinkPhoto(photo: Omit<DrinkPhoto, "id">): boolean {
  const current = getSnapshot();
  if (!current) return false;
  const id = `p${Date.now()}-${current.photos.length}`;
  return commitPhotos(current, [{ ...photo, id }, ...current.photos]);
}

export function removeDrinkPhoto(id: string) {
  const current = getSnapshot();
  if (current) commitPhotos(current, current.photos.filter((p) => p.id !== id));
}

export function resetDemo() {
  try {
    window.localStorage.removeItem(PHOTOS_KEY);
  } catch {
    // Nothing to clear.
  }
  commit(createSeedState(Date.now()));
}
