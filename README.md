# Loop Local

An Expo and JavaScript starter for teens (ages 13–19) to discover local classes and for providers to draft, promote, and preview a listing.

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android, `i` for iOS (macOS required), or `w` for web.

## Admin panel

The React admin app is in `admin/`. It uses the same API as the mobile app, `http://localhost/teen-BE` (the WAMP copy of `C:\rn\teen-BE`). Class providers pick a region, then a township, from `GET /regions.php` on that API.

```bash
php C:\rn\teen-BE\database\migrate_admin.php
cd admin
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Override the API with `VITE_API_BASE` if it is not `http://localhost/teen-BE`. Bluemark is the provider `verified` flag. Bans last 7 days (`BAN_DAYS` in `teen-BE/config.php`). `GET /unban_expired.php` clears bans whose `banned_until` has passed. `states.region_id` uses `ON DELETE RESTRICT`, so delete a region's townships before deleting the region.

## Project structure

```text
teen-classes/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.jsx        # Four bottom tabs
│   │   ├── index.jsx          # Home feed and category/search filters
│   │   ├── saved.jsx           # Saved class listings
│   │   ├── messages.jsx        # Teen-safe messaging empty state
│   │   └── provider.jsx        # Provider hub and listing entry points
│   ├── _layout.jsx            # Root native stack and state provider
│   ├── class/[id].jsx          # Class detail view
│   ├── boost.jsx               # Ad package selector and checkout preview
│   ├── create-class.jsx        # Four-step provider wizard with contacts and prices
│   ├── +html.jsx               # Expo web document
│   └── +not-found.jsx          # Not-found route
├── src/
│   ├── components/ClassCard.jsx
│   ├── context/ListingsContext.jsx
│   ├── data.js                # Burmese sample classes and ad tiers
│   └── labels.js              # Myanmar category labels and price formatting
├── assets/                    # App icons, splash art, bundled fonts
├── app.json
├── package.json
├── eslint.config.js
└── package-lock.json
```

## Included interactions

- Search listings by title, provider, and category; filter across nine class categories.
- Save and unsave classes, and browse listings directly from Home.
- Create a listing across details, schedule and MMK/USD price, photo placeholder, and contact phone steps. Mark a listing free to omit its price.
- Package cards show the planned Basic and Pro benefits, but all packages are currently locked as Coming Soon.

## Feed, reviews, and sharing

- Feed and search results load 10 posts per page. The app appends pages while scrolling and stores fetched posts locally for offline reading.
- Feed score: clicks × 2, review count × 1, total stars × 3, shares × 1, exact-title searches × 2, and saved accounts × 1. The score fades linearly to zero three days after the latest engagement; equal scores use newest-first order.
- View count uses unique click engagements: two ranking points per click still count as one view.
- A signed-in account has one review per post and can edit its star rating and comment. The review sheet shows the average, total stars, and comments.
- Share opens the native share sheet or copies a `teenclasses` deep link. Feed-card images start loading once at least half of their card is visible.

The API persists posts, account saves, reviews, engagement, and text messages. Fetched feed pages are cached locally for offline reading. New chat messages can send default-sound phone notifications through Expo Push; EAS project ID and platform push credentials must be configured before remote push can work. All app source uses JavaScript (`.js`) and JSX (`.jsx`); no TypeScript setup is required.
