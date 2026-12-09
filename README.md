# Chai Amrutulyam — Premium Tea Storefront (Demo)

React 19 · Vite · TypeScript · Tailwind CSS 4 · React Router · Motion · Lucide · Recharts.
Frontend only — all data lives in the browser's LocalStorage.

## Run

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
```

## Demo accounts

| Role        | Email                         | Password    |
| ----------- | ----------------------------- | ----------- |
| Customer    | customer@chaiamrutulyam.com   | customer123 |
| Super Admin | admin@chaiamrutulyam.com      | admin123    |

The sign-in page has one-click "tap to fill" buttons for both.

## Structure

- `src/services/storage.ts` — the one LocalStorage layer (seeding, subscriptions, reset)
- `src/services/*Service.ts` — auth, products, cart, orders, `notificationService` (WhatsApp, simulated), `paymentService` (COD live, online coming soon)
- `src/data/` — product catalogue, seed users and the demo order generator, editorial copy
- `src/pages/` — Home, Shop, Product, Cart, Checkout, Orders (confirmation/account), Auth, Story, Contact, Admin
- `src/layouts/` — storefront and admin shells
- `public/images/` — bundled photography (Unsplash), so no external image links can break

## Demo data

96 seeded demo orders (tagged **Demo**) fill the dashboard. Orders placed in the store are tagged **Live**. The admin top bar has an "Include demo data" switch. **Admin → Settings → Reset demo data** restores the original state.

## Limitations

Auth and role checks run in the browser only and are not secure. Passwords are stored in plain text in LocalStorage. Data does not sync between browsers or devices. No WhatsApp message, email or payment is sent or taken. Contact details and testimonials are placeholders.
