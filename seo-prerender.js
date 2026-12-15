// ─── דפים ציבוריים כ-HTML מוכן (לגוגל ולשיתוף ברשתות) ───
// האתר נבנה ב-React, ולכן כל כתובת מקבלת מהשרת את אותו index.html ריק עם הכותרת והכתובת הקנונית של דף הבית.
// גוגל אמנם מריץ JS, אבל לאט ולא תמיד, ופייסבוק/וואטסאפ/לינקדאין לא מריצים בכלל. כאן, בסוף הבנייה,
// נוצר לכל מדריך ולכל דף נחיתה קובץ HTML משלו: כותרת, תיאור, כתובת קנונית, תגיות שיתוף, נתונים מובנים,
// והתוכן עצמו (כותרות ופסקאות) כבר בתוך הדף. כשהאתר נטען, React מחליף את התוכן הזה בדף המעוצב הרגיל.
// בנוסף נוצרים sitemap.xml (מתוך אותם נתונים, כך שמדריך חדש נכנס אליו לבד) ו-404.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { GUIDES, EVENT_LANDINGS } from './src/seo-content.js'

const SITE = 'https://www.sidoril.com'
const BRAND = 'Sidor-IL'
const GUIDES_TITLE = 'מדריכים לתכנון אירוע'
const GUIDES_DESC = "מדריכים מעשיים לתכנון חתונה ואירועים: צ'קליסט, סידור הושבה, אישורי הגעה ואחוז הגעה."
const GUIDES_LEAD = 'טיפים מעשיים לחתונה, בר/בת מצווה, ברית וכל אירוע: מה לעשות, מתי, ואיך לחסוך כאב ראש.'

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`

// פסקת מדריך: שורה ריקה מפרידה פסקאות, ושורות שמתחילות ב-• הופכות לרשימה
function prose(text) {
  return String(text).split(/\n\s*\n/).map(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean)
    const out = []
    let list = []
    const flush = () => { if (list.length) { out.push(`<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`); list = [] } }
    for (const l of lines) {
      if (/^•\s*/.test(l)) list.push(l.replace(/^•\s*/, ''))
      else { flush(); out.push(`<p>${esc(l)}</p>`) }
    }
    flush()
    return out.join('')
  }).join('')
}

const crumbsLd = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})
const crumbsHtml = items => `<nav class="pre-crumbs" aria-label="ניווט">${items.map(([name, path], i) =>
  i === items.length - 1 ? `<span>${esc(name)}</span>` : `<a href="${path}">${esc(name)}</a>`).join(' <span aria-hidden="true">›</span> ')}</nav>`

// עיצוב בסיסי ומינימלי לתוכן המוכן (נראה לשבריר שנייה עד שהאתר נטען, ונמחק יחד עם התוכן)
const STYLE = `<style>.pre{max-width:820px;margin:0 auto;padding:22px 20px 60px;font:400 17px/1.75 'Heebo',sans-serif;color:#2B1D3F;direction:rtl;min-height:100vh;box-sizing:border-box}
.pre a{color:#A3245E}.pre-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin-bottom:26px}.pre-logo{font:700 24px/1 'Fredoka','Heebo',sans-serif;text-decoration:none;color:#F0609E!important}
.pre-top nav{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:15px}.pre-crumbs{font-size:14px;color:#6B5F80;margin-bottom:10px}
.pre h1{font:700 clamp(28px,5vw,40px)/1.25 'Fredoka','Heebo',sans-serif;margin:0 0 12px}.pre h2{font:700 22px/1.35 'Heebo',sans-serif;margin:30px 0 8px}.pre h3{font-size:18px;margin:18px 0 4px}
.pre-lead{font-size:19px;color:#4A3F5E}.pre ul{padding-inline-start:22px}.pre-cta{display:inline-block;margin:26px 0;padding:12px 26px;border-radius:100px;background:linear-gradient(120deg,#FF8A65,#F0609E,#9B6BFF);color:#fff!important;font-weight:800;text-decoration:none}
.pre-more{margin-top:34px;border-top:1px solid #EADFF5;padding-top:8px}.pre-more ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 18px}</style>`

function shell(main) {
  const top = `<header class="pre-top"><a class="pre-logo" href="/">${BRAND}</a><nav aria-label="תפריט">`
    + EVENT_LANDINGS.map(x => `<a href="/events/${x.slug}">${esc(x.nav)}</a>`).join('')
    + `<a href="/guides">מדריכים</a></nav></header>`
  const more = `<footer class="pre-more"><h2>סוגי אירועים</h2><ul>${EVENT_LANDINGS.map(x => `<li><a href="/events/${x.slug}">${esc(x.title)}</a></li>`).join('')}</ul>`
    + `<h2>מדריכים</h2><ul>${GUIDES.map(g => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul></footer>`
  return `${STYLE}<div class="pre">${top}<main>${main}</main>${more}</div>`
}

const cta = `<p><a class="pre-cta" href="/">פתחו אירוע ב-${BRAND} בחינם</a></p>`

function pages() {
  const list = []
  const HOME = ['דף הבית', '/']
  list.push({
    path: '/guides', title: `${GUIDES_TITLE} | ${BRAND}`, desc: GUIDES_DESC, type: 'website',
    ld: [crumbsLd([HOME, ['מדריכים', '/guides']]), {
      '@type': 'CollectionPage', name: GUIDES_TITLE, description: GUIDES_DESC, url: SITE + '/guides', inLanguage: 'he',
      hasPart: GUIDES.map(g => ({ '@type': 'Article', headline: g.title, url: `${SITE}/guides/${g.slug}` })),
    }],
    body: crumbsHtml([HOME, ['מדריכים', '/guides']]) + `<h1>${esc(GUIDES_TITLE)}</h1><p class="pre-lead">${esc(GUIDES_LEAD)}</p>`
      + GUIDES.map(g => `<h2><a href="/guides/${g.slug}">${esc(g.title)}</a></h2><p>${esc(g.desc)}</p>`).join('') + cta,
  })
  for (const g of GUIDES) {
    const url = `${SITE}/guides/${g.slug}`
    const crumbs = [HOME, ['מדריכים', '/guides'], [g.title, `/guides/${g.slug}`]]
    list.push({
      path: `/guides/${g.slug}`, title: `${g.title} | ${BRAND}`, desc: g.desc, type: 'article',
      ld: [crumbsLd(crumbs), {
        '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'he', url, mainEntityOfPage: url,
        image: `${SITE}/og-image.jpg`,
        author: { '@type': 'Organization', name: BRAND, url: SITE + '/' },
        publisher: { '@type': 'Organization', name: BRAND, logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } },
      }],
      body: crumbsHtml(crumbs) + `<article><h1>${esc(g.title)}</h1><p class="pre-lead">${esc(g.desc)}</p>`
        + g.sections.map(s => `<section><h2>${esc(s.h)}</h2>${prose(s.p)}</section>`).join('') + `</article>` + cta,
    })
  }
  for (const p of EVENT_LANDINGS) {
    const crumbs = [HOME, [p.nav, `/events/${p.slug}`]]
    list.push({
      path: `/events/${p.slug}`, title: `${p.title} | ${BRAND}`, desc: p.desc, type: 'website',
      // שאלות ותשובות (FAQPage) מוסיף הדף עצמו כשהוא נטען, אז לא מכפילים אותן כאן
      ld: [crumbsLd(crumbs)],
      body: crumbsHtml(crumbs) + `<h1>${esc(p.title)}</h1><p class="pre-lead">${esc(p.lead)}</p>`
        + `<p><a class="pre-cta" href="/?ref=lp-${p.slug}">פתחו אירוע בחינם</a></p>`
        + `<h2>כל מה שצריך</h2><p>${esc(p.desc)}</p>`
        + p.points.map(([, h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')
        + `<h2>שאלות ותשובות</h2>` + p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''),
    })
  }
  return list
}

function render(base, pg) {
  const url = SITE + pg.path
  const swap = (html, re, to, what) => {
    if (!re.test(html)) throw new Error(`seo-prerender: לא נמצא ${what} ב-index.html`)
    return html.replace(re, to)
  }
  let h = base
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(pg.title)}</title>`, '<title>')
  h = swap(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(pg.desc)}">`, 'meta description')
  h = swap(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical')
  h = swap(h, /<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="${pg.type}">`, 'og:type')
  h = swap(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url')
  h = swap(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(pg.title)}">`, 'og:title')
  h = swap(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(pg.desc)}">`, 'og:description')
  h = swap(h, /<\/head>/, `${ld({ '@context': 'https://schema.org', '@graph': pg.ld })}\n</head>`, '</head>')
  h = swap(h, /<div id="root"><\/div>/, `<div id="root">${shell(pg.body)}</div>`, '#root')
  return h
}

function sitemap(list) {
  const urls = [['/', '1.0', 'weekly'], ...list.map(p => [p.path, p.path.startsWith('/events/') ? '0.9' : p.path === '/guides' ? '0.8' : '0.7', p.path === '/guides' ? 'weekly' : 'monthly'])]
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + urls.map(([p, pr, cf]) => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`).join('\n')
    + `\n</urlset>\n`
}

export function seoPrerender() {
  let outDir = 'dist'
  return {
    name: 'sidor-seo-prerender',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir },
    closeBundle() {
      const base = readFileSync(join(outDir, 'index.html'), 'utf8')
      const list = pages()
      for (const pg of list) {
        const file = join(outDir, pg.path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, render(base, pg))
      }
      writeFileSync(join(outDir, 'sitemap.xml'), sitemap(list))
      // כתובת שלא קיימת (למשל מדריך שנמחק): האתר מציג "לא נמצא", והשרת מחזיר 404 כדי שגוגל לא יאנדקס אותה
      writeFileSync(join(outDir, '404.html'), base.replace(/(<meta name="viewport"[^>]*>)/, '$1\n    <meta name="robots" content="noindex">'))
      console.log(`seo-prerender: ${list.length} דפים ציבוריים נוצרו כ-HTML מוכן, ועוד sitemap.xml ו-404.html`)
    },
  }
}
