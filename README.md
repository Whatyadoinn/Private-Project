# Private-Project

AURÉA — a fine jewellery shopping site. Built with React, Vite and React Router.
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
- **Catalog:** 12 pieces in Rings, Earrings, Necklaces and Bracelets. Prices in INR.
- **Shopping:** search, category and price filters, sort, size and quantity, cart drawer, promo codes (`AUREA10`, `FIRSTLIGHT`), wishlist.
- **Checkout:** a demo form with validation and an order confirmation. No real payment is taken.
- **Saved data:** the cart and wishlist stay in the browser with `localStorage`.

Product data is in `src/data/products.js`. Images are in `public/images/`.
