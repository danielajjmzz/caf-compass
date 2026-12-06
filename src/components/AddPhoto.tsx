import { Camera } from "lucide-react";
import { useState } from "react";
import { fileToSmallJpeg } from "@/lib/image";
import { addDrinkPhoto } from "@/lib/store";

/** Opens the phone's camera or photo library and keeps a small copy of the picture. */
export function AddPhoto({ at, cafeId, label = "Take or add a photo" }: { at: () => number; cafeId: string | null; label?: string }) {
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <div>
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-foreground px-4 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
        <Camera aria-hidden="true" className="size-4" strokeWidth={1.5} />
        {label}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setProblem(null);
            fileToSmallJpeg(file)
              .then((dataUrl) => {
                if (!addDrinkPhoto({ at: at(), cafeId, dataUrl })) {
                  setProblem("This device is out of room for photos. Remove a few and try again.");
                }
              })
              .catch(() => setProblem("That photo could not be read. Try another one."))
              .finally(() => {
                input.value = "";
              });
          }}
        />
      </label>
      {problem && (
        <p role="alert" className="mt-2 text-sm">
          {problem}
        </p>
      )}
    </div>
  );
}
