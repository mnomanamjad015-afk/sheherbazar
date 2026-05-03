import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.join(__dirname, 'public')

const STATIC_PATHS = [
  '/',
  '/marketplace',
  '/services',
  '/grocery',
  '/about',
  '/become',
  '/auth',
  '/privacy',
  '/terms',
  '/refund',
]

function getOrigin() {
  const deploy =
    process.env.DEPLOY_PRIME_URL ||
    process.env.URL ||
    process.env.VITE_SITE_URL ||
    ''
  if (deploy) return deploy.replace(/\/$/, '')
  const vercel = process.env.VERCEL_URL
  if (vercel) return `https://${vercel.replace(/\/$/, '')}`
  return 'http://localhost:5173'
}

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

async function buildSitemapUrls(origin: string) {
  const urls: string[] = []
  const today = new Date().toISOString().slice(0, 10)

  for (const p of STATIC_PATHS) {
    urls.push(
      `<url><loc>${origin}${p}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq></url>`,
    )
  }

  const supabaseUrl = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    return urls
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const [{ data: shops }, { data: products }, { data: services }] = await Promise.all([
      supabase.from('vendors').select('slug, updated_at').eq('status', 'approved').limit(2000),
      supabase.from('products').select('id, updated_at').eq('is_active', true).limit(5000),
      supabase.from('services').select('id, updated_at').eq('is_active', true).limit(5000),
    ])

    for (const s of shops ?? []) {
      urls.push(
        `<url><loc>${origin}/shop/${escapeXml(s.slug)}</loc><lastmod>${(s.updated_at ?? today).slice(0, 10)}</lastmod></url>`,
      )
    }
    for (const p of products ?? []) {
      urls.push(
        `<url><loc>${origin}/product/${p.id}</loc><lastmod>${(p.updated_at ?? today).slice(0, 10)}</lastmod></url>`,
      )
    }
    for (const s of services ?? []) {
      urls.push(
        `<url><loc>${origin}/service/${s.id}</loc><lastmod>${(s.updated_at ?? today).slice(0, 10)}</lastmod></url>`,
      )
    }
  } catch {
    // Keep static URLs only
  }

  return urls
}

async function writeSeoFiles() {
  fs.mkdirSync(publicDir, { recursive: true })
  const origin = getOrigin()

  const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard
Disallow: /auth
Disallow: /reset-password
Disallow: /forgot-password

Sitemap: ${origin}/sitemap.xml
`
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8')

  const urlEntries = await buildSitemapUrls(origin)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join('\n')}
</urlset>`
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8')

  console.log('[vite] wrote public/robots.txt and public/sitemap.xml')
}

function generateSeoFilesPlugin(): Plugin {
  return {
    name: 'generate-seo-files',
    async buildStart() {
      await writeSeoFiles()
    },
  }
}

export default defineConfig({
  plugins: [
    generateSeoFilesPlugin(),
    TanStackRouterVite({ prerender: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    ssr: false,
  },
})
