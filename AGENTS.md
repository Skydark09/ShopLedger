# Repository Guidelines

## Project Structure & Module Organization

This is a small CommonJS Node/Express app. `server.js` mounts the routers and serves the UI; `routes/` defines API handlers; `lib/` holds pricing, GST, coupons, inventory, orders, Khata, reporting, date, invoice, and JSON-store logic. `config.js` contains shop and business settings. The browser UI is under `public/` (`index.html`, `js/`, `css/`), and `data/db.json` stores the working sample data. `docs/architecture.svg` diagrams the system. There is currently no test directory.

## Build, Test, and Development Commands

- `npm start` — start the local server at the configured port (3000 by default).
- `npm test` — currently a placeholder that exits with “no test specified”; no automated test suite is configured.

There is no separate build, lint, or formatting command. The app runs directly on Node; dependencies are declared in `package.json` and pinned through `package-lock.json`.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: CommonJS `require`/`module.exports`, two-space indentation, semicolons, single quotes, and `var` declarations. Use lower-case filenames such as `orders.js`, camelCase for functions and variables, and descriptive route/module names. Keep business rules in `lib/` and request/response handling in `routes/`. Reuse pricing, tax, coupon, and storage helpers instead of duplicating calculations.

## Testing Guidelines

No test framework or tests are present. For changes to checkout, GST, coupons, inventory, or Khata, manually verify the affected flow and edge cases before submitting. Avoid using the shared `data/db.json` as scratch test data; back up any sample records before a manual run that writes orders or settlements.

## Commit & Pull Request Guidelines

Recent commits use short, lower-case, descriptive summaries (for example, “invoice page for accountant” and “support hsn gst slabs and coupon maxDiscount caps”); no stricter convention is evident. Keep commits focused. Pull requests should explain the user-visible change, list affected routes/modules, describe manual verification, and include screenshots for UI changes. Call out any changes to stored JSON shape or pricing/tax behavior.

## Data and Configuration Notes

`data/db.json` is the app’s persistent store, so schema or write-path changes affect existing records. Business settings and sample credentials are in `config.js`; avoid committing real credentials or customer data. Keep invoice calculations consistent with checkout pricing and GST rules.
