# ShopSense: AI shopping assistant app (React Native + Expo)

A cross-platform shopping app (iOS, Android and web from one codebase) with an AI assistant that **only recommends products the store actually stocks**. Customers describe what they need in their own words; the assistant searches the catalog, respects budget and product type, handles follow-ups like "anything cheaper?", compares products and says so honestly when nothing fits.

**Live demo:** https://shopsense-tawny.vercel.app (opens as a phone next to a short project description)

> Portfolio project. The store, brands and products are fictional, and checkout is a demo (no payment).

| Shop | Assistant | Compare | Cart |
|---|---|---|---|
| ![Shop](docs/screenshots/shop.png) | ![Assistant](docs/screenshots/assistant.png) | ![Compare](docs/screenshots/compare.png) | ![Cart](docs/screenshots/cart.png) |

## Features

- **Shop:** search (with synonyms like "dog" → pet products), category chips, sort by rating or price, product detail sheet with specs and stock.
- **AI assistant (retrieval-augmented):**
  - Understands budgets ("under $100", "around $150", "between $50 and $120", "over $1k"), categories, product types and features (waterproof, wireless, noise cancelling…).
  - Retrieval first: a BM25 index over the catalog picks candidates, so answers are grounded in real products.
  - Product type is respected: ask for earbuds, you don't get a speaker.
  - Follow-ups use the conversation ("anything cheaper?" lowers the budget below the last picks).
  - Comparisons of two named products, with specs side by side.
  - Honest when nothing fits: says what can't be met and shows the closest options.
  - Optional **Claude or OpenAI** mode: the model chooses and explains from the retrieved candidates only; ids are validated and anything invalid falls back to the rule-based engine.
- **Cart:** quantities with stock limits, free shipping from $75, totals, demo checkout with an order number.
- **API** (serverless): `GET /api/products`, `POST /api/assistant`, with input validation and JSON errors.
- **Works offline:** if the API can't be reached, the same engine runs on the device.

## Architecture

```
App.tsx, src/            React Native UI (Expo SDK 58): Shop, Assistant, Cart, product sheet
shared/                  Platform-free TypeScript used by both the app and the API
  catalog.ts             31 fictional products
  search.ts              BM25 retrieval, synonyms, budget/category parsing, product-type filter
  assistant.ts           Rule-based assistant (also the fallback)
  ai.ts                  Claude / OpenAI mode: retrieve → model picks → validate → fallback
  http.ts                Request → Response handlers (validation, errors, CORS)
api/                     Vercel functions wrapping shared/http.ts
scripts/serve.ts         Local production server (static app + API), used by e2e tests
tests/unit, tests/e2e    Vitest + Playwright (phone and desktop)
```

## Run it

```bash
npm install
npm run web          # dev server in the browser (assistant runs on-device)
npx expo start       # scan the QR code with Expo Go to run it on your phone
```

To use the deployed API from the phone app, set `EXPO_PUBLIC_API_URL` (see `.env.example`).

Production-like run with the API:

```bash
npm run build:web && npm run serve   # http://localhost:3600
```

## API

`GET /api/products?q=&category=&minPrice=&maxPrice=&sort=` (`sort`: relevance, price-asc, price-desc, rating) or `?id=au-01`

`POST /api/assistant`

```json
{ "message": "wireless earbuds for running under $100", "history": [{ "role": "user", "text": "..." }] }
```

Response: `{ "data": { "reply", "productIds", "suggestions", "constraints", "mode" } }`. Errors: `{ "error": { "code", "message" } }` with status 400, 404 or 405.

## Quality

| Check | What it covers |
|---|---|
| Unit tests (Vitest, 24) | Budget parsing, retrieval, product-type rule, follow-ups, comparisons, honest "nothing fits", API validation, AI mode with a mocked provider (invented ids dropped, provider failure and non-JSON answers fall back) |
| End-to-end (Playwright, 12) | Real browser on phone and desktop sizes: search and filters, product sheet, cart quantities, shipping threshold, checkout, assistant through the real API, follow-ups, comparison, API errors |
| CI (GitHub Actions) | Lint, typecheck, unit tests, web build, e2e on every push |

```bash
npm run lint && npm run typecheck && npm test
npm run build:web && npm run test:e2e
```

## Deploy (Vercel)

Import the repo in Vercel and click Deploy. No settings are needed: `vercel.json` builds the web app and the `api/` functions. Add `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` only if you want real AI answers.

## Tech

React Native 0.88, Expo SDK 58, React 19, TypeScript, react-native-web, Vercel Functions, Vitest, Playwright, ESLint, GitHub Actions.

---

Built by [Hamail Aslam Khan](https://github.com/hamailkhan01).
