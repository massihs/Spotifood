import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const variants: Record<ButtonVariant, string> = {
  primary:
    "btn-raise bg-accent text-accent-fg hover:bg-accent-hover hover:shadow-[0_10px_22px_-12px_var(--accent)]",
  accent:
    "btn-raise bg-accent text-accent-fg hover:bg-accent-hover hover:shadow-[0_10px_22px_-12px_var(--accent)]",
  secondary: "btn-soft kashi-frame text-fg shadow-[var(--shadow-soft)]",
  outline: "btn-soft kashi-frame text-fg",
  ghost: "text-fg-muted hover:text-fg hover:bg-surface-2",
  danger: "bg-danger text-white hover:opacity-90",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm gap-1.5 kashi-btn [--cut:6px]",
  md: "h-10 px-4 text-sm gap-2 kashi-btn",
  lg: "h-12 px-6 text-base gap-2 kashi-btn [--cut:9px]",
  xl: "h-14 px-6 text-base gap-2 kashi-btn [--cut:10px]",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center font-semibold whitespace-nowrap select-none",
    // A light press under the finger or the mouse: the till is used all evening.
    "transition-[background-color,border-color,opacity,box-shadow,scale] duration-150 active:scale-[0.97] active:opacity-90 motion-reduce:active:scale-100",
    "disabled:pointer-events-none disabled:opacity-40",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}
