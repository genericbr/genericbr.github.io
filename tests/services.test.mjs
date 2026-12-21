import test from 'node:test';
import assert from 'node:assert/strict';
import { servicePages } from '../scripts/services.mjs';

test('Both service pages identify the translator and link only to available examples', () => {
  const pages = servicePages({projects:[{category:'games',id:'4178020',url:'https://genericbr.github.io/game/4178020/'}]});
  assert.equal(pages.length,2);
  for (const [url,html] of pages) {
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    for (const [alternate] of pages) assert.ok(html.includes('hreflang=') && html.includes(alternate));
    const service = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(service.provider.name,'Dhimitri Rael');
    assert.ok(html.includes('mailto:' + service.provider.email));
    assert.match(html,/game\/4178020/);
    assert.doesNotMatch(html,/href="[^"]*carrd\.|\/audiovisual\//i);
  }
});
