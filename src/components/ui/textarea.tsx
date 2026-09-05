import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-32 w-full rounded-sm border border-line bg-paper px-3 py-3 text-base text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-dusk focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 md:text-sm",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
