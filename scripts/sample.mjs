/** An invented account, for the gallery and the tests. */
import { rng } from '../src/draw.mjs';
import { digest } from '../src/data.mjs';
export function sample(over = {}) {
  const r = rng('toybox'), end = Date.parse('2026-12-27T00:00:00Z'), now = '2026-12-27T14:00:00Z', at = (d) => new Date(end - d * 864e5).toISOString();
  const days = Array.from({ length: 365 }, (_, i) => ({ date: at(364 - i).slice(0, 10), count: (i > 200 && i < 236) || r() < 0.3 ? 0 : Math.max(1, Math.round(Math.exp(r(0, 2.4)) * (1 + Math.max(0, Math.sin(i / 25))))) }));
  const repo = (name, lang, stars, pushed, created, size) => ({ name, lang, stars, pushed: at(pushed), created: at(created), size, archived: false });
  return digest({ user: 'octo-crafter', now, days, repos: [repo('teapot', 'TypeScript', 128, 0, 420, 5200), repo('moonbase', 'Rust', 34, 3, 260, 900), repo('dotfiles', 'Shell', 2, 21, 1500, 60), repo('soup-timer', 'Kotlin', 9, 88, 700, 2400), repo('todo-app', 'JavaScript', 3, 900, 903, 300), repo('my-blog', 'HTML', 1, 610, 1400, 8000), repo('untitled-3', 'Python', 0, 480, 482, 12), repo('chess-in-css', 'CSS', 61, 1300, 1500, 45)],
    hours: [9, 14, 8, 2, 0, 0, 0, 1, 3, 9, 12, 8, 5, 10, 13, 12, 9, 8, 6, 9, 14, 18, 16, 12], messages: ['Fix login redirect', 'Add teapot mode', 'Update deps', 'wip', 'Refactor parser', 'typo', 'Add tests', 'Make kettle faster', 'Revert "Make kettle faster"', 'Docs'], commit: { message: 'Add teapot mode', repo: 'teapot', at: at(0) }, star: { who: 'moss-fern', repo: 'teapot', at: at(2) }, bedtime: '02:41', readmeImages: 12, ...over });
}
