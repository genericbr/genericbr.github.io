export const site = 'https://genericbr.github.io';
const api = 'https://portfolio.genericbr-business.workers.dev';
const paths = { games: '/api/games', music: '/', audiovisuals: '/api/audiovisuals/playlist' };
const format = { games: 'game', music: 'video', audiovisuals: 'audiovisual' };
const privateStatus = new Set(['draft', 'private', 'unlisted', 'hidden', 'archived', 'unpublished']);

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function text(value, length = 160) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, length) : '';
}

function isPublic(record) {
  return record && typeof record === 'object' &&
    record.published !== false && record.public !== false && record.unlisted !== true &&
    !privateStatus.has(text(record.status).toLowerCase()) &&
    !privateStatus.has(text(record.visibility).toLowerCase());
}

function projectId(value) {
  const id = typeof value === 'number' || typeof value === 'string' ? String(value) : '';
  return /^[A-Za-z0-9_-]{1,120}$/.test(id) ? id : '';
}

function views(value) {
  const count = Number(value);
  return Number.isSafeInteger(count) && count >= 0 ? count : 0;
}

function sourceUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* A source link is optional. */ }
  return undefined;
}

export function makeCatalog(lists, generatedAt = new Date().toISOString()) {
  const projects = [];
  const seen = new Set();
  for (const category of Object.keys(paths)) {
    if (!Array.isArray(lists[category])) throw new Error('Invalid public list: ' + category);
    for (const record of lists[category]) {
      if (!isPublic(record)) continue;
      const id = projectId(record.appId ?? record.id ?? record.videoId);
      const title = text(record.name || record.title);
      if (!id || !title) continue;
      const path = '/' + format[category] + '/' + id + '/';
      if (seen.has(path)) continue;
      seen.add(path);
      const project = {
        id, title, category, url: site + path,
        role: text(record.role) || undefined,
        description: text(record.description, 600) || undefined,
        creator: text(record.dev || record.channelTitle || record.client) || undefined,
        publishedAt: text(record.publishedAt || record.releaseDate, 40) || undefined
      };
      if (category === 'games') {
        if (/^\d+$/.test(id)) project.sourceUrl = 'https://store.steampowered.com/app/' + id + '/';
      } else {
        project.sourceUrl = sourceUrl(record.url) ||
          (category === 'music' && /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube.com/watch?v=' + id : undefined);
        project.viewCount = views(record.viewCount);
      }
      if (category === 'audiovisuals') {
        project.format = record.format === 'series' ? 'series' : 'short-film';
        project.showcase = record.showcase === true;
        if (project.format === 'series') {
          project.episodes = [];
          const episodeIds = new Set();
          for (const episode of Array.isArray(record.episodes) ? record.episodes : []) {
            if (!isPublic(episode)) continue;
            const episodeId = projectId(episode.id);
            const episodeTitle = text(episode.title);
            if (!episodeId || !episodeTitle || episodeIds.has(episodeId)) continue;
            episodeIds.add(episodeId);
            project.episodes.push({
              id: episodeId, title: episodeTitle, url: site + path + episodeId + '/',
              sourceUrl: sourceUrl(episode.url), viewCount: views(episode.viewCount),
              description: text(episode.description, 600) || undefined
            });
          }
          project.viewCount = project.episodes.reduce((total, episode) => total + episode.viewCount, 0);
        }
      }
      projects.push(project);
    }
  }

  const count = category => projects.filter(project => project.category === category && !project.showcase).length;
  const games = count('games');
  const music = count('music');
  const audiovisuals = count('audiovisuals');
  return {
    schemaVersion: 1, site: site + '/', generatedAt,
    summary: {
      games, music, audiovisuals,
      projects: games + music + audiovisuals,
      showcases: projects.filter(project => project.showcase).length,
      episodes: projects.reduce((total, project) => total + (project.episodes?.length ?? 0), 0),
      videoViews: projects.reduce((total, project) => total + (project.viewCount ?? 0), 0)
    },
    projects
  };
}

export async function fetchCatalog(onMusic) {
  const lists = {};
  // The refresh job uses three sequential public GETs. Crawlers read only the static export.
  for (const [category, path] of Object.entries(paths)) {
    const response = await fetch(api + path, {
      headers: { Accept: 'application/json', 'User-Agent': 'GenericBR-Portfolio-Catalog/1.0 (+https://genericbr.github.io/public-data/)' },
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Public ' + category + ' list returned HTTP ' + response.status);
    lists[category] = await response.json();
  }
  const catalog = makeCatalog(lists);
  if (onMusic) await onMusic(lists.music);
  return catalog;
}
