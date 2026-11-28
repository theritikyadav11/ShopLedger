# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express POS, inventory, Khata ledger, and GST invoicing app. `server.js` wires the app and serves `public/`; `routes/` contains the products, orders, customers, and reports routers; `lib/` holds pricing, tax, coupons, inventory, ledger, order, report, date, invoice, and JSON store logic. `public/index.html`, `public/js/`, and `public/css/` make up the browser UI. `config.js` contains shop, tax slab, coupon, and runtime settings. `data/db.json` is the local application database. `docs/architecture.svg` diagrams the main modules. There is no separate test directory in the current repository.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app at the configured port (default `3000`).
- `npm test` is currently a placeholder that exits with “no test specified”; it does not run tests.
- Dependencies are declared in `package.json` and locked in `package-lock.json`. No build, lint, or formatter script is configured.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`, `module.exports`) and two space indentation. Match the surrounding JavaScript, which uses `var`, semicolons, and single quoted strings. Name files by domain in lowercase (for example, `pricing.js`); use descriptive camelCase for functions and variables. Keep HTTP handling in `routes/` and reusable business rules in `lib/`. Keep HSN slab and coupon configuration in `config.js` rather than duplicating it in route handlers.

## Testing Guidelines

There is no configured test framework or coverage requirement. For changes to pricing, GST, coupons, inventory, or Khata, manually verify representative normal and boundary cases, and describe the verification in the pull request. Do not report `npm test` as passing tests; its current script is only a placeholder.

## Commit & Pull Request Guidelines

Recent Git subjects are short, lowercase, and descriptive (for example, `customer khata credit ledger and order cancellation`). Follow that pattern and describe the outcome. Pull requests should explain the user-visible change, list affected routes/modules, include verification steps, and add UI screenshots when the browser interface changes. Call out any changes to `data/db.json` or tax/coupon behavior explicitly.

## Security & Configuration Tips

`config.js` contains an admin key and shop details; do not add real credentials or secrets to commits. `data/db.json` holds customer and transaction records, so treat it as sensitive and avoid committing real customer data. The app writes this JSON file directly as its persistence layer; back it up before data migrations or manual edits.
