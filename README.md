# Loop Local

An Expo and TypeScript starter for teens (ages 13–19) to discover local classes and for providers to draft, promote, and preview a listing.

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android, `i` for iOS (macOS required), or `w` for web.

## Project structure

```text
teen-classes/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Five bottom tabs
│   │   ├── index.tsx          # Home feed and category/search filters
│   │   ├── explore.tsx        # Neighborhood map-style discovery and results
│   │   ├── saved.tsx           # Saved class listings
│   │   ├── messages.tsx        # Teen-safe messaging empty state
│   │   └── provider.tsx        # Provider hub and listing entry points
│   ├── _layout.tsx            # Root native stack and state provider
│   ├── class/[id].tsx          # Class detail view
│   ├── boost.tsx               # Ad package selector and checkout preview
│   ├── create-class.tsx        # Three-step provider wizard
│   ├── +html.tsx               # Expo web document
│   └── +not-found.tsx          # Not-found route
├── src/
│   ├── components/ClassCard.tsx
│   ├── context/ListingsContext.tsx
│   ├── data.ts                # Sample classes and ad tiers
│   └── types.ts               # ClassListing, Provider, AdPackage
├── assets/                    # App icons, splash art, bundled fonts
├── app.json
├── package.json
└── tsconfig.json
```

## Included interactions

- Search listings by title, provider, and category; filter by Music, Sports, Tech, Arts, and Dance.
- Save and unsave classes, open the saved tab, and view listings on the Explore map-style screen.
- Create a listing across class details, schedule and price, and photo placeholder steps.
- Select Basic ($5 / 3 days), Pro ($15 / 7 days), or Local Hero ($30 / 14 days), choose a listing, and preview checkout. Applying a tier marks the listing boosted in local app state.

Listings and saved choices live in React Context memory for this prototype. Photo selection, user accounts, maps/location services, provider messaging, backend persistence, and real payment processing need service integrations before production.
