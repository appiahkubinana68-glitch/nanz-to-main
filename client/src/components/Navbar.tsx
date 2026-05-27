import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  Search, Menu, X, User, LogOut, Heart, BookMarked,
  Clock, Star, ChevronDown, Tv2, Film, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Browse" },
  { href: "/search?type=tv", label: "TV Series" },
  { href: "/search?type=movie", label: "Movies" },
  { href: "/search?status=airing", label: "Airing" },
];

export default function Navbar() {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      // logout() from useAuth clears local cache; navigate to home
      logout();
      navigate("/");
    },
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[oklch(8%_0.05_280/0.98)] backdrop-blur-md border-b border-[oklch(25%_0.10_280)] shadow-lg"
            : "bg-gradient-to-b from-[oklch(8%_0.05_280/0.9)] to-transparent backdrop-blur-sm"
        }`}
      >
        <div className="container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[oklch(35%_0.22_280)] to-[oklch(87%_0.19_92)] flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" fill="white" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight">
                nanz<span className="text-[oklch(87%_0.19_92)]">.to</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                    location === link.href
                      ? "text-[oklch(87%_0.19_92)] bg-[oklch(35%_0.22_280/0.2)]"
                      : "text-[oklch(70%_0.06_280)] hover:text-[oklch(95%_0.01_280)] hover:bg-[oklch(25%_0.10_280/0.5)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Search toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-md text-[oklch(70%_0.06_280)] hover:text-[oklch(95%_0.01_280)] hover:bg-[oklch(25%_0.10_280/0.5)] transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Auth */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[oklch(22%_0.18_280)] hover:bg-[oklch(35%_0.22_280)] transition-colors text-sm font-medium">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[oklch(35%_0.22_280)] to-[oklch(87%_0.19_92)] flex items-center justify-center text-xs font-bold text-white">
                        {user?.name?.[0]?.toUpperCase() ?? "U"}
                      </div>
                      <span className="hidden sm:block max-w-[100px] truncate">{user?.name ?? "User"}</span>
                      <ChevronDown className="w-3 h-3 text-[oklch(70%_0.06_280)]" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 bg-[oklch(16%_0.09_280)] border-[oklch(25%_0.10_280)]">
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile?tab=watchlist" className="flex items-center gap-2 cursor-pointer">
                        <BookMarked className="w-4 h-4" /> Watchlist
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile?tab=favorites" className="flex items-center gap-2 cursor-pointer">
                        <Heart className="w-4 h-4" /> Favorites
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile?tab=history" className="flex items-center gap-2 cursor-pointer">
                        <Clock className="w-4 h-4" /> History
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-[oklch(25%_0.10_280)]" />
                    <DropdownMenuItem
                      onClick={() => logoutMutation.mutate()}
                      className="flex items-center gap-2 text-red-400 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  asChild
                  size="sm"
                  className="bg-[oklch(35%_0.22_280)] hover:bg-[oklch(45%_0.22_280)] text-white border-0 btn-press"
                >
                  <a href={getLoginUrl()}>Sign In</a>
                </Button>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-md text-[oklch(70%_0.06_280)] hover:text-[oklch(95%_0.01_280)] hover:bg-[oklch(25%_0.10_280/0.5)] transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search bar (expandable) */}
          <div
            className={`overflow-hidden transition-all duration-300 ${
              searchOpen ? "max-h-20 pb-3" : "max-h-0"
            }`}
          >
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anime titles, genres, studios..."
                className="flex-1 px-4 py-2 rounded-lg bg-[oklch(19%_0.10_280)] border border-[oklch(25%_0.10_280)] text-[oklch(95%_0.01_280)] placeholder-[oklch(50%_0.06_280)] focus:outline-none focus:border-[oklch(35%_0.22_280)] text-sm"
              />
              <Button type="submit" size="sm" className="bg-[oklch(35%_0.22_280)] hover:bg-[oklch(45%_0.22_280)] text-white border-0">
                <Search className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 bg-[oklch(10%_0.06_280/0.98)] border-t border-[oklch(25%_0.10_280)] ${
            mobileOpen ? "max-h-96" : "max-h-0"
          }`}
        >
          <nav className="container py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  location === link.href
                    ? "text-[oklch(87%_0.19_92)] bg-[oklch(35%_0.22_280/0.2)]"
                    : "text-[oklch(70%_0.06_280)] hover:text-[oklch(95%_0.01_280)]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <a
                href={getLoginUrl()}
                className="mt-2 px-4 py-3 rounded-md text-sm font-medium bg-[oklch(35%_0.22_280)] text-white text-center"
              >
                Sign In
              </a>
            )}
          </nav>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-16" />
    </>
  );
}
