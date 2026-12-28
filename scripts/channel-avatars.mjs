import { mkdir, writeFile } from 'node:fs/promises';

const directory = new URL('../images/channels/', import.meta.url);
const options = () => ({ redirect: 'error', signal: AbortSignal.timeout(7000) });

async function refresh(id) {
  const page = await fetch('https://www.youtube.com/channel/' + id, options());
  if (!page.ok) throw new Error('Channel HTTP ' + page.status);
  const source = (await page.text()).match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (!source || !/^https:\/\/yt3\.(googleusercontent\.com|ggpht\.com)\//.test(source)) {
    throw new Error('No channel image');
  }
  const response = await fetch(source.replace(/=s\d+-/, '=s100-'), options());
  if (!response.ok || response.headers.get('content-type') !== 'image/jpeg') throw new Error('Expected JPEG');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > 256000 || bytes[0] !== 255 || bytes[1] !== 216) throw new Error('Invalid avatar');
  await writeFile(new URL(id + '.jpg', directory), bytes);
}

// Keep the bundled photos if YouTube is unavailable during a Pages build.
export async function refreshAvatars(music) {
  await mkdir(directory, { recursive: true });
  const ids = [...new Set(music.map(item => item.channelId).filter(id => /^UC[\w-]{22}$/.test(id)))];
  for (let i = 0; i < ids.length; i += 4) {
    await Promise.all(ids.slice(i, i + 4).map(id => refresh(id).catch(error => {
      console.warn('Keeping existing avatar for', id, error.message);
    })));
  }
}
