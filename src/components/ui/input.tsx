import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-sm border border-line bg-paper px-3 text-base text-ink shadow-none outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-dusk focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
