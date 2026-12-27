# ZARMAHÉ — Heritage Jewellery Inspired by Punjab

A heritage jewellery shopping site. Built with React, Vite and React Router.
This is the royal blue bridal edition. It uses a royal blue, porcelain and gold
palette, and sells only bridalwear. The deploy workflow publishes it in the `bridal/`
folder of the main site, and the main site links to it. This site links back to the
main dailywear site from the nav, the hero, the home band and the footer.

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

- **Pages:** Home, Collections, Product, About, Wishlist, Account (`/#/account`), Admin (`/#/admin`).
- **Catalog:** 10 handcrafted pieces in Necklace Sets, Earrings, Bangles and Tikka & Kalire. Prices in INR, all at 40% off.
- **Shopping:** search, category and price filters, sort, size and quantity, cart drawer, promo codes (`ZARMAHE10`, `FIRSTLIGHT`), wishlist, WhatsApp "Chat Now" button.
- **Account:** create an account, sign in, edit your profile, save delivery addresses, change your password and see your orders.
- **Admin:** edit products, collections, site content (announcement bar, marquee, promises, testimonials, values), orders, customers, newsletter subscribers, promo codes, shipping rules and admin login details.
- **Checkout:** a demo form with validation and an order confirmation. No real payment is taken. Orders placed while signed in show in the account and in the admin panel.
- **Saved data:** the cart, wishlist, accounts, orders and admin changes stay in the browser with `localStorage`, under keys that start with `zarmahe_royal_` so they do not mix with the main site.

## Admin login

Open `/#/admin` and sign in with:

- Email: `admin@zarmahe.com`
- Password: `admin123`

Change them in **Admin → Settings**. Use **Reset All Data** there to go back to the default store.

> Note: this is a front-end demo. Login checks and data live in the browser only, so they are not safe for real customer data or real payments.

Product data starts in `src/data/products.js`, and content starts in `src/data/content.js`. Images are in `public/images/`.

## Dailywear site link

The Dailywear buttons point to `../` by default. That is the main dailywear site one
folder up from the `bridal/` folder. Set `VITE_MAIN_URL` to use another address, for
example `http://127.0.0.1:5183/` in local dev.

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
