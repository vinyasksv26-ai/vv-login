# StudentConnect

StudentConnect is a student registration portal with a React/Vite frontend and a separate Express/Bun/MongoDB API backend. The frontend keeps the sign-in theme, seven-step registration wizard, account editing, and dashboard. Existing page URLs (`/index.html`, `/register.html`, and `/dashboard.html`) remain available through client-side routing.

## Project layout

```text
backend/
  models/User.ts       MongoDB student model
  routes/auth.ts       Login, registration, and account API routes
  server.ts            API-only Express server
frontend/
  src/pages/           React login, registration, and dashboard pages
  src/styles.css       Shared portal styling
  vite.config.ts       Development server and API proxy
shared/types.ts        API request and response types
```

## Requirements and setup

- Bun (the backend runtime)
- Node.js and npm (frontend tooling and workspace scripts)
- A MongoDB Atlas database or another MongoDB connection

Install workspace dependencies from the project root:

```sh
bun install
```

Create a root `.env` file with your connection string:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
PORT=3000
```

Keep `.env` private; it is ignored by Git.

## Run locally

Start the API and React development server together:

```sh
bun run dev
```

Open the frontend at `http://localhost:5173`. Vite proxies `/api` requests to the backend at `http://localhost:3000`.

The processes can also be started separately:

```sh
bun run dev:backend
bun run dev:frontend
```

The frontend/backend workspace manifests include their own development and type-check scripts. To start only the API, use `bun start` from the project root.

## Build and verification

```sh
bun run typecheck
bun run build
```

The frontend is built to `frontend/dist`. Deploy it to a static hosting provider and deploy the API separately. Set `VITE_API_BASE_URL` when building the frontend to the public API origin, and set `FRONTEND_ORIGIN` on the backend to the allowed frontend origin (comma-separated if multiple origins are needed).

## Registration details

The registration wizard collects personal, academic, technical-interest, skills/experience, career, and additional information, followed by a review and declaration step. Optional profile photo, resume, and student ID uploads have client-side type and size checks. The API accepts JSON requests up to 10 MB.
