import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build as viteBuild } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, '.ssr-dist')

function escapeAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeText(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function injectRouteDocument(template, html, meta) {
  const seoTags = [
    `    <link rel="canonical" href="${escapeAttr(meta.canonical)}" />`,
    `    <meta property="og:site_name" content="fishka.ai" />`,
    `    <meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
    `    <meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `    <meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `    <meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
    `    <meta name="twitter:card" content="summary" />`,
    `    <meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `    <meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
  ].join('\n')

  let doc = template.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeText(meta.title)}</title>`,
  )

  doc = doc.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  )

  doc = doc.replace('</head>', `${seoTags}\n  </head>`)

  doc = doc.replace(
    '<div id="root"></div>',
    `<div id="root">${html}</div>`,
  )

  return doc
}

function buildSitemapXml(routes) {
  const today = new Date().toISOString().slice(0, 10)
  const urls = routes
    .map((route) => {
      const loc = route === '/' ? 'https://fishka.ai/' : `https://fishka.ai${route}`
      const priority = route === '/' ? '1.0' : '0.8'
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n')
}

async function main() {
  const templatePath = path.join(distDir, 'index.html')
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing client build template: ${templatePath}`)
  }

  // Build SSR entry in an isolated Vite config so external build plugins
  // cannot override the Node SSR target.
  await viteBuild({
    root: rootDir,
    configFile: false,
    plugins: [react()],
    build: {
      ssr: path.join(rootDir, 'src/entry-server.tsx'),
      outDir: ssrDir,
      emptyOutDir: true,
    },
  })

  const ssrEntryPath = path.join(ssrDir, 'entry-server.js')
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`Missing SSR bundle: ${ssrEntryPath}`)
  }

  const template = fs.readFileSync(templatePath, 'utf8')
  const { getPrerenderRoutes, renderRoute } = await import(
    pathToFileURL(ssrEntryPath).href
  )

  const routes = getPrerenderRoutes()

  for (const route of routes) {
    const { html, meta } = renderRoute(route)
    const documentHtml = injectRouteDocument(template, html, meta)

    // Root writes dist/index.html; nested routes write dist/<path>.html
    // so Cloudflare Workers static assets (auto-trailing-slash) serves
    // clean canonical URLs like /who/chthonis with HTTP 200 and zero redirects.
    const outPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, `${route.replace(/^\//, '')}.html`)

    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, documentHtml, 'utf8')
    console.log(
      `[prerender] ${route.padEnd(36)} -> ${path.relative(rootDir, outPath)} (${documentHtml.length} B)`,
    )
  }

  const sitemapPath = path.join(distDir, 'sitemap.xml')
  fs.writeFileSync(sitemapPath, buildSitemapXml(routes), 'utf8')
  console.log(`[prerender] sitemap.xml (${routes.length} routes)`)

  fs.rmSync(ssrDir, { recursive: true, force: true })
}

main().catch((err) => {
  console.error('[prerender] FAILED:', err)
  process.exit(1)
})
