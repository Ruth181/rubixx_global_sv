# Rubixx Global

SvelteKit portfolio site with a password-protected admin for uploading installations.

## Run locally
    npm install
    cp .env.example .env     # set ADMIN_PASSWORD and SESSION_SECRET
    npm run dev              # http://localhost:5173  (admin at /admin)

## Production
    npm run build && npm start

Needs a host that keeps files on disk (a VPS, Railway or Render with a persistent volume).
Projects and photos are stored in `./data` (override with DATA_DIR). Back that folder up.

Edit phone, email, WhatsApp and social links in `src/lib/config.js`.

## Data
- `data/projects.json` and `data/uploads/`: installations and their photos
- `data/services.json`: services shown on the site (seeded from `src/lib/config.js` on first run, then managed in /admin)
- `GET /api/services` returns the services as JSON
