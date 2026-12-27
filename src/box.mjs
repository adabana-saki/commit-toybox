import { PICTURES } from './toys/pictures.mjs';
import { gameFiles } from './toys/games.mjs';
import { cards, pickStyles } from './cards.mjs';
import { drawLetter, letterPage, drawWreath } from './toys/more.mjs';
export { PICTURES };
export const speak = (lang) => (en, ja) => (lang === 'ja' ? ja : en);
const GAMES = [['reversi', 'Visitors vs machine', '訪問者 対 AI', 'Play the next move against the machine.', 'だれでも次の一手を打てます。'], ['canvas', 'Paint with us', 'みんなの絵', 'One square a day each.', '1人1日1マス、みんなで1枚の絵を塗ります。'], ['maze', 'Traps ahead', 'この先ワナあり', 'Five floors of lying signs. A new maze every day.', 'うそつき看板の地下迷路。毎日作り直されます。'], ['letter', 'Old letter of the day', '今日のくずし字', 'Can you read it?', 'なんと読む？ 毎日1問。']];
export const NAMES = [...PICTURES.map((t) => t.id), 'letter'];
export const dailyToy = (date) => { const list = NAMES.filter((n) => n !== 'card'); return list[Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5) % list.length]; };

/** Every picture that needs only the numbers. */
export function pictures(D, lang, date, opt = {}) {
  const L = speak(lang), out = Object.fromEntries(PICTURES.map((t) => [`${t.id}.svg`, t.draw(D, L)]));
  out['letter.svg'] = drawLetter(date, L); out['letter.md'] = letterPage(date, L); out['today.svg'] = out[`${dailyToy(date)}.svg`];
  Object.assign(out, cards(D, L, pickStyles(opt.styles), opt));
  return out;
}
/** The pages people play on, redrawn after every move. */
export function table(state, repo, date, lang, cardsHere = false) {
  const L = speak(lang), out = gameFiles(state, repo, `${repo}${date}`.toLowerCase(), L); out['wreath.svg'] = drawWreath(state.wreath, L);
  const pic = (id, en, ja, a, b, page) => `## ${L(en, ja)}\n\n${L(a, b)}\n\n${page ? `[![](${id}.svg)](${id}.md)` : `![](${id}.svg)`}\n`;
  out['README.md'] = `# ${L('The toybox', 'おもちゃ箱')}\n\n${L('Click a game to play. The pictures are redrawn from real activity every day.', 'ゲームはクリックで遊べます。絵は本物の活動から毎日描き直されます。')}\n\n${GAMES.map(([id, ...r]) => pic(id, ...r, true)).join('\n')}\n${PICTURES.map((t) => pic(t.id, ...t.name, ...t.note)).join('\n')}\n${pic('wreath', 'Condolences', 'CIのお悔やみ状', 'Sent when a check fails.', 'チェックが失敗すると届きます。')}\n${cardsHere ? `## ${L('Cards in every style', 'いろいろな路線のカード')}\n\n${L('The same numbers as analysis cards, in neon, kawaii, pixel and more.', '同じ数字を、ネオン・かわいい・ドット絵などの分析カードで。')} [${L('See them all', '全部見る')}](cards/README.md)\n\n` : ''}---\n\n${L('Made with', '使ったもの：')} [commit-toybox](https://github.com/adabana-saki/commit-toybox)\n`;
  return out;
}
