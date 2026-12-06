import coldbrew from "@/assets/photos/coldbrew.webp";
import counter from "@/assets/photos/counter.webp";
import laptop from "@/assets/photos/laptop.webp";
import latte from "@/assets/photos/latte.webp";
import matcha from "@/assets/photos/matcha.webp";
import pastry from "@/assets/photos/pastry.webp";
import { CAFES, FRIENDS } from "./cafes";

export type CafePhoto = { id: string; src: string; alt: string; by: string };

/** Sample pictures standing in for what people upload. The same six are reused across cafés. */
const SAMPLES: { src: string; alt: string }[] = [
  { src: counter, alt: "Counter with an espresso machine and stools" },
  { src: latte, alt: "Latte with latte art on a wooden table" },
  { src: matcha, alt: "Iced matcha latte on a counter" },
  { src: laptop, alt: "Cortado next to a laptop and notebook" },
  { src: pastry, alt: "Croissant and a mug of coffee" },
  { src: coldbrew, alt: "Cold brew in a takeaway cup outside the door" },
];

const PER_CAFE = 4;

/** Four sample photos per café, starting at a different one for each café. */
export function cafePhotos(cafeId: string): CafePhoto[] {
  const start = Math.max(0, CAFES.findIndex((c) => c.id === cafeId));
  return Array.from({ length: PER_CAFE }, (_, i) => {
    const sample = SAMPLES[(start + i) % SAMPLES.length] ?? SAMPLES[0]!;
    return {
      id: `${cafeId}-${i}`,
      src: sample.src,
      alt: sample.alt,
      by: FRIENDS[(start + i) % FRIENDS.length] ?? "A friend",
    };
  });
}
