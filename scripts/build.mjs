// Renders the banner, headings and tiles, and recolours the stat cards. No dependencies:
//   node scripts/build.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const THEMES = {
  light: { bg: '#fff4e4', ink: '#1f3a5f', soft: '#5b6b80', hot: '#e4572e', rings: ['#fbe3c8', '#f9d2ac', '#f7ba8c', '#f49d6c', '#ee7c4c', '#e4572e'], ball: '#1f3a5f' },
  dark: { bg: '#13233a', ink: '#fbead3', soft: '#a9b8cb', hot: '#ff8a5b', rings: ['#1b3150', '#2a3f60', '#4d4a62', '#86585d', '#c67058', '#ff8a5b'], ball: '#fff4e4' },
}

const font = (w) => `@font-face{font-family:baloo;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(new URL(`assets/fonts/baloo-${w}.woff2`, root)).toString('base64')}) format('woff2')}`

function banner(name, c) {
  const W = 840, H = 270, cx = 655, cy = 150
  // A lopsided loss surface: each ring is a smaller, slightly shifted blob.
  const blob = (r, i) => {
    const pts = Array.from({ length: 90 }, (_, k) => {
      const a = (k / 90) * Math.PI * 2
      const wobble = 1 + 0.13 * Math.sin(2 * a + 0.6 + i * 0.12) + 0.07 * Math.sin(3 * a + 1.4)
      return `${(cx - i * 5 + Math.cos(a) * r * 1.35 * wobble).toFixed(1)} ${(cy + i * 3 + Math.sin(a) * r * wobble).toFixed(1)}`
    })
    return `<path d="M${pts.join('L')}Z" fill="${c.rings[i]}"/>`
  }
  const rings = [178, 142, 108, 76, 46, 20].map(blob).join('')
  const steps = [[800, 42], [742, 78], [748, 128], [690, 122], [684, 160], [645, 148], [642, 170], [630, 165]]
  const d = 'M' + steps.map((p) => p.join(' ')).join('L')
  const dots = steps.slice(0, -1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${c.ball}"/>`).join('')
  const css = `${font(500)}${font(800)}text{font-family:baloo,'Trebuchet MS',sans-serif}` +
    `.path{stroke-dasharray:1;animation:draw 3.2s .4s ease-out both}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}` +
    `.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s 3.4s ease-out infinite}@keyframes pulse{0%{transform:scale(1);opacity:.6}100%{transform:scale(3);opacity:0}}` +
    `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`
  const [ex, ey] = steps.at(-1)
  writeFileSync(new URL(`assets/banner-${name}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hello, I'm Dhruv Patel"><style>${css}</style>` +
    `<clipPath id="r"><rect width="${W}" height="${H}" rx="18"/></clipPath><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${c.bg}"/>${rings}` +
    `<path class="path" pathLength="1" d="${d}" fill="none" stroke="${c.ball}" stroke-width="2.5" stroke-linejoin="round"/>${dots}` +
    `<circle class="pulse" cx="${ex}" cy="${ey}" r="8" fill="${c.ball}" opacity="0"/><circle cx="${ex}" cy="${ey}" r="8" fill="${c.ball}"/>` +
    `<text x="44" y="92" font-size="32" font-weight="500" fill="${c.hot}">Hello, I’m</text>` +
    `<text x="41" y="160" font-size="74" font-weight="800" fill="${c.ink}">Dhruv Patel</text>` +
    `<text x="44" y="208" font-size="25" font-weight="500" fill="${c.soft}">CS undergrad &amp; AI enthusiast</text></g></svg>\n`)
}

// github-profile-summary-cards only ships fixed themes, so repaint its output.
function cards(name, c) {
  mkdirSync(new URL(`assets/stats/${name}/`, root), { recursive: true })
  const swap = { '#1a1b27': c.bg, '#70a5fd': c.hot, '#38bdae': c.ink, '#bf91f3': c.hot }
  for (const card of ['1-repos-per-language', '2-most-commit-language', '4-productive-time']) {
    const src = new URL(`profile-summary-card-output/tokyonight/${card}.svg`, root)
    if (!existsSync(src)) continue
    const svg = readFileSync(src, 'utf8').replace(/#(1a1b27|70a5fd|38bdae|bf91f3)/gi, (m) => swap[m.toLowerCase()])
    writeFileSync(new URL(`assets/stats/${name}/${card}.svg`, root), svg)
  }
}

/* ------------------------------------------------- headings, cards, tiles */

const FACES = { 500: font(500), 800: font(800) }
const esc = (s) => s.replace(/&/g, '&amp;')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function save(theme, file, w, h, label, body, weights = [800]) {
  mkdirSync(new URL(`assets/ui/${theme}/`, root), { recursive: true })
  writeFileSync(new URL(`assets/ui/${theme}/${file}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">` +
    `<style>${weights.map((x) => FACES[x]).join('')}text{font-family:baloo,'Trebuchet MS',sans-serif}</style>${body}</svg>\n`)
}
const text = (x, y, s, size, fill, weight = 800) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`
const panel = (w, h, c) => `<rect width="${w}" height="${h}" rx="16" fill="${c.bg}"/>`

// Illustrations share the banner's vocabulary: warm blobs, dots and one thin line.
const ART = {
  agents: (c) => `<g stroke="${c.ink}" stroke-width="2.5"><path d="M60 48L18 22M60 48L104 18M60 48L22 82M60 48L102 80"/></g><circle cx="60" cy="48" r="21" fill="${c.rings[5]}"/><circle cx="60" cy="48" r="9" fill="${c.bg}"/><circle cx="18" cy="22" r="10" fill="${c.rings[3]}"/><circle cx="104" cy="18" r="12" fill="${c.rings[4]}"/><circle cx="22" cy="82" r="12" fill="${c.rings[4]}"/><circle cx="102" cy="80" r="9" fill="${c.rings[3]}"/>`,
  fit: (c) => [[14, 78], [28, 62], [38, 74], [50, 50], [62, 58], [74, 34], [88, 42], [100, 18], [110, 28]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${6 + (i % 3) * 2}" fill="${c.rings[3 + (i % 3)]}"/>`).join('') +
    `<path d="M6 84C42 74 74 46 116 12" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linecap="round"/>`,
  stack: (c) => [5, 4, 3].map((r, i) =>
    `<rect x="10" y="${6 + i * 30}" width="100" height="24" rx="8" fill="${c.rings[r]}"/><circle cx="26" cy="${18 + i * 30}" r="4.5" fill="${c.ink}"/><path d="M42 ${18 + i * 30}H${94 - i * 14}" stroke="${c.ink}" stroke-width="3" stroke-linecap="round"/>`).join(''),
  cap: (c) => `<path d="M28 48V72C40 88 80 88 92 72V48Z" fill="${c.rings[3]}"/><path d="M60 12L116 40L60 68L4 40Z" fill="${c.rings[5]}"/><path d="M60 40L104 48V74" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="104" cy="79" r="6" fill="${c.ink}"/>`,
  net: (c) => {
    const L = [[14, [22, 50, 78]], [60, [10, 36, 64, 90]], [106, [34, 66]]]
    let out = ''
    for (let i = 0; i < 2; i++) for (const a of L[i][1]) for (const b of L[i + 1][1])
      out += `<path d="M${L[i][0]} ${a}L${L[i + 1][0]} ${b}" stroke="${c.soft}" stroke-width="1.2" opacity=".6"/>`
    return out + L.map(([x, ys], i) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="9" fill="${c.rings[3 + i]}"/>`).join('')).join('')
  },
  evals: (c) => [['M12 18L18 24L29 11', 74, 5], ['M12 50L18 56L29 43', 56, 4], ['M13 74L27 88M27 74L13 88', 30, 3]].map(([mark, w, r], i) =>
    `<path d="${mark}" fill="none" stroke="${c.ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="42" y="${9 + i * 32}" width="74" height="18" rx="9" fill="${c.rings[1]}"/><rect x="42" y="${9 + i * 32}" width="${w}" height="18" rx="9" fill="${c.rings[r]}"/>`).join(''),
  piano: (c) => [0, 1, 2, 3, 4].map((i) => `<rect x="${4 + i * 23}" y="8" width="21" height="82" rx="5" fill="${c.rings[i === 2 ? 5 : 2]}"/>`).join('') +
    [0, 1, 3].map((i) => `<rect x="${19 + i * 23}" y="8" width="14" height="48" rx="4" fill="${c.ink}"/>`).join(''),
}

const HEADINGS = ['About Me', 'Areas of Interest', 'Tech Stack', "Things I've Built", 'GitHub Stats', "What I'm Up To", 'Reach Me']
const INTERESTS = [['Generative AI', '& Agents', 'agents'], ['Data Science', '& Machine Learning', 'fit'], ['Backend &', 'Software Engineering', 'stack']]
const CARDS = [ // file, small label, title, detail, art
  ['about-study', 'Studying', 'Computer Science', 'undergrad at IIIT Sri City', 'cap'],
  ['about-ai', 'Enthusiast of', 'Everything AI', 'and the systems around it', 'net'],
  ['now', 'Right now, learning', 'AI evals', 'and exploring VLM training', 'evals'],
  ['someday', 'One day', 'Learn piano', 'or so I hope', 'piano'],
]
const TILES = ['TicketFlow', 'Recsys', 'LLM-Trace', 'Multimodal RAG', 'VLM', 'All repositories']
const SOCIALS = [['LinkedIn', 'linkedin'], ['Instagram', 'instagram'], ['X / Twitter', 'x']]

function ui(theme, c) {
  for (const h of HEADINGS) {
    const mark = [[17, 2], [11.5, 4], [6, 5]].map(([r, i]) => `<ellipse cx="${24 - i * 0.6}" cy="${25 + i * 0.4}" rx="${r * 1.25}" ry="${r}" fill="${c.rings[i]}"/>`).join('')
    save(theme, `h-${slug(h)}`, 400, 50, h, mark + text(58, 35, h, 31, c.ink))
  }
  for (const [a, b, art] of INTERESTS)
    save(theme, `interest-${art}`, 276, 196, `${a} ${b}`,
      panel(276, 196, c) + `<g transform="translate(22 20)">${ART[art](c)}</g>` + text(22, 148, a, 23, c.ink) + text(22, 175, b, 23, c.ink))
  for (const [file, label, title, detail, art] of CARDS)
    save(theme, file, 416, 132, `${label}: ${title}, ${detail}`,
      panel(416, 132, c) + text(24, 40, label, 16, c.soft, 500) + text(24, 73, title, 25, c.ink) + text(24, 101, detail, 18, c.soft, 500) +
      `<g transform="translate(304 27) scale(.78)">${ART[art](c)}</g>`, [500, 800])
  TILES.forEach((t, i) => save(theme, `repo-${slug(t)}`, 276, 62, t,
    panel(276, 62, c) + `<ellipse cx="30" cy="31" rx="10" ry="8" fill="${c.rings[3 + (i % 3)]}"/><circle cx="29" cy="32" r="3.5" fill="${c.ink}"/>` +
    text(52, 38, t, 20, c.ink) + `<path d="M240 31H254M248 25L254 31L248 37" fill="none" stroke="${c.hot}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`))
  for (const [label, icon] of SOCIALS) {
    const d = readFileSync(new URL(`scripts/icons/${icon}.svg`, root), 'utf8').match(/ d="([^"]+)"/)[1]
    save(theme, `social-${icon}`, 276, 62, label,
      panel(276, 62, c) + `<path transform="translate(22 19)" d="${d}" fill="${c.hot}"/>` + text(62, 38, label, 20, c.ink))
  }
}

for (const [name, c] of Object.entries(THEMES)) { banner(name, c); cards(name, c); ui(name, c) }
