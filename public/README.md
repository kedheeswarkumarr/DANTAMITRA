# DantaMitra Animated Store

A responsive multi-page storefront for DantaMitra bamboo toothbrushes.

## Pages
- Home: `/`
- Shop: `/shop.html`
- About Us: `/about.html`
- Our Aim: `/aim.html`
- Contact: `/contact.html`
- Admin demo orders: `/admin`

## Run locally
1. Install Node.js 18 or newer.
2. Open this folder in Command Prompt.
3. Run `npm install`.
4. Run `npm start` or double-click `RUN_DANTAMITRA.bat`.
5. Open the localhost address printed in the terminal.

The server automatically tries the next port if its default port is already occupied.

## Important before publishing
- Prices in the sample catalogue are editable examples. Confirm the current prices and product details.
- Replace the placeholder email and phone number on Contact page with real business contact details. In `public/contact.html`, replace `YOUR-EMAIL@example.com` with your business email.
- Checkout and QR are demo-only. The sample QR animation is not a payment QR and does not collect money.
- The admin demo key is `dantamitra-demo`; change `ADMIN_KEY` before any deployment and add proper authentication before using real customer data.
- Orders are stored locally in `data/orders.json`. Use a persistent database and secure hosting for production.
- Review the licence file included with each animation asset before public/commercial use.
