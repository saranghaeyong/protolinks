# SARANG.SYS

A minimalist Linux terminal-inspired personal link directory for **Sarang R N** (`MCA Graduate - Software Development - Machine Learning`). Built as a fast, **100% static frontend** with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Lucide React**—no Supabase, Firebase, backend APIs, or external databases required.

## Features

- **Minimalist terminal aesthetic** — Dark default (`#090D0B` canvas, `#111A14` panels, `#70D997` accent) and crisp Light mode (`#F4F7F4` canvas, `#FFFFFF` panels, `#267A48` accent) with `JetBrains Mono` prompts and `Inter` descriptions.
- **Persistent theme toggle** — Respects operating system preference on first visit, saves preference in `localStorage`, and prevents theme flash on initial load.
- **Public directory (`/`)** — Featured links, categorized sections (**Professional**, **Development**, **Creative Websites**, **Achievements**), quick footer links, `ONLINE` status header, safe external links (`target="_blank" rel="noopener noreferrer"`), and subtle skippable boot sequence respecting `prefers-reduced-motion`.
- **Optional terminal commands** — `help`, `about`, `links`, `portfolio`, `certificates`, `projects`, and `clear`. Clickable navigation always works without using commands.
- **Local Admin Mode (`/admin`)** — Add, edit, delete (with confirmation), hide/show, pin/unpin, reorder, search, and filter links; create, rename, reorder, and delete categories. Saved immediately to `localStorage` with cross-tab sync and clear success/error feedback.
- **Backup & Restore** — Export all links and categories as a downloadable JSON file, import and validate JSON backups before confirming replacement, reset to default starter links with confirmation, and view the last local save time.

## Important Privacy & Storage Note

Because this project has **no backend**:
- All link/category changes made in `/admin` persist strictly in the **current browser and device's `localStorage`** (`sarang-sys:directory:v2`). Untouched `v1` demo data automatically migrates once; customized `v1` links are preserved with a one-time reset option in `/admin`.
- Data does not automatically sync across different browsers or devices. Use **Backup & Restore** in `/admin` to export or move your links.
- There is **no fake password or client-side authentication**—local admin mode is designed for personal management on a trusted device, not for storing private secrets or blocking determined visitors from editing static frontend data.

## Project Structure

```text
├── public/
│   ├── favicon.svg              # Custom terminal SVG favicon
│   ├── og-preview.svg           # Social preview graphic
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminBackup.tsx
│   │   │   ├── AdminCategories.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminLinkForm.tsx
│   │   │   └── AdminLinkList.tsx
│   │   ├── BootSequence.tsx
│   │   ├── CommandInput.tsx
│   │   ├── ConfirmModal.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── IconRenderer.tsx
│   │   ├── Introduction.tsx
│   │   ├── LinkItem.tsx
│   │   ├── LinkList.tsx
│   │   ├── TerminalWindow.tsx
│   │   └── ThemeToggle.tsx
│   ├── data/
│   │   ├── defaultLinks.ts      # Starter links (initialized only when storage is empty)
│   │   ├── icons.ts             # Allowed Lucide icon names
│   │   └── profile.ts           # Identity and copy
│   ├── hooks/
│   │   ├── useDirectory.ts      # Reactive localStorage directory state + cross-tab sync
│   │   ├── useRouter.ts         # Lightweight History API router (/ and /admin)
│   │   └── useTheme.ts          # Dark/light preference persistence
│   ├── lib/
│   │   ├── slug.ts
│   │   └── validation.ts        # Strict URL/slug sanitization
│   ├── pages/
│   │   ├── Admin.tsx
│   │   └── Home.tsx
│   ├── types/
│   │   └── database.ts          # Category, LinkRecord, and DirectoryData types
│   ├── utils/
│   │   └── storage.ts           # Centralized versioned localStorage + JSON backup utility
│   ├── App.tsx
│   ├── index.css                # Tailwind v4 + theme tokens + reduced-motion CSS
│   └── main.tsx
├── DEPLOYMENT.md                # Vercel & GitHub Pages deployment steps
└── vercel.json                  # SPA routing & security headers
```

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000/` for the public directory and `http://localhost:3000/admin` for the local manager.

## Production Build

```bash
npm run lint
npm run build
```

Redeploying the static build to Vercel or GitHub Pages will **not** overwrite links already saved in your browser's `localStorage`. See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step hosting instructions.
