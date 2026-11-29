import React from "react";
import { clsx } from "clsx";

export type BadgeTone =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "accent";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-800 border-slate-200",
  info: "bg-brand-100 text-brand-900 border-brand-200",
  warning: "bg-amber-50 text-amber-900 border-amber-300",
  success: "bg-emerald-50 text-emerald-900 border-emerald-200",
  danger: "bg-red-50 text-red-900 border-red-200",
  accent: "bg-accent-soft text-ink border-accent",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-500",
  info: "bg-brand-700",
  warning: "bg-amber-600",
  success: "bg-emerald-600",
  danger: "bg-red-600",
  accent: "bg-amber-700",
};

export interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
  withDot?: boolean;
}

export function Badge({
  tone = "neutral",
  children,
  className,
  withDot = false,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {withDot && (
        <span
          aria-hidden="true"
          className={clsx("h-1.5 w-1.5 rounded-full", DOT_CLASSES[tone])}
        />
      )}
      {children}
    </span>
  );
}
