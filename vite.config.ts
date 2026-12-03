import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * SEO files are written after Vite empties dist/. A real origin must be passed
 * as SITE_URL (or VITE_SITE_URL); no domain is invented when it is missing.
 */
function seoFilesPlugin(): Plugin {
  return {
    name: 'portfolio-seo-files',
    writeBundle(options) {
      const origin = (
        process.env.SITE_URL ||
        process.env.VITE_SITE_URL ||
        ''
      ).replace(/\/+$/, '')
      const outDir = resolve(options.dir || 'dist')

      writeFileSync(
        resolve(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`,
        'utf8',
      )

      if (!origin) {
        writeFileSync(
          resolve(outDir, 'sitemap.xml'),
          '<!-- Sitemap not generated: set SITE_URL (or VITE_SITE_URL) to your deployment origin and rebuild. -->\n',
          'utf8',
        )
        return
      }

      const today = new Date().toISOString().split('T')[0]
      const pages = [
        { path: '/', priority: '1.0' },
        { path: '/#about', priority: '0.8' },
        { path: '/#capabilities', priority: '0.8' },
        { path: '/#work', priority: '0.9' },
        { path: '/#experiments', priority: '0.7' },
        { path: '/#philosophy', priority: '0.7' },
        { path: '/#contact', priority: '0.8' },
      ]
        .map(
          ({ path, priority }) => `  <url>
    <loc>${origin}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`,
        )
        .join('\n')

      writeFileSync(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages}\n</urlset>\n`,
        'utf8',
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), seoFilesPlugin()],
  build: {
    // The 3D scene is split into its own chunk by its dynamic import.
    target: 'es2020',
  },
})
