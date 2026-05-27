# nanz.to – Project TODO

## Phase 1: Design System
- [x] Set up CSS variables for Royal Indigo / Electric Violet / Sunflower Yellow palette
- [x] Configure custom typography (Inter + Orbitron fonts)
- [x] Global dark-mode base styles in index.css
- [x] Update ThemeProvider to dark default
- [x] Add Google Fonts CDN to index.html

## Phase 2: Reusable Component Library
- [x] Navbar with logo, links, search, auth, hamburger mobile menu
- [x] Footer with site links, legal links, API attribution
- [x] AnimeCard component (cover, title, score, genres, hover effects)
- [x] HeroSection component (featured anime banner with gradient overlay)
- [x] SectionRow component (horizontal scroll row with title and "View All" link)
- [x] AdBanner component (leaderboard, sidebar, in-content, footer zones)
- [x] StarRating component (interactive + display modes)
- [x] SponsoredListing component

## Phase 3: Homepage
- [x] Hero banner with featured/trending anime from AniList API
- [x] Trending Now section (AniList trending query)
- [x] Popular This Season section (AniList seasonal query)
- [x] Top Rated section (AniList top-rated query)
- [x] Newest Releases section (Jikan API recent anime)
- [x] Ad placements on homepage (leaderboard top, between sections)

## Phase 4: Advanced Search Page
- [x] Search input with debounce
- [x] Genre filter (multi-select)
- [x] Year filter (dropdown)
- [x] Season filter (Spring/Summer/Fall/Winter)
- [x] Type filter (TV/Movie/OVA/ONA/Special)
- [x] Status filter (Airing/Finished/Upcoming)
- [x] Score range filter (slider)
- [x] Paginated results grid
- [x] Loading skeletons
- [x] Empty state

## Phase 5: Anime Detail Page
- [x] Full cover image, title, Japanese title
- [x] Synopsis section
- [x] Embedded YouTube trailer (if available)
- [x] Episode list with dates and info (no play button)
- [x] Genres, studios, rating, status, type, year
- [x] Character list section
- [x] Legal "Where to Watch" section (Crunchyroll, Netflix, Disney+, Hulu, Amazon Prime, Bilibili)
- [x] Recommendations section
- [x] Ad placements on detail page

## Phase 6: User Auth & Profile
- [x] Manus OAuth login/logout flow
- [x] Profile page with user info
- [x] Watchlist management (add/remove)
- [x] Favorites management (add/remove)
- [x] Plan-to-Watch list management
- [x] Watch History tracking
- [x] DB schema: watchlist, favorites, plan_to_watch, watch_history tables

## Phase 7: Reviews & Ratings
- [x] DB schema: reviews table (userId, animeId, score, text, createdAt)
- [x] Star rating submission UI
- [x] Text review submission form
- [x] Community reviews display on detail page
- [x] User's own review edit/delete
- [x] Average score display

## Phase 8: Monetization & Newsletter & Legal Pages
- [x] Ad banner zones (top leaderboard, sidebar, between items, in-content, footer)
- [x] Affiliate/legal streaming partner links in "Where to Watch"
- [x] Sponsored listing slots on homepage
- [x] Newsletter subscription box (email capture)
- [x] Newsletter DB table + tRPC mutation
- [x] Terms of Service page
- [x] Privacy Policy page
- [x] DMCA Notice page
- [x] Copyright Policy page
- [x] Disclaimer page

## Phase 9: Routing, Responsiveness & Polish
- [x] Wire all routes in App.tsx
- [x] Sticky top navigation bar
- [x] Hamburger mobile menu
- [x] Fully responsive mobile-first layout
- [x] Smooth animations and transitions
- [x] Loading states and error boundaries
- [x] 404 page styled to match design system

## Phase 10: Tests & Delivery
- [x] Vitest unit tests for tRPC procedures (19 tests passing)
- [x] Final checkpoint save
