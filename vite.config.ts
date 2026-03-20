import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project sites live at https://<user>.github.io/<repo>/
// Set VITE_BASE_PATH=/<repo>/ in CI (see .github/workflows/deploy-pages.yml).
function pagesBase(): string {
  const p = process.env.VITE_BASE_PATH
  if (!p || p === '/') return '/'
  return p.endsWith('/') ? p : `${p}/`
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: pagesBase(),
})
