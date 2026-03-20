# Cool timer

A countdown timer with a **React Three Fiber** scene: cubes spawn from above and pile up with **Rapier** physics as time elapses. The remaining time is shown in a large overlay on top of the 3D view.

## Run locally

```bash
npm install
npm run dev
```

Build: `npm run build` · Preview: `npm run preview`

## Deploy (GitHub Pages)

This repo includes a workflow that builds with the correct asset path and publishes to **GitHub Pages** when you push to `main`.

1. In the GitHub repo: **Settings → Pages**
2. Under **Build and deployment**, set **Source** to **GitHub Actions**
3. Merge your work to `main` (or run the workflow manually via **Actions → Deploy to GitHub Pages → Run workflow**)

The site will be available at `https://<your-username>.github.io/<repo-name>/`.

To verify a production build locally with the same base path:

```bash
VITE_BASE_PATH=/Cool-timer/ npm run build
npx vite preview
```

(Replace `Cool-timer` with your repository name if it differs.)

## Stack

- Vite + React + TypeScript  
- `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `three`
