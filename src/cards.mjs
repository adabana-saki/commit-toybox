/** Analysis cards: the same real numbers, dressed in the style you pick. */
import { Pic, N, box, dot, path, times, rng, width } from './draw.mjs';
import { creature } from './creature.mjs';

const W = 600, H = 300, PAD = 32, DAY = 864e5, JP = /[^\u0000-\u024f\u2010-\u2027…×]/;
const fmt = (n) => Math.round(n).toLocaleString('en-US'), pct = (v) => `${Math.round(v * 100)}%`;
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ago = (iso, now, L) => { const d = Math.max(0, (Date.parse(now) - Date.parse(iso)) / DAY), k = Math.floor; return d < 1 ? L('today', '今日') : d < 30 ? L(`${k(d)}d ago`, `${k(d)}日前`) : d < 365 ? L(`${k(d / 30)}mo ago`, `${k(d / 30)}か月前`) : L(`${k(d / 365)}y ago`, `${k(d / 365)}年前`); };
const span = (d, L) => (d < 30 ? L(`${Math.max(1, Math.floor(d))}d`, `${Math.max(1, Math.floor(d))}日`) : d < 365 ? L(`${Math.floor(d / 30)}mo`, `${Math.floor(d / 30)}か月`) : L(`${(d / 365).toFixed(1)}y`, `${(d / 365).toFixed(1)}年`));
const pill = (x, y, w, h, c, e = '') => box(x, y, w, h, c, N(Math.min(w, h) / 2), e);
const rect = (x, y, w, h, s, sw, r = 0, e = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="none" stroke="${s}" stroke-width="${sw}"${r ? ` rx="${r}"` : ''} ${e}/>`;
const star4 = (x, y, r, f, o = 1) => path(`M${N(x)} ${N(y - r)}Q${N(x)} ${N(y)} ${N(x + r)} ${N(y)}Q${N(x)} ${N(y)} ${N(x)} ${N(y + r)}Q${N(x)} ${N(y)} ${N(x - r)} ${N(y)}Q${N(x)} ${N(y)} ${N(x)} ${N(y - r)}Z`, f, null, 0, `opacity="${o}"`);

/** Each style: colours, lettering, a backdrop and its own way of drawing a bar. */
export const STYLES = [
  { id: 'neon', name: ['Neon', 'ネオン'], note: ['Dark and sharp, with a glow.', '暗くて鋭い、光る路線。'], bg: '#0a0e1a', ink: '#e8f4ff', sub: '#7c8db5', a: '#22d3ee', b: '#f472b6', dim: '#1f3a57', line: '#1c2742', panel: '#111a2e', fd: 'tech', fb: 'mono', r: 14, up: true, pal: ['#22d3ee', '#f472b6', '#a78bfa', '#a3e635', '#fbbf24', '#64748b'],
    defs: '<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="ng" cx="1" cy="0" r="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".16"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>',
    deco(w, h, r) {
      let g = ''; for (let x = 30; x < w; x += 30) g += `M${x} 0V${h}`; for (let y = 30; y < h; y += 30) g += `M0 ${y}H${w}`;
      const hero = w > W, trace = (x, y, k) => path(`M${x} 0V${y}l${-k} ${k}H${x - k - 60}`, 'none', '#22d3ee', 1.3, 'opacity=".3"') + dot(x - k - 60, y + k, 3, '#22d3ee', 'opacity=".55"');
      return path(g, 'none', '#16203a', 1) + `<rect width="${w}" height="${h}" fill="url(#ng)"/>` + (hero ? trace(690, 60, 30) + trace(720, 150, 60) + path(`M${w} 210H${w - 30}l-30 30V${h}`, 'none', '#22d3ee', 1.3, 'opacity=".3"') : trace(w - 210, 0, 30) + path(`M${w} 60H${w - 30}l-30 -30H${w - 120}`, 'none', '#22d3ee', 1.3, 'opacity=".22"'));
    },
    bar: (x, y, w, h, c) => box(x, y, w, h, c, 2, 'filter="url(#glow)"'), mark: (x, y, T) => box(x, y - 12, 4, 14, T.a, 0, 'filter="url(#glow)"') },
  { id: 'kawaii', name: ['Kawaii', 'かわいい'], note: ['Pastel, round, and somebody is watching over your numbers.', 'パステルでまるい。数字のそばに、だれかいます。'], bg: '#fff5f8', ink: '#6b4656', sub: '#b98a9c', a: '#ff8fb1', b: '#7cc8f0', dim: '#ffdbe6', line: '#ffd9e4', panel: '#ffffff', fd: 'round', fb: 'round', fj: 'round', r: 30, ux: 62, pal: ['#ff8fb1', '#7cc8f0', '#ffc45c', '#9fdc9a', '#c5a3f0', '#e3c9d2'],
    defs: '<pattern id="pk" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.6" fill="#ffe4ec"/><circle cx="19" cy="19" r="2.6" fill="#ffe4ec"/></pattern>',
    deco(w, h, r, c) {
      const hero = w > W, x = hero ? 690 : w - 58, y = hero ? 236 : 40, k = hero ? 0.62 : 0.3;
      return `<rect width="${w}" height="${h}" fill="url(#pk)"/>` + times(5, () => star4(r(40, w - 40), r(h * 0.6, h - 14), r(3, 6), r() < 0.5 ? '#ffc45c' : '#7cc8f0', 0.55)) + `<g transform="translate(${x} ${y}) scale(${k})">${creature(c.D.user, { color: '#ffb3c8' })}</g>`;
    },
    bar: pill, mark: (x, y, T) => path(`M${x + 5} ${y - 1}c-9 -7 -5 -13 0 -8c5 -5 9 1 0 8z`, T.a) },
  { id: 'pixel', name: ['Pixel', 'ドット絵'], note: ['Eight bits and hard corners.', '8ビットの、角ばった路線。'], bg: '#1d2b53', ink: '#fff1e8', sub: '#a9b5d6', a: '#ffec27', b: '#ff77a8', dim: '#3b4d80', line: '#3b4d80', panel: '#16203f', fd: 'dot', fb: 'dot', r: 0, up: true, pal: ['#ffec27', '#ff77a8', '#29adff', '#00e436', '#ffa300', '#83769c'],
    deco: (w, h, r) => `<g shape-rendering="crispEdges">${rect(6, 6, w - 12, h - 12, '#fff1e8', 4)}${[[2, 2], [w - 10, 2], [2, h - 10], [w - 10, h - 10]].map(([x, y]) => box(x, y, 8, 8, '#ff77a8')).join('')}${times(14, () => box(Math.round(r(20, w - 20) / 4) * 4, Math.round(r(18, h - 18) / 4) * 4, 4, 4, '#fff1e8', 0, 'opacity=".18"'))}</g>`,
    bar: (x, y, w, h, c) => `<g shape-rendering="crispEdges">${box(x, y, w, h, c)}${box(x, y, w, Math.min(3, h), '#ffffff', 0, 'opacity=".4"')}</g>`, mark: (x, y, T) => box(x, y - 11, 8, 8, T.b, 0, 'shape-rendering="crispEdges"') },
  { id: 'sumi', name: ['Sumi', '墨'], note: ['Ink on paper, with one red seal.', '和紙に墨、朱の印をひとつ。'], bg: '#f3ecdc', ink: '#1c1a17', sub: '#7d705b', a: '#1c1a17', b: '#c0392b', dim: '#cfc4ad', line: '#d8cdb6', panel: '#ebe2ce', fd: 'serif', fb: 'serif', r: 4, ux: 40, pal: ['#1c1a17', '#c0392b', '#2f4b6e', '#6b7a3a', '#9a8c74', '#cfc4ad'],
    deco(w, h, r, c) {
      const hero = w > W, sx = hero ? 64 : w - PAD - 28, sy = hero ? 30 : 26;
      return times(46, () => { const x = r(0, w), y = r(0, h), a = r(0, 6.3), l = r(6, 22); return path(`M${N(x)} ${N(y)}l${N(Math.cos(a) * l)} ${N(Math.sin(a) * l)}`, 'none', '#8a7a5a', 0.6, 'opacity=".22"'); })
        + `<circle cx="${w - 70}" cy="${h + 30}" r="150" fill="none" stroke="#1c1a17" stroke-width="26" opacity=".06" stroke-dasharray="820 200" stroke-linecap="round"/>` + box(sx, sy, 28, 28, '#c0392b', 5) + c.t(sx + 14, sy + 21, 19, c.D.user[0].toUpperCase(), { f: '#f3ecdc', a: 'middle' });
    },
    bar: (x, y, w, h, c) => (w >= h ? path(`M${N(x)} ${N(y + h * 0.12)}L${N(x + w - h * 0.5)} ${N(y)}Q${N(x + w + h * 0.1)} ${N(y + h / 2)} ${N(x + w - h * 0.5)} ${N(y + h)}L${N(x)} ${N(y + h * 0.9)}Z`, c) : path(`M${N(x + w * 0.1)} ${N(y + h)}L${N(x)} ${N(y + w * 0.5)}Q${N(x + w / 2)} ${N(y - w * 0.1)} ${N(x + w)} ${N(y + w * 0.5)}L${N(x + w * 0.9)} ${N(y + h)}Z`, c)), mark: (x, y, T) => dot(x + 4, y - 5, 4, T.b) },
  { id: 'blueprint', name: ['Blueprint', '設計図'], note: ['White lines on drafting blue.', '青い図面に白い線。'], bg: '#123f7c', ink: '#f0f6ff', sub: '#a4bfe6', a: '#ffffff', b: '#ffd166', dim: '#3e68a3', line: '#3e68a3', panel: '#0f3669', fd: 'mono', fb: 'mono', r: 6, up: true, pal: ['#ffffff', '#ffd166', '#8fd3ff', '#ffa0a0', '#b6f0c2', '#6f93c9'],
    deco(w, h) {
      let s = '', m = ''; for (let x = 15; x < w; x += 15) (x % 75 ? (s += `M${x} 0V${h}`) : (m += `M${x} 0V${h}`)); for (let y = 15; y < h; y += 15) (y % 75 ? (s += `M0 ${y}H${w}`) : (m += `M0 ${y}H${w}`));
      const c = (x, y, a, b) => path(`M${x + a} ${y}H${x}V${y + b}`, 'none', '#ffffff', 1.5, 'opacity=".7"');
      return path(s, 'none', '#ffffff', 0.5, 'opacity=".09"') + path(m, 'none', '#ffffff', 0.7, 'opacity=".18"') + c(10, 10, 16, 16) + c(w - 10, 10, -16, 16) + c(10, h - 10, 16, -16) + c(w - 10, h - 10, -16, -16);
    },
    bar: (x, y, w, h, c) => box(x, y, w, h, c, 0, `fill-opacity=".28" stroke="${c}" stroke-width="1.4"`), mark: (x, y) => path(`M${x} ${y - 5}h10M${x + 5} ${y - 10}v10`, 'none', '#ffffff', 1.4) },
  { id: 'terminal', name: ['Terminal', 'ターミナル'], note: ['Green phosphor on black.', '黒い画面に緑の文字。'], bg: '#050a06', ink: '#8dff9a', sub: '#3fa34d', a: '#8dff9a', b: '#ffd75e', dim: '#174a20', line: '#123518', panel: '#0a160c', fd: 'mono', fb: 'mono', r: 10, ux: 64, pal: ['#8dff9a', '#ffd75e', '#5ee0ff', '#ff8f8f', '#c9a3ff', '#3fa34d'],
    defs: '<pattern id="sl" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#8dff9a" opacity=".05"/></pattern>',
    deco: (w, h) => `<rect width="${w}" height="${h}" fill="url(#sl)"/>` + ['#ff6b63', '#ffd75e', '#52d66a'].map((c, i) => dot(w - PAD - 44 + i * 18, 45, 5, c, 'opacity=".85"')).join(''),
    bar: (x, y, w, h, c) => box(x, y, w, h, c, 1), mark: (x, y, T) => path(`M${x} ${y - 11}l7 5.5l-7 5.5`, 'none', T.a, 2.2) },
  { id: 'paper', name: ['Paper', '紙'], note: ['Quiet, light and editorial.', '静かで明るい、雑誌のような路線。'], bg: '#fbfaf6', ink: '#1b1b1f', sub: '#86837c', a: '#1b1b1f', b: '#d6402b', dim: '#d9d6cd', line: '#e3e0d7', panel: '#f1efe8', fd: 'serif', fb: 'sans', r: 2, pal: ['#1b1b1f', '#d6402b', '#6f6c66', '#a9a59b', '#3b5b8a', '#d9d6cd'],
    deco: (w, h) => box(PAD, 18, w - PAD * 2, 3, '#1b1b1f') + box(PAD, 62, w - PAD * 2, 1, '#1b1b1f', 0, 'opacity=".25"') + box(PAD, h - 16, w - PAD * 2, 1, '#1b1b1f', 0, 'opacity=".25"'),
    bar: (x, y, w, h, c) => box(x, y, w, h, c), mark: () => '', mx: 0 },
  { id: 'midnight', name: ['Midnight', '真夜中'], note: ['Deep violet with thin gold.', '深い紫に、細い金。'], bg: '#110e1b', ink: '#f4ecd8', sub: '#9d92ad', a: '#d9b66f', b: '#9b86e0', dim: '#33294a', line: '#2a2240', panel: '#1a1529', fd: 'serif', fb: 'sans', r: 18, pal: ['#d9b66f', '#9b86e0', '#e58fa7', '#7fc8c0', '#f4ecd8', '#4a3f66'],
    defs: '<linearGradient id="mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1630"/><stop offset="1" stop-color="#0d0a15"/></linearGradient>',
    deco: (w, h, r) => `<rect width="${w}" height="${h}" fill="url(#mn)"/>` + times(Math.round(w / 14), () => dot(r(0, w), r(0, h), r(0.5, 1.4), '#d9b66f', `opacity="${N(r(0.12, 0.55))}"`)) + rect(9, 9, w - 18, h - 18, '#d9b66f', 1, 11, 'opacity=".45"'),
    bar: (x, y, w, h, c) => box(x, y, w, h, c, 1.5), mark: (x, y, T) => path(`M${x + 5} ${y - 12}l5 7l-5 7l-5 -7z`, T.a) },
  { id: 'pop', name: ['Pop', 'ポップ'], note: ['Loud, flat and outlined like a comic.', '太い線と原色、マンガの路線。'], bg: '#ffd23f', ink: '#151515', sub: '#5c4a12', a: '#ff4f79', b: '#2ec4b6', dim: '#fff3c4', line: '#151515', panel: '#ffffff', fd: 'bold', fb: 'sans', r: 12, up: true, pal: ['#ff4f79', '#2ec4b6', '#5465ff', '#ffffff', '#ff9f1c', '#151515'],
    defs: '<pattern id="ht" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="1.8" fill="#151515" opacity=".13"/></pattern>',
    deco: (w, h) => `<rect width="${w}" height="${h}" fill="url(#ht)"/>` + rect(3, 3, w - 6, h - 6, '#151515', 6, 10),
    bar: (x, y, w, h, c) => box(x + 3, y + 3, w, h, '#151515', 2) + box(x, y, w, h, c, 2, 'stroke="#151515" stroke-width="2.4"'), mark: (x, y, T) => star4(x + 5, y - 5, 8, T.a) + star4(x + 5, y - 5, 4, '#151515'),
    tile: (x, y, w, h) => box(x + 4, y + 4, w, h, '#151515', 8) + box(x, y, w, h, '#ffffff', 8, 'stroke="#151515" stroke-width="3"') },
];

const empty = ({ t, T, w, L }) => t(w / 2, 170, 15, L('No public commits to read yet', '読める公開コミットがまだありません'), { f: T.sub, a: 'middle' });
/** A stacked bar and its legend, for anything that splits into shares. */
function shares({ t, T, bar, w }, items) {
  const bw = w - PAD * 2, col = bw / 2; let x = PAD, out = '';
  items.forEach(([, v], i) => { const s = bw * v; out += bar(x, 84, Math.max(1, s - 3), 20, T.pal[i % T.pal.length]); x += s; });
  return out + items.map(([n, v], i) => { const lx = PAD + (i % 2) * col, ly = 146 + Math.floor(i / 2) * 36; return dot(lx + 7, ly - 5, 6, T.pal[i % T.pal.length], T.id === 'pop' ? 'stroke="#151515" stroke-width="2"' : '') + t(lx + 22, ly, 15, n, { max: col - 90 }) + t(lx + col - 22, ly, 14, pct(v), { f: T.sub, a: 'end' }); }).join('');
}
const top = (pairs, n, other = '…') => { const all = pairs.reduce((a, [, v]) => a + v, 0) || 1, s = pairs.filter(([k]) => k !== other).sort((a, b) => b[1] - a[1]), head = s.slice(0, n).map(([k, v]) => [k, v / all]), rest = 1 - head.reduce((a, [, v]) => a + v, 0); return rest > 0.004 ? [...head, [other, rest]] : head; };
const weekly = (D, repo, n) => { const out = Array(n).fill(0), now = Date.parse(D.now); for (const c of D.commits) if (c.repo === repo) { const i = Math.floor((now - Date.parse(c.at)) / (7 * DAY)); if (i >= 0 && i < n) out[n - 1 - i]++; } return out; };
const spark = (v, x, y, w, h, T) => { const max = Math.max(...v); if (!max) return path(`M${N(x)} ${N(y + h)}h${N(w)}`, 'none', T.dim, 2); const pts = v.map((c, i) => `${N(x + (i * w) / (v.length - 1))} ${N(y + h - (h * c) / max)}`); return path('M' + pts.join('L'), 'none', T.a, 2.2, 'stroke-linejoin="round" stroke-linecap="round"') + dot(...pts.at(-1).split(' '), 3, T.a); };
const mine = (D) => D.repos.filter((r) => r.name.toLowerCase() !== D.user.toLowerCase());
const KINDS = [['Features', '新機能', /\b(feat|add|adds|added|new|implement)|追加|実装|新しい/i], ['Fixes', '修正', /\b(fix|bug|hotfix|revert|typo)|修正|直し|直す/i], ['Docs', '文書', /\b(docs?|readme)\b|ドキュメント|説明/i], ['Refactors', '整理', /\b(refactor|clean|rename|simplif)|整理|リファクタ/i], ['Tests', 'テスト', /\btests?\b|テスト/i], ['Chores', '雑務', /\b(chore|ci|build|deps|bump|update|merge)\b|更新/i]];
const STATUS = { open: ['a', 'LIVE', '公開中'], review: ['b', 'IN REVIEW', '審査中'], building: ['sub', 'BUILDING', '開発中'], slow: ['sub', 'SLOW', 'ゆっくり'], closed: ['dim', 'RESTING', 'お休み'] };
const wrap = (s, max, size, font, lines) => { const out = []; let cur = ''; for (const tok of String(s).split(/(?<=\s)|(?<=[^\u0000-\u024f])/)) { if (cur && width(cur + tok, size, font) > max) { out.push(cur.trimEnd()); cur = tok; } else cur += tok; } if (cur) out.push(cur.trimEnd()); return out.length > lines ? [...out.slice(0, lines - 1), out.slice(lines - 1).join(' ')] : out; };
export function scores(D) {
  const last30 = D.days.slice(-30).reduce((a, d) => a + d.count, 0), cap = (v) => Math.max(0, Math.min(100, Math.round(v)));
  return [['Volume', '量', cap((Math.log10(D.total + 1) / Math.log10(3000)) * 100)], ['Consistency', '継続', cap((D.active / D.days.length) * 100)], ['Streak', '連続', cap((D.longest / 60) * 100)], ['Breadth', '幅', cap((D.mix.length / 6) * 100)], ['Momentum', '勢い', cap(D.total ? (last30 / (D.total / 12)) * 50 : 0)]];
}

export const CARDS = [
  { id: 'hero', w: 1200, nouser: true, name: ['Header', 'ヘッダー'], note: ['Your name, a line of your own and four real numbers.', '名前とひとこと、本物の数字を4つ。'],
    draw({ D, T, L, t, w, opt }) {
      const tile = T.tile ?? ((x, y, tw, th) => box(x, y, tw, th, T.panel, Math.min(T.r, 12), T.id === 'paper' ? '' : `stroke="${T.line}" stroke-width="1"`)), facts = [[fmt(D.total), L('contributions', 'コントリビューション')], [D.repos.length, L('public repositories', '公開リポジトリ')], [D.streak, L('day streak', '日連続')], [D.mix[0]?.[0] ?? '-', L('top language', '主な言語')]];
      return t(64, 152, 74, opt.name || D.user, { font: T.fd, max: T.id === 'kawaii' ? 560 : 640 }) + ((s) => t(66, 198, Math.max(13, Math.min(20, (20 * 620) / Math.max(1, width(s, 20, JP.test(s) ? T.fj ?? 'sans' : T.fb)))), s, { f: T.sub, max: 620 }))(opt.tagline || L('Made from real activity, redrawn every day.', '本物の活動から、毎日描き直しています。')) + t(66, 240, 15, `github.com/${D.user}`, { f: T.id === 'paper' || T.id === 'sumi' ? T.b : T.a, font: T.fb, max: 620 })
        + facts.map(([v, l], i) => { const x = 772 + (i % 2) * 196, y = 44 + Math.floor(i / 2) * 110; return tile(x, y, 180, 94) + t(x + 18, y + 48, Math.min(30, (30 * 144) / Math.max(1, width(String(v), 30, T.fd))), v, { font: T.fd }) + t(x + 18, y + 74, 12, l, { f: T.sub, max: 146 }); }).join('');
    } },
  { id: 'year', name: ['The year', 'この1年'], note: ['Twelve months side by side.', '12か月を並べて。'],
    draw({ D, T, L, t, bar, title, w }) {
      const ms = D.months.slice(-12), max = Math.max(1, ...ms.map((m) => m.count)), best = ms.reduce((a, m) => (m.count > a.count ? m : a), ms[0]), bw = (w - PAD * 2) / ms.length, n = fmt(D.total);
      return title(L('The year', 'この1年')) + t(PAD, 110, 44, n, { font: T.fd }) + t(PAD + width(n, 44, T.fd) + 12, 110, 13, L('contributions', 'コントリビューション'), { f: T.sub }) + t(w - PAD, 110, 13, L(`best: ${MONTH[best.m - 1]} · ${fmt(best.count)}`, `最多は${best.m}月 · ${fmt(best.count)}`), { f: T.sub, a: 'end' })
        + ms.map((m, i) => { const bh = Math.max(m.count ? 3 : 0, 104 * Math.sqrt(m.count / max)); return bar(PAD + i * bw + 6, 250 - bh, bw - 12, bh, m === best ? T.a : T.dim) + t(PAD + i * bw + bw / 2, 273, 11, 'JFMAMJJASOND'[m.m - 1], { f: m === best ? T.ink : T.sub, a: 'middle' }); }).join('');
    } },
  { id: 'rhythm', name: ['Daily rhythm', '1日のリズム'], note: ['Which hours you really work.', '本当に動いている時間帯。'],
    draw(c) {
      const { D, T, L, t, bar, title, w } = c; if (!D.acts) return title(L('Daily rhythm', '1日のリズム')) + empty(c);
      const max = Math.max(...D.hours), bw = (w - PAD * 2) / 24, peak = `${String(D.peak).padStart(2, '0')}:00`;
      return title(L('Daily rhythm', '1日のリズム')) + t(PAD, 110, 44, peak, { font: T.fd }) + t(PAD + width(peak, 44, T.fd) + 12, 110, 13, L('is the busiest hour', 'がいちばん動く時間'), { f: T.sub }) + t(w - PAD, 110, 13, L(`night ${pct(D.night)} · weekend ${pct(D.weekend)}`, `深夜 ${pct(D.night)} · 土日 ${pct(D.weekend)}`), { f: T.sub, a: 'end' })
        + D.hours.map((v, i) => { const bh = Math.max(v ? 3 : 0, 100 * Math.sqrt(v / max)); return bar(PAD + i * bw + 3, 250 - bh, bw - 6, bh, i === D.peak ? T.a : T.dim) + (i % 6 ? '' : t(PAD + i * bw + 3, 273, 11, String(i).padStart(2, '0'), { f: T.sub })); }).join('');
    } },
  { id: 'langs', name: ['Languages', '使っている言語'], note: ['By the size of the code, across your public work.', '公開しているコードの量で。'],
    draw(c) { const { D, L, title } = c; return title(L('Languages', '使っている言語')) + (D.mix.length ? shares(c, top(D.mix, 5, L('Other', 'その他'))) : empty(c)); } },
  { id: 'focus', name: ['Where the work went', '力の入れ先'], note: ['Your last thirty days, project by project.', 'この30日を、プロジェクトごとに。'],
    draw(c) {
      const { D, T, L, t, bar, title, w } = c, since = Date.parse(D.now) - 30 * DAY, by = {}; for (const q of D.commits) if (Date.parse(q.at) >= since) by[q.repo] = (by[q.repo] ?? 0) + 1;
      const rows = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5), head = title(L('Where the work went · 30 days', 'この30日の力の入れ先')); if (!rows.length) return head + empty(c);
      return head + rows.map(([n, v], i) => { const y = 88 + i * 40; return t(PAD, y + 14, 15, n, { max: 176 }) + bar(PAD + 190, y + 1, Math.max(4, ((w - PAD * 2 - 250) * v) / rows[0][1]), 16, T.pal[i % T.pal.length]) + t(w - PAD, y + 14, 14, v >= 60 ? '60+' : v, { f: T.sub, a: 'end' }); }).join('');
    } },
  { id: 'projects', name: ['Active projects', '動いているプロジェクト'], note: ['What moved lately, with eight weeks of pulse.', '最近動いたものと、8週間の脈。'],
    draw(c) {
      const { D, T, L, t, title, w } = c, rows = mine(D).slice(0, 5), head = title(L('Active projects', '動いているプロジェクト')); if (!rows.length) return head + empty(c);
      return head + rows.map((r, i) => { const y = 100 + i * 40; return dot(PAD + 6, y - 5, 5, T.pal[i % T.pal.length]) + t(PAD + 20, y, 15, r.name, { max: 200 }) + t(PAD + 232, y, 12, r.lang ?? '', { f: T.sub, max: 96 }) + spark(weekly(D, r.name, 8), 372, y - 16, 96, 16, T) + t(w - PAD, y, 12, ago(r.pushed, D.now, L), { f: T.sub, a: 'end' }); }).join('');
    } },
  { id: 'lifespan', name: ['Project lifespans', 'プロジェクトの寿命'], note: ['From the first commit to the latest push.', '生まれた日から、最後に動いた日まで。'],
    draw(c) {
      const { D, T, L, t, bar, title, w } = c, rows = mine(D).slice(0, 7).sort((a, b) => (a.created < b.created ? -1 : 1)), head = title(L('Project lifespans', 'プロジェクトの寿命')); if (!rows.length) return head + empty(c);
      const t1 = Date.parse(D.now), t0 = Math.min(...rows.map((r) => Date.parse(r.created)), t1 - 90 * DAY), x0 = PAD + 160, sw = w - PAD - x0, X = (ms) => x0 + (sw * (ms - t0)) / (t1 - t0), y0 = new Date(t0).getUTCFullYear() + 1, y1 = new Date(t1).getUTCFullYear(), step = Math.max(1, Math.ceil((y1 - y0 + 1) / 5)); let axis = '';
      for (let y = y0; y <= y1; y += step) { const x = X(Date.UTC(y, 0, 1)); axis += box(x, 76, 1, 190, T.line) + t(x + 4, 280, 10.5, y, { f: T.sub }); }
      return head + axis + rows.map((r, i) => { const y = 82 + i * 26, a = X(Date.parse(r.created)), b = X(Date.parse(r.pushed)); return t(PAD, y + 11, 12.5, r.name, { max: 150 }) + bar(a, y + 2, Math.max(5, b - a), 11, r.idle < 30 ? T.a : r.idle < 365 ? T.b : T.dim); }).join('');
    } },
  { id: 'streak', name: ['Streak', '連続記録'], note: ['Today’s run, your longest, and the last thirty days.', '今の連続、最長、そして直近30日。'],
    draw({ D, T, L, t, bar, title, w }) {
      const n = String(D.streak), last = D.days.slice(-30), max = Math.max(1, ...last.map((d) => d.count)), cw = (w - PAD * 2 - 29 * 4) / 30, rows = [[L('longest run', '最長の連続'), L(`${D.longest} days`, `${D.longest}日`)], [L('active days', '動いた日'), `${D.active} / ${D.days.length}`], [L('longest rest', '最長の休み'), L(`${D.silence} days`, `${D.silence}日`)]];
      return title(L('Streak', '連続記録')) + t(PAD, 150, 78, n, { font: T.fd, f: T.id === 'paper' || T.id === 'sumi' ? T.b : T.a }) + t(PAD + width(n, 78, T.fd) + 12, 150, 16, L('day streak', '日連続'), { f: T.sub })
        + rows.map(([l, v], i) => t(366, 96 + i * 52, 11.5, l, { f: T.sub, up: true }) + t(366, 120 + i * 52, 19, v, { max: 200 })).join('') + last.map((d, i) => `<g opacity="${d.count ? N(0.4 + (0.6 * d.count) / max) : 1}">${bar(PAD + i * (cw + 4), 258, cw, 14, d.count ? T.a : T.dim)}</g>`).join('');
    } },
  { id: 'habits', name: ['Commit habits', 'コミットの中身'], note: ['What your commit messages say you do all day.', 'コミットメッセージから見える、毎日の中身。'],
    draw(c) {
      const { D, T, L, t, title } = c, head = title(L('Commit habits', 'コミットの中身')); if (!D.messages.length) return head + empty(c);
      const by = {}; for (const m of D.messages) { const k = KINDS.find((q) => q[2].test(m)); const n = k ? L(k[0], k[1]) : L('Other', 'その他'); by[n] = (by[n] ?? 0) + 1; }
      return head + shares(c, top(Object.entries(by), 5, L('Other', 'その他'))) + t(PAD, 276, 11.5, L(`from your last ${D.messages.length} public commit messages`, `直近${D.messages.length}件の公開コミットメッセージより`), { f: T.sub });
    } },
  { id: 'radar', name: ['Shape of the year', '1年のかたち'], note: ['Five honest scores out of 100.', '100点満点の、正直な5つの点数。'],
    draw({ D, T, L, t, bar, title, w }) {
      const s = scores(D), cx = 170, cy = 174, R = 92, pt = (i, k) => [cx + Math.sin((i * 2 * Math.PI) / 5) * R * k, cy - Math.cos((i * 2 * Math.PI) / 5) * R * k], ring = (k) => 'M' + s.map((_, i) => pt(i, k).map(N).join(' ')).join('L') + 'Z';
      return title(L('Shape of the year', '1年のかたち')) + [0.34, 0.67, 1].map((k) => path(ring(k), 'none', T.line, 1.2)).join('') + s.map((_, i) => path(`M${cx} ${cy}L${pt(i, 1).map(N).join(' ')}`, 'none', T.line, 1.2)).join('')
        + path('M' + s.map((q, i) => pt(i, Math.max(0.04, q[2] / 100)).map(N).join(' ')).join('L') + 'Z', T.a, T.a, 2.2, 'fill-opacity=".22" stroke-linejoin="round"') + s.map((q, i) => dot(...pt(i, Math.max(0.04, q[2] / 100)), 3.6, T.a) + t(...pt(i, 1.17).map((v, j) => v + (j ? 4 : 0)), 11, i + 1, { f: T.sub, a: 'middle' })).join('')
        + s.map((q, i) => { const y = 96 + i * 37; return t(340, y, 12.5, `${i + 1}  ${L(q[0], q[1])}`, { f: T.sub }) + t(w - PAD, y, 13, q[2], { a: 'end' }) + box(340, y + 8, w - PAD - 340, 6, T.dim, 0) + bar(340, y + 8, Math.max(2, ((w - PAD - 340) * q[2]) / 100), 6, T.a); }).join('');
    } },
  { id: 'spotlight', name: ['Spotlight', 'いちばん熱いプロジェクト'], note: ['A close look at the project you worked on most this month.', 'この1か月でいちばん手を入れたプロジェクトを、近くから。'],
    draw(c) {
      const { D, T, L, t, bar, title, w } = c, since = Date.parse(D.now) - 30 * DAY, heat = (q) => D.commits.filter((k) => k.repo === q.name && Date.parse(k.at) >= since).length, r = mine(D).map((q) => [q, heat(q)]).sort((a, b) => b[1] - a[1])[0]?.[0], head = title(L('Spotlight', 'いちばん熱いプロジェクト')); if (!r) return head + empty(c);
      const facts = [[span((Date.parse(D.now) - Date.parse(r.created)) / DAY, L), L('old', '経過')], [r.commits != null ? fmt(r.commits) : `${D.commits.filter((q) => q.repo === r.name).length}+`, L('commits', 'コミット')], [fmt(r.stars), L('stars', 'スター')], [ago(r.pushed, D.now, L), L('last push', '最後のプッシュ')]], mix = r.langs?.length ? top(r.langs, 3) : r.lang ? [[r.lang, 1]] : []; let x = PAD;
      return head + t(PAD, 106, 32, r.name, { font: T.fd, max: w - PAD * 2 }) + (r.desc ? t(PAD, 132, 12.5, r.desc, { f: T.sub, max: w - PAD * 2 }) : '') + facts.map(([v, l], i) => t(PAD + i * 136, 184, 21, v, { max: 124 }) + t(PAD + i * 136, 204, 11, l, { f: T.sub, up: true })).join('')
        + mix.map(([, v], i) => { const s = (w - PAD * 2) * v, o = bar(x, 228, Math.max(1, s - 3), 10, T.pal[i % T.pal.length]); x += s; return o; }).join('') + mix.slice(0, 3).map(([n, v], i) => dot(PAD + 6 + i * 180, 265, 5, T.pal[i % T.pal.length]) + t(PAD + 18 + i * 180, 270, 12, `${n} ${pct(v)}`, { f: T.sub, max: 150 })).join('');
    } },
  { id: 'shipped', name: ['Lineup', 'ラインナップ'], note: ['What is live and what is still being built. Written by you, or read from your repositories.', '公開中のものと、まだ作っているもの。自分で書くか、リポジトリから自動で。'],
    draw(c) {
      const { D, T, L, t, title, w } = c, list = (D.metro?.lines?.flatMap((l) => l.stations ?? []) ?? mine(D).map((r) => ({ name: r.name, status: r.archived ? 'closed' : r.idle < 30 ? 'open' : r.idle < 365 ? 'slow' : 'closed' }))).slice(0, 10), head = title(L('Lineup', 'ラインナップ')), col = (w - PAD * 2) / 2; if (!list.length) return head + empty(c);
      const live = D.metro ? 'open' : null, S = (s) => (STATUS[s] ?? STATUS.building);
      return head + list.map((q, i) => { const x = PAD + (i % 2) * col, y = 96 + Math.floor(i / 2) * 40, [k, en, ja] = !live && q.status === 'open' ? ['a', 'ACTIVE', '活動中'] : S(q.status), col2 = k === 'a' && (T.id === 'paper' || T.id === 'sumi') ? T.b : T[k] === T.dim ? T.sub : T[k]; return dot(x + 6, y - 5, 5, col2) + t(x + 20, y, 14.5, q.name, { max: col - 118 }) + t(x + col - 16, y - 1, L(10, 11.5), L(en, ja), { f: col2, a: 'end' }); }).join('');
    } },
  { id: 'now', name: ['Latest commit', '最新のコミット'], note: ['The last thing you pushed, in your own words.', '最後にプッシュしたものを、自分の言葉で。'],
    draw(c) {
      const { D, T, L, t, title, w, p } = c, head = title(L('Latest commit', '最新のコミット')); if (!D.commit) return head + empty(c);
      p.css += '.pl{animation:pl 1.8s ease-in-out infinite}@keyframes pl{50%{opacity:.2}}'; const lines = wrap(D.commit.message, w - PAD * 2, 25, T.fb, 3);
      return head + lines.map((s, i) => t(PAD, 112 + i * 36, 25, s, { max: w - PAD * 2 })).join('') + dot(PAD + 6, 249, 5, T.id === 'paper' || T.id === 'sumi' ? T.b : T.a, 'class="pl"') + t(PAD + 20, 254, 13.5, `${D.commit.repo} · ${ago(D.commit.at, D.now, L)}`, { f: T.sub, max: w - PAD * 2 - 20 });
    } },
];

/** One card in one style. */
export function drawCard(card, style, D, L, opt = {}) {
  const T = STYLES.find((s) => s.id === style), C = CARDS.find((q) => q.id === card); if (!T || !C) throw new Error(`there is no card "${card}" in style "${style}"`);
  const w = C.w ?? W, h = C.h ?? H, p = new Pic('k'), r = rng(style + card + D.user); p.defs = T.defs ?? '';
  const t = (x, y, size, s, o = {}) => { s = String(s); if (o.up && T.up) s = s.toUpperCase(); return p.t(x, y, size, s, { f: o.f ?? T.ink, font: JP.test(s) ? T.fj ?? 'sans' : o.font ?? T.fb, a: o.a, max: o.max, ls: o.ls ?? 0 }); };
  const c = { p, T, L, D, t, w, h, r, opt, bar: (x, y, bw, bh, col) => (bw > 0.2 && bh > 0.2 ? T.bar(x, y, bw, bh, col ?? T.a) : '') };
  c.title = (s) => T.mark(PAD, 50, T) + t(PAD + (T.mx ?? 16), 50, 13.5, s, { f: T.sub, font: T.fd, ls: T.up ? 1.4 : 0.3, up: true, max: w - PAD * 2 - 220 }) + (C.nouser ? '' : t(w - PAD - (T.ux ?? 0), 50, 12, '@' + D.user, { f: T.sub, a: 'end', max: 180 }));
  const back = `<rect width="${w}" height="${h}" fill="${T.bg}"/>` + T.deco(w, h, r, c);
  return p.done(back + C.draw(c), `${L(C.name[0], C.name[1])}: ${D.user}`, { w, h, r: T.r });
}
/** "all", "none", or a list such as "neon, kawaii". Unknown names are an error, so a typo does not pass quietly. */
export function pickStyles(want = 'all') {
  const names = String(want).toLowerCase().split(/[\s,]+/).filter(Boolean); if (!names.length || names.includes('all')) return STYLES.map((s) => s.id); if (names.includes('none')) return [];
  const bad = names.filter((n) => !STYLES.some((s) => s.id === n)); if (bad.length) throw new Error(`unknown style "${bad[0]}". Choose from: ${STYLES.map((s) => s.id).join(', ')}`); return [...new Set(names)];
}
/** Every card in every chosen style, with a page that shows them all. */
export function cards(D, L, styles, opt = {}) {
  const out = {}; if (!styles.length) return out;
  for (const s of styles) for (const c of CARDS) out[`cards/${s}/${c.id}.svg`] = drawCard(c.id, s, D, L, opt);
  const row = (s, list) => `<p>${list.map((c) => `<img src="${s}/${c.id}.svg" width="49%" alt="${L(c.name[0], c.name[1])}">`).join(' ')}</p>`, rest = CARDS.filter((c) => c.id !== 'hero');
  out['cards/README.md'] = `# ${L('Cards', 'カード')}\n\n${L('The same real numbers in every style. Use any picture by its path, such as', '同じ本物の数字を、いろいろな路線で。好きな絵をパスで貼れます。例：')} \`cards/neon/year.svg\`\n\n` + styles.map((id) => { const T = STYLES.find((s) => s.id === id); return `## ${L(T.name[0], T.name[1])} \`${id}\`\n\n${L(T.note[0], T.note[1])}\n\n![](${id}/hero.svg)\n\n${Array.from({ length: Math.ceil(rest.length / 2) }, (_, i) => row(id, rest.slice(i * 2, i * 2 + 2))).join('\n')}\n`; }).join('\n');
  return out;
}
