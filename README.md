# DantaMitra Animated Store

A responsive DantaMitra bamboo-toothbrush storefront built with Node.js, Express, HTML, CSS and JavaScript. The supplied animation ZIPs are extracted under `public/animations` and used in the store.

## Run locally (Windows CMD)

1. Extract the ZIP.
2. Open CMD in the folder that contains `package.json`.
3. Run:

```cmd
npm install
npm start
```

4. Open `http://localhost:3000`.

If port 3000 is already in use, the server automatically tries the next port (3001, 3002 and so on). You can also choose a port yourself:

```cmd
set PORT=3002 && npm start
```

## Included features

- Responsive storefront, product cards, quick view and cart.
- Supplied animated add-to-cart controls connected to the real demo cart.
- Order form and Express API that saves demo orders to `data/orders.json`.
- Animated receipt printer populated with the order's items, order ID and total; printable receipt button.
- Sample animated QR preview clearly marked as NOT a DantaMitra payment QR. It does not process payments.
- Animated lookbook, spinning brand animation, product-card hover animation, carbon-wheel motion feature, 404 animation and floating-object animation.
- Basic admin order dashboard at `/admin`.

## Admin

Default local demo key: `dantamitra-demo`.

Set a stronger key before deployment:

```cmd
set ADMIN_KEY=your-own-long-random-key
npm start
```

## Before real launch

- Confirm product photos, product descriptions, prices, shipping and return policies.
- Replace sample artwork with final approved product photography if desired.
- Add a genuine payment provider and your own verified payment QR; the included QR animation is a sample and is not connected to payments.
- Add proper admin authentication, HTTPS, rate limiting, privacy/terms pages, and persistent database storage for production.
- Check the included `LICENZA.txt` / `README.txt` for each third-party animation before public or commercial use. Animation ZIPs are included in their original folders; some preview assets are modified to show DantaMitra branding and product illustrations.

This project is a demo storefront, not a payment-processing production system.


## DantaMitra pages
- Home: `/`
- Shop: `/shop.html`
- Why Bamboo: `/why-bamboo.html`
- About Us: `/about.html`
- Our Aim: `/aim.html`
- Contact: `/contact.html`
- Admin login/dashboard: `/admin`

The official DantaMitra logo is used in the site header, footer, admin page and order receipt. The four-toothbrush product photo supplied by the owner is used on the About Us and Our Aim pages.
