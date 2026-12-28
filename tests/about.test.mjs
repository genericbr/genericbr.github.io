import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('../js/site-settings.js', import.meta.url), 'utf8'), {
  window, document: { addEventListener() {} }
});
const { normalize, serializeAbout, defaults } = window.PortfolioSiteSettings;

test('Legacy profiles keep the original copy and only the known bio gets a translation', () => {
  assert.equal(normalize({ about: { text: defaults.about.text } }).about.textPt, defaults.about.textPt);
  assert.equal(normalize({ about: { text: 'New copy' } }).about.textPt, '');
});

test('Both About fields survive saving, reloading and repeated normalization', () => {
  for (const [en, pt] of [['Hello', 'Olá\n\nBrasil'], ['', 'Olá'], [defaults.about.text, '']]) {
    const saved = { about: { text: serializeAbout(en, pt), showStats: false } };
    const result = normalize(normalize(saved)).about;
    assert.equal(result.text, en);
    assert.equal(result.textPt, pt);
    assert.equal(result.showStats, false);
  }
  assert.throws(() => serializeAbout('a'.repeat(9990), ''));
  assert.throws(() => serializeAbout('Example', '[pt-BR]'));
});
