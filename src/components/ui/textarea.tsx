import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-28 w-full rounded-xl border-0 bg-kraft px-3.5 py-3 text-base text-ink outline-none transition-[box-shadow] duration-150 placeholder:text-dusk focus-visible:ring-2 focus-visible:ring-tint/40 md:text-[15px]",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
