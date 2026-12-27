// Draws the pictures in the README and on the page from an invented account.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { sample } from './sample.mjs';
import { pictures, table } from '../src/box.mjs';
import { newState } from '../src/toys/games.mjs';
for (const lang of ['en', 'ja']) {
  const dir = lang === 'en' ? 'gallery' : 'gallery/ja', s = newState(); mkdirSync(dir, { recursive: true });
  s.wreath = { name: 'test-login', cause: 'expected 200, received 500', age: lang === 'ja' ? '3秒' : '3 seconds', who: 'octo-crafter', branch: 'main', at: '2026-12-26T23:10:00Z', back: false };
  for (const [f, svg] of Object.entries({ ...pictures(sample(), lang, '2026-12-27', { tagline: lang === 'ja' ? '小さな道具を、公開で作っています。' : 'Small tools, built in the open.' }), ...table(s, 'you/you', '2026-12-27', lang) })) if (f.endsWith('.svg') && f !== 'today.svg' && !/^maze-[1-5]/.test(f)) { mkdirSync(dirname(`${dir}/${f}`), { recursive: true }); writeFileSync(`${dir}/${f}`, svg); }
}
