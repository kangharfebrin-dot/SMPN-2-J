import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  headingAs?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  headingAs = "h2",
}: SectionHeadingProps) {
  const HeadingTag = headingAs;
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700">
            <span aria-hidden="true" className="h-1.5 w-6 rounded-full bg-accent" />
            <span>{eyebrow}</span>
          </div>
        )}
        <HeadingTag className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </HeadingTag>
        {description && (
          <p className="text-sm text-ink-muted sm:text-base">{description}</p>
        )}
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
