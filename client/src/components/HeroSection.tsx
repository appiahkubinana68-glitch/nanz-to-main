import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Star, Play, BookMarked, ChevronLeft, ChevronRight, Info } from "lucide-react";
import type { AnilistMedia } from "@/lib/animeApi";

interface HeroSectionProps {
  items: AnilistMedia[];
  isLoading?: boolean;
}

function HeroSkeleton() {
  return (
    <div className="relative w-full h-[70vh] min-h-[480px] max-h-[700px] bg-[oklch(12%_0.07_280)] overflow-hidden">
      <div className="absolute inset-0 skeleton" />
      <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
        <div className="container max-w-4xl">
          <div className="h-4 skeleton rounded w-24 mb-4" />
          <div className="h-10 skeleton rounded w-3/4 mb-3" />
          <div className="h-4 skeleton rounded w-full mb-2" />
          <div className="h-4 skeleton rounded w-2/3 mb-6" />
          <div className="flex gap-3">
            <div className="h-11 w-36 skeleton rounded-lg" />
            <div className="h-11 w-36 skeleton rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection({ items, isLoading }: HeroSectionProps) {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const validItems = items.slice(0, 8);

  useEffect(() => {
    if (validItems.length <= 1) return;
    const timer = setInterval(() => {
      goNext();
    }, 7000);
    return () => clearInterval(timer);
  }, [validItems.length, current]);

  const goTo = (idx: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrent(idx);
    setTimeout(() => setIsTransitioning(false), 400);
  };

  const goPrev = () => goTo((current - 1 + validItems.length) % validItems.length);
  const goNext = () => goTo((current + 1) % validItems.length);

  if (isLoading) return <HeroSkeleton />;
  if (!validItems.length) return null;

  const anime = validItems[current];
  const bgImage = anime.bannerImage ?? anime.coverImage?.extraLarge ?? anime.coverImage?.large;
  const title = anime.title.english ?? anime.title.romaji;
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null;
  const genres = anime.genres?.slice(0, 3) ?? [];
  const desc = anime.description?.replace(/<[^>]*>/g, "").slice(0, 200);

  return (
    <div className="relative w-full h-[70vh] min-h-[480px] max-h-[700px] overflow-hidden bg-[oklch(10%_0.06_280)]">
      {/* Background image */}
      <div
        key={current}
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: isTransitioning ? 0 : 1 }}
      >
        <img
          src={bgImage}
          alt={title}
          className="w-full h-full object-cover object-center"
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[oklch(10%_0.06_280/0.95)] via-[oklch(10%_0.06_280/0.6)] to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[oklch(10%_0.06_280)] via-transparent to-[oklch(10%_0.06_280/0.3)]" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-end">
        <div className="container pb-12 md:pb-16">
          <div
            key={`content-${current}`}
            className="max-w-2xl animate-fade-in-up"
          >
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {score && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[oklch(87%_0.19_92/0.15)] border border-[oklch(87%_0.19_92/0.4)]">
                  <Star className="w-3.5 h-3.5 text-[oklch(87%_0.19_92)] fill-[oklch(87%_0.19_92)]" />
                  <span className="text-sm font-bold text-[oklch(87%_0.19_92)]">{score}</span>
                </div>
              )}
              {anime.format && (
                <span className="px-2.5 py-1 rounded-full bg-[oklch(35%_0.22_280/0.5)] text-xs font-medium text-white border border-[oklch(35%_0.22_280/0.5)]">
                  {anime.format}
                </span>
              )}
              {genres.map((g) => (
                <span key={g} className="px-2.5 py-1 rounded-full bg-[oklch(16%_0.09_280/0.7)] text-xs text-[oklch(70%_0.06_280)] border border-[oklch(25%_0.10_280/0.5)]">
                  {g}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3 leading-tight drop-shadow-lg">
              {title}
            </h1>

            {/* Description */}
            {desc && (
              <p className="text-[oklch(75%_0.04_280)] text-sm md:text-base leading-relaxed mb-6 line-clamp-3">
                {desc}
                {(anime.description?.length ?? 0) > 200 ? "..." : ""}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/anime/${anime.id}?source=anilist`}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[oklch(87%_0.19_92)] text-[oklch(10%_0.06_280)] font-bold text-sm hover:bg-[oklch(80%_0.19_92)] transition-colors btn-press"
              >
                <Info className="w-4 h-4" />
                View Details
              </Link>
              <Link
                href={`/anime/${anime.id}?source=anilist`}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[oklch(35%_0.22_280/0.6)] text-white font-semibold text-sm border border-[oklch(35%_0.22_280)] hover:bg-[oklch(35%_0.22_280)] transition-colors btn-press backdrop-blur-sm"
              >
                <BookMarked className="w-4 h-4" />
                Add to List
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      {validItems.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[oklch(10%_0.06_280/0.6)] border border-[oklch(25%_0.10_280/0.5)] text-white hover:bg-[oklch(35%_0.22_280/0.7)] transition-colors backdrop-blur-sm"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[oklch(10%_0.06_280/0.6)] border border-[oklch(25%_0.10_280/0.5)] text-white hover:bg-[oklch(35%_0.22_280/0.7)] transition-colors backdrop-blur-sm"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots */}
      {validItems.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {validItems.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`transition-all duration-300 rounded-full ${
                i === current
                  ? "w-6 h-2 bg-[oklch(87%_0.19_92)]"
                  : "w-2 h-2 bg-[oklch(50%_0.06_280)] hover:bg-[oklch(70%_0.06_280)]"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
