import { Pic, N, times, box, dot, path, rng, pick } from '../draw.mjs';

const link = (repo, title, body) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent('toybox: ' + title)}&body=${encodeURIComponent(body)}`;
const go = (L) => L('Just press the green button. Nothing else is needed, and the issue closes itself.', 'このまま緑のボタンを押すだけです。何も書かなくて大丈夫。Issueは自動で閉じます。');

/* ================= everybody's canvas ================= */
export const COLS = 26, ROWS = 16;
export const PAINT = { red: '#d8432e', orange: '#f28a3c', yellow: '#f6c945', green: '#3f9e5b', blue: '#2f6fc0', purple: '#8a55b8', brown: '#7b5138', black: '#23252d', white: '#fdfcf7' };
const PAINT_JA = { red: '赤', orange: 'だいだい', yellow: '黄', green: '緑', blue: '青', purple: '紫', brown: '茶', black: '黒', white: '白' };
const START = { M12: 'green', M13: 'green', M14: 'green', L12: 'green', K11: 'green', N11: 'green', O10: 'green', J15: 'brown', K15: 'brown', L15: 'brown', M15: 'brown', N15: 'brown', O15: 'brown', P15: 'brown' };
export const newCanvas = () => ({ cells: { ...START }, by: {}, last: [] });
const cellAt = (k) => { const m = /^([A-Z])(\d{1,2})$/.exec(k); return m && +m[2] >= 1 && +m[2] <= ROWS ? [m[1].charCodeAt(0) - 65, +m[2] - 1] : null; };
function drawCanvas(st, L) {
  const p = new Pic('v'), z = 27, x0 = 42, y0 = 40, ink = '#22252b'; let s = box(0, 0, 1000, 500, '#f1f1ee') + box(x0 - 3, y0 - 3, COLS * z + 5, ROWS * z + 5, '#c9cac5', 3);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k = String.fromCharCode(65 + c) + (r + 1), f = PAINT[st.cells[k]]; s += box(x0 + c * z, y0 + r * z, z - 1, z - 1, f ?? '#fdfcf7'); }
  s += times(COLS, (c) => p.t(x0 + c * z + 13, 29, 14, String.fromCharCode(65 + c), { a: 'middle', f: '#6b6e75' })) + times(ROWS, (r) => p.t(33, y0 + r * z + 18, 13, r + 1, { a: 'end', f: '#6b6e75' }));
  s += p.t(774, 68, 26, L('Paint with us', 'みんなの絵'), { font: 'bold', f: ink, max: 214 }) + p.t(774, 100, 17, L('One square a day each', '1人1日1マス'), { f: ink });
  Object.entries(PAINT).forEach(([, f], i) => { s += box(774 + (i % 5) * 41, 122 + Math.floor(i / 5) * 41, 34, 34, f, 5, 'stroke="#b9bab4"'); });
  s += box(774, 218, 200, 46, ink, 8) + p.t(874, 248, 18, L('Click to paint', 'クリックして塗る'), { a: 'middle' }) + p.t(774, 304, 16, L('Latest painters', '最近塗った人'), { f: '#6b6e75' });
  s += st.last.length ? st.last.slice(0, 5).map((q, i) => dot(782, 330 + i * 27, 7, PAINT[q.color], 'stroke="#b9bab4"') + p.t(798, 336 + i * 27, 16, `${q.cell} ${q.who}`, { f: ink, max: 180 })).join('') : p.t(774, 336, 17, L('Nobody yet. Be the first!', 'まだいません。最初の1人に！'), { f: ink, max: 214 });
  return p.done(s, L(`A shared pixel painting, ${Object.keys(st.cells).length} squares painted`, `みんなで塗るドット絵、${Object.keys(st.cells).length}マス`));
}
function canvasPage(st, repo, L, seed) {
  const r = rng(seed + st.last.length + JSON.stringify(st.last[0] ?? '')), free = () => { for (let i = 0; i < 60; i++) { const k = String.fromCharCode(65 + Math.floor(r() * COLS)) + (1 + Math.floor(r() * ROWS)); if (!st.cells[k]) return k; } return 'A1'; };
  return `# ${L('Paint with us', 'みんなの絵')}\n\n![](canvas.svg)\n\n${L('Pick a colour. A form opens with a free square filled in. Change the square if you like (letter, then number), and press the green button.', '色を選ぶと、空いているマスが入力された画面が開きます。マス（アルファベットと数字）は好きに変えて、緑のボタンを押してください。')}\n\n${Object.keys(PAINT).map((c) => `[**${L(c, PAINT_JA[c])}**](${link(repo, `paint ${free()} ${c}`, go(L))})`).join(' · ')}\n\n${L('Everybody has one square a day. Painting over others is allowed, so be kind.', '1人1日1マスです。上から塗ることもできるので、やさしくお願いします。')}\n`;
}
function paint(st, words, who, today, L) {
  const [cell, color] = [(words[0] ?? '').toUpperCase(), (words[1] ?? '').toLowerCase()];
  if (!cellAt(cell)) return L(`"${clean(words[0] ?? '')}" is not a square. Use a letter from A to Z and a number from 1 to ${ROWS}, such as \`M8\`.`, `「${clean(words[0] ?? '')}」というマスはありません。\`M8\` のように、AからZと1から${ROWS}で指定してください。`);
  if (!Object.hasOwn(PAINT, color)) return L(`The colours are: ${Object.keys(PAINT).join(', ')}.`, `使える色：${Object.keys(PAINT).join('、')}`);
  if (st.by[who] === today) return L('You have painted today already. Come back tomorrow!', '今日はもう塗りました。また明日どうぞ！');
  st.by = Object.fromEntries(Object.entries(st.by).filter(([, d]) => d === today)); st.by[who] = today; st.cells[cell] = color; st.last = [{ who, cell, color }, ...st.last].slice(0, 12);
  return { ok: L(`${cell} is ${color} now. Thank you!`, `${cell} を${PAINT_JA[color]}に塗りました。ありがとう！`) };
}

/* ================= reversi: visitors (1) against the machine (2) ================= */
const W8 = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5, 5, -5, 3, 3, 3, 3, -5, 5, 20, -5, 15, 3, 3, 15, -5, 20, -20, -40, -5, -5, -5, -5, -40, -20, 120, -20, 20, 5, 5, 20, -20, 120];
export const newReversi = () => { const b = Array(64).fill(0); b[27] = b[36] = 2; b[28] = b[35] = 1; return { board: b.join(''), log: [], score: { visitors: 0, machine: 0, draws: 0 }, lastResult: null }; };
export function flips(b, i, me) {
  if (b[i]) return []; const x = i % 8, y = i >> 3, out = [];
  for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const l = []; let a = x + dx, c = y + dy; while (a >= 0 && a < 8 && c >= 0 && c < 8 && b[c * 8 + a] === 3 - me) { l.push(c * 8 + a); a += dx; c += dy; } if (l.length && a >= 0 && a < 8 && c >= 0 && c < 8 && b[c * 8 + a] === me) out.push(...l); }
  return out;
}
export const legal = (b, me) => b.map((_, i) => i).filter((i) => flips(b, i, me).length);
const put = (b, i, me) => { const n = [...b]; for (const j of flips(b, i, me)) n[j] = me; n[i] = me; return n; };
const name = (i) => 'abcdefgh'[i % 8] + ((i >> 3) + 1), count = (b, v) => b.filter((q) => q === v).length;
function think(b, me, depth, lo = -1e9, hi = 1e9) {
  const m = legal(b, me); if (!depth || (!m.length && !legal(b, 3 - me).length)) { const full = !m.length && !legal(b, 3 - me).length; return [full ? (count(b, me) - count(b, 3 - me)) * 1000 : b.reduce((a, v, i) => a + (v === me ? W8[i] : v ? -W8[i] : 0), 0) + 4 * (m.length - legal(b, 3 - me).length), -1]; }
  if (!m.length) return [-think(b, 3 - me, depth - 1, -hi, -lo)[0], -1];
  let best = [-1e9, m[0]]; for (const i of m) { const v = -think(put(b, i, me), 3 - me, depth - 1, -hi, -lo)[0]; if (v > best[0]) best = [v, i]; lo = Math.max(lo, v); if (lo >= hi) break; } return best;
}
const emoji = (b) => '```\n    a b c d e f g h\n' + times(8, (y) => ` ${y + 1}  ${b.slice(y * 8, y * 8 + 8).map((v) => '.XO'[v]).join(' ')}\n`) + '```';
function play(st, words, who, today, L) {
  let b = [...st.board].map(Number); const mv = (words[0] ?? '').toLowerCase(), i = /^[a-h][1-8]$/.test(mv) ? (+mv[1] - 1) * 8 + mv.charCodeAt(0) - 97 : -1;
  if (i < 0 || !flips(b, i, 1).length) return L(`\`${clean(mv)}\` is not possible now. The board may have moved on. You can play: ${legal(b, 1).map(name).join(', ')}.`, `\`${clean(mv)}\` には置けません。盤面が進んだのかもしれません。置けるのは ${legal(b, 1).map(name).join('、')} です。`);
  b = put(b, i, 1); st.log = [...st.log, { who, move: name(i) }]; let said = L(`You played ${name(i)}.`, `${name(i)} に置きました。`);
  while (legal(b, 2).length) { const j = think(b, 2, 4)[1]; b = put(b, j, 2); st.log.push({ who: null, move: name(j) }); said += L(` The machine answers ${name(j)}.`, ` AIは ${name(j)} です。`); if (legal(b, 1).length || !legal(b, 2).length) break; said += L(' You have no move, so it plays again.', ' あなたの置ける所がないので、AIがもう一度打ちます。'); }
  const board = emoji(b);
  if (!legal(b, 1).length && !legal(b, 2).length) {
    const v = count(b, 1), m = count(b, 2), k = v > m ? 'visitors' : v < m ? 'machine' : 'draws'; st.score[k]++; st.lastResult = { winner: k, v, m, who };
    said += ' ' + (k === 'visitors' ? L(`**The visitors win ${v} to ${m}!**`, `**${v}対${m}で訪問者の勝ち！**`) : k === 'machine' ? L(`The machine wins ${m} to ${v}.`, `${m}対${v}でAIの勝ちです。`) : L('A draw!', '引き分け！')) + L(' A new game has started.', ' 新しい対局が始まりました。'); const fresh = newReversi(); st.board = fresh.board; st.log = [];
  } else st.board = b.join('');
  return { ok: `${said}\n\n${board}` };
}
function drawReversi(st, L) {
  const p = new Pic('o'), b = [...st.board].map(Number), z = 54, x0 = 52, y0 = 46; p.css = '.go{animation:go 1.2s ease-in-out infinite alternate}@keyframes go{to{opacity:.3}}';
  let s = box(0, 0, 1000, 500, '#17382c') + box(x0 - 10, y0 - 10, z * 8 + 20, z * 8 + 20, '#0c2219', 8) + box(x0, y0, z * 8, z * 8, '#2f8a5b'); for (let i = 0; i <= 8; i++) s += path(`M${x0 + i * z} ${y0}v${z * 8}M${x0} ${y0 + i * z}h${z * 8}`, 'none', '#1b5c3b', 2);
  s += times(8, (i) => p.t(x0 + i * z + 27, 30, 17, 'abcdefgh'[i], { a: 'middle', f: '#9cc9b2' }) + p.t(30, y0 + i * z + 33, 17, i + 1, { a: 'middle', f: '#9cc9b2' }));
  b.forEach((v, i) => { const x = x0 + (i % 8) * z + 27, y = y0 + (i >> 3) * z + 27; if (v) s += dot(x, y + 3, 21, '#000', 'opacity=".25"') + dot(x, y, 21, v === 1 ? '#14161a' : '#f6f3ea'); });
  for (const i of legal(b, 1)) s += dot(x0 + (i % 8) * z + 27, y0 + (i >> 3) * z + 27, 10, 'none', 'stroke="#ffd84d" stroke-width="3" stroke-dasharray="5 4" class="go"');
  const l = st.log.at(-1); if (l) { const i = (+l.move[1] - 1) * 8 + l.move.charCodeAt(0) - 97; s += dot(x0 + (i % 8) * z + 27, y0 + (i >> 3) * z + 27, 5, '#d8432e'); }
  s += p.t(530, 80, 32, L('Visitors vs machine', '訪問者 対 AI'), { font: 'bold', max: 440 }) + dot(550, 130, 18, '#14161a') + p.t(580, 139, 24, `${L('Visitors', '訪問者')} ${count(b, 1)}`) + dot(762, 130, 18, '#f6f3ea') + p.t(792, 139, 24, `${L('Machine', 'AI')} ${count(b, 2)}`);
  s += box(530, 172, 430, 66, '#ffd84d', 10) + p.t(745, 214, 21, L('Your move: click the board', 'あなたの番：盤をクリック'), { a: 'middle', f: '#17382c', max: 400 }) + p.t(530, 284, 18, L('Moves', '棋譜'), { f: '#9cc9b2' });
  s += st.log.length ? st.log.slice(-10).map((q, i) => { const x = 530 + (i % 5) * 86, y = 318 + Math.floor(i / 5) * 36; return dot(x + 10, y - 7, 9, q.who ? '#14161a' : '#f6f3ea') + p.t(x + 26, y, 19, q.move, { font: 'mono' }); }).join('') : p.t(530, 318, 19, L('A new game. Black moves first.', '新しい対局です。黒が先手です。'));
  const who = [...new Set(st.log.filter((q) => q.who).map((q) => q.who).reverse())].slice(0, 3).join(', ');
  s += p.t(530, 408, 17, who ? L(`Playing: ${who}`, `参加中：${who}`) : L('Anybody can play the next move.', 'だれでも次の一手を打てます。'), { f: '#cfe6da', max: 430 }) + p.t(530, 442, 17, L(`Games won: visitors ${st.score.visitors}, machine ${st.score.machine}`, `これまでの勝ち数：訪問者 ${st.score.visitors}、AI ${st.score.machine}`), { f: '#cfe6da', max: 430 });
  return p.done(s, L(`Reversi, visitors ${count(b, 1)}, machine ${count(b, 2)}`, `リバーシ、訪問者${count(b, 1)}、AI ${count(b, 2)}`));
}
const reversiPage = (st, repo, L) => { const b = [...st.board].map(Number); return `# ${L('Visitors vs machine', '訪問者 対 AI')}\n\n![](reversi.svg)\n\n${L('You are black. Choose a square, then press the green button. The machine answers within a minute.', 'あなたは黒です。マスを選んで、開いた画面の緑のボタンを押してください。1分ほどでAIが打ち返します。')}\n\n${legal(b, 1).map((i) => `[**${name(i)}**](${link(repo, `reversi ${name(i)}`, go(L))})`).join(' · ')}\n`; };

/* ================= the trap maze: a new one every day ================= */
export const FLOORS = 5;
const WORDS = ['LANTERN', 'MARBLE', 'PEPPER', 'COMET', 'WALNUT', 'HARBOR', 'VELVET', 'PICKLE', 'THUNDER', 'BISCUIT', 'COPPER', 'MEADOW', 'PUDDLE', 'SAFFRON', 'TURNIP', 'WHISKER'];
export const password = (seed) => { const r = rng('pw' + seed); const a = pick(r, WORDS); return `${a}-${pick(r, WORDS.filter((w) => w !== a))}`; };
/** Three doors, three signs, exactly one of which is true, and only one door that fits. */
export function riddle(seed, floor) {
  const r = rng(`maze${seed}:${floor}`);
  for (;;) {
    const signs = [0, 1, 2].map((d) => { const o = [0, 1, 2].filter((q) => q !== d); return pick(r, [['here', d], ['not', d], ['door', pick(r, o)], ['nodoor', pick(r, o)]]); });
    const truth = ([k, d], exit) => (k === 'here' || k === 'door' ? exit === d : exit !== d), good = [0, 1, 2].filter((e) => signs.filter((s) => truth(s, e)).length === 1);
    if (good.length === 1 && new Set(signs.map(String)).size === 3 && signs.some(([k]) => k !== 'here')) return { signs, exit: good[0], liar: signs.map((s) => truth(s, good[0])) };
  }
}
const hash = (s) => { const r = rng(s); return times(6, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(r() * 32)]); };
const DOOR = ['#a83a2c', '#2e6f8e', '#8a6d1f'];
function drawRoom(seed, floor, L, cover) {
  const p = new Pic('z'), { signs } = riddle(seed, floor), D3 = [L('left', '左'), L('middle', '中'), L('right', '右')]; p.css = '.tc{animation:tc .35s ease-in-out infinite alternate}@keyframes tc{to{transform:scale(1.12,.94)}}';
  let s = box(0, 0, 1000, 500, '#2a2622') + path('M0 0L150 78V404L0 500Z', '#4a4138') + path('M1000 0L850 78V404L1000 500Z', '#4a4138') + path('M0 500H1000L850 404H150Z', '#6a5c4b') + box(150, 78, 700, 326, '#594e42') + times(4, (i) => path(`M${N(150 - i * 38)} ${N(404 + i * 24)}H${N(850 + i * 38)}`, 'none', '#52473a', 3));
  s += times(14, (i) => path(`M${i * 90 - 60} 0h45l-26 34h-45Z`, '#111')).replace(/^/, box(0, 0, 1000, 34, '#ffcf1f')) + p.t(500, 66, 21, cover ? L('Traps ahead. Can you get out?', 'この先ワナあり。脱出できる？') : L(`Floor B${floor} of ${FLOORS}`, `地下${floor}階（全${FLOORS}階）`), { font: 'bold', a: 'middle', f: '#ffcf1f' });
  signs.forEach(([k, d], i) => {
    const x = 180 + i * 220, c = x + 100, t = k === 'here' ? L(['The exit is', 'behind this door'], ['出口は', 'この扉の先']) : k === 'not' ? L(['The exit is not', 'behind this door'], ['出口は', 'この扉ではない']) : k === 'door' ? L(['The exit is behind', `the ${D3[d]} door`], ['出口は', `${D3[d]}の扉の先`]) : L(['The exit is not behind', `the ${D3[d]} door`], ['出口は', `${D3[d]}の扉ではない`]);
    s += box(x + 2, 88, 196, 70, '#d9b98a', 5, 'stroke="#7a5a34" stroke-width="3"') + dot(x + 12, 98, 2.5, '#6b4a26') + dot(x + 188, 98, 2.5, '#6b4a26') + t.map((q, j) => p.t(c, 117 + j * 25, 16, q, { a: 'middle', f: '#2f2115', max: 178 })).join('');
    s += path(`M${x + 32} 404V240q68-72 136 0V404Z`, '#1e1a16') + path(`M${x + 42} 404V246q58-60 116 0V404Z`, DOOR[i]) + path(`M${x + 42} 290h116M${x + 42} 356h116`, 'none', '#000', 3, 'opacity=".25"') + dot(x + 144, 330, 7, '#f4d58a') + p.t(c, 331, L(23, 30), D3[i], { font: 'bold', a: 'middle', max: 92 });
  });
  s += [110, 890].map((x) => `<g transform="translate(${x} 214)">${box(-6, 8, 12, 58, '#6b4a26', 3)}<g class="tc" style="animation-delay:-${x / 1000}s">${path('M0 -40q26 30 10 50h-20q-16-20 0-50Z', '#ff9d2e')}${path('M0 -18q12 16 5 27h-10q-7-11 0-27Z', '#ffe27a')}</g></g>`).join('');
  s += box(120, 432, 760, 50, '#000', 8, 'opacity=".72"') + p.t(500, 464, 20, L('Exactly one of the three signs is telling the truth.', '3枚の看板のうち、本当のことを書いているのは1枚だけ。'), { a: 'middle', max: 730 });
  return p.done(s, L('Three doors with three signs. Exactly one sign is true.', '3つの扉と3枚の看板。本当なのは1枚だけ。') + ' ' + signs.map(([k, d], i) => `${D3[i]}: ${k} ${D3[d]}`).join('; '));
}
const TRAPS = [[['You fell into a pit of unread notifications.', '未読の通知がたまった穴に落ちました。'], '#28405e'], [['A mimic! The door was a merge conflict.', '扉に化けたマージコンフリクトでした。'], '#5a2a4a'], [['The floor opens. Below: a very old jQuery plugin.', '床が抜けました。下にあったのは、古いjQueryプラグイン。'], '#4a4424']];
function drawTrap(i, L) {
  const p = new Pic('x'), [t, bg] = TRAPS[i], r = rng('trap' + i); p.css = '.fall{animation:fall 1.8s ease-in infinite}@keyframes fall{from{transform:translateY(-190px) rotate(0)}to{transform:translateY(150px) rotate(320deg)}}';
  let s = box(0, 0, 1000, 500, bg) + times(9, (k) => `<ellipse cx="500" cy="${270 + k * 6}" rx="${430 - k * 44}" ry="${170 - k * 17}" fill="#000" opacity=".16"/>`) + times(7, (k) => path(`M${290 + k * 62} 430l22-92 22 92Z`, '#cfd3d6', '#7d858b', 2));
  s += `<g transform="translate(500 236)"><g class="fall">${dot(0, -30, 17, '#f4d5b0', 'stroke="#1f1a2b" stroke-width="5"')}${path('M0 -12V26M0 0l-26 -20M0 0l26 -20M0 26l-18 28M0 26l18 28', 'none', '#1f1a2b', 9, 'stroke-linecap="round"')}</g></g>`;
  return p.done(s + p.t(500, 72, 40, L('TRAPPED', 'ワナでした'), { font: 'bold', a: 'middle', f: '#ffcf1f' }) + p.t(500, 116, 21, L(...t), { a: 'middle', max: 900 }), L(...t));
}
function drawExit(seed, st, L) {
  const p = new Pic('e'); p.defs = '<linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset="1" stop-color="#ffe9b8"/></linearGradient>'; p.css = '.up{animation:up 3s ease-out backwards}@keyframes up{from{transform:translateY(120px)}}';
  let s = box(0, 0, 1000, 500, 'url(#dw)') + `<g class="up">${dot(260, 300, 96, '#fff6d8')}</g>` + path('M0 330Q240 270 500 320T1000 300V500H0Z', '#6fa36a') + path('M0 390Q300 340 620 392T1000 380V500H0Z', '#4f8451');
  s += p.t(500, 78, 38, L('You made it out', '脱出成功'), { font: 'bold', a: 'middle', f: '#3a2413' }) + box(560, 130, 380, 124, '#fffaf0', 10) + p.t(750, 166, 17, L("Today's password", '今日の合言葉'), { a: 'middle', f: '#6b5a48' }) + p.t(750, 214, 28, password(seed), { a: 'middle', f: '#a83a2c', font: 'mono', max: 350 }) + p.t(60, 420, 18, L('Survivors', '生還者'), { f: '#eaf4df' }) + p.t(60, 456, 20, st.escaped.length ? st.escaped.slice(0, 8).map((q) => q.who).join(', ') : L('Nobody yet. Sign the wall!', 'まだいません。壁に名前を残そう！'), { max: 880 });
  return p.done(s, L('The exit', '出口'));
}
export const newMaze = () => ({ escaped: [], count: 0 });
function mazeFiles(st, repo, seed, L) {
  const id = (f) => (f === 1 ? 'maze' : `maze-${hash(seed + 'floor' + f)}`), out = {}, D3 = [L('Left door', '左の扉'), L('Middle door', '中の扉'), L('Right door', '右の扉')], exit = `maze-${hash(seed + 'exit')}`;
  const trap = (f, d) => `maze-${hash(`${seed}trap${f}${d}`)}`;
  for (let f = 1; f <= FLOORS; f++) {
    const { exit: good } = riddle(seed, f); out[`maze-${f}.svg`] = drawRoom(seed, f, L, false);
    out[id(f) + '.md'] = `# ${L('Traps ahead', 'この先ワナあり')}\n\n![](maze-${f}.svg)\n\n${L('Exactly one sign is telling the truth. Which door do you open?', '本当のことを書いている看板は1枚だけ。どの扉を開ける？')}\n\n### ${[0, 1, 2].map((d) => `[${D3[d]}](${d === good ? (f === FLOORS ? exit : id(f + 1)) : trap(f, d)}.md)`).join(' · ')}\n`;
    [0, 1, 2].filter((d) => d !== good).forEach((d) => { const k = Math.floor(rng(`${seed}t${f}${d}`)() * TRAPS.length); out[trap(f, d) + '.md'] = `# ${L('Trapped', 'ワナでした')}\n\n![](trap-${k + 1}.svg)\n\n### [${L('Start again from the first floor', '地下1階からやり直す')}](maze.md)\n`; });
  }
  TRAPS.forEach((_, i) => { out[`trap-${i + 1}.svg`] = drawTrap(i, L); });
  out['maze-exit.svg'] = drawExit(seed, st, L); out['maze.svg'] = drawRoom(seed, 1, L, true);
  out[exit + '.md'] = `# ${L('You made it out', '脱出成功')}\n\n![](maze-exit.svg)\n\n### [${L('Sign the wall', '壁に名前を残す')}](${link(repo, `escaped ${password(seed)}`, go(L))})\n\n${L('The maze is rebuilt every day.', '迷路は毎日作り直されます。')}\n`;
  return out;
}
function escape(st, words, who, today, L, seed) {
  if ((words[0] ?? '').toUpperCase() !== password(seed)) return L('That is not today\'s password. The maze changes every day.', '今日の合言葉ではありません。迷路は毎日変わります。');
  if (st.escaped.some((q) => q.who === who && q.date === today)) return L('Your name is on the wall already today.', '今日はもう名前が残っています。');
  st.escaped = [{ who, date: today }, ...st.escaped].slice(0, 40); st.count++;
  return { ok: L('Your name is on the wall of survivors. Well done!', '生還者の壁に名前を残しました。おめでとう！') };
}

/* ================= shared ================= */
const clean = (s) => String(s).replace(/[^\p{L}\p{N}\-_. ]/gu, '').slice(0, 24);
export const newState = () => ({ v: 1, canvas: newCanvas(), reversi: newReversi(), maze: newMaze(), wreath: null });
/** Reads an issue title such as "toybox: paint M8 red". Returns the words to say back. */
export function move(state, title, who, today, L, seed) {
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(who)) return { ok: false, say: L('Only GitHub users can play.', 'GitHubのユーザーだけが遊べます。') };
  const m = /^toybox:\s*(paint|reversi|escaped)\s+(.{1,60})$/i.exec(String(title).trim()); if (!m) return { ok: false, say: L('I did not understand that. Please use one of the links on the game pages.', '読み取れませんでした。ゲームのページにあるリンクから遊んでください。') };
  const words = m[2].trim().split(/\s+/), kind = m[1].toLowerCase(), r = kind === 'paint' ? paint(state.canvas, words, who, today, L) : kind === 'reversi' ? play(state.reversi, words, who, today, L) : escape(state.maze, words, who, today, L, seed);
  return typeof r === 'string' ? { ok: false, say: r, kind } : { ok: true, say: r.ok, kind };
}
export function gameFiles(state, repo, seed, L) {
  return { 'canvas.svg': drawCanvas(state.canvas, L), 'canvas.md': canvasPage(state.canvas, repo, L, seed), 'reversi.svg': drawReversi(state.reversi, L), 'reversi.md': reversiPage(state.reversi, repo, L), ...mazeFiles(state.maze, repo, seed, L) };
}
