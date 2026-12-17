// Build statique sans dépendance. Par défaut, la préversion reste non indexable.
const fs = require('node:fs');
const publicUrl = process.env.SITE_URL;
const primary = process.env.VERCEL_ENV === 'production';
const production = process.argv.includes('--production') || (primary && Boolean(publicUrl));
if (production && !publicUrl) throw Error('SITE_URL est obligatoire en production.');
const host = (primary && process.env.VERCEL_PROJECT_PRODUCTION_URL) || process.env.VERCEL_URL;
const origin = publicUrl || (host && 'https://' + host);
if (origin && !/^https:\/\/[a-z0-9.-]+\/?$/i.test(origin)) throw Error('URL HTTPS attendue sans chemin');
const base = origin ? new URL(origin).origin + '/' : '';
const pages = ['index.html', 'vtc-bellecour.html', 'vtc-perrache.html', 'vtc-part-dieu.html', 'vtc-saint-exupery.html', 'mentions-legales.html', 'confidentialite.html'];
const urls = [];
fs.mkdirSync('dist', { recursive:true });
for (const name of pages) {
  let html = fs.readFileSync(name, 'utf8');
  if (!html.includes('</html>') || (production && /Document de travail|À compléter|À renseigner/.test(html))) throw Error('Page à finaliser : ' + name);
  const url = base + (name === 'index.html' ? '' : name);
  if (base) {
    html = html.replace('</head>', '  <link rel="canonical" href="' + url + '">\n  <meta property="og:url" content="' + url + '">\n</head>')
      .replace('content="images/partage.jpg"', 'content="' + base + 'images/partage.jpg"');
    if (!name.includes('legales') && !name.includes('confidentialite')) urls.push('<url><loc>' + url + '</loc></url>');
  }
  if (production) html = html.replace('content="noindex"', 'content="index,follow"');
  fs.writeFileSync('dist/' + name, html);
}
for (const dir of ['css','js','fonts','images','favicon.svg','favicon-96.png']) fs.cpSync(dir, 'dist/' + dir, {recursive:true});
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n' + (production ? 'Sitemap: ' + base + 'sitemap.xml\n' : ''));
fs.writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
