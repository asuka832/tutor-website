import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Animated handwritten "mj" monogram signature based on Major's sketch.
 * Stroke 1 draws "m" flowing directly into the descender hook of "j",
 * followed by Stroke 2 placing the finishing dot above "j".
 */
export function MjSignatureLogo({ className }: { className?: string }) {
  const [playKey, setPlayKey] = useState(0);
  const lastReplayRef = useRef(0);

  function handleReplay() {
    const now = Date.now();
    if (now - lastReplayRef.current < 1550) return;
    lastReplayRef.current = now;
    setPlayKey((k) => k + 1);
  }

  return (
    <span
      onMouseEnter={handleReplay}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <svg
        key={playKey}
        viewBox="0 0 122 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        className="h-11 w-auto overflow-visible text-[var(--fg-heading)] sm:h-[52px]"
      >
        {/* Stroke 1: continuous m -> j descender hook */}
        <path
          d="M 16 76 C 17 92, 16 106, 14 116 C 21 94, 38 61, 48 56 C 56 52, 53 84, 50 104 C 57 84, 70 59, 80 56 C 88 54, 85 73, 91 79 C 95 83, 99 80, 102 80 C 106 81, 102 122, 93 166 C 84 206, 70 227, 52 228 C 39 228, 28 219, 21 209"
          stroke="currentColor"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="mj-sig-main"
        />

        {/* Stroke 2: finishing dot of j */}
        <path
          d="M 98 13 C 103 19, 106 25, 107 32"
          stroke="currentColor"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="mj-sig-dot"
        />
      </svg>
    </span>
  );
}
