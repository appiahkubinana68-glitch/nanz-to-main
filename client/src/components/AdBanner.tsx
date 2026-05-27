interface AdBannerProps {
  type: "leaderboard" | "sidebar" | "in-content" | "footer" | "between-items";
  className?: string;
}

const AD_CONFIG = {
  leaderboard: {
    label: "Advertisement — 728×90",
    height: "h-24",
    width: "w-full",
    maxWidth: "max-w-[728px] mx-auto",
  },
  sidebar: {
    label: "Advertisement — 300×250",
    height: "h-[250px]",
    width: "w-full max-w-[300px]",
    maxWidth: "",
  },
  "in-content": {
    label: "Advertisement — 468×60",
    height: "h-16",
    width: "w-full",
    maxWidth: "max-w-[468px] mx-auto",
  },
  footer: {
    label: "Advertisement — 728×90",
    height: "h-24",
    width: "w-full",
    maxWidth: "max-w-[728px] mx-auto",
  },
  "between-items": {
    label: "Sponsored",
    height: "h-20",
    width: "w-full",
    maxWidth: "",
  },
};

export default function AdBanner({ type, className = "" }: AdBannerProps) {
  const cfg = AD_CONFIG[type];

  return (
    <div
      className={`ad-zone ${cfg.height} ${cfg.width} ${cfg.maxWidth} ${className}`}
      data-ad-zone={type}
      aria-label={`Ad placement: ${type}`}
    >
      <div className="flex flex-col items-center gap-1 pointer-events-none select-none">
        <span className="text-[oklch(40%_0.06_280)] text-xs tracking-widest uppercase">
          {cfg.label}
        </span>
        <span className="text-[oklch(30%_0.06_280)] text-xs">
          Ad placement — configure in monetization settings
        </span>
      </div>
    </div>
  );
}
