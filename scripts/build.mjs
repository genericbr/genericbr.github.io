import { mkdir, cp, writeFile, readFile, lstat, realpath, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { escapeHtml, site } from './public-catalog.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const destination = resolve(root, 'dist');
let html = await readFile(resolve(root, 'index.html'), 'utf8');
const catalog = JSON.parse(await readFile(resolve(root, 'data', 'portfolio.json'), 'utf8'));
if (catalog.schemaVersion !== 1 || catalog.site !== site + '/' || !Array.isArray(catalog.projects)) {
  throw new Error('Invalid public catalog');
}
const existing = await lstat(destination).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (existing) {
  // Only clear the generated output, including pages for projects that were removed.
  if (!existing.isDirectory() || await realpath(destination) !== resolve(await realpath(root), 'dist')) {
    throw new Error('Refusing to clear an unexpected build directory');
  }
  await rm(destination, { recursive: true });
}
await mkdir(destination, { recursive: true });
for (const name of ['index.html', '404.html', 'style.css', 'dashboard.html', 'dashboard.css', 'dashboard-settings.css', 'dashboard-analytics.css', 'config.js', 'robots.txt', 'llms.txt', 'googleb994b382b2e8a23a.html', 'js', 'images']) {
  await cp(resolve(root, name), resolve(destination, name), { recursive: true });
}
await mkdir(resolve(destination, 'data'), { recursive: true });
await cp(resolve(root, 'data', 'portfolio.json'), resolve(destination, 'data', 'portfolio.json'));

const songs = catalog.projects.filter(item => item.category === 'music' && !item.showcase);
const views = songs.reduce((n, item) => n + (item.viewCount || 0), 0);
for (const [id, count] of Object.entries({'about-song-count':songs.length,'about-total-views':views,'home-total-views':catalog.summary.videoViews})) {
  html = html.replace('id="' + id + '">—', 'id="' + id + '">' + count.toLocaleString('en-US'));
}
await writeFile(resolve(destination, 'index.html'), html);
const urls = [];
const pages = {
  portfolio: ['Portfolio', 'Explore the English to Brazilian Portuguese localization portfolio of GenericBR.'],
  games: ['Indie Game Localization in Brazilian Portuguese', 'Game localization and PT-BR quality control by Dhimitri Rael (GenericBR). Browse game credits and proof of work.'],
  music: ['Music Translations', 'Explore music and lyrics translated into Brazilian Portuguese by GenericBR.'],
  audiovisuals: ['Audiovisual Localization', 'Explore audiovisual translations and adaptations by GenericBR.'],
  about: ['Dhimitri Rael, Brazilian Portuguese Translator', 'Learn about Dhimitri Rael, also known as GenericBR, and his localization work.']
};

function pageMeta(page, title, description, url) {
  return page
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]*/, (_, tag) => tag + escapeHtml(description))
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, tag) => tag + escapeHtml(url))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, tag) => tag + escapeHtml(title))
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, tag) => tag + escapeHtml(description))
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, tag) => tag + escapeHtml(url));
}

function showView(page, view) {
  return page.replace(/<section id="view-([a-z]+)" class="site-view"[^>]*>/g, (tag, name) => {
    const open = tag.replace(/ hidden(?=>)/, '');
    return name === view ? open : open.replace(/>$/, ' hidden>');
  });
}

async function writePage(url, page) {
  const canonical = new URL(url);
  const path = canonical.pathname.split('/').filter(Boolean);
  if (canonical.origin !== site || path.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) {
    throw new Error('Invalid catalog route: ' + url);
  }
  const directory = resolve(destination, ...path);
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), page);
  urls.push(url);
}

function projectLink(project) {
  return '<a href="' + escapeHtml(project.url) + '">' + escapeHtml(project.title) + '</a>';
}

function countLabel(project) {
  return project.viewCount === undefined ? '' : ' · ' + Number(project.viewCount).toLocaleString('en-US') + ' views';
}

for (const [path, [title, description]] of Object.entries(pages)) {
  const url = site + '/' + path + '/';
  const category = ['games', 'music', 'audiovisuals'].includes(path);
  let page = showView(pageMeta(html, title + ' | GenericBR', description, url), category ? 'collection' : path);
  if (category) {
    const projects = catalog.projects.filter(project => project.category === path && !project.showcase);
    if (path !== 'games') {
      const total = catalog.projects.filter(item => item.category === path)
        .reduce((sum, item) => sum + Number(item.viewCount || 0), 0);
      page = page.replace('id="collection-views" hidden></p>',
        'id="collection-views"><strong>' + total.toLocaleString('en-US') + '</strong> total views</p>');
    }
    const items = projects.map(project => '<li>' + projectLink(project) + (path === 'music' ? countLabel(project) : '') + '</li>').join('');
    page = page
      .replace('<h1 id="collection-title">Games</h1>', () => '<h1 id="collection-title">' + escapeHtml(title) + '</h1>')
      .replace('<div id="collection-grid" class="work-grid" aria-live="polite"></div>', () =>
        '<div id="collection-grid" aria-live="polite"><ul>' + items + '</ul></div>');
  }
  await writePage(url, page);
}

for (const project of catalog.projects) {
  const episodes = project.episodes ?? [];
  for (const entry of [project, ...episodes]) {
    const isEpisode = entry !== project;
    const description = entry.description || entry.title + ' · Brazilian Portuguese localization by GenericBR.';
    let body = '<h1>' + escapeHtml(entry.title) + '</h1>' +
      '<p class="detail-description">' + escapeHtml(description) + '</p>';
    if (project.role) body += '<p>' + escapeHtml(project.role) + '</p>';
    if (entry.viewCount !== undefined) body += '<p>' + escapeHtml(countLabel(entry).slice(3)) + '</p>';
    if (isEpisode) body += '<p>Series: ' + projectLink(project) + '</p>';
    else if (episodes.length) body += '<ul>' + episodes.map(episode => '<li>' + projectLink(episode) + '</li>').join('') + '</ul>';
    const back = isEpisode ? project : { title: pages[project.category][0], url: site + '/' + project.category + '/' };
    const summaryText = [entry.title, project.role || 'Brazilian Portuguese translation', 'Dhimitri Rael (GenericBR)'].join(' · ');
    const page = showView(pageMeta(html, entry.title + ' | GenericBR', summaryText.slice(0, 160), entry.url), 'detail')
      .replace(/<a class="back-link detail-back"[^>]*>[^<]*<\/a>/, () =>
        '<a class="back-link detail-back" id="detail-back" href="' + escapeHtml(back.url) + '" data-route>← ' + escapeHtml(back.title) + '</a>')
      .replace('<div id="detail-container"></div>', () =>
        '<div id="detail-container"><article class="project-detail-card">' + body + '</article></div>');
    await writePage(entry.url, page);
  }
}

const { summary, generatedAt } = catalog;
const dataUrl = site + '/public-data/';
const dataPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Public project data | GenericBR</title>
<meta name="description" content="Project lists and view counts for the GenericBR localization portfolio.">
<link rel="canonical" href="${dataUrl}">
<link rel="alternate" type="application/json" href="/data/portfolio.json" title="Portfolio catalog">
<link rel="stylesheet" href="/style.css">
</head>
<body><main class="page"><article class="collection-card">
<a class="back-link" href="/">← Profile</a>
<h1>Public project data</h1>
<p>${summary.games} games, ${summary.music} music translations and ${summary.audiovisuals} audiovisual projects.</p>
<p>${summary.videoViews.toLocaleString('en-US')} video views, including showcases. Updated <time datetime="${escapeHtml(generatedAt)}">${escapeHtml(generatedAt.slice(0, 10))}</time> UTC.</p>
<p><a class="button button-primary" href="/data/portfolio.json">Download the project catalog (JSON)</a></p>
<h2>Automated access</h2>
<p>Use the JSON catalog for all project counts and links in one request. Cache it for at least 24 hours, use conditional requests when supported, and respect HTTP Retry-After. Send requests sequentially and use an identifiable User-Agent. See <a href="/robots.txt">robots.txt</a> and <a href="/llms.txt">llms.txt</a>.</p>
<h2>Projects</h2>
<ul>${catalog.projects.map(project => '<li>' + projectLink(project) + escapeHtml(countLabel(project)) +
  (project.showcase ? ' (showcase)' : '') + '</li>').join('')}</ul>
</article></main></body>
</html>
`;
await writePage(dataUrl, dataPage);

const { servicePages } = await import('./services.mjs');
for (const [url, page] of servicePages(catalog)) await writePage(url, page);
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const additions = urls.filter(url => !sitemap.includes('<loc>' + escapeHtml(url) + '</loc>'));
await writeFile(resolve(destination, 'sitemap.xml'), sitemap.replace('</urlset>',
  additions.map(url => '  <url><loc>' + escapeHtml(url) + '</loc></url>').join('\n') + '\n</urlset>'));
await writeFile(resolve(destination, '.nojekyll'), '');
console.log('Static site ready in dist/ with ' + urls.length + ' public routes.');
