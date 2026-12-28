import { refreshAvatars } from './channel-avatars.mjs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { fetchCatalog } from './public-catalog.mjs';

const catalog = await fetchCatalog(refreshAvatars);
const directory = new URL('../data/', import.meta.url);
const target = new URL('portfolio.json', directory);
const temporary = new URL('portfolio.json.tmp', directory);
await mkdir(directory, { recursive: true });
await writeFile(temporary, JSON.stringify(catalog, null, 2) + '\n');
await rename(temporary, target);
console.log('Public catalog refreshed: ' + catalog.projects.length + ' public entries.');
