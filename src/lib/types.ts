export const PURPOSES = ["study", "social", "grab"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const BUCKETS = ["liked", "fine", "disliked"] as const;
export type Bucket = (typeof BUCKETS)[number];

/** One purpose list: café ids, best first, inside each like-bucket. */
export type PurposeLists = Record<Bucket, string[]>;
export type Lists = Record<Purpose, PurposeLists>;

export type WouldReturn = "yes" | "maybe" | "no";

export type Visit = {
  id: string;
  cafeId: string;
  purpose: Purpose;
  drink: string | null;
  wouldReturn: WouldReturn | null;
  at: number;
};

/** A drink photo the user took; dataUrl is a small JPEG kept on this device. */
export type DrinkPhoto = {
  id: string;
  at: number;
  dataUrl: string;
  cafeId: string | null;
};

export type AppState = {
  version: 1;
  lists: Lists;
  /** Newest first. */
  visits: Visit[];
  gameMode: boolean;
  /** Café ids the user saved for later, newest first. */
  saved: string[];
  /** Newest first. Stored apart from the rest (see store.ts). */
  photos: DrinkPhoto[];
};

export const PURPOSE_LABEL: Record<Purpose, string> = {
  study: "Study",
  social: "Social",
  grab: "Grab-and-go",
};

export const BUCKET_LABEL: Record<Bucket, string> = {
  liked: "Liked it",
  fine: "It was fine",
  disliked: "Didn't like it",
};

export const COMPARE_PROMPT: Record<Purpose, string> = {
  study: "Better for studying?",
  social: "Better for socializing?",
  grab: "Better for grab-and-go?",
};

export function parsePurpose(value: unknown): Purpose | null {
  return PURPOSES.find((p) => p === value) ?? null;
}
