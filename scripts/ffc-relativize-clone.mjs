#!/usr/bin/env node
/**
 * Make the static clone's root-absolute URLs page-relative.
 *
 * Why: a root path such as `/wp-content/...` or `/about-us/` works on the
 * charity's own domain but 404s on the GitHub Pages preview, which serves the
 * site under `/<repo>/`. Clarke reviews copies side by side on that preview
 * (2026-12-13: "We need to be doing side by side URL reviews never trusting
 * just the build versions"), so the preview must render exactly like the
 * cutover will. Page-relative URLs work on both.
 *
 * Only URLs whose first path segment exists in the given directory (or is a
 * route the Next build generates) are rewritten, so unrelated strings in
 * inline scripts are left alone. Idempotent.
 *
 *   node scripts/ffc-relativize-clone.mjs [dir]   (default: public)
 */
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const GENERATED = new Set([
  'privacy-policy',
  'cookie-policy',
  'terms-of-service',
  'donation-policy',
  'vulnerability-disclosure-policy',
  'security-acknowledgements',
  'accessibility-statement',
])

const ORIGIN = 'https://harmonycenterfoundation.org'

const SKIP_DIRS = /^(wp-content|wp-includes|wp-admin|_next|_ffc-assets|fonts\.g\w+\.com)$/

function htmlFiles(root, dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      if (dir === root && SKIP_DIRS.test(name)) continue
      htmlFiles(root, p, out)
    } else if (name.endsWith('.html') && name !== '404.html') {
      out.push(p)
    }
  }
  return out
}

/** Rewrite root-absolute URLs in `html` for a page `depth` directories deep. */
export function relativize(html, depth, known) {
  const up = depth === 0 ? '' : '../'.repeat(depth)
  // A quote, paren, comma or whitespace, then "/" + first segment (not "//").
  return (
    html
      .replace(
        /(["'(,\s])\/(\.well-known|[A-Za-z0-9_][A-Za-z0-9_.-]*)(?=[/"'?#)\s,])/g,
        (m, pre, seg) => (known(seg) ? `${pre}${up}${seg}` : m)
      )
      .replace(
        /(\s(?:href|src|action)=)(["'])\/\2/gi,
        (m, attr, q) => `${attr}${q}${up || './'}${q}`
      )
      // Folder links, not ".../index.html" (works on both hosts, reads like the live site).
      .replace(
        /(\shref=["'])((?:\.\.\/)*(?:[^"'#?:\s]*\/)?)index\.html(?=[#"'])/gi,
        (m, a, dir) => `${a}${dir || './'}`
      )
  )
}

/** The site's name from src/lib/site.config.ts, for page titles. */
function siteName() {
  try {
    const cfg = readFileSync(new URL('../src/lib/site.config.ts', import.meta.url), 'utf8')
    const m = cfg.match(/^\s*name:\s*['"]([^'"]+)['"]/m)
    if (m) return m[1]
  } catch {}
  return ''
}

/**
 * Drop the WordPress emoji loader (settings JSON + the module that reads it).
 * It only fetches wp-emoji-release.min.js and s.w.org images, which a static
 * copy neither needs nor should call out to.
 */
export function stripEmojiLoader(html) {
  return html.replace(
    /<script id="wp-emoji-settings" type="application\/json">[\s\S]*?<\/script>\s*<script type="module">[\s\S]*?wp-emoji-loader[\s\S]*?<\/script>/g,
    ''
  )
}

/**
 * Head tags the FFC post-deploy smoke check expects on every site (theme
 * colour, web manifest, icons, referrer policy, a CSP meta). The CSP is
 * deliberately non-restrictive for scripts: the cloned theme relies on inline
 * scripts, so it only upgrades insecure requests and blocks plugins/<base>
 * hijacking. Idempotent; URLs are page-relative like the rest of the copy.
 */
export function addHeadTags(html, depth) {
  if (/name=["']ffc-head-tags["']/.test(html)) return html
  const up = depth === 0 ? '' : '../'.repeat(depth)
  const tags =
    '<meta name="ffc-head-tags" content="1">' +
    `<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests; object-src 'none'; base-uri 'self'">` +
    '<meta name="referrer" content="strict-origin-when-cross-origin">' +
    '<meta name="theme-color" content="#ffffff">' +
    `<link rel="manifest" href="${up}manifest.webmanifest">` +
    `<link rel="icon" href="${up}favicon.ico" sizes="any">` +
    `<link rel="icon" href="${up}icon.png" type="image/png">` +
    `<link rel="apple-touch-icon" href="${up}apple-icon.png">`
  return html.replace(/<meta charset=["']?UTF-8["']?\s*\/?>/i, (m) => m + tags)
}

/** Root-absolute url(/x/...) in a stylesheet `depth` directories deep. */
export function relativizeCss(css, depth, known) {
  const up = depth === 0 ? './' : '../'.repeat(depth)
  return css.replace(/url\((["']?)\/([A-Za-z0-9_][A-Za-z0-9_.-]*)\//g, (m, q, seg) =>
    known(seg) ? `url(${q}${up}${seg}/` : m
  )
}

/**
 * Social-card URLs must be absolute (crawlers do not resolve relative ones),
 * so point og:/twitter: URL metas at the charity's own domain instead.
 */
export function absolutizeMeta(html, origin) {
  return html.replace(
    /(<meta\s+(?:property|name)=["'](?:og:(?:image|secure_url|url)|twitter:(?:image|url))["']\s+content=["'])(?:\.\.\/)*\.?\/?([^"':]*)(["'])/gi,
    (m, pre, path, q) => (/^https?:/i.test(path) ? m : `${pre}${origin}/${path}${q}`)
  )
}

/**
 * A wrapped policy page (or the 404) reuses the home page's shell, so the
 * shell still marks Home as the current menu item; drop that. Its canonical
 * must name the page itself on the real domain, absolutely.
 */
export function fixWrappedPage(html, sitePath) {
  if (!html.includes('id="ffc-policy-content"')) return html
  let out = html
    .replace(
      /\s(?:current-menu-item|current_page_item|current-menu-ancestor|current-menu-parent|current_page_parent|current_page_ancestor)(?=[\s"])/g,
      ''
    )
    .replace(/\saria-current=["']page["']/g, '')
  if (sitePath !== null)
    out = out.replace(
      /(<link\b[^>]*rel=["']canonical["'][^>]*href=["'])([^"']*)(["'])/i,
      (m, a, h, q) => (/^https?:/i.test(h) ? m : `${a}${ORIGIN}/${sitePath}${q}`)
    )
  return out
}

export function relativizeDir(dir, { headTags = false } = {}) {
  const root = resolve(dir)
  const known = (seg) => GENERATED.has(seg) || existsSync(join(root, seg))
  let changed = 0
  for (const file of htmlFiles(root)) {
    const rel = relative(root, file).split(sep)
    const depth = rel.length - 1
    const before = readFileSync(file, 'utf8')
    let after = stripEmojiLoader(absolutizeMeta(relativize(before, depth, known), ORIGIN))
    const sitePath =
      rel[rel.length - 1] === 'index.html'
        ? rel
            .slice(0, -1)
            .map((x) => x + '/')
            .join('')
        : null
    after = fixWrappedPage(after, sitePath)
    if (headTags) after = addHeadTags(after, depth)
    if (after !== before) {
      writeFileSync(file, after)
      changed++
    }
  }
  for (const font of ['fonts.googleapis.com']) {
    const d = join(root, font)
    if (!existsSync(d)) continue
    for (const name of readdirSync(d).filter((n) => n.endsWith('.css'))) {
      const p = join(d, name)
      const before = readFileSync(p, 'utf8')
      const after = relativizeCss(before, 1, known)
      if (after !== before) {
        writeFileSync(p, after)
        changed++
      }
    }
  }
  return changed
}

/**
 * Replace the template's not-found page (FFC design, "Awaiting information"
 * placeholders) with the live site's own: its wording and search box are kept in
 * scripts/not-found-main.html, inside the design of an inner page. A 404 page is
 * served at whatever path was requested, so page-relative URLs cannot work; a
 * <base> pointing at the site root (the /<repo>/ folder on github.io) fixes that.
 */
export async function write404(outDir) {
  const shellPath = join(outDir, 'category/services/index.html')
  const bodyPath = fileURLToPath(new URL('./not-found-main.html', import.meta.url))
  if (!existsSync(shellPath) || !existsSync(bodyPath)) return false
  // The shell sits two folders deep; <base> below makes its links start at the root.
  const shell = readFileSync(shellPath, 'utf8')
    .split('href="../uncategorized/')
    .join('href="category/uncategorized/')
    .split('href="index.html"')
    .join('href="category/services/index.html"')
    .split('../../')
    .join('')
  const start = shell.indexOf('<div id="skip-content"')
  const end = shell.indexOf('<footer id="colophon"')
  if (start < 0 || end < 0) return false
  let html = shell.slice(0, start) + readFileSync(bodyPath, 'utf8') + '\n' + shell.slice(end)
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>Page not found | ${siteName()}</title>`)
    .replace(
      /<body class="archive category category-services category-3 /,
      '<body class="error404 '
    )
    .replace(/<link [^>]*rel=["'](?:canonical|next|prev)["'][^>]*>/gi, '')
    .replace(/<link rel=["'](?:canonical|next|prev)["'][^>]*>/gi, '')
    .replace(/<meta (?:property|name)=["'](?:og|twitter):[^>]*>/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
  const base =
    '<script>document.write(\'<base href="\'+(location.hostname.slice(-10)===".github.io"' +
    '?"/"+location.pathname.split("/")[1]+"/":"/")+\'">\')</script>'
  html = html.replace(/<head(\s[^>]*)?>/i, (m) => m + base)
  html = html.replace(/<meta name=["']robots["'][^>]*>/i, '<meta name="robots" content="noindex">')
  writeFileSync(join(outDir, '404.html'), html)
  // Next also exports these as ordinary pages, which Pages serves with a 200
  // (/404/, /_not-found/); 404.html alone is the real not-found page.
  for (const d of ['404', '_not-found']) rmSync(join(outDir, d), { recursive: true, force: true })
  return true
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'public'
  const build = process.argv.includes('--404')
  const n = relativizeDir(dir, { headTags: build })
  const mf = join(resolve(dir), 'manifest.webmanifest')
  if (build && existsSync(mf)) {
    // Manifest URLs resolve against the manifest's own URL, so relative ones
    // work on both the github.io preview and the real domain.
    const m = JSON.parse(readFileSync(mf, 'utf8'))
    m.start_url = './'
    m.scope = './'
    for (const icon of m.icons || []) icon.src = icon.src.replace(/^\//, '')
    writeFileSync(mf, JSON.stringify(m))
  }
  console.log(`[ffc-relativize-clone] ${n} page(s) rewritten to page-relative URLs in ${dir}`)
  if (process.argv.includes('--404')) {
    const ok = await write404(resolve(dir))
    console.log(
      `[ffc-relativize-clone] 404.html ${ok ? 'rebuilt in the site design' : 'NOT rebuilt'}`
    )
  }
}
