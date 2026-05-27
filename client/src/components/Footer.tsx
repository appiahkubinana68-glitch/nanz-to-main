import { Link } from "wouter";
import { Zap, ExternalLink, Mail } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const FOOTER_LINKS = {
  Browse: [
    { label: "Trending Anime", href: "/search?sort=trending" },
    { label: "Top Rated", href: "/search?sort=score" },
    { label: "New Releases", href: "/search?sort=newest" },
    { label: "Currently Airing", href: "/search?status=airing" },
    { label: "Movies", href: "/search?type=movie" },
  ],
  Community: [
    { label: "Reviews", href: "/search" },
    { label: "My Watchlist", href: "/profile?tab=watchlist" },
    { label: "My Favorites", href: "/profile?tab=favorites" },
    { label: "My History", href: "/profile?tab=history" },
  ],
  Legal: [
    { label: "Terms of Service", href: "/legal/terms" },
    { label: "Privacy Policy", href: "/legal/privacy" },
    { label: "DMCA Notice", href: "/legal/dmca" },
    { label: "Copyright Policy", href: "/legal/copyright" },
    { label: "Disclaimer", href: "/legal/disclaimer" },
  ],
};

const DATA_SOURCES = [
  { name: "AniList", url: "https://anilist.co", desc: "GraphQL API" },
  { name: "Jikan", url: "https://jikan.moe", desc: "MyAnimeList API" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      toast.success("Subscribed! Check your inbox for confirmation.");
      setEmail("");
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || "Subscription failed. Please try again.");
    },
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    subscribeMutation.mutate({ email: email.trim() });
  };

  return (
    <footer className="border-t border-[oklch(25%_0.10_280)] bg-[oklch(8%_0.05_280)]">
      {/* Newsletter Banner */}
      <div className="bg-gradient-to-r from-[oklch(22%_0.18_280)] to-[oklch(35%_0.22_280)] py-10">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold text-white mb-1">
                Stay Updated on Anime
              </h3>
              <p className="text-[oklch(80%_0.06_280)] text-sm">
                Get weekly picks, seasonal highlights, and community news.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="flex-1 md:w-64 px-4 py-2.5 rounded-lg bg-[oklch(10%_0.06_280/0.6)] border border-[oklch(50%_0.15_280/0.5)] text-white placeholder-[oklch(60%_0.06_280)] focus:outline-none focus:border-[oklch(87%_0.19_92)] text-sm"
              />
              <button
                type="submit"
                disabled={subscribeMutation.isPending}
                className="px-5 py-2.5 rounded-lg bg-[oklch(87%_0.19_92)] text-[oklch(10%_0.06_280)] font-semibold text-sm hover:bg-[oklch(80%_0.19_92)] transition-colors disabled:opacity-60 flex items-center gap-2 btn-press"
              >
                <Mail className="w-4 h-4" />
                {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[oklch(35%_0.22_280)] to-[oklch(87%_0.19_92)] flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" fill="white" />
              </div>
              <span className="font-display font-bold text-xl">
                nanz<span className="text-[oklch(87%_0.19_92)]">.to</span>
              </span>
            </Link>
            <p className="text-[oklch(60%_0.06_280)] text-sm leading-relaxed mb-4 max-w-xs">
              Your ultimate anime discovery and community platform. Browse, track, and discuss your favorite anime — all in one place.
            </p>
            <div className="flex flex-col gap-1">
              <p className="text-xs text-[oklch(50%_0.06_280)] font-medium uppercase tracking-wider mb-2">
                Data Sources
              </p>
              {DATA_SOURCES.map((src) => (
                <a
                  key={src.name}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-[oklch(60%_0.06_280)] hover:text-[oklch(87%_0.19_92)] transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  {src.name} — {src.desc}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-display text-sm font-semibold text-[oklch(95%_0.01_280)] uppercase tracking-wider mb-4">
                {category}
              </h4>
              <ul className="flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[oklch(60%_0.06_280)] hover:text-[oklch(87%_0.19_92)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[oklch(20%_0.08_280)] py-6">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[oklch(45%_0.06_280)]">
          <p>© {new Date().getFullYear()} nanz.to. All rights reserved.</p>
          <p className="text-center">
            Data provided by AniList, Jikan, MyAnimeList — Licensed under open licenses.
            This site does not host or stream videos; it only provides information and links to official legal platforms.
          </p>
        </div>
      </div>
    </footer>
  );
}
