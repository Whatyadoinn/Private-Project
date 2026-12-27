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

## Sign in with Supabase (Google, email and phone)

The site keeps its static Vercel setup. Sign in runs through Supabase and passwords
are checked by Supabase, not the browser:

- **Google:** "Continue with Google" button on the Account page.
- **Email:** sign in, create account and "Forgot password?" link.
- **Phone:** "Use phone number instead", with a 6-digit SMS code.

There is no demo login. The site needs two values to sign in:
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without them the Account and
Admin pages show "Sign in is not set up yet".

Open `/#/admin` and sign in with your admin account. Change the password in
**Admin → Settings**. Use **Reset All Data** there to go back to the default store.

### Turn it on

1. Make a project at <https://supabase.com> (the free plan is enough).
2. In **Project Settings -> API**, copy the Project URL and the `anon` public key.
   Set them as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel
   (**Project -> Settings -> Environment Variables**, then redeploy). For local dev,
   put the same two lines in `.env.local`.
3. In **Authentication -> URL Configuration**, set **Site URL** to
   `https://zarmahe.vercel.app/` and add **Redirect URLs**:
   `https://zarmahe.vercel.app/`, `https://zarmahe.vercel.app/bridal/`,
   and your local dev URLs.
4. **Google:** in the Supabase dashboard, open **Authentication -> Providers -> Google**.
   Make an OAuth client in the Google Cloud console, add the Supabase callback URL
   (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorised redirect
   URI, then paste the Client ID and Client Secret into Supabase.
5. **Phone:** open **Authentication -> Providers -> Phone** and add an SMS provider
   (Twilio, MessageBird and others are listed there). SMS has a cost per message.
   Phone sign in stays off until a provider is added.
6. **Admin:** in **Authentication -> Users**, add a user with your admin email and a
   strong password. Then set `is_admin` to `true` in that user's **Raw App Meta
   Data** (`app_metadata`). Only admins can open `/#/admin`.

The admin flag is read from `app_metadata`, which users cannot change. Do not put
`is_admin` in user metadata.

What still stays in the browser in this version: orders, products, site content and
admin edits (`localStorage`). Moving those to Supabase tables with Row Level Security
is the next step for a full shop.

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
