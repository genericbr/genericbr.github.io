import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeHtml, makeCatalog } from '../scripts/public-catalog.mjs';

test('the public export omits unpublished records and private fields', () => {
  const catalog = makeCatalog({
    games: [{ appId: 42, name: 'A Game', internal: 'omit me' }],
    music: [
      { id: 'song', title: 'A Song', viewCount: '80', lyrics: 'omit me', tags: ['omit me'] },
      { id: 'private', title: 'Private', visibility: 'private' },
      { id: 'unlisted', title: 'Unlisted', unlisted: true },
      { id: '../invalid', title: 'Invalid URL' }
    ],
    audiovisuals: [
      { id: 'draft', title: 'Draft', status: 'draft' },
      { id: 'showcase', title: 'Showcase', showcase: true, viewCount: 15 },
      {
        id: 'series', title: 'A Series', format: 'series', viewCount: 999,
        episodes: [
          { id: 'episode', title: 'Episode', viewCount: 25 },
          { id: 'other', title: 'Unpublished episode', published: false, viewCount: 200 }
        ]
      }
    ]
  }, '2026-11-11T00:00:00.000Z');

  assert.deepEqual(catalog.projects.map(project => project.id), ['42', 'song', 'showcase', 'series']);
  assert.deepEqual(catalog.summary, { games: 1, music: 1, audiovisuals: 1, projects: 3, showcases: 1, episodes: 1, videoViews: 120 });
  assert.equal(catalog.projects.at(-1).episodes[0].url, 'https://genericbr.github.io/audiovisual/series/episode/');
  assert.doesNotMatch(JSON.stringify(catalog), /omit me|Unpublished episode/);
});

test('invalid lists fail refresh and HTML delimiters are escaped', () => {
  assert.throws(() => makeCatalog({ games: [], music: { error: 'Unavailable' }, audiovisuals: [] }), /Invalid public list: music/);
  assert.equal(escapeHtml('A & B < C "D"'), 'A &amp; B &lt; C &quot;D&quot;');
});
