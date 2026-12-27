/** Every name hatches its own creature. The body comes from the name, the mood from the habits. */
import { N, path, dot, rng, pick, times } from './draw.mjs';
export const COLOR = { TypeScript: '#3b82c4', JavaScript: '#e8b92e', Python: '#3f7fb5', HTML: '#e0643a', CSS: '#8a5cc2', Kotlin: '#a062e8', Java: '#c9772f', Go: '#35b3cf', Rust: '#c4643c', C: '#7d8797', 'C++': '#e0527c', 'C#': '#4c9e54', Ruby: '#c93a3a', PHP: '#7579b8', Swift: '#ee6a3c', Dart: '#22a7a0', Shell: '#6fbf4b', Vue: '#3fae7c', Svelte: '#ee5a36', 'Jupyter Notebook': '#de7c33', Lua: '#4550b0', Haskell: '#7a61a8', Elixir: '#7d4f95', Scala: '#c23d4b', R: '#3f80bf' };
const FALL = ['#d9738c', '#4fae9b', '#e39a3b', '#7d79c9', '#5f9ed1', '#b8a13a'];
export const colorOf = (lang, seed) => COLOR[lang] ?? pick(rng('col' + seed), FALL);
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** About 200 wide and 200 tall, standing on y = 100. */
export function creature(seed, { color, mood = 'calm', size = 1 } = {}) {
  const r = rng('creature:' + String(seed).toLowerCase()), c = color, dk = mix(c, '#1a1626', 0.55), lt = mix(c, '#ffffff', 0.5), ink = '#1f1a2b', st = `stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const w = r(52, 72), h = r(98, 132), top = 96 - h, P = (d, f = 'none') => `<path d="${d}" fill="${f}" ${st}/>`;
  const pair = (f) => f + `<g transform="scale(-1 1)">${f}</g>`;
  const body = pick(r, [
    `M0 ${N(top)}C${N(w * 0.9)} ${N(top)} ${N(w)} ${N(top + h * 0.45)} ${N(w)} ${N(top + h * 0.62)}C${N(w)} 92 ${N(w * 0.6)} 96 0 96S${N(-w)} 92 ${N(-w)} ${N(top + h * 0.62)}C${N(-w)} ${N(top + h * 0.45)} ${N(-w * 0.9)} ${N(top)} 0 ${N(top)}Z`,
    `M0 ${N(top)}C${N(w * 0.62)} ${N(top)} ${N(w * 0.56)} ${N(top + h * 0.34)} ${N(w * 0.78)} ${N(top + h * 0.52)}C${N(w * 1.16)} ${N(top + h * 0.8)} ${N(w * 0.9)} 96 0 96S${N(-w * 1.16)} ${N(top + h * 0.8)} ${N(-w * 0.78)} ${N(top + h * 0.52)}C${N(-w * 0.56)} ${N(top + h * 0.34)} ${N(-w * 0.62)} ${N(top)} 0 ${N(top)}Z`,
    `M0 ${N(top)}C${N(w)} ${N(top)} ${N(w)} ${N(top + h * 0.4)} ${N(w)} 88Q${N(w * 0.83)} 104 ${N(w * 0.66)} 88T${N(w * 0.33)} 88T0 88T${N(-w * 0.33)} 88T${N(-w * 0.66)} 88T${N(-w)} 88C${N(-w)} ${N(top + h * 0.4)} ${N(-w)} ${N(top)} 0 ${N(top)}Z`,
  ]);
  const ears = pick(r, [
    pair(P(`M${N(w * 0.28)} ${N(top + 10)}L${N(w * 0.6)} ${N(top - 34)}L${N(w * 0.84)} ${N(top + 26)}Z`, c)),
    pair(P(`M${N(w * 0.16)} ${N(top + 12)}C${N(w * 0.05)} ${N(top - 58)} ${N(w * 0.62)} ${N(top - 62)} ${N(w * 0.58)} ${N(top + 16)}Z`, c) + path(`M${N(w * 0.3)} ${N(top + 6)}C${N(w * 0.24)} ${N(top - 36)} ${N(w * 0.5)} ${N(top - 38)} ${N(w * 0.46)} ${N(top + 6)}Z`, lt)),
    pair(P(`M${N(w * 0.36)} ${N(top + 10)}Q${N(w * 0.5)} ${N(top - 26)} ${N(w * 0.98)} ${N(top - 36)}Q${N(w * 0.9)} ${N(top)} ${N(w * 0.72)} ${N(top + 22)}Z`, '#f1e3c2')),
    P(`M0 ${N(top + 4)}Q-4 ${N(top - 20)} 4 ${N(top - 32)}`) + P(`M4 ${N(top - 30)}C-34 ${N(top - 62)} -46 ${N(top - 34)} 4 ${N(top - 28)}C28 ${N(top - 66)} 56 ${N(top - 44)} 4 ${N(top - 28)}Z`, '#74b65c'),
    pair(P(`M${N(w * 0.3)} ${N(top + 8)}Q${N(w * 0.4)} ${N(top - 24)} ${N(w * 0.62)} ${N(top - 30)}`) + dot(w * 0.62, top - 32, 9, '#f6c445', st)),
    pair(dot(w * 0.62, top + 6, 21, c, st) + dot(w * 0.62, top + 6, 9, lt)),
  ]);
  const tail = pick(r, [P(`M${N(w * 0.7)} 76C${N(w * 1.9)} 84 ${N(w * 1.8)} 24 ${N(w * 1.35)} 34C${N(w * 1.6)} 48 ${N(w * 1.3)} 62 ${N(w * 0.8)} 54Z`, dk), P(`M${N(w * 0.8)} 70Q${N(w * 1.5)} 74 ${N(w * 1.5)} 40`) + P(`M${N(w * 1.5)} 44l-13-9 13-19 13 19Z`, '#f6c445'), pair(P(`M${N(w * 0.86)} 34C${N(w * 1.3)} -26 ${N(w * 1.95)} -18 ${N(w * 1.8)} 10Q${N(w * 1.62)} 8 ${N(w * 1.6)} 28Q${N(w * 1.36)} 24 ${N(w * 1.3)} 44Q${N(w * 1.1)} 42 ${N(w * 0.9)} 52Z`, lt)), '']);
  const ey = top + h * r(0.36, 0.44), ex = w * r(0.32, 0.42), er = r(9, 14);
  const eyes = mood === 'sleepy' ? pair(P(`M${N(ex - 11)} ${N(ey)}q11 10 22 0`)) : mood === 'wild' ? pair(dot(ex, ey, er + 2, '#fff', st) + dot(ex - 1, ey + 1, er * 0.42, ink) + P(`M${N(ex - 14)} ${N(ey - er - 2)}l28 -9`)) : pair(dot(ex, ey, er, ink) + dot(ex - er * 0.3, ey - er * 0.34, er * 0.34, '#fff'));
  const mouth = pick(r, [P(`M-9 ${N(ey + 21)}q9 11 18 0`), P(`M-14 ${N(ey + 19)}q7 10 14 0q7 10 14 0`), P(`M-14 ${N(ey + 18)}H14Q12 ${N(ey + 38)} 0 ${N(ey + 38)}T-14 ${N(ey + 18)}Z`, '#7c2438') + path(`M-8 ${N(ey + 20.5)}h7v7ZM8 ${N(ey + 20.5)}h-7v7Z`, '#fff')]);
  const cheeks = pair(dot(ex + er + 9, ey + 15, 6.5, '#ff8f9c', 'opacity=".75"'));
  const mark = pick(r, [`<ellipse cx="0" cy="${N(76 - h * 0.08)}" rx="${N(w * 0.52)}" ry="${N(h * 0.24)}" fill="${lt}"/>`, pair(times(3, (i) => (ey + 34 + i * 13 > 78 ? '' : path(`M${N(w * 0.93)} ${N(ey + 34 + i * 13)}q-17 1 -24 6q9 5 24 3Z`, dk)))), pair(dot(w * 0.52, 74, 8, dk) + dot(w * 0.24, 60, 5.5, dk) + dot(w * 0.72, 52, 5, dk)), path(`M0 52l5 11 12 1.500-9 8 2.500 12L0 78l-10.500 6.500 2.500-12-9-8 12-1.500Z`, lt)]);
  const feet = pair(P(`M${N(w * 0.18)} 92q2 -12 16 -12t17 12q0 8 -16 8t-17 -8Z`, dk)), arms = pair(pick(r, [P(`M${N(w * 0.86)} ${N(ey + 34)}q19 6 17 24q-14 3 -23 -9Z`, c), P(`M${N(w * 0.86)} ${N(ey + 40)}q26 -8 24 -28q-16 -3 -27 14Z`, c)]));
  return `<g transform="scale(${size})">${tail}${ears}${feet}${P(body, c)}${mark}${path(`M${N(-w * 0.52)} ${N(top + 17)}Q${N(-w * 0.3)} ${N(top + 7)} ${N(-w * 0.08)} ${N(top + 7)}`, 'none', lt, 6, 'stroke-linecap="round" opacity=".8"')}${arms}${eyes}${cheeks}${mouth}</g>`;
}
const HEAD = ['Komi', 'Pushi', 'Brancho', 'Merga', 'Stash', 'Rebi', 'Diffa', 'Hashi', 'Logu', 'Tago', 'Blobu', 'Gito', 'Cachi', 'Forku', 'Lintu', 'Paka'], TAIL = ['ling', 'don', 'nyan', 'bo', 'gon', 'pip', 'moth', 'bat', 'mole', 'fin', 'lulu', 'saur', 'koro', 'tan'];
export function creatureName(seed) { const r = rng('called:' + String(seed).toLowerCase()); return pick(r, HEAD) + pick(r, TAIL); }
