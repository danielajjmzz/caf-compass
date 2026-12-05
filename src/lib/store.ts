import { useSyncExternalStore } from "react";
import { createSeedState } from "./cafes";
import { applyVisit, type VisitInput } from "./ranking";
import type { AppState } from "./types";

const KEY = "one-piece-cafe:v1";

let state: AppState | null = null;
const listeners = new Set<() => void>();

function read(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> | null;
      if (parsed && parsed.version === 1 && parsed.lists && Array.isArray(parsed.visits)) {
        return parsed as AppState;
      }
    }
  } catch {
    // Unreadable storage falls back to the demo data.
  }
  return createSeedState(Date.now());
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
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((l) => l());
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

export function resetDemo() {
  commit(createSeedState(Date.now()));
}
