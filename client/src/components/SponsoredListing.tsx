import { Link } from "wouter";
import { Zap, ExternalLink } from "lucide-react";

interface SponsoredItem {
  id: number;
  title: string;
  coverImage: string;
  tagline: string;
  genre: string;
  ctaLabel?: string;
  ctaHref?: string;
  source?: string;
}

const PLACEHOLDER_SPONSORED: SponsoredItem[] = [
  {
    id: 0,
    title: "Featured Anime Slot",
    coverImage: "",
    tagline: "Your sponsored anime listing appears here",
    genre: "Action",
    ctaLabel: "Learn More",
    ctaHref: "#",
    source: "Sponsored",
  },
];

interface SponsoredListingProps {
  items?: SponsoredItem[];
}

export default function SponsoredListing({ items = PLACEHOLDER_SPONSORED }: SponsoredListingProps) {
  return (
    <div className="container">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-[oklch(87%_0.19_92)]" fill="oklch(87% 0.19 92)" />
        <span className="text-xs font-semibold uppercase tracking-widest text-[oklch(60%_0.06_280)]">
          Sponsored
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="relative flex gap-4 p-4 rounded-xl bg-gradient-to-r from-[oklch(22%_0.18_280)] to-[oklch(16%_0.09_280)] border border-[oklch(35%_0.22_280/0.3)] hover:border-[oklch(87%_0.19_92/0.4)] transition-colors group"
          >
            {/* Sponsored badge */}
            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-[oklch(87%_0.19_92/0.15)] border border-[oklch(87%_0.19_92/0.3)]">
              <span className="text-xs text-[oklch(87%_0.19_92)]">Sponsored</span>
            </div>

            {/* Cover */}
            <div className="w-14 h-20 rounded-lg overflow-hidden bg-[oklch(16%_0.09_280)] shrink-0">
              {item.coverImage ? (
                <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[oklch(35%_0.22_280)]" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col justify-between flex-1 min-w-0">
              <div>
                <h4 className="font-semibold text-sm text-[oklch(95%_0.01_280)] line-clamp-1 group-hover:text-[oklch(87%_0.19_92)] transition-colors pr-16">
                  {item.title}
                </h4>
                <p className="text-xs text-[oklch(60%_0.06_280)] mt-0.5 line-clamp-2">{item.tagline}</p>
                <span className="text-xs text-[oklch(50%_0.06_280)]">{item.genre}</span>
              </div>
              {item.ctaHref && (
                <a
                  href={item.ctaHref}
                  className="mt-2 flex items-center gap-1 text-xs font-medium text-[oklch(87%_0.19_92)] hover:underline"
                  target={item.ctaHref.startsWith("http") ? "_blank" : undefined}
                  rel={item.ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  {item.ctaLabel ?? "Learn More"} <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
