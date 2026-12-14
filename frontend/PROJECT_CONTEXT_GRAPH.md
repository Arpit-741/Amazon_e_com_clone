# Amazon Clone: conversation and project context graph

This is a compact handoff of the decisions and implementation history from the project conversation. It is intended to make future work easier to resume without replaying the full chat.

## Relationship map

```mermaid
flowchart TD
  A[College Amazon Clone] --> G[College submission; short deadline; document and understand the code]
  A --> S[Scope: recognizable Amazon storefront, built in small steps]
  S --> P[Frontend: React + Vite]
  S --> B[Backend: separate /backend folder; developed separately with Antigravity]
  P --> REF[Reference: Amazon.in for current storefront]
  REF -->|rejected| SEASON[No Christmas/New Year campaign theme]
  REF --> NAV[Reusable two-row Amazon-style navbar]
  REF --> HERO[Portrait creative carousel]
  REF --> FOOT[Reusable storefront footer; omitted on focused account flows]
  P --> HOME[Homepage]
  HOME --> DEALS[Scrollable Today's Deals rail]
  HOME --> CATS[Four 2x2 category panels]
  P --> SEARCH[Search results, department filters, sort]
  SEARCH --> CARD[Reusable ProductCard]
  CARD --> DETAIL[Reusable product detail page]
  DETAIL --> CART[App-level cart state; quantity and subtotal]
  P --> AUTH[Customer and seller sign-in/sign-up forms]
  AUTH -->|demo preview only| SELLER[Seller dashboard]
  SELLER --> INV[Local inventory add form, orders, reports, sample metrics]
  P --> ASSETS[Local project images and resources]
  ASSETS --> CAND[20 Amazon.com candidate images retained for optional review]
  P --> DOCS[AMAZON_IN_SURVEY.md + CHANGELOG.txt]
  GRAPH[Graphify plugin] -->|not configured for this repo yet| ENABLE[Install/connect GitHub and enable/index repository]
  B --> NEXT[Next: inspect backend API/schema, then connect frontend]
```

## User goals and decisions

- This is a college project; the user wanted fast frontend progress and time left to understand/document the implementation.
- The agreed initial page scope: home, cart, customer sign-in/sign-up, seller sign-in/sign-up and dashboard, product search, and one reusable product detail layout.
- Work is split by directory: this frontend is in `/frontend`; backend work is isolated in `/backend` and assigned separately to Antigravity to reduce file conflicts.
- The live reference was switched to Amazon.in. Earlier Amazon.com images remain stored as candidates, but the seasonal/holiday concept was explicitly dropped.
- The user tests each milestone and gives feedback before moving to the next planned step.
- The frontend uses the existing resource folder (spelled `resourse` in the project) and root `box*_image.jpg` files where practical. `legacy-static.html` and its CSS were consulted for early navigation context.

## Implementation status

| Area | Current state | Main files |
| --- | --- | --- |
| Navigation | Two-row storefront header with location, search, account links, orders, and cart | `src/components/Navbar.jsx`, `Navbar.css` |
| Home hero | Horizontally scrollable Amazon-style promotional image cards; no seasonal copy | `src/components/HomeHero.jsx`, `HomeHero.css` |
| Today's Deals | Horizontal rail with controls and offer labels | `src/components/TodayDeals.jsx`, `TodayDeals.css` |
| Category browsing | Four image panels for PCs, fitness, apparel, and home | `src/components/CategoryPanels.jsx`, `CategoryPanels.css` |
| Search | Local sample catalog, filters, result count, and sorting | `src/components/SearchResults.jsx`, `src/data/products.js` |
| Product and cart | Reusable product details, shared in-memory cart, quantity changes, delete, subtotal | `src/components/ProductDetail.jsx`, `CartPage.jsx`, `src/App.jsx` |
| Customer/seller accounts | Responsive forms and password-match check; no credential verification or account persistence | `src/components/AccountPage.jsx` |
| Seller dashboard | Preview mode with sample metrics/orders/reports and local add-listing form | `src/components/SellerDashboard.jsx` |
| Footer | Reusable storefront footer; hidden for account pages and seller dashboard | `src/components/Footer.jsx`, `Footer.css` |

## Boundaries and next work

- Product catalog prices/reviews are illustrative frontend data. Cart state, seller listings, dashboard metrics, and orders are not persisted or connected to the backend.
- Account forms are demos only. Seller sign-in offers an explicit **Open seller dashboard preview** action; it does not authenticate credentials.
- Next project step: inspect `/backend` for its API routes and schema, agree on the API contract, then connect product/search, account, cart, and seller inventory flows. Keep demo fallback behavior until API calls are confirmed.
- Existing running documentation: `AMAZON_IN_SURVEY.md` contains the Amazon.in survey and roadmap; `CHANGELOG.txt` records timestamped changes.

## Graphify availability

Graphify tools are visible, but its current setup status is `needs_github`; no repository is enabled for this workspace, so Graphify cannot yet index or store a repository-linked graph/memory for this project. The Graphify setup page is [app.graphify.com](https://app.graphify.com). After the user connects GitHub, enables this repository, and its first index completes, use Graphify for source/code relationships. This local Markdown graph is the current portable conversation summary.
