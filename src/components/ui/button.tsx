import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-[color,background-color,opacity,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        solid:
          "bg-ink text-paper hover:bg-ink/90",
        ghost:
          "bg-transparent text-ink shadow-[0_0_0_1px_var(--color-line)] hover:bg-kraft",
        inverse:
          "bg-paper text-ink hover:bg-kraft",
        ghostInverse:
          "bg-transparent text-paper shadow-[0_0_0_1px_var(--color-line-ink)] hover:bg-paper/10",
        link: "rounded-none text-ink underline decoration-line underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-11 min-h-11 px-5",
        lg: "h-12 min-h-12 px-6",
        sm: "h-9 min-h-9 px-3.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "solid",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
