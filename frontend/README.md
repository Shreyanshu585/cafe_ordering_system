# Cafe Ordering System - Frontend

React + Vite (JavaScript), Tailwind CSS, Axios, React Router, Context API, Recharts.

## Run
Needs Node 20.19+ or 22.12+, and the backend running (MySQL, RabbitMQ, Eureka 8761, gateway 8030, services).

    npm install
    cp .env.example .env      (Windows CMD: copy .env.example .env)
    npm run dev               http://localhost:5173
    npm run build             production files in dist/

## Set up once
1. Admin account: register on the site, run in MySQL
   `UPDATE cafe_authdb.user SET role='ADMIN' WHERE email='you@example.com';` then sign in again.
2. Give every service the same jwt.secret (32+ characters).
3. In table-service set app.frontend.base-url to http://<your-PC-IP>:5173 BEFORE creating tables.
4. As admin: add categories, then products (tick "Home page" to show them publicly), then tables.
5. Edit src/utils/cafe.js with your cafe name, address, phone, hours and a hero image.
6. Optional: `git apply backend-patches/04-error-responses.patch` in the backend folder,
   so an occupied table returns 409 with a clear message instead of 500.

## Test checklist
- [ ] Register, sign in, refresh, sign out
- [ ] Phone: scan table QR, sign in, menu shows the table number
- [ ] Refresh and reopen the browser: same table, no new session
- [ ] Second customer on the same table is refused
- [ ] Add to cart, change quantity, remove
- [ ] Place a cash order: payment stays PENDING until admin confirms
- [ ] Admin: accept, start preparing; order turns READY by itself
- [ ] Customer: "I have received my order", then review it (needs successful payment)
- [ ] Notifications appear (RabbitMQ and notification-service running)
- [ ] Admin: products, categories, tables, QR download and print, close session
- [ ] Dashboard and analytics (analytics-service running)
- [ ] Customer cannot open /admin

## Design and animations
Colours and fonts are in `src/index.css`; all motion is in `src/animations.css`.
Effects live in `src/components/fx/`: rotating 3D cup (`Cup3D`, leans toward the mouse), brewing loader, scroll reveal, card tilt, fly-to-cart bean, count-up numbers, confetti.

Nothing moves if the operating system asks for reduced motion. On Windows, check Settings > Accessibility > Visual effects > Animation effects if the cup is still.

Cafe name, text and optional hero image: `src/utils/cafe.js`.

## Major files
| Path | Purpose |
|---|---|
| vite.config.js | Dev server and /api proxy to the gateway |
| src/api/ | One file per backend service; axiosInstance adds the JWT |
| src/context/ | Auth, table session, cart, notifications |
| src/hooks/ | useFetch (loading, errors, polling), useAction (one change at a time) |
| src/routes/ | Routes and role guards |
| src/pages/auth, customer, admin | Screens |
| src/components/ | common, customer, admin, layout |
| src/utils/ | Formatting, errors, orders, charts, cafe details |

## Backend limits that affect the UI
- No customer list endpoint: "Customers" is built from orders.
- No product image upload (URL only), no category delete, no restoring a deleted product.
- No public review list: the home page shows the average rating only.
- Only the order's own customer can confirm pickup.
- No push or WebSocket: pages refresh by polling. No notification is sent for READY.
- Online payment is simulated. Set VITE_ENABLE_DEMO_PAYMENTS=false for real customers.
- Charts for daily, weekly and monthly revenue are calculated from the payment list.
- analytics-service imports com.shree.Model.OrderStatus, which is missing from the repository.
- No CORS: in production serve the site and /api from one address (reverse proxy).

See API_MAP.md for endpoints (its gap list was written against the first commit).
