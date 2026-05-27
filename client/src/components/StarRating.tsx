import { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
  showValue?: boolean;
}

const SIZE_MAP = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export default function StarRating({
  value,
  onChange,
  max = 10,
  size = "md",
  readonly = false,
  showValue = false,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayStars = 5; // Always show 5 stars, scale value to 0-5
  const normalizedValue = (value / max) * displayStars;
  const normalizedHovered = hovered !== null ? (hovered / displayStars) * max : null;

  const starSize = SIZE_MAP[size];
  const isInteractive = !readonly && !!onChange;

  const getStarFill = (starIndex: number): "full" | "half" | "empty" => {
    const displayValue = hovered !== null ? hovered : normalizedValue;
    if (displayValue >= starIndex) return "full";
    if (displayValue >= starIndex - 0.5) return "half";
    return "empty";
  };

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: displayStars }, (_, i) => i + 1).map((star) => {
          const fill = getStarFill(star);
          return (
            <button
              key={star}
              type="button"
              disabled={!isInteractive}
              onClick={() => isInteractive && onChange?.(Math.round((star / displayStars) * max))}
              onMouseEnter={() => isInteractive && setHovered(star)}
              onMouseLeave={() => isInteractive && setHovered(null)}
              className={`relative ${isInteractive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}`}
              aria-label={`Rate ${star} out of ${displayStars}`}
            >
              {fill === "half" ? (
                <div className="relative">
                  <Star className={`${starSize} text-[oklch(30%_0.06_280)]`} />
                  <div className="absolute inset-0 overflow-hidden w-1/2">
                    <Star className={`${starSize} text-[oklch(87%_0.19_92)] fill-[oklch(87%_0.19_92)]`} />
                  </div>
                </div>
              ) : (
                <Star
                  className={`${starSize} transition-colors ${
                    fill === "full"
                      ? "text-[oklch(87%_0.19_92)] fill-[oklch(87%_0.19_92)]"
                      : "text-[oklch(30%_0.06_280)]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {showValue && (
        <span className="text-sm font-semibold text-[oklch(87%_0.19_92)]">
          {normalizedHovered !== null
            ? normalizedHovered.toFixed(1)
            : value > 0
            ? value.toFixed(1)
            : "—"}
          <span className="text-[oklch(50%_0.06_280)] font-normal">/{max}</span>
        </span>
      )}
    </div>
  );
}
