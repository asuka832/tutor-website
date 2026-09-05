import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "nudge inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-semibold transition-[transform,box-shadow,color,background-color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay-dark/50 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:-translate-x-px hover:-translate-y-px hover:shadow-nudge",
  {
    variants: {
      variant: {
        solid: "border border-transparent bg-clay-dark text-paper",
        ghost: "border border-line bg-paper text-ink",
        inverse: "border border-paper bg-paper text-ink",
        ghostInverse: "border border-paper/40 bg-transparent text-paper hover:bg-paper/10",
        link: "rounded-none border-0 bg-transparent text-ink underline decoration-line-soft underline-offset-4 hover:translate-x-0 hover:translate-y-0 hover:shadow-none hover:decoration-ink",
      },
      size: {
        default: "h-11 min-h-11 px-6",
        lg: "h-11 min-h-11 px-6",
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
