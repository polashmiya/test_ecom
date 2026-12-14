# Storefront

Public e-commerce site (shop) for the RediX ERP. Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query · Zustand.

The admin / back panel is a separate project. This app only reads the public **Store API** (`/api/store/v1/...`) described in _Ecommerce-Backend-Changes-FrontEnd-Guide_ (section 3, storefront tasks S1–S9).

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run dev:mock     # same, but against a local mock Store API (mock/), for when the real one is not ready
npm run build && npm start
npm run check        # typecheck + lint
npm run format       # prettier (incl. Tailwind class order)
```

## Configuration (one place each)

| What                                                                             | Where                                                                                                                           |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Backend base URL                                                                 | `NEXT_PUBLIC_API_BASE_URL` in `.env` (override per machine in `.env.local`)                                                     |
| Domain used to find the site                                                     | browser hostname; `NEXT_PUBLIC_DOMAIN_OVERRIDE` overrides it (`.env.development` sets `shop.princebazar.com` for `npm run dev`) |
| Colours / themes                                                                 | `src/theme/tokens.ts` (default palette) and `src/theme/presets.ts` (switchable themes, `defaultThemeId`)                        |
| Radius, shadows, layout width                                                    | `@theme` block in `src/app/globals.css`                                                                                         |
| Font                                                                             | `src/theme/fonts.ts`                                                                                                            |
| Every button style                                                               | `src/components/ui/button.tsx` (`buttonVariants`)                                                                               |
| UI text / languages                                                              | `src/i18n/messages/en.ts`, languages registered in `src/i18n/config.ts`                                                         |
| Rows per home section, page size, banner speed, currency, start-up loader design | `src/config/store.ts` (preview the loaders at `/dev/loaders` in dev)                                                            |
| Features not built on the backend (cart)                                         | `src/config/features.ts`                                                                                                        |
| Logo                                                                             | `src/config/brand.ts` + `public/brand/logo.png` (the site name comes from the API)                                              |
| URLs                                                                             | `src/config/routes.ts`                                                                                                          |

`NEXT_PUBLIC_*` values are built into the bundle: restart `npm run dev` / rebuild after changing them.

### Change the look

- **Colours:** every colour in the UI is a token (`bg-primary`, `text-price`, `border-border` …). Edit the values in `tokens.ts` to restyle everything, or add a preset in `presets.ts` — it appears in the header's theme switcher automatically. Each preset has a light and a dark set.
- **Shape:** `--radius-hero` (banners, gallery, dialogs), `--radius-card`, `--radius-inner` (image well in a card), `--radius-control`, `--shadow-card`, `--shadow-popover`, `--shadow-lift`, `--shadow-glow` … in `globals.css`.
- **Fonts:** body (`font-sans`) and headings (`font-display`) in `src/theme/fonts.ts`.
- **Shared style recipes** (utilities at the bottom of `globals.css`): `card-surface` (every card / panel), `card-hover` (lift on hover), `text-eyebrow`, `text-caption`, `hairline-accent`, `bg-dots`, `bg-soft-well`. Change one there and every card, label or texture follows.
- **Text on dark brand areas** uses `text-on-brand` / `bg-on-brand/10`, product photos sit on `bg-media`: both are tokens, not `white`.
- Components never contain raw colour values, so no component needs editing for a new theme.

### Languages

English and বাংলা ship today (`src/i18n/messages/en.ts`, `bn.ts`). The header button switches language; the choice is saved in localStorage (`sf.locale`). Bangla numbers and prices use Bangla digits (`bn-BD`). Product, category and banner text come from the API and are shown as entered.

To add another language:

1. Copy `src/i18n/messages/en.ts` to e.g. `hi.ts` and translate the values (TypeScript reports missing keys).
2. Add it to `dictionaries`, `numberLocales` and `localeNames` in `src/i18n/config.ts`. The header switcher picks it up.

## Architecture

```
src/
  app/                    routes only (thin pages that render feature components)
    page.tsx              group home                         /            (S2)
    shop/[businessUnitId]/
      layout.tsx          shop gate: valid unit + branch chosen (S4)
      page.tsx            business unit home                 /shop/1      (S5)
      products/           all products, ?search=, ?tag=      (S6)
      category/[categoryId]/[subCategoryId]/                 (S6)
      section/[sectionId]/  "See all" of a home section      (S6)
      product/[itemId]/   product page                       (S7)
  config/                 env, routes, store settings, feature switches, brand
  theme/                  colour tokens, presets, theme script/store, switcher
  i18n/                   dictionaries, provider, typed t()
  lib/
    api/                  fetch client (envelope, errors, 429 gate), media URLs
    query/                QueryClient defaults, query keys, API error events
    utils/ hooks/         small helpers
  components/
    ui/                   design-system primitives (Button, Badge, Dialog, …)
    layout/               header, footer, app shell, splash
  features/               one folder per domain, each with types / api / hooks / components
    site/                 by-domain, group home, concerns (S1, S2)
    branch/               branch choice and picker (S4)
    shop/                 shop scope context, gate, unit home (S5)
    banners/              banner slider (S3)
    popup/                pop-up banner + frequency rules (S8)
    catalog/              categories, rows, product list, cards (S5, S6)
    product/              product page (S7)
```

**Why the app renders in the browser.** The site is found from the browser's domain (S1), and the Store API rate-limits per client IP (120 requests/min, guide 3.8). If this Next.js server fetched the data, every visitor would share the server's IP and the limit. So all Store API calls go straight from the visitor's browser (CORS is enabled on the API), and images load directly from the API host (`<img>`, not the Next.js image optimiser) for the same reason. Server-side rendering for SEO can be added later once the backend reads the real client IP behind a proxy.

**Rules from the guide that the code follows**

- Store envelope + HTTP status → `StoreApiError` with `code` (`src/lib/api/client.ts`). 404 codes show "not found" states; 429 blocks further calls until `Retry-After` and shows a friendly message (never retried in a loop); network / 5xx get one retry and a retry button.
- Branch-dependent data has `branchId` in its query key: a branch change refetches and late responses for the old branch are ignored.
- Lists are shown in API order (no client re-sorting). Stock is only "In stock" / "Out of stock". Price is the regular price; the only badge from banners is `OfferText`.
- Cart, checkout, login and orders are not built on the backend: their buttons are visible but disabled (`features.cart = false`), and no URL is called for them. The product page still keeps the chosen size and quantity.
- The pop-up: "Once per visit" remembers `BannerID` + `VersionNo` in sessionStorage (a higher version shows again); "Every time" shows on each page open.
- `DetailDescription` HTML is sanitised (DOMPurify) before rendering.

## Open questions for the backend

1. The deployed server answers only `site/by-domain`; the other store endpoints (`site/home`, `catalog/*`, `media/*`) return 401, so this build is not deployed yet. Also `Account.Domain` is not set: `shop.princebazar.com` gives `SITE_NOT_FOUND` (script 04).
2. Please add `Access-Control-Expose-Headers: Retry-After` so the browser can read it on 429 (until then the app waits 60 s).
3. "Every time the page opens" pop-up: is "each page open" a full page load / entering the group home or a unit (current behaviour), or every route change?
4. Banners have no image or colour in the API; slides use theme gradients. Is a banner image planned?
5. No logo per account / business unit in the API; the logo is a static file for now.
