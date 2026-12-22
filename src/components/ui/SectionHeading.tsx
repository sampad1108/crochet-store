import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center"
          ? "items-center text-center mx-auto max-w-2xl"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={align === "center" ? "max-w-xl" : "max-w-xl"}>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-editorial text-3xl leading-[1.12] text-[var(--text-mocha)] sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="editorial-link shrink-0 self-start text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] sm:self-end"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
