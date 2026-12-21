# ZARMAHÉ — Heritage Jewellery Inspired by Punjab

A heritage jewellery shopping site. Built with React, Vite and React Router.
It uses the LuxeHer colour palette: oxblood, gold and ivory.

## Run it

```bash
npm install
npm run dev
```

Open the local URL that Vite prints (default: `http://localhost:5173/`).

## Build it

```bash
npm run build
npm run preview
```

The built files go to `dist/`.

## What is inside

- **Pages:** Home, Collections, Product, About, Wishlist.
- **Catalog:** 10 handcrafted pieces in Necklace Sets, Earrings, Bangles and Tikka & Kalire. Prices in INR, all at 40% off.
- **Shopping:** search, category and price filters, sort, size and quantity, cart drawer, promo codes (`ZARMAHE10`, `FIRSTLIGHT`), wishlist, WhatsApp "Chat Now" button.
- **Checkout:** a demo form with validation and an order confirmation. No real payment is taken.
- **Saved data:** the cart and wishlist stay in the browser with `localStorage`.

Product data is in `src/data/products.js`. Images are in `public/images/`.

## Run a browser on Browserless (optional)

`scripts/browserless-example.mjs` opens a public page in a Browserless managed
browser with Playwright and prints its title.

1. Make a Browserless account and copy your API token from
   <https://browserless.io/account/>.
2. Copy `.env.example` to `.env.local` (git-ignored) and set `BROWSERLESS_TOKEN`.
   You can also pass it inline: `BROWSERLESS_TOKEN=... npm run browserless:example`.
3. Run the example:

```bash
npm run browserless:example
```

The script reads `BROWSERLESS_TOKEN` from the environment and connects to
`wss://production-sfo.browserless.io` (override with `BROWSERLESS_ENDPOINT`).
Pass a URL argument to open a different page.
