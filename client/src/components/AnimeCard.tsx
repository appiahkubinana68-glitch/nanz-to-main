import { Link } from "wouter";
import { Star, Play, BookMarked } from "lucide-react";

export interface AnimeCardData {
  id: number;
  title: string;
  titleEnglish?: string;
  coverImage: string;
  score?: number;
  genres?: string[];
  type?: string;
  status?: string;
  episodes?: number;
  year?: number;
  source?: "anilist" | "jikan";
}

interface AnimeCardProps {
  anime: AnimeCardData;
  size?: "sm" | "md" | "lg";
  showGenres?: boolean;
}

function getScoreClass(score: number) {
  if (score >= 8) return "score-high";
  if (score >= 6) return "score-mid";
  return "score-low";
}

function getStatusColor(status?: string) {
  if (!status) return "text-[oklch(70%_0.06_280)]";
  const s = status.toLowerCase();
  if (s.includes("airing") || s.includes("currently")) return "text-green-400";
  if (s.includes("finished") || s.includes("completed")) return "text-[oklch(70%_0.06_280)]";
  if (s.includes("upcoming") || s.includes("not yet")) return "text-[oklch(87%_0.19_92)]";
  return "text-[oklch(70%_0.06_280)]";
}

const SIZE_CONFIG = {
  sm: { card: "w-36", image: "h-52", title: "text-xs", gap: "gap-0.5" },
  md: { card: "w-44", image: "h-64", title: "text-sm", gap: "gap-1" },
  lg: { card: "w-52", image: "h-76", title: "text-sm", gap: "gap-1" },
};

export default function AnimeCard({ anime, size = "md", showGenres = true }: AnimeCardProps) {
  const cfg = SIZE_CONFIG[size];
  const displayTitle = anime.titleEnglish || anime.title;

  return (
    <Link href={`/anime/${anime.id}?source=${anime.source ?? "anilist"}`}>
      <div className={`${cfg.card} group cursor-pointer anime-card-hover animate-fade-in-up`}>
        {/* Cover image */}
        <div className={`relative ${cfg.image} rounded-lg overflow-hidden bg-[oklch(16%_0.09_280)]`}>
          {anime.coverImage ? (
            <img
              src={anime.coverImage}
              alt={displayTitle}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[oklch(19%_0.10_280)]">
              <Play className="w-8 h-8 text-[oklch(35%_0.22_280)]" />
            </div>
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-[oklch(10%_0.06_280/0.9)] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

          {/* Score badge */}
          {anime.score !== undefined && anime.score > 0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-md bg-[oklch(10%_0.06_280/0.85)] backdrop-blur-sm">
              <Star className={`w-3 h-3 fill-current ${getScoreClass(anime.score)}`} />
              <span className={`text-xs font-bold ${getScoreClass(anime.score)}`}>
                {anime.score.toFixed(1)}
              </span>
            </div>
          )}

          {/* Type badge */}
          {anime.type && (
            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-[oklch(35%_0.22_280/0.85)] backdrop-blur-sm">
              <span className="text-xs font-medium text-white">{anime.type}</span>
            </div>
          )}

          {/* Hover bookmark icon */}
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="p-1.5 rounded-md bg-[oklch(35%_0.22_280/0.9)] backdrop-blur-sm">
              <BookMarked className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className={`mt-2 ${cfg.gap} flex flex-col`}>
          <h3 className={`${cfg.title} font-semibold text-[oklch(95%_0.01_280)] line-clamp-2 leading-tight group-hover:text-[oklch(87%_0.19_92)] transition-colors`}>
            {displayTitle}
          </h3>

          <div className="flex items-center gap-2 flex-wrap">
            {anime.status && (
              <span className={`text-xs ${getStatusColor(anime.status)}`}>
                {anime.status}
              </span>
            )}
            {anime.year && (
              <span className="text-xs text-[oklch(50%_0.06_280)]">{anime.year}</span>
            )}
            {anime.episodes && (
              <span className="text-xs text-[oklch(50%_0.06_280)]">{anime.episodes} eps</span>
            )}
          </div>

          {showGenres && anime.genres && anime.genres.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {anime.genres.slice(0, 2).map((g) => (
                <span
                  key={g}
                  className="text-xs px-1.5 py-0.5 rounded bg-[oklch(22%_0.18_280)] text-[oklch(70%_0.06_280)]"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

// Skeleton version
export function AnimeCardSkeleton({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const cfg = SIZE_CONFIG[size];
  return (
    <div className={`${cfg.card}`}>
      <div className={`${cfg.image} skeleton rounded-lg`} />
      <div className="mt-2 space-y-1.5">
        <div className="h-3.5 skeleton rounded w-full" />
        <div className="h-3 skeleton rounded w-2/3" />
      </div>
    </div>
  );
}
