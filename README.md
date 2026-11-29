# The Tech Library — Product Catalog & Wishlist

A Bun monorepo with a **React + Vite + MUI** frontend, a **NestJS** backend and a small
shared contracts package. Users browse a product catalog, filter it by type, search it,
and keep a wishlist stored in memory on the backend.

```
├── apps/
│   ├── backend/            # NestJS API (products, wishlist, store name)
│   └── frontend/           # React 19 + Vite + MUI + TanStack Query + nuqs
├── packages/
│   └── shared/             # @bell/shared: types and API contracts used by both apps
├── package.json            # Bun workspaces: apps/*, packages/*
└── tsconfig.base.json
```

---

## Getting started

### Prerequisites

- **Bun** 1.4.x (`packageManager` is `bun@1.4.4`)
- **Node.js** >= 18 (the backend runs on Node)

### Install and run

```bash
bun install          # install all workspaces
bun run dev          # backend (builds @bell/shared first) + frontend in watch mode
```

| App      | URL                        |
| -------- | -------------------------- |
| Frontend | http://localhost:5173      |
| Backend  | http://localhost:3000/api  |
| API docs | http://localhost:3000/docs |

The API reference is rendered with **Scalar** from the generated OpenAPI document. It lives
at `/docs`, outside the `api` prefix.

### Scripts (run from the repo root)

| Script                 | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `bun run dev`          | Start backend and frontend in watch mode                          |
| `bun run test`         | Run every workspace's Vitest suite                                |
| `bun run lint`         | ESLint in every workspace                                         |
| `bun run build`        | Build `@bell/shared`, the backend (`nest build`) and the frontend |
| `bun run format`       | Format with Prettier (`.prettierrc.json`: single quotes)          |
| `bun run format:check` | Check formatting without writing                                  |

Production backend: `bun run build`, then `bun run --filter backend start:prod`
(`node dist/main`, port 3000).

> **Use `bun run test`, not `bun test`.** Bare `bun test` starts Bun's own test runner,
> which does not understand the Vitest/Testing Library and Nest decorator setup used here
> and fails. `bun run test` runs the `test` scripts, which call Vitest.

---

## API

All routes are under `/api`. Errors use Nest's standard body
`{ statusCode, message, error }`.

| Method   | Path                            | Success                                             | Errors                                                                                              |
| -------- | ------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/store-name`               | `200 { name }`                                      | —                                                                                                   |
| `GET`    | `/api/products?type=&search=`   | `200 { products: ProductItem[] }`                   | `400` unknown `type` (message lists allowed values) or a repeated param                             |
| `GET`    | `/api/product-types`            | `200 ProductType[]` (types present in the data)     | —                                                                                                   |
| `GET`    | `/api/wishlist`                 | `200 { products: ProductItem[] }` (insertion order) | —                                                                                                   |
| `POST`   | `/api/wishlist` `{ productId }` | `201 ProductItem`                                   | `400` invalid/missing `productId` or extra fields, `404` unknown product, `409` already in wishlist |
| `DELETE` | `/api/wishlist/:productId`      | `204`                                               | `400` non-numeric id, `404` not in wishlist                                                         |

`ProductItem` is `{ id, name, type, price, image }`, with `type` one of
`Electronics | Books | Clothing`.

---

## Assumptions and decisions

- **Cart is client-side only.** The brief does not ask for a cart. The frontend keeps a cart in
  React context (add, change quantity, subtotal, clear) and there is no cart API, checkout
  or payment.
- **Response envelopes.** Catalog and wishlist both return `{ products: ProductItem[] }`, to
  match the frontend that was already built against `GET /api/products`.
- **Wishlist status codes.** `POST /api/wishlist` returns the added `ProductItem` with `201`;
  `DELETE /api/wishlist/:productId` returns `204` with no body. A duplicate add is `409`.
- **In-memory wishlist, per process.** The wishlist is a `Set` of product ids in a Nest
  singleton service. It is global (no users or auth) and is lost when the backend restarts.
  Only ids are stored; products are resolved through `ProductsService`, the single source of
  truth for product data.
- **Filtering happens on the server.** An unknown `type` is a `400` whose message lists the
  allowed values. `search` is trimmed and matched case-insensitively against the product
  name; empty or whitespace-only search is ignored. `type` and `search` combine with AND.
- **Product types.** `@bell/shared` defines `PRODUCT_TYPES`; the backend checks
  `products.json` against it at startup, and `GET /api/product-types` returns the types
  actually present in the data so the frontend does not hard-code them.
- **Shared package.** `@bell/shared` was added so both apps use the same `ProductItem`,
  response types and API paths. The original plan was to skip a workspace package; it was
  added so the contract is defined once instead of
  duplicating `ProductItem` and the response shapes in each app. Vite and Vitest read its
  TypeScript source; Nest reads its compiled CommonJS `dist` (built automatically by the
  backend `dev`/`start`/`build` scripts).
- **Bun instead of pnpm.** The starter used pnpm; this repo uses Bun workspaces for faster
  installs. `pnpm-workspace.yaml` / `pnpm-lock.yaml` are leftovers from the starter and are
  not used. Bun's blocked lifecycle scripts (Scarf telemetry, `@nestjs/core` opencollective)
  are intentionally left untrusted; only `@swc/core` is trusted.
- **Data fetching.** The frontend uses **TanStack Query** with a small typed fetch client
  (`apps/frontend/src/api/client.ts`) that turns non-2xx responses into an `ApiError` carrying
  the server message.
- **URL state.** Catalog filters live in the URL with **nuqs** (React SPA adapter), so a
  refresh or a shared link keeps `?type=&search=&sort=`. Default values are omitted from the
  URL and unknown values fall back to the defaults.
- **Validation.** A global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`) validates
  the wishlist body with `class-validator`; query params use small dedicated pipes.

---

## Features beyond the core brief

- **Search** by product name, debounced (300 ms), combined with the type filter.
- **Wishlist drawer** listing saved products, with remove and add-to-cart.
- **Remove from wishlist** (`DELETE`) and **duplicate prevention** (`409`).
- **Sort** (featured, price ascending/descending, name) on the client.
- **URL state** for type, search and sort via nuqs.
- **Client-side cart** drawer with quantities, subtotal and clear cart.
- **Scalar API docs** at `/docs`, generated from OpenAPI decorators.
- **`@bell/shared`** workspace package for types and API contracts.
- **`GET /api/product-types`** endpoint feeding the filter chips.
- **Empty and error states**: "No products match" with clear search / show all types,
  reset filters on errors, loading skeletons.
- **Toasts** for failed wishlist actions (and info toasts for `409`/`404` races).

---

## Testing

- **Backend** (`apps/backend`, Vitest + `@nestjs/testing`): service unit tests and HTTP-level
  tests that boot the real modules with the same global setup as `main.ts` and call them with
  `fetch` (status codes, validation, filtering, wishlist lifecycle).
- **Frontend** (`apps/frontend`, Vitest + Testing Library + happy-dom): the whole app rendered
  against an in-memory fake of the API contract — store name, catalog, type filter, search,
  empty state, URL state, sort, cart, and wishlist add/remove/error handling.

---

## AI usage

I built the frontend myself first, then worked with an AI coding assistant on the repo setup,
the backend, the shared package and the later frontend features. I reviewed and adjusted the
generated code and can explain all of it. These are **all** the prompts I used, verbatim (in
Russian, as written), with an English gloss:

1. «проверь монорепо на наличие скриптов которые могут что-то украсть»
   — _check the monorepo for scripts that could steal anything_
2. «после если ничего не найдешь - поставь мне этот проект на мак (в папку с проектами) + давай использовать бан так как он значительно быстрее pnpm»
   — _if you find nothing, set this project up on my Mac (in the projects folder) and let's use Bun, it is much faster than pnpm_
3. «для бекенда давай сразу поставим scalar чтобы апи можно было легко и понятно смотртеть»
   — _for the backend let's add Scalar right away so the API is easy to browse_
4. «работаю над приложением белл - сделал фронтенд часть, как лучше всего реализовать бекенд часть»
   — _I'm working on the Bell app, I've done the frontend; what's the best way to implement the backend?_
5. «хорошо, выполни это»
   — _OK, do it_
6. «да, делаем + давай сделаем шеред для того чтобы можно было использовать одни и те же типы и прочее что на фронте что на бекенде»
   — _yes, let's do it, and let's add a shared package so the frontend and backend use the same types and so on_
7. «давай так же сделаем поиск и прочее, сделаем как полноценный магазин»
   — _let's also add search and the rest, make it a proper shop_
8. «вот тут выглядит плохо» (with a screenshot of the type filter `ToggleButtonGroup` whose shared outline was broken)
   — _this looks bad here_
9. «посмотри ноушин - проверь выполнен ли план полностью»
   — _look at Notion and check whether the plan is fully done_
10. «давай доделаем по плану, так же давай добавим nuqs для поиска и searchParams»
    — _let's finish according to the plan, and also add nuqs for search and searchParams_
