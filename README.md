# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## MediFlow API

The customer website uses the MediFlow backend for its catalog, customer
accounts, addresses, prescription uploads, and orders. Vite development defaults
to `http://localhost:5000/api/v1` (also set in `.env.development.local`), and
allows localhost HTTP only in development. Production requires a public HTTPS API
URL. Both URLs must include `/api/v1`.

The backend must allow the exact deployed website origin in `WEBSITE_URL` and
enable credentialed CORS. For a cross-site HTTPS deployment, configure
`COOKIE_SAMESITE=none` so the customer refresh cookie can be sent by the browser.
# Mediflow_website
# Mediflow_website
# Mediflow_website
