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

- **Pages:** Home, Collections, Product, About, Wishlist, Account, Admin.
- **Catalog:** 12 pieces in Rings, Earrings, Necklaces and Bracelets. Prices in INR.
- **Shopping:** search, category and price filters, sort, size and quantity, cart drawer, promo codes (`AUREA10`, `FIRSTLIGHT`), wishlist.
- **Account:** create an account, sign in, edit your profile, add delivery addresses, change your password and see your orders.
- **Admin:** sign in at `/#/admin` to edit products, collections, site content, orders, customers, promo codes, shipping and admin login details.
- **Checkout:** a demo form with validation and an order confirmation. No real payment is taken. Orders placed while signed in show in the account and in the admin panel.
- **Saved data:** the cart, wishlist, accounts, orders and admin changes stay in the browser with `localStorage`.

## Admin login

Open `/#/admin` and sign in with:

- Email: `admin@aurea.com`
- Password: `admin123`

Change them in **Admin → Settings**. Use **Reset All Data** there to go back to the default store.

> Note: this is a front-end demo. Login checks and data live in the browser only, so they are not safe for real customer data or real payments.

Product data starts in `src/data/products.js`, and content starts in `src/data/content.js`. Images are in `public/images/`.
