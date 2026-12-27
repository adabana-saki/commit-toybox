import { Pic, N, times, box, dot, path, rng, pick, width, fit, MORSE } from '../draw.mjs';
import { creature, colorOf, creatureName, COLOR } from '../creature.mjs';
import { RISKY, LAZY } from '../data.mjs';

const EN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const num = (v) => v.toLocaleString('en-US');
const moon = (m, L) => L(EN[m], m + '月');
const ago = (d, L) => (d === 0 ? L('today', '今日') : d === 1 ? L('yesterday', '昨日') : d < 60 ? L(`${d} days ago`, `${d}日前`) : d < 730 ? L(`${Math.round(d / 30)} months ago`, `${Math.round(d / 30)}か月前`) : L(`${Math.floor(d / 365)} years ago`, `${Math.floor(d / 365)}年前`));
const since = (iso, now) => Math.max(0, Math.floor((Date.parse(now) - Date.parse(iso)) / 864e5));
const lastWork = (D) => { for (let i = D.days.length - 1; i >= 0; i--) if (D.days[i].count) return D.days.length - 1 - i; return 999; };
const dayText = (d, L) => L(`${EN[+d.slice(5, 7)]} ${+d.slice(8, 10)}`, `${+d.slice(5, 7)}月${+d.slice(8, 10)}日`);
const star5 = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${N(x + Math.cos(a) * q)} ${N(y + Math.sin(a) * q)}`; } return d + 'Z'; };

/* ---------- 1. trading cards ---------- */
const RANK = [['UR', 10000], ['SSR', 4000], ['SR', 1500], ['R', 400], ['N', 0]], STAR = [['UR', 5000], ['SSR', 500], ['SR', 50], ['R', 5], ['N', 0]];
const FRAME = { N: '#5d7f6b', R: '#3a6ea5', SR: '#8a4fb0', SSR: 'url(#holo)', UR: 'url(#holo)' };
export function element(D) {
  if (D.night > 0.3) return ['moon', 'Moon', '月', '#2a2f63'];
  if (D.silence >= 60 && D.total >= 300) return ['volcano', 'Volcano', '火山', '#7a2f2a'];
  if (D.longest >= 60) return ['clock', 'Metronome', '時計', '#24565c'];
  if (D.weekend > 0.42) return ['sun', 'Holiday', '休日', '#b36a1e'];
  if (D.langs.length >= 6) return ['ink', 'Many tongues', '多言語', '#4c3a72'];
  if (D.total < 60) return ['seed', 'Seed', '種', '#3f6b3b'];
  return ['leaf', 'Garden', '庭', '#2e6650'];
}
const card = {
  id: 'card', name: ['Trading cards', '開発者トレカ'], note: ['You and your two latest projects, each with a creature of its own.', '自分と最近のプロジェクトが、それぞれの生き物を連れたカードになります。'],
  draw(D, L) {
    const p = new Pic('c'); p.defs = '<linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset=".3" stop-color="#ff8fb3"/><stop offset=".6" stop-color="#8fd0ff"/><stop offset="1" stop-color="#b6ffcf"/></linearGradient><linearGradient id="shine"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="one"><rect width="312" height="456" rx="18"/></clipPath><clipPath id="art"><rect x="24" y="62" width="264" height="176" rx="4"/></clipPath>';
    p.css = '.bob{animation:bob 2.6s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(2px)}to{transform:translateY(-6px)}}.sh{animation:sh 6s ease-in-out infinite}@keyframes sh{0%,55%{transform:translateX(-420px)}85%,100%{transform:translateX(520px)}}';
    let s = box(0, 0, 1000, 500, '#10131f') + times(12, (i) => path(`M${i * 100 - 100} 500L${i * 100 + 200} 0`, 'none', '#1a1f33', 22));
    const art = (seed, color, bg, mood, d) => { const r = rng('bg' + seed); return `<g clip-path="url(#art)">${box(24, 62, 264, 176, bg)}${dot(156, 150, 96, '#ffffff', 'opacity=".1"')}${times(12, () => dot(r(30, 284), r(68, 170), r(1, 2.6), '#fff', 'opacity=".55"'))}<ellipse cx="156" cy="240" rx="190" ry="34" fill="#000" opacity=".25"/><g transform="translate(156 146) scale(.84)"><g class="bob" style="animation-delay:-${d}s">${creature(seed, { color, mood })}</g></g></g>`; };
    const one = (x, rot, rank, title, sub, pic, a, b, moves, foot, i) => `<g transform="translate(${x} 22) rotate(${rot} 156 228)">${box(0, 0, 312, 456, FRAME[rank], 18)}${box(12, 12, 288, 432, '#f8f4ea', 10)}${p.t(26, 47, 23, title, { f: '#1b1f2a', max: 190 })}${p.t(286, 48, 22, rank, { f: '#c9371f', font: 'bold', a: 'end' })}${pic}${box(24, 246, 128, 32, '#d8432e', 5)}${box(160, 246, 128, 32, '#2f6fb5', 5)}${p.t(88, 269, 18, `${L('ATK', '攻')} ${a}`, { a: 'middle', max: 118 })}${p.t(224, 269, 18, `${L('DEF', '守')} ${b}`, { a: 'middle', max: 118 })}${moves.map(([t, u, v], j) => p.t(26, 306 + j * 54, 19, t, { f: '#1b1f2a', max: 186 }) + p.t(286, 306 + j * 54, 20, v, { f: '#1b1f2a', a: 'end', font: 'bold' }) + p.t(26, 327 + j * 54, 14.5, u, { f: '#555c6b', max: 260 })).join('')}${p.t(26, 408, 13, sub, { f: '#555c6b', max: 260 })}${p.t(26, 430, 13, foot, { f: '#8a8f9b', max: 260 })}${rank === 'SSR' || rank === 'UR' ? `<g clip-path="url(#one)"><rect class="sh" x="-60" y="-60" width="110" height="600" fill="url(#shine)" transform="skewX(-18)"/></g>` : ''}</g>`;
    const [, en, ja, bg] = element(D), rank = RANK.find(([, v]) => D.total >= v)[0], bm = +D.best.date.slice(5, 7), y = D.today.slice(0, 4);
    const second = D.silence >= 21 ? [L('Long silence', '長い沈黙'), L(`Rests ${D.silence} days, then comes back`, `${D.silence}日休んで、戻ってくる`), '??'] : D.longest >= 7 ? [L('Unbroken chain', '途切れぬ鎖'), L(`${D.longest} days in a row`, `${D.longest}日連続で動き続ける`), D.longest] : [L('Quiet step', 'しのび足'), L('Nobody saw it coming', 'だれにも気づかれない'), 5];
    const mood = lastWork(D) > 6 ? 'sleepy' : D.best.count >= 60 ? 'wild' : 'calm';
    const side = [...D.repos].filter((r) => r.name.toLowerCase() !== D.user.toLowerCase()).slice(0, 2);
    side.forEach((r, i) => {
      const rk = STAR.find(([, v]) => r.stars >= v)[0], col = colorOf(r.lang, r.name), age = since(r.created, D.now);
      s += one(i ? 674 : 14, i ? 3.5 : -3.5, rk, r.name, creatureName(r.name), art(r.name, col, ['#23304f', '#3b2b4f'][i], r.idle > 90 ? 'sleepy' : r.idle < 3 ? 'wild' : 'calm', 1 + i), num(r.stars), age, [[r.lang ? L(`${r.lang} slam`, `${r.lang}アタック`) : L('Plain words', '言葉の力'), L(`Last push ${ago(r.idle, L)}`, `最後のプッシュは${ago(r.idle, L)}`), 20 + Math.min(90, Math.round(Math.log2((r.size || 1) + 1) * 7))], [r.idle < 14 ? L('Wide awake', '覚醒中') : L('Nap', 'ひとやすみ'), r.idle < 14 ? L('Takes another turn', 'もう一度行動できる') : L('Sleeps until the next push', '次のプッシュまで眠る'), r.idle < 14 ? 60 : '-']], L('ATK stars, DEF age in days', '攻：スター　守：生まれてからの日数'));
    });
    s += one(344, 0, rank, D.user, `${creatureName(D.user)}  ${L(en + ' type', ja + 'タイプ')}`, art(D.user, colorOf(D.langs[0], D.user), bg, mood, 0), num(D.total), D.longest, [[L(`${FULL[bm]} frenzy`, `${bm}月の大暴れ`), L(`${num(D.best.count)} contributions in one day`, `1日で${num(D.best.count)}コミットを放つ`), num(D.best.count)], second], L(`ATK contributions, DEF longest streak  ${y}`, `攻：年間コミット　守：最長連続日数　${y}`));
    return p.done(s, L(`${D.user} as a trading card, rank ${rank}`, `${D.user}のトレカ、ランク${rank}`));
  },
};

/* ---------- 2. weather ---------- */
const weather = {
  id: 'weather', name: ['Commit weather', 'コミット天気図'], note: ['The past week as a weather chart, with an outlook for tomorrow.', '活動量を気圧と前線で表す天気図。明日の予報付き。'],
  draw(D, L) {
    const p = new Pic('w'), ink = '#29435c', wk = D.days.slice(-7), sum = (a) => a.reduce((x, d) => x + d.count, 0), now = sum(wk), before = sum(D.days.slice(-14, -7)), max = Math.max(1, ...wk.map((d) => d.count)); let s = box(0, 0, 1000, 500, '#e4eef2');
    const lead = new Date(D.days[0].date + 'T00:00:00Z').getUTCDay(), col = (i) => Math.floor((i + lead) / 7), at = (i) => [44 + col(i) * 12.4, 176 + ((i + lead) % 7) * 21 + 14 * Math.sin(col(i) / 5)], hi = D.best.count || 1;
    D.days.forEach((d, i) => { const [x, y] = at(i), q = Math.log(d.count + 1) / Math.log(hi + 1); s += box(x, y, 10.6, 18, d.count ? (q > 0.75 ? '#6e9a55' : q > 0.45 ? '#93b577' : '#b4cb98') : '#d5dfc4', 2); });
    const iso = (cx, cy, k, a) => times(k, (i) => { const r = 34 + i * 27; let d = ''; for (let t = 0; t <= 360; t += 12) { const q = (t * Math.PI) / 180, R = r * (1 + 0.1 * Math.sin(q * 2 + a) + 0.05 * Math.sin(q * 3 + i)); d += `${t ? 'L' : 'M'}${N(cx + Math.cos(q) * R * 1.35)} ${N(cy + Math.sin(q) * R)}`; } return path(d + 'Z', 'none', ink, i % 3 ? 1 : 2.2, 'opacity=".55"'); });
    const li = D.days.indexOf(D.best); let qi = 0, qs = 1e9; for (let i = 14; i < D.days.length - 14; i++) { const v = sum(D.days.slice(i - 14, i + 15)); if (v < qs) { qs = v; qi = i; } }
    const lx = Math.min(600, Math.max(90, at(li)[0])), hx0 = Math.min(600, Math.max(90, at(qi)[0])), hx = Math.abs(hx0 - lx) < 190 ? (lx > 350 ? lx - 240 : lx + 240) : hx0;
    p.css = '.iso{animation:iso 9s ease-in-out infinite alternate}@keyframes iso{from{transform:translate(-7px,3px)}to{transform:translate(8px,-3px)}}';
    s += `<g class="iso">${iso(lx, 236, 6, 1)}</g><g class="iso" style="animation-delay:-5s">${iso(hx, 262, 5, 3)}</g>`;
    const f = (t) => [lx + 78 + t * 50 - 190 * t * t, 240 + t * 246]; let d = `M${N(f(0)[0])} 240`, tri = ''; for (let t = 0.05; t <= 1; t += 0.05) d += `L${f(t).map(N).join(' ')}`;
    const cold = now >= before; for (let t = 0.1; t < 1; t += 0.14) { const [x, y] = f(t), [u, v] = f(t + 0.07); tri += cold ? path(`M${N(x)} ${N(y)}L${N((x + u) / 2 - 22)} ${N((y + v) / 2 + 2)}L${N(u)} ${N(v)}Z`, '#1f5fb8') : dot((x + u) / 2 + 3, (y + v) / 2, 9, '#c4332b'); }
    s += path(d, 'none', cold ? '#1f5fb8' : '#c4332b', 5) + tri;
    s += p.t(lx, 250, 46, L('LOW', '低'), { f: '#c4332b', font: 'bold', a: 'middle' }) + p.t(hx, 276, 46, L('HIGH', '高'), { f: '#1f5fb8', font: 'bold', a: 'middle' }) + p.t(lx, 278, 17, L(`${num(D.best.count)} on ${dayText(D.best.date, L)}`, `${dayText(D.best.date, L)}に${num(D.best.count)}`), { f: ink, a: 'middle' }) + p.t(hx, 304, 17, L('Clear and calm', '長い晴れ間'), { f: ink, a: 'middle' });
    s += box(0, 0, 1000, 84, ink) + p.t(32, 55, 32, L('Commit weather', 'コミット天気図'), { font: 'bold' }) + p.t(966, 53, 20, L(`Issued ${dayText(D.today, L)}`, `${dayText(D.today, L)} 発表`), { a: 'end' });
    s += box(712, 104, 264, 372, '#fff', 6) + p.t(734, 141, 20, L('The past week', 'この1週間'), { f: ink });
    wk.forEach((q, i) => { const y = 176 + i * 31, c = q.count; s += p.t(734, y, 17, L(`${EN[+q.date.slice(5, 7)]} ${+q.date.slice(8)}`, `${+q.date.slice(8)}日`), { f: ink }) + (c > 0.6 * max && c > 8 ? path(`M817 ${y - 18}l-9 13h8l-4 11 13-16h-8l5-8Z`, '#e8a800') : c ? path(`M815 ${y - 18}q-12 16 0 19q12-3 0-19Z`, '#2f7fd0') : dot(815, y - 7, 7.5, '#f08a24')) + box(836, y - 14, Math.max(2, (c / max) * 72), 13, c ? '#6e9a55' : '#dfe5dc', 2) + p.t(962, y, 17, num(c), { f: ink, a: 'end' }); });
    const fore = now === 0 ? L(['Clear skies.', 'No commits in sight.'], ['快晴。', 'コミットの気配はありません。']) : now > before * 1.5 ? L(['A big front is moving in.', 'Local force pushes likely.'], ['大型コミット前線が接近中。', 'ところにより force push']) : now < before * 0.6 ? L(['The storm is passing.', 'Drying up by the weekend.'], ['嵐は過ぎつつあります。', '週末にかけて回復へ。']) : L(['Steady rain continues.', 'Take a jacket and coffee.'], ['しとしと降り続きます。', '上着とコーヒーをお忘れなく']);
    return p.done(s + p.t(734, 425, 17, fore[0], { f: ink, max: 226 }) + p.t(734, 451, 17, fore[1], { f: ink, max: 226 }), L(`Commit weather for ${D.user}: ${now} contributions this week`, `${D.user}のコミット天気図、今週${now}件`));
  },
};

/* ---------- 3. city ---------- */
const city = {
  id: 'city', name: ['Night city', '夜の街'], note: ['Each repository is a building. The more recent the work, the more windows are lit.', 'リポジトリが1棟のビル。最近触ったほど灯りがつきます。'],
  draw(D, L) {
    const p = new Pic('n'), r = rng('city' + D.user), list = D.repos.slice(0, 6); p.defs = '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1330"/><stop offset="1" stop-color="#5a3a6e"/></linearGradient>';
    p.css = '.fl{animation:fl 7s steps(1) infinite}@keyframes fl{0%,62%{opacity:1}63%,88%{opacity:.12}89%,100%{opacity:1}}.car{animation:car 11s linear infinite}@keyframes car{from{transform:translateX(-90px)}to{transform:translateX(1090px)}}.red{animation:red 2s steps(1) infinite}@keyframes red{50%{opacity:.15}}';
    let s = box(0, 0, 1000, 500, 'url(#sky)') + times(60, () => dot(r(0, 1000), r(0, 220), r(0.6, 1.6), '#fff', `opacity="${N(r(0.3, 0.9))}"`)) + dot(900, 74, 30, '#f6e7c1');
    for (let x = -10; x < 1000;) { const w = r(40, 80), h = r(80, 220); s += box(x, 440 - h, w, h, '#1b1c42'); x += w + r(0, 6); }
    const k = list.length, gap = 24, W = k ? Math.min(190, (930 - gap * (k - 1)) / k) : 0, x0 = 500 - (k * W + (k - 1) * gap) / 2, body = ['#22264f', '#2a2050', '#1d2b4d', '#2c2447', '#1c3148', '#33244a'], neon = ['#ff5d8f', '#4fe0d0', '#ffc93c', '#8be36b', '#8fb8ff', '#ff9d5c'];
    list.forEach((q, i) => {
      const h = 150 + Math.min(200, Math.log2((q.size || 1) + 2) * 13), x = x0 + i * (W + gap), y = 440 - h, lit = q.idle < 7 ? 0.74 : q.idle < 30 ? 0.45 : q.idle < 180 ? 0.18 : 0.04, cols = Math.floor((W - 18) / 22), rows = Math.floor((h - 72) / 24), mx = (W - cols * 22 + 9) / 2;
      s += box(x, y, W, h, body[i]) + box(x - 5, y - 8, W + 10, 9, body[i]) + (i % 2 ? path(`M${N(x + W / 2)} ${N(y - 8)}v-46`, 'none', body[i], 5) + dot(x + W / 2, y - 56, 4, '#ff4b4b', 'class="red"') : box(x + 16, y - 34, 34, 28, body[i]));
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const on = r() < lit; s += box(x + mx + a * 22, y + 56 + b * 24, 13, 15, on ? pick(r, ['#ffd97a', '#ffe9b0', '#ffc25c']) : '#0e1026', 1, on && r() < 0.12 ? `class="fl" style="animation-delay:-${N(r(0, 7))}s"` : ''); }
      s += box(x + 6, y + 14, W - 12, 31, '#0b0c1e', 4, `stroke="${neon[i]}" stroke-width="2"`) + p.t(x + W / 2, y + 36, 16.5, q.name, { f: neon[i], a: 'middle', max: W - 24 });
    });
    s += box(0, 440, 1000, 60, '#0a0b1a') + times(14, (i) => box(20 + i * 74, 468, 38, 4, '#4a4a6a')) + `<g class="car">${box(0, 474, 46, 13, '#d8432e', 5)}${box(10, 465, 24, 11, '#f7a79c', 4)}${path('M46 480l70-7v18z', '#ffe9b0', null, 0, 'opacity=".35"')}</g>`;
    if (!k) s += p.t(500, 250, 26, L('No public buildings yet', '公開のビルはまだありません'), { a: 'middle' });
    return p.done(s, L(`${D.user}'s repositories as a city at night: ${list.map((q) => q.name).join(', ')}`, `${D.user}のリポジトリの夜の街：${list.map((q) => q.name).join('、')}`));
  },
};

/* ---------- 4. strata ---------- */
const strata = {
  id: 'strata', name: ['The dig', '地層の断面図'], note: ['Twelve months of work laid down as rock, newest on top.', '12か月の活動が地層になります。新しい月ほど上です。'],
  draw(D, L) {
    const p = new Pic('s'), r = rng('dig' + D.user), M = [...D.months].reverse().slice(0, 12), pow = M.map((m) => Math.pow(m.count, 0.42)), sum = pow.reduce((a, b) => a + b, 0) || 1, spare = 404 - M.length * 23;
    const C = ['#7a5a3a', '#9b7447', '#b98a4e', '#c9a56a', '#a7825b', '#86684f', '#946f45', '#b48f5f', '#7f6149', '#a07a50', '#8b6c52', '#64503f'], wave = (y, k) => { let d = ''; for (let x = 0; x <= 1000; x += 25) d += `L${x} ${N(y + 5 * Math.sin(x / 90 + k) + 3 * Math.sin(x / 37 + k * 2))}`; return d; };
    let s = box(0, 0, 1000, 96, '#bfe0ea') + dot(905, 45, 26, '#fff4c9'), y = 94; const at = [];
    M.forEach((m, i) => { const h = 23 + (pow[i] / sum) * spare; s += path(`M0 500${wave(y, i)}L1000 500Z`, C[i % 12]) + times(Math.min(46, Math.round(h / 2.6)), () => { const px = r(0, 1000), py = y + r(8, h); return r() < 0.5 ? dot(px, py, r(1, 3), '#000', 'opacity=".16"') : box(px, py, r(8, 24), 2, '#fff', 1, 'opacity=".13"'); }); at.push([y, h, m]); y += h; });
    s += path(`M0 108${wave(90, 0)}L1000 108Z`, '#5d9a4a') + times(120, (i) => path(`M${N(i * 8.4)} ${N(93 + 5 * Math.sin((i * 8.4) / 90))}l${N(r(-3, 3))} -${N(r(6, 14))}`, 'none', '#4b8a3b', 2));
    at.forEach(([a, h, m]) => { s += p.t(958, a + h / 2 + 9, 17, num(m.count), { a: 'end', f: '#fff8ea' }) + p.t(872, a + h / 2 + 9, 17, moon(m.m, L), { a: 'end', f: '#fff8ea' }); });
    const deep = at.at(-1), zero = at.find(([, , m]) => !m.count), big = at.reduce((a, b) => (b[2].count > a[2].count ? b : a)); let d = ''; for (let t = 0; t < 15; t += 0.3) { const R = 3 + t * 2.3; d += `${t ? 'L' : 'M'}${N(330 + Math.cos(t) * R)} ${N(Math.min(446, deep[0] - 6) + Math.sin(t) * R)}`; }
    s += path(d, 'none', '#f3e3bf', 6, 'stroke-linecap="round"') + p.t(384, Math.min(452, deep[0]), 16, L(`Ammonite, late ${FULL[deep[2].m]}`, `アンモナイト（${deep[2].m}月後期）`), { f: '#fff8ea' });
    if (zero) { const yy = zero[0] + zero[1] / 2 + 5; s += `<g transform="translate(560 ${N(yy)}) rotate(-6) scale(.72)">${box(-46, -7, 92, 14, '#f3e3bf', 4)}${[[-48, -8], [-48, 8], [48, -8], [48, 8]].map(([a, b]) => dot(a, b, 10, '#f3e3bf')).join('')}</g>` + p.t(610, yy + 6, 16, L('Bone of an abandoned feature', '途中でやめた機能の骨'), { f: '#fff8ea', max: 215 }); }
    s += `<g transform="translate(150 70)">${box(-3, -40, 5, 52, '#6b4a2a')}${path('M-3 -38h46l-11 12 11 12h-46Z', '#d8432e')}</g>` + p.t(48, Math.max(138, big[0] + big[1] / 2 + 14), 32, L(`The ${D.today.slice(0, 4)} dig`, `発掘調査 ${D.today.slice(0, 4)}`), { font: 'bold', f: '#fff8ea' });
    return p.done(s, L(`A year of ${D.user}'s work as layers of rock`, `${D.user}の1年の地層`));
  },
};

/* ---------- 5. receipt ---------- */
const receipt = {
  id: 'receipt', name: ['Receipt', 'レシート'], note: ['The whole year, itemised.', '1年分のコミットを明細にして印字します。'],
  draw(D, L) {
    const p = new Pic('r'), j = { font: 'dot', f: '#2b2b2b' }; let s = times(26, (i) => box(i * 40, 0, 20, 500, i % 2 ? '#d64b3a' : '#d64b3a'));
    s = box(0, 0, 1000, 500, '#c23c2d') + s; p.css = '.pr{animation:pr 2.4s steps(24) backwards}@keyframes pr{from{transform:translateY(-500px)}}';
    let q = path('M290 0H710V488' + times(21, (i) => `L${700 - i * 20} ${i % 2 ? 488 : 476}`) + 'L290 488Z', '#fbfaf5');
    const row = (y, a, b, z = 17) => p.t(316, y, z, a, { ...j, max: 250 }) + p.t(684, y, z, b, { ...j, a: 'end' }), dash = (y) => path(`M312 ${y}H688`, 'none', '#777', 2, 'stroke-dasharray="6 5"');
    q += p.t(500, 40, 27, L('THE COMMIT SHOP', 'コミット商店'), { ...j, a: 'middle' }) + p.t(500, 63, 15, `${D.today.slice(0, 10)}  ${L('Clerk', '担当')} ${D.user}`, { ...j, a: 'middle', max: 372 }) + dash(75);
    D.months.slice(-12).forEach((m, i) => { q += row(97 + i * 20.5, L(`${FULL[m.m]} commits`, `${m.m}月分コミット`), m.count ? num(m.count) : L('closed', '休業')); });
    const late = Math.round(D.night * 100);
    q += dash(334) + row(366, L('TOTAL', '合計'), num(D.total) + L('', '点'), 29) + (D.acts ? row(389, L('Late-night surcharge', '深夜割増'), late + '%') : '') + dash(400);
    const r = rng('bar' + D.user); for (let x = 360; x < 640;) { const w = r(1.5, 6); q += box(x, 410, w, 34, '#2b2b2b'); x += w + r(2, 5); }
    return p.done(s + `<g class="pr">${q + p.t(500, 464, 15, L('Thank you. Please commit again.', 'またのコミットをお待ちしております'), { ...j, a: 'middle' })}</g>`, L(`Receipt for ${D.total} contributions`, `${D.total}コミットのレシート`));
  },
};

/* ---------- 7. pet ---------- */
const pet = {
  id: 'pet', name: ['Pocket pet', '育てるペット'], note: ['It eats commits. Leave it alone for a few days and it gets hungry, but it never leaves you.', 'ごはんはコミット。何日か放っておくとお腹がすきますが、いなくなることはありません。'],
  draw(D, L) {
    const p = new Pic('p'), lcd = '#b9c98f', ink = '#2c3a22', gone = lastWork(D), wk = D.days.slice(-7).filter((d) => d.count).length, mo = D.days.slice(-30).filter((d) => d.count).length, d = { font: 'dot', f: ink };
    p.css = '.hop{animation:hop 1.1s steps(2) infinite alternate}@keyframes hop{to{transform:translateY(-9px)}}';
    let s = box(0, 0, 1000, 500, '#ef7f9b') + times(9, (i) => dot(i * 125, i % 2 ? 40 : 460, 60, '#f394ab')) + box(110, 26, 780, 448, '#fff4e3', 120) + box(210, 66, 580, 322, '#5b4a52', 26) + box(226, 82, 548, 290, lcd, 14);
    const mood = gone <= 1 ? 'calm' : gone <= 4 ? 'sleepy' : 'wild';
    s += path('M256 344H520', 'none', ink, 4) + `<g transform="translate(388 236) scale(.98)"><g class="hop">${creature(D.user, { color: '#9db36f', mood })}</g></g>`;
    const level = 1 + Math.floor(Math.sqrt(D.total / 8)), bars = [[L('Food', 'おなか'), Math.max(0, 5 - gone)], [L('Mood', 'きげん'), Math.min(5, Math.ceil((wk * 5) / 6))], [L('Pep', 'げんき'), Math.min(5, Math.ceil(mo / 4))]];
    s += p.t(552, 126, 25, creatureName(D.user), { ...d, max: 200 }) + p.t(552, 156, 20, L(`Level ${level}`, `レベル${level}`), d);
    bars.forEach(([t, k], i) => { s += p.t(552, 200 + i * 36, 21, t, d) + times(5, (a) => box(640 + a * 21, 184 + i * 36, 17, 18, a < k ? ink : '#9fb076')); });
    s += p.t(552, 318, 18, gone === 0 ? L('Fed today. Happy!', '今日は食べた！') : gone === 1 ? L('Ate yesterday', '昨日ごはんを食べた') : gone > 300 ? L('Never fed yet', 'まだ食べたことがない') : L(`Hungry for ${gone} days`, `${gone}日食べていない`), { ...d, max: 206 }) + p.t(552, 345, 18, L('Food = commits', 'ごはん＝コミット'), { ...d, max: 206 });
    [[L('Feed', 'ごはん'), '#ffc93c'], [L('Pat', 'なでる'), '#4fbfb0'], [L('Clean', 'そうじ'), '#ef7f9b']].forEach(([t, c], i) => { s += dot(360 + i * 140, 416, 19, c) + p.t(360 + i * 140, 457, 16, t, { a: 'middle', f: '#5b4a52' }); });
    return p.done(s, L(`${D.user}'s pocket pet, level ${level}`, `${D.user}のペット、レベル${level}`));
  },
};

/* ---------- 10. lighthouse ---------- */
const lighthouse = {
  id: 'lighthouse', name: ['Morse lighthouse', 'モールス灯台'], note: ['The lamp really blinks the first words of your latest commit.', '最新のコミットの出だしを、灯りが本当にモールスで打ちます。'],
  draw(D, L) {
    const p = new Pic('l'), r = rng('sea' + D.user), msg = D.commit?.message ?? 'hello world', clean = msg.toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() || (D.commit?.repo ?? 'HELLO').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'HELLO';
    const wide = (c) => (c === ' ' ? 22 : [...MORSE[c]].reduce((a, m) => a + (m === '-' ? 34 : 12) + 8, 0) + 20); let word = '', x = 262, seq = []; for (const c of clean) { if (x + wide(c) > 985) break; word += c; x += wide(c); } word = word.trimEnd();
    for (const c of word) { if (c === ' ') { seq.push([0, 4]); continue; } for (const m of MORSE[c]) seq.push([1, m === '-' ? 3 : 1], [0, 1]); seq.push([0, 2]); } seq.push([0, 7]);
    const all = seq.reduce((a, [, l]) => a + l, 0); let t = 0, kf = ''; for (const [on, l] of seq) { kf += `${+((t / all) * 100).toFixed(2)}%{opacity:${on ? 1 : 0.16}}`; t += l; }
    p.css = `.lamp{animation:lamp ${N(all * 0.2)}s steps(1) infinite}@keyframes lamp{${kf}}.sea{animation:sea 5s ease-in-out infinite alternate}@keyframes sea{from{transform:translateX(-24px)}to{transform:translateX(0)}}`;
    p.defs = '<linearGradient id="nt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06182e"/><stop offset="1" stop-color="#1d5570"/></linearGradient><linearGradient id="bm"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a3" stop-opacity=".06"/></linearGradient>';
    let s = box(0, 0, 1000, 500, 'url(#nt)') + times(50, () => dot(r(0, 1000), r(0, 250), r(0.6, 1.7), '#fff', `opacity="${N(r(0.3, 0.9))}"`)) + `<g class="lamp">${path('M176 136L1000 40V262L176 158Z', 'url(#bm)')}</g>`;
    x = 262; for (const c of word) { if (c === ' ') { x += 22; continue; } const a = x; for (const m of MORSE[c]) { const w = m === '-' ? 34 : 12; s += box(x, 142, w, 12, '#0a2a44', 6, 'stroke="#ffe9a3" stroke-opacity=".45"'); x += w + 8; } s += p.t((a + x - 8) / 2, 280, 23, c, { a: 'middle', f: '#ffe9a3', font: 'mono' }); x += 20; }
    s += times(4, (i) => { const y = 408 + i * 26; let d = `M-60 ${y}`; for (let a = 0; a <= 1100; a += 50) d += 'q12.500 -9 25 0t25 0'; return `<g class="sea" style="animation-delay:-${i * 1.3}s">${path(d + 'V500H-60Z', ['#174a63', '#123d54', '#0e3146', '#0a2638'][i])}</g>`; }) + path('M60 500V396Q150 340 262 402L300 500Z', '#0b1b28') + path('M116 380L132 176H190L206 380Z', '#f3efe4') + path('M121 318L125 262H197L201 318ZM129 212L131.500 180H190.500L193 212Z', '#d8432e') + box(122, 166, 78, 12, '#23303a') + box(138, 128, 46, 38, '#6b5c33') + `<g class="lamp">${box(138, 128, 46, 38, '#ffe9a3')}</g>` + path('M130 128L161 96L192 128Z', '#d8432e') + times(3, (i) => box(138 + i * 21, 128, 3, 38, '#23303a'));
    s += p.t(340, 338, 29, L('Signalling the latest commit', '最新コミットを打電中'), { font: 'bold', max: 630 }) + p.t(340, 374, 21, D.commit ? `${D.commit.repo}  ${ago(since(D.commit.at, D.now), L)}` : L('No public commit found', '公開のコミットが見つかりません'), { f: '#bfe0ea', max: 630 }) + p.t(340, 402, 19, D.commit ? msg : '', { f: '#bfe0ea', max: 630 });
    return p.done(s, L(`A lighthouse signals "${word}" in Morse code`, `灯台がモールスで「${word}」と打っています`));
  },
};

/* ---------- 12. telephone ---------- */
const phone = {
  id: 'phone', name: ['Star hotline', '黒電話'], note: ['It rings for a week whenever somebody stars one of your repositories.', 'スターが付くと、1週間鳴り続けます。'],
  draw(D, L) {
    const p = new Pic('t'), gone = D.star ? since(D.star.at, D.now) : 999, ring = gone <= 7; p.css = ring ? '.rg{transform-origin:330px 170px;animation:rg .16s linear infinite alternate}@keyframes rg{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg) translateY(-3px)}}.bz{transform-origin:740px 120px;animation:bz .5s ease-in-out infinite alternate}@keyframes bz{to{transform:scale(1.06)}}' : '';
    const [bg, ray] = ring ? ['#f2b632', '#f8c957'] : ['#8fa9a3', '#9ab3ad'];
    let s = box(0, 0, 1000, 500, bg) + times(28, (i) => { const a = (i * Math.PI) / 14, b = a + 0.11; return path(`M330 270L${N(330 + Math.cos(a) * 900)} ${N(270 + Math.sin(a) * 900)}L${N(330 + Math.cos(b) * 900)} ${N(270 + Math.sin(b) * 900)}Z`, ray); });
    s += '<ellipse cx="330" cy="436" rx="230" ry="20" fill="#000" opacity=".18"/>' + path('M140 430Q150 300 236 236H424Q510 300 520 430Q520 442 506 442H154Q140 442 140 430Z', '#17171b') + path('M170 420Q184 316 250 258', 'none', '#46464f', 5, 'stroke-linecap="round"') + box(262, 196, 28, 46, '#17171b', 5) + box(370, 196, 28, 46, '#17171b', 5);
    s += `<g class="rg"><g transform="translate(0 ${ring ? -12 : 8}) rotate(${ring ? -7 : 0} 330 170)">${path('M130 208Q120 120 210 128Q330 104 450 128Q540 120 530 208Q490 222 448 206Q440 170 400 166H260Q220 170 212 206Q170 222 130 208Z', '#17171b')}${path('M170 146Q330 116 480 142', 'none', '#4a4a54', 5, 'stroke-linecap="round"')}</g></g>`;
    s += dot(330, 342, 84, '#e9e4d6') + dot(330, 342, 78, '#c8c2b2') + times(10, (i) => { const a = ((i * 29 + 60) * Math.PI) / 180, x = 330 + Math.cos(a) * 57, y = 342 + Math.sin(a) * 57; return dot(x, y, 14, '#17171b') + p.t(x, y + 6, 16, (i + 1) % 10, { a: 'middle', font: 'mono' }); }) + dot(330, 342, 31, '#fbf8ee') + path(star5(330, 343, 21), '#d8432e');
    s += ring ? `<g class="bz"><g transform="rotate(-8 740 130)" stroke="#fff" stroke-width="150" paint-order="stroke" stroke-linejoin="round">${p.t(745, 152, L(76, 84), L('RIIING', 'ジリリリ'), { font: 'bold', a: 'middle', f: '#d8432e' })}</g></g>` : p.t(745, 150, 34, L('Waiting for a call', '着信を待っています'), { font: 'bold', a: 'middle', f: '#17171b', max: 420 });
    s += box(576, 226, 386, 208, '#17171b', 14) + p.t(604, 274, 24, ring ? L('You got a star', 'スターが付きました') : L('Stars so far', 'これまでのスター'), { f: '#f2b632' });
    s += ring ? p.t(604, 316, 20, `${L('From', '発信者：')} ${D.star.who}`, { max: 334 }) + p.t(604, 348, 20, `${L('To', '宛先：')} ${D.star.repo}`, { max: 334 }) + p.t(604, 380, 20, ago(gone, L)) + p.t(604, 412, 17, L(`${num(D.stars)} stars in total`, `合計 ${num(D.stars)} スター`), { f: '#a9a9b3' }) : p.t(604, 346, 58, num(D.stars), { font: 'bold' }) + p.t(604, 386, 19, D.star ? L(`Last call: ${D.star.who}, ${ago(gone, L)}`, `前回の着信：${D.star.who}（${ago(gone, L)}）`) : L('The line is open.', '回線はつながっています。'), { f: '#c9c9d1', max: 334 });
    return p.done(s, ring ? L(`The phone rings: ${D.star.who} starred ${D.star.repo}`, `電話が鳴っています。${D.star.who}が${D.star.repo}にスターを付けました`) : L(`A quiet telephone, ${D.stars} stars so far`, `静かな電話、これまで${D.stars}スター`));
  },
};

/* ---------- 13. metro ---------- */
const LINE = ['#d8432e', '#2f7fd0', '#2f9e5b', '#c98a12', '#8a4fb0'];
const metro = {
  id: 'metro', name: ['Project metro', 'プロジェクト路線図'], note: ['Your projects as a metro map, drawn from your repositories or from a small file you write.', 'プロジェクトの路線図。リポジトリから自動で作るか、小さなファイルで自由に決められます。'],
  draw(D, L) {
    const p = new Pic('m'), ink = '#1d2430'; let lines = D.metro?.lines;
    if (!lines) { // languages with two or more projects get a line of their own, the rest share the local
      const by = {}, st = (r) => ({ name: r.name, status: r.archived ? 'closed' : r.idle < 30 ? 'open' : r.idle < 365 ? 'slow' : 'closed' }), list = D.repos.slice(0, 16); for (const r of list) (by[r.lang ?? ''] ??= []).push(r);
      const own = Object.entries(by).filter(([k, v]) => k && v.length > 1).sort((x, y) => y[1].length - x[1].length).slice(0, 3), rest = list.filter((r) => !own.some(([k]) => k === (r.lang ?? '')));
      lines = own.map(([name, rs]) => ({ name, stations: rs.slice(0, 5).reverse().map(st) }));
      for (let i = 0; i < rest.length && lines.length < 4; i += 5) lines.push({ name: i ? L('Night bus', '深夜便') : own.length ? L('Local', '各駅停車') : L('Main line', '本線'), stations: rest.slice(i, i + 5).reverse().map(st) });
    }
    lines = lines.slice(0, 4).map((l) => ({ ...l, stations: (l.stations ?? []).slice(0, 6) })).filter((l) => l.stations.length);
    const word = { open: L('In service', '運行中'), slow: L('Few trains', '本数少なめ'), building: L('Under construction', '建設中'), review: L('Final inspection', '審査中'), closed: L('Suspended', '運休中') };
    p.css = '.tr{animation:tr 9s ease-in-out infinite alternate}@keyframes tr{from{transform:translateX(0)}to{transform:translateX(var(--r))}}';
    let s = box(0, 0, 1000, 500, '#fbfbf8') + box(0, 0, 1000, 70, ink) + p.t(34, 47, 29, D.metro?.title ?? L(`${D.user} metro`, `${D.user} 路線図`), { font: 'bold', max: 660 }) + p.t(966, 45, 17, L(`Map of ${dayText(D.today, L)}, ${D.today.slice(0, 4)}`, `${D.today.slice(0, 4)}年${+D.today.slice(5, 7)}月 改正`), { a: 'end' });
    const k = lines.length, gap = Math.min(128, 380 / Math.max(1, k)), top = 92 + gap / 2 + (380 - gap * k) / 2; let tracks = '', stops = '';
    if (k > 1) tracks += path(`M206 ${N(top)}V${N(top + gap * (k - 1))}`, 'none', '#c9ccd2', 12);
    lines.forEach((l, i) => {
      const y = top + i * gap, c = /^#[0-9a-f]{6}$/i.test(l.color ?? '') ? l.color : LINE[i], m = l.stations.length, x0 = 250, step = Math.min(190, 670 / Math.max(1, m - 1)), all = l.stations.every((q) => ['building', 'review'].includes(q.status));
      tracks += path(`M190 ${N(y)}H${N(x0 + step * (m - 1) + 22)}`, 'none', c, 13, `stroke-linecap="round"${all ? ' stroke-dasharray="24 20"' : ''}`) + box(28, y - 19, 146, 38, c, 6) + p.t(101, y + 6.5, 17, l.name, { a: 'middle', max: 134 });
      if (!all && m > 1) tracks += `<g class="tr" style="--r:${N(step * (m - 1))}px;animation-delay:-${i * 3}s">${box(x0 - 17, y - 5, 34, 10, '#fff', 5)}</g>`;
      l.stations.forEach((q, j) => { const x = x0 + j * step, shut = q.status === 'closed'; stops += dot(x, y, 11.5, '#fff', `stroke="${shut ? '#9aa0a8' : ink}" stroke-width="5"`) + p.t(x, y + 35, 17, q.name, { a: 'middle', f: shut ? '#737984' : ink, max: step - 10 }) + p.t(x, y + 54, 13.5, q.note ?? word[q.status] ?? '', { a: 'middle', f: '#68707c', max: step - 10 }); });
    });
    if (!k) s += p.t(500, 270, 24, L('No public stations yet', '公開の駅はまだありません'), { a: 'middle', f: ink });
    return p.done(s + tracks + stops, L(`Metro map of ${D.user}'s projects`, `${D.user}のプロジェクト路線図`));
  },
};

/* ---------- 14. the graph as a sign ---------- */
const sign = {
  id: 'sign', name: ['Name in the grass', '草に描く'], note: ['Your name written over your own graph. Only the picture changes: your real graph is left alone.', '自分の草の上に名前を描きます。変わるのは絵だけで、本物の活動記録には触りません。'],
  draw(D, L) {
    const p = new Pic('g'), G = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'], lead = new Date(D.days[0].date + 'T00:00:00Z').getUTCDay(), cols = Math.ceil((D.days.length + lead) / 7), hi = D.best.count || 1, z = 900 / 53;
    const bits = letters(D.user, 51), w = bits[0].length, off = Math.floor((53 - w) / 2), y0 = 150; p.css = '.on{animation:on 9s ease-in-out infinite}@keyframes on{0%,12%{fill:var(--g)}26%,84%{fill:#39d353}100%{fill:var(--g)}}';
    let s = box(0, 0, 1000, 500, '#0d1117') + '<g transform="translate(0 26)">' + p.t(50, 92, 25, L(`${num(D.total)} contributions, one signature`, `${num(D.total)}コミットの草に、署名ひとつ`), { f: '#e6edf3', max: 900 }) + box(34, 122, 932, 7 * z * 1.45 + 56, 'none', 10, 'stroke="#30363d" stroke-width="2"');
    for (let c = 0; c < 53; c++) for (let r = 0; r < 7; r++) { const d = D.days[(c + cols - 53) * 7 + r - lead]; if (!d) continue; const v = d.count ? 1 + Math.min(2, Math.floor((Math.log(d.count + 1) / Math.log(hi + 1)) * 3)) : 0, on = bits[r][c - off] === 'x'; s += box(50 + c * z, y0 + r * z * 1.45, z - 2.6, z * 1.45 - 2.6, on ? '#39d353' : G[Math.min(v, 1)], 3, on ? `class="on" style="--g:${G[v]};animation-delay:${N(c * 0.03)}s"` : ''); }
    return p.done(s + p.t(50, 416, 19, L('Only this picture is painted. The real graph stays as it is.', '塗っているのはこの絵だけ。本物の草はそのままです。'), { f: '#8b949e', max: 900 }) + '</g>', L(`${D.user} written in a contribution graph`, `コミットの草で書いた${D.user}`));
  },
};
const F35 = Object.fromEntries('A.x./x.x/x.x/xxx/x.x/x.x/x.x B xx./x.x/x.x/xx./x.x/x.x/xx. C.xx/x../x../x../x../x../.xx D xx./x.x/x.x/x.x/x.x/x.x/xx. E xxx/x../x../xx./x../x../xxx F xxx/x../x../xx./x../x../x.. G.xx/x../x../x.x/x.x/x.x/.xx H x.x/x.x/x.x/xxx/x.x/x.x/x.x I x/x/x/x/x/x/x J..x/..x/..x/..x/..x/x.x/.x. K x.x/x.x/x.x/xx./x.x/x.x/x.x L x../x../x../x../x../x../xxx M x...x/xx.xx/x.x.x/x.x.x/x...x/x...x/x...x N x..x/xx.x/xx.x/x.xx/x.xx/x..x/x..x O.x./x.x/x.x/x.x/x.x/x.x/.x. P xx./x.x/x.x/xx./x../x../x.. Q.x./x.x/x.x/x.x/x.x/xxx/.xx R xx./x.x/x.x/xx./x.x/x.x/x.x S.xx/x../x../.x./..x/..x/xx. T xxx/.x./.x./.x./.x./.x./.x. U x.x/x.x/x.x/x.x/x.x/x.x/xxx V x.x/x.x/x.x/x.x/x.x/x.x/.x. W x...x/x...x/x...x/x.x.x/x.x.x/xx.xx/x...x X x.x/x.x/x.x/.x./x.x/x.x/x.x Y x.x/x.x/x.x/.x./.x./.x./.x. Z xxx/..x/..x/.x./x../x../xxx 0 xxx/x.x/x.x/x.x/x.x/x.x/xxx 1.x/xx/.x/.x/.x/.x/.x 2 xx./..x/..x/.x./x../x../xxx 3 xx./..x/..x/.x./..x/..x/xx. 4 x.x/x.x/x.x/xxx/..x/..x/..x 5 xxx/x../x../xx./..x/..x/xx. 6.xx/x../x../xx./x.x/x.x/.x. 7 xxx/..x/..x/.x./.x./.x./.x. 8.x./x.x/x.x/.x./x.x/x.x/.x. 9.x./x.x/x.x/.xx/..x/..x/xx.'.split(/ (?=[A-Z0-9](?: |\.))/).map((s) => [s[0], s.slice(1).trim().split('/')]));
F35['-'] = ['..', '..', '..', 'xx', '..', '..', '..'];
function letters(name, max) { let cs = [...name.toUpperCase()].filter((c) => F35[c]); const make = () => Array.from({ length: 7 }, (_, r) => cs.map((c) => F35[c][r]).join('.')); while (cs.length > 1 && make()[0].length > max) cs.pop(); return cs.length ? make() : Array(7).fill('.'); }

/* ---------- 17. badges ---------- */
const badges = {
  id: 'badges', name: ['Odd badges', '変なバッジ'], note: ['Numbers nobody asked for, all of them real.', 'だれも頼んでいない数字たち。すべて実データです。'],
  draw(D, L) {
    const p = new Pic('b'), M = D.messages, pct = (f) => Math.round((M.filter((m) => f.test(m)).length / M.length) * 100) + '%';
    const B = [D.bedtime && [L('last bedtime, probably', '最後に寝た時刻（推定）'), D.bedtime, '#6d5bd0'], D.acts && [L('commits after midnight', '深夜コミット率'), Math.round(D.night * 100) + '%', '#c93f63'], [L('current streak', '連続コミット'), L(`${D.streak} days`, `${D.streak}日`), '#23804a'], M.length >= 5 && [L('fixing earlier commits', '後始末のコミット'), pct(RISKY), '#a06c08'], M.length >= 5 && [L('"just an update"', '「とりあえず」含有率'), pct(LAZY), '#2a72bd'], [L('longest silence', '最長の沈黙'), L(`${D.silence} days`, `${D.silence}日`), '#5f6b7a'], [L('wildest day', '一番荒れた日'), num(D.best.count), '#cf3b28'], D.readmeImages != null && [L('pictures in the README', 'READMEの盛り具合'), D.readmeImages, '#0c7d78'], D.peak != null && [L('sharpest hour', '冴えている時間'), `${D.peak}:00`, '#8a4fb0'], [L('weekend work', '土日の割合'), Math.round(D.weekend * 100) + '%', '#4c7a2f']].filter(Boolean).slice(0, 10);
    let s = box(0, 0, 1000, 500, '#1f2937') + times(10, (i) => times(5, (j) => dot(i * 110 + (j % 2) * 55, j * 120 + 10, 3, '#33415a'))), x = 36, y = 34; const H = 58;
    const size = B.map(([a, b]) => [width(a, 22) + 32, width(b, 24, 'sans') + 34]); const rows = [[]]; let used = 0; B.forEach((_, i) => { const w = size[i][0] + size[i][1]; if (used + w > 928) { rows.push([]); used = 0; } rows.at(-1).push(i); used += w + 18; });
    const step = Math.min(92, 440 / rows.length); y = (500 - (step * (rows.length - 1) + H)) / 2;
    rows.forEach((r) => { x = 36; r.forEach((i) => { const [a, b, c] = B[i], [u, v] = size[i]; p.defs += `<clipPath id="bd${i}"><rect x="${N(x)}" y="${N(y)}" width="${N(u + v)}" height="${H}" rx="9"/></clipPath>`; s += `<g clip-path="url(#bd${i})">${box(x, y, u, H, '#4b5563')}${box(x + u, y, v, H, c)}</g>` + p.t(x + u / 2, y + 37, 22, a, { a: 'middle' }) + p.t(x + u + v / 2, y + 38, 24, b, { a: 'middle' }); x += u + v + 18; }); y += step; });
    return p.done(s, B.map(([a, b]) => `${a}: ${b}`).join(', '));
  },
};

/* ---------- 19. graveyard ---------- */
const EPI = [['It was only going to take a weekend', '週末だけの予定だった'], ['The README was very good', 'READMEは立派だった'], ['Someday, it said', '「いつかやる」が口ぐせ'], ['Lost to a new framework', '新しい流行に敗れる'], ['Loved, then left', '愛され、忘れられた'], ['One more feature', 'あと1機能だけ'], ['Works on my machine', '手元では動いていた']];
const graveyard = {
  id: 'graveyard', name: ['Repo cemetery', '放置リポ霊園'], note: ['Public repositories with no push for a year rest here. One commit brings them back.', '1年動いていない公開リポジトリを供養します。1回コミットすれば、よみがえります。'],
  draw(D, L) {
    const p = new Pic('y'), r = rng('tomb' + D.user), dead = D.repos.filter((q) => q.idle >= 365).sort((a, b) => b.stars - a.stars || a.idle - b.idle), show = dead.slice(0, 4); p.defs = '<linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12242b"/><stop offset="1" stop-color="#3f6a63"/></linearGradient>';
    p.css = '.fm{animation:fm .7s ease-in-out infinite alternate}@keyframes fm{to{transform:translateY(-2px);opacity:.7}}.gh{animation:gh 7s ease-in-out infinite alternate}@keyframes gh{from{transform:translate(0,10px);opacity:.25}to{transform:translate(40px,-16px);opacity:.75}}';
    let s = box(0, 0, 1000, 500, 'url(#dk)') + dot(820, 92, 46, '#e8efcf') + dot(800, 82, 42, '#17303a') + path('M905 420V250Q900 190 850 160M905 300Q940 250 975 240M905 260Q880 230 846 226M870 175L862 130M940 254L950 206', 'none', '#0c181c', 13, 'stroke-linecap="round"') + path('M0 380Q250 330 500 372T1000 356V500H0Z', '#1a352f');
    show.forEach((q, i) => {
      const w = 190, x = 60 + i * 222, h = 176 + r(0, 44), y = 440 - h, c = x + w / 2, e = pick(rng('epi' + q.name), EPI), a = q.created.slice(0, 7).replace('-', '.'), b = q.pushed.slice(0, 7).replace('-', '.');
      s += `<g transform="rotate(${N(r(-2.5, 2.5))} ${c} 440)">${path(`M${x} 440V${N(y + 60)}Q${x} ${N(y)} ${c} ${N(y)}T${x + w} ${N(y + 60)}V440Z`, '#5e6f72')}${path(`M${x + 8} 440V${N(y + 62)}Q${x + 8} ${N(y + 8)} ${c} ${N(y + 8)}T${x + w - 8} ${N(y + 62)}V440Z`, '#93a3a1')}${p.t(c, y + 78, 21, q.name, { a: 'middle', f: '#1c2a2b', max: w - 32 })}${p.t(c, y + 106, 15, `${a} - ${b}`, { a: 'middle', f: '#1c2a2b' })}${p.t(c, y + 136, 14, L(...e), { a: 'middle', f: '#2c3f41', font: 'serif', max: w - 26 })}</g>` + `<g transform="translate(${x + w + 14} 440)">${box(-5, -22, 10, 24, '#f4eedd', 2)}<g class="fm" style="animation-delay:-${N(i * 0.2)}s">${path('M0 -42q9 13 0 19q-9-6 0-19Z', '#ffb53c')}</g></g>`;
    });
    if (show.length) s += `<g class="gh">${path('M470 262q0-34 26-34t26 34v36q-7 8-13 0t-13 0-13 0-13 0Z', '#f2f7ee')}${dot(487, 258, 3.4, '#22333a')}${dot(504, 258, 3.4, '#22333a')}</g>`;
    else s += `<g transform="translate(500 372) scale(.8)">${creature('keeper' + D.user, { color: '#6b8f7f', mood: 'calm' })}</g>` + p.t(500, 214, 27, L('Nobody rests here.', 'まだ、だれも眠っていません'), { a: 'middle', f: '#eef3dc' }) + p.t(500, 246, 18, L('Every repository had a push this year. The keeper is bored.', 'どのリポジトリもこの1年動いています。墓守はひまそうです。'), { a: 'middle', f: '#b9d2c6', max: 700 });
    s += path('M0 438Q260 420 520 440T1000 432V500H0Z', '#0f2420') + times(150, (i) => path(`M${N(i * 6.8)} 446l${N(r(-4, 4))} -${N(r(6, 18))}`, 'none', '#2d5a49', 2));
    s += p.t(40, 74, 34, L('Repo cemetery', '放置リポ霊園'), { font: 'bold', f: '#eef3dc' }) + (show.length ? p.t(40, 110, 18, L(`${dead.length} at rest, untouched for a year or more`, `1年以上動いていない ${dead.length} 件`), { f: '#b9d2c6' }) : '') + p.t(500, 484, 17, L('One commit brings them back', '1回コミットすると、よみがえる'), { a: 'middle', f: '#9fc2b2' });
    return p.done(s, show.length ? L(`Repositories at rest: ${show.map((q) => q.name).join(', ')}`, `眠っているリポジトリ：${show.map((q) => q.name).join('、')}`) : L('An empty cemetery: every repository is alive', '空の霊園。どのリポジトリも生きています'));
  },
};

/* ---------- 20. fortune ---------- */
const TYPE = { moon: [['The Midnight Alchemist', '深夜の錬金術師'], ['Your best ideas arrive after everyone has gone to bed.', 'みんなが寝たあとに、いちばん良い案が来る人。']], volcano: [['The Sleeping Volcano', '眠れる火山'], ['Quiet for months, then everything at once.', '長く静かにためて、一気に噴き出す人。']], clock: [['The Metronome', '刻む人'], ['A little every day, whatever the weather.', '天気に関係なく、毎日少しずつ進む人。']], sun: [['The Weekend Wizard', '週末の魔法使い'], ['Saturday is when the real work begins.', '本番は土曜日から始まる人。']], ink: [['The Interpreter', '通訳者'], ['You speak every language and finish in one more.', 'どの言語も話し、最後にもう1つ覚える人。']], seed: [['The Seed', '芽吹く前の種'], ['Something is about to grow here.', 'これから何かが育つ人。']], leaf: [['The Gardener', '庭師'], ['You tend things until they bloom.', '咲くまで手をかけ続ける人。']] };
const LUCK = [['git stash', 'git stash'], ['git bisect', 'git bisect'], ['git rebase', 'git rebase'], ['git blame', 'git blame'], ['git cherry-pick', 'git cherry-pick'], ['rm node_modules', 'rm node_modules'], ['git log --graph', 'git log --graph']];
const ADVICE = [['Close three tabs before Thursday.', '木曜までに、タブを3つ閉じること。'], ['An old branch holds the answer.', '答えは古いブランチの中にある。'], ['Write the test you have been avoiding.', '避けていたテストを、今週書くこと。'], ['Somebody will read your README closely.', 'だれかがREADMEをじっくり読む。'], ['Do not deploy on Friday evening.', '金曜の夜にデプロイしないこと。'], ['Rename that variable. You know which one.', 'あの変数名を直すこと。どれかは分かるはず。'], ['A bug will turn out to be a feature.', 'バグだと思ったものが、機能になる。'], ['Drink water between commits.', 'コミットの合間に水を飲むこと。']];
const fortune = {
  id: 'fortune', name: ['Commit tarot', 'GitHub占い'], note: ['Your habits pick the card. The advice changes every week.', '活動のくせで札が決まります。助言は毎週変わります。'],
  draw(D, L) {
    const p = new Pic('f'), g = '#e5bf6a', kind = element(D)[0], [nm, line] = TYPE[kind], week = Math.floor(Date.parse(D.now) / 6048e5), r = rng(`luck${D.user}${week}`), num5 = (v) => Math.max(1, Math.min(5, Math.round(v))); let s = box(0, 0, 1000, 500, '#3b1430');
    p.css = '.sun{transform-origin:220px 214px;animation:sun 60s linear infinite}@keyframes sun{to{transform:rotate(360deg)}}.tw{animation:tw 3s ease-in-out infinite alternate}@keyframes tw{to{opacity:.15}}';
    s += times(26, (i) => path(`M${N(i % 2 ? r(10, 66) : r(390, 990))} ${N(i % 2 ? r(0, 500) : r(8, 40))}m-4 0h8m-4-4v8`, 'none', '#a3617f', 1.5, `class="tw" style="animation-delay:-${N(r(0, 6))}s"`));
    s += `<g transform="rotate(-4 220 250)">${box(84, 30, 272, 440, '#160a2c', 14, `stroke="${g}" stroke-width="5"`)}${box(100, 46, 240, 408, 'none', 8, `stroke="${g}" stroke-width="1.500"`)}<g class="sun">${times(24, (i) => { const a = (i * Math.PI) / 12, q = i % 2 ? 116 : 100; return path(`M${N(220 + Math.cos(a) * 84)} ${N(214 + Math.sin(a) * 84)}L${N(220 + Math.cos(a) * q)} ${N(214 + Math.sin(a) * q)}`, 'none', g, 3); })}</g>${dot(220, 214, 78, '#2b1550', `stroke="${g}" stroke-width="2.500"`)}<g transform="translate(220 218) scale(.62)">${creature(D.user, { color: colorOf(D.langs[0], D.user), mood: kind === 'moon' ? 'sleepy' : 'calm' })}</g>${p.t(220, 88, 23, ['0', 'I', 'IV', 'VII', 'IX', 'XIII', 'XVIII'][Object.keys(TYPE).indexOf(kind)], { a: 'middle', f: g, font: 'serif' })}${p.t(220, 400, L(18.5, 22), L(...nm), { a: 'middle', f: g, font: 'serif', max: 222 })}${p.t(220, 430, 15, creatureName(D.user), { a: 'middle', f: '#b99a5a', font: 'serif' })}</g>`;
    s += p.t(430, 94, 33, L(...nm), { font: 'bold', f: '#fff3dd', max: 530 }) + p.t(430, 134, 20, L(...line), { f: '#f1d9e4', max: 530 });
    [[L('Focus', '集中力'), num5(1 + Math.log2(D.best.count + 1) / 1.6)], [L('Patience', '継続力'), num5(D.longest / 9)], [L('Burst', '爆発力'), num5((D.best.count / (D.total / (D.active || 1) || 1)) * 0.75)], [L('Rest', '休む力'), num5(1 + D.silence / 12)]].forEach(([t, k], i) => { s += p.t(430, 192 + i * 38, 20, t, { f: '#fff3dd' }) + times(5, (a) => path(star5(556 + a * 33, 185 + i * 38, 13), a < k ? g : '#6a3055')); });
    const luck = pick(r, LUCK), adv = pick(r, ADVICE); s += box(744, 166, 216, 152, '#160a2c', 10) + p.t(852, 200, 16, L('Lucky command', 'ラッキーコマンド'), { a: 'middle', f: g }) + p.t(852, 232, 19, L(...luck), { a: 'middle', font: 'mono', max: 200 }) + p.t(852, 268, 16, L('Lucky hour', 'ラッキータイム'), { a: 'middle', f: g }) + p.t(852, 300, 19, `${Math.floor(r(7, 24))}:${pick(r, ['00', '15', '30', '45'])}`, { a: 'middle', font: 'mono' });
    s += box(430, 352, 530, 92, '#52203f', 10) + p.t(452, 384, 16, L("This week's advice", '今週の助言'), { f: g }) + p.t(452, 418, 21, L(...adv), { f: '#fff3dd', max: 488 });
    return p.done(s, `${L(...nm)}. ${L(...line)} ${L(...adv)}`);
  },
};
export const PICTURES = [card, pet, weather, city, strata, receipt, lighthouse, phone, metro, sign, badges, graveyard, fortune];
