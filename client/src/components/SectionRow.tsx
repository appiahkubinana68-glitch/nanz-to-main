import React, { ReactNode } from "react";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";

interface SectionRowProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  children: ReactNode;
  isLoading?: boolean;
  skeletonCount?: number;
  SkeletonComponent?: () => React.ReactElement;
  accentColor?: string;
}

export default function SectionRow({
  title,
  subtitle,
  viewAllHref,
  children,
  isLoading,
  skeletonCount = 8,
  SkeletonComponent,
  accentColor = "oklch(87% 0.19 92)",
}: SectionRowProps) {
  return (
    <section className="section-gap">
      <div className="container">
        {/* Header */}
        <div className="flex items-end justify-between mb-5">
          <div>
            <div
              className="w-1 h-6 rounded-full inline-block mr-3 align-middle"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="inline font-display text-xl md:text-2xl font-bold text-[oklch(95%_0.01_280)]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-[oklch(60%_0.06_280)] mt-1">{subtitle}</p>
            )}
          </div>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="flex items-center gap-1 text-sm font-medium text-[oklch(70%_0.06_280)] hover:text-[oklch(87%_0.19_92)] transition-colors shrink-0"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Scroll row */}
        <div className="scroll-row pb-4">
          {isLoading && SkeletonComponent
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <SkeletonComponent key={i} />
              ))
            : children}
        </div>
      </div>
    </section>
  );
}
