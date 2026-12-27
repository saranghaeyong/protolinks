# Deployment Guide — SARANG.SYS (Static Frontend)

**SARANG.SYS** is a 100% static frontend website built with React, Vite, TypeScript, Tailwind CSS, and Lucide React. It requires **no backend, no database, no authentication service, and no environment variables**.

---

## Local Development

```bash
npm install
npm run dev
```

Open:
- `http://localhost:3000/` — Public terminal link directory
- `http://localhost:3000/admin` — Local Admin Mode (link, category, and JSON backup management)

Build and type-check:

```bash
npm run lint
npm run build
```

---

## Deploy to Vercel (Recommended)

1. Push this repository to GitHub.
2. Open [vercel.com](https://vercel.com/) → **Add New → Project** and import your repository.
3. Confirm settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:** None required.
4. Click **Deploy**.

The included `vercel.json` automatically configures SPA rewrites so directly visiting or refreshing `/admin` works seamlessly.

---

## Deploy to GitHub Pages

1. In `vite.config.ts`, set `base: '/<your-repo-name>/'` if deploying under a repository subpath (omit if using a custom domain or `<username>.github.io`).
2. Run `npm run build` and deploy the `dist/` directory via GitHub Actions (`actions/upload-pages-artifact` + `actions/deploy-pages`).
3. Note: GitHub Pages serves static files without server rewrites; add a `404.html` copy of `index.html` if you want direct refreshes on `/admin` to resolve cleanly.

---

## How Local Storage & Redeploys Work

- All edits made in `/admin` are saved to the current browser's `localStorage` under the versioned key `sarang-sys:directory:v2`.
- **Redeploying static files does not erase your saved browser links**, because `localStorage` is stored independently by your browser origin (`https://your-domain.vercel.app`) and starter links are only written when no saved data exists.
- Because `localStorage` is local to one browser/device, it does not automatically sync across devices. Use **Backup & Restore → Export JSON** / **Import JSON** in `/admin` to back up or transfer your directory.
- To update the default starter links for first-time visitors on any device, edit `src/data/defaultLinks.ts` and redeploy.
