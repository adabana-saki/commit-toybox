import { PICTURES, speak, pictures } from '../src/box.mjs';
import { digest, local, habits } from '../src/data.mjs';
import { STYLES, CARDS, drawCard } from '../src/cards.mjs';

const $ = (id) => document.getElementById(id), OWNER = 'adabana-saki', TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const WORDS = {
  en: { dh: 'The same numbers, nine outfits', dp: 'Thirteen analysis cards about your year and your projects. Pick a style: cool, cute, retro or quiet.', star: 'Star on GitHub', h1: 'Hatch your GitHub creature', lead: 'Every name hatches its own. Type yours to get a trading card, and a box of toys made from what you really did this year.', label: 'GitHub name', go: 'Hatch it', png: 'Save as PNG', share: 'Copy a link to this', copied: 'Copied', box: 'What is in the box', put: 'Put it on your profile', s1: 'Add the workflow', s1b: 'Open it on GitHub, filled in', s0b: 'Create the repository', again: 'Check again', s2: 'Paste this into your README', copy: 'Copy', play: 'Toys for your visitors', playt: "On a profile, people can also play reversi against the machine, paint a shared picture one square a day, and get lost in a maze of lying signs. Try them on the author's profile.", foot: 'The name is sent to GitHub and to github-contributions-api.jogruber.de, a public service that reads public contribution counts, and to nobody else. Everything is drawn in your browser.',
    s1t: (u) => `It goes in your profile repository, ${u}/${u}. It redraws everything once a day and answers the people who play.`, s0t: (u) => `Your profile README lives in a public repository with your own name, ${u}/${u}, and there is none yet. Create it with a README, then come back and press "Check again".`, busy: (u) => `Warming the egg of ${u}...`, none: (u) => `There is no GitHub user called "${u}". Check the spelling.`, bad: 'A GitHub name has only letters, digits and single hyphens.', down: 'GitHub could not be read just now. Try again in a minute.', limit: 'GitHub allows only a few looks an hour from one place, so the projects are missing for now. The rest is complete.' },
  ja: { dh: '同じ数字を、9つの着せ替えで', dp: '1年の活動とプロジェクトを分析する13枚のカード。かっこいい、かわいい、レトロ、静か。好きな路線を選べます。', star: 'スターを付ける', h1: 'あなたのGitHubの生き物を、かえそう', lead: '名前ごとに、決まった1匹が生まれます。名前を入れるとトレカになり、今年の本物の活動から作ったおもちゃも出てきます。', label: 'GitHubの名前', go: 'かえす', png: '画像で保存', share: 'リンクをコピー', copied: 'コピーしました', box: 'おもちゃ箱の中身', put: 'プロフィールに置く', s1: 'ワークフローを追加する', s1b: '入力済みの画面をGitHubで開く', s0b: 'リポジトリを作る', again: 'もう一度確認', s2: 'READMEに貼る', copy: 'コピー', play: '見に来た人が遊べるもの', playt: 'プロフィールに置くと、AIとのリバーシ、1日1マスずつ塗るみんなの絵、うそつき看板の迷路でも遊んでもらえます。作者のプロフィールで試せます。', foot: '名前の送り先は、GitHubと、公開の活動数を読み取る公開サービス github-contributions-api.jogruber.de だけです。絵はすべてあなたのブラウザの中で描いています。',
    s1t: (u) => `プロフィール用リポジトリ ${u}/${u} に入ります。1日1回すべてを描き直し、遊んだ人に返事をします。`, s0t: (u) => `プロフィールのREADMEは、自分と同じ名前の公開リポジトリ ${u}/${u} に置きます。まだ無いので、README付きで作ってから「もう一度確認」を押してください。`, busy: (u) => `${u} さんの卵を温めています…`, none: (u) => `「${u}」というGitHubユーザーは見つかりません。つづりを確認してください。`, bad: 'GitHubの名前に使えるのは、英数字とハイフンだけです。', down: '今はGitHubを読み取れません。1分ほどおいて試してください。', limit: 'GitHubを1時間に見られる回数を超えたため、プロジェクトの情報が抜けています。ほかはそろっています。' },
};
const url = new URL(location.href); let lang = url.searchParams.get('lang') ?? (navigator.language?.startsWith('ja') ? 'ja' : 'en'), picked = url.searchParams.get('toy') ?? 'card', raw = null, D = null, style = url.searchParams.get('style') ?? 'neon', user = '', branch = 'main', files = {}, blobs = [];
if (!WORDS[lang]) lang = 'en'; const w = () => WORDS[lang], ids = [...PICTURES.map((t) => t.id)]; if (!ids.includes(picked)) picked = 'card'; if (!STYLES.some((s) => s.id === style)) style = 'neon';
const blob = (s) => { const u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); blobs.push(u); return u; }, still = (s) => s.replace('</style>', '*{animation:none!important}</style>');
const src = (id, quiet) => (files[id] ? blob(quiet ? still(files[id]) : files[id]) : `gallery/${lang === 'ja' ? 'ja/' : ''}${id}.svg`);
function show() {
  const t = PICTURES.find((q) => q.id === picked), L = speak(lang); $('stage').src = src(picked); $('stage').alt = files[picked]?.match(/<title>([^<]*)/)?.[1] ?? L(...t.name); $('about').textContent = L(...t.note);
  for (const b of $('toys').children) b.setAttribute('aria-pressed', b.dataset.id === picked);
  $('acts').hidden = $('use').hidden = !user; if (!user) return;
  const flow = `name: toybox\non:\n  schedule: [{ cron: "41 3 * * *" }]\n  workflow_dispatch:\n  push: { paths: [.github/workflows/toybox.yml] }\n  issues: { types: [opened] }\nconcurrency: { group: toybox }\npermissions:\n  contents: write\n  issues: write\njobs:\n  play:\n    if: github.event_name != 'issues' || startsWith(github.event.issue.title, 'toybox:')\n    runs-on: ubuntu-latest\n    steps:\n      - uses: adabana-saki/commit-toybox@v1\n        with:\n          lang: ${lang}\n          timezone: ${TZ}\n`;
  $('s1t').textContent = branch ? w().s1t(user) : w().s0t(user); $('add').textContent = branch ? w().s1b : w().s0b; $('again').hidden = !!branch;
  $('add').href = branch ? `https://github.com/${user}/${user}/new/${encodeURIComponent(branch)}?filename=.github/workflows/toybox.yml&value=${encodeURIComponent(flow)}` : `https://github.com/new?name=${user}`;
  $('code').textContent = `[![${L('Open my toybox', 'おもちゃ箱を開ける')}](https://raw.githubusercontent.com/${user}/${user}/toybox/${picked}.svg)](https://github.com/${user}/${user}/blob/toybox/README.md)`;
}
function build() {
  const L = speak(lang), old = blobs; blobs = []; document.documentElement.lang = lang; for (const e of document.querySelectorAll('[data-t]')) e.textContent = w()[e.dataset.t]; $('lang').textContent = lang === 'ja' ? 'English' : '日本語'; $('lang').lang = lang === 'ja' ? 'en' : 'ja';
  if (raw) { D = digest(raw); const out = pictures(D, lang, raw.today, { styles: 'none' }); files = Object.fromEntries(ids.map((i) => [i, out[i + '.svg']])); }
  $('toys').replaceChildren(...PICTURES.map((t) => { const b = document.createElement('button'), i = new Image(), s = document.createElement('span'); b.type = 'button'; b.dataset.id = t.id; i.loading = 'lazy'; i.alt = ''; i.width = 1000; i.height = 500; i.src = src(t.id, true); s.textContent = L(...t.name); b.append(i, s); b.onclick = () => { picked = t.id; link(); show(); $('stage').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }; return b; }));
  $('games').replaceChildren(...[['reversi', 'Reversi', 'リバーシ'], ['canvas', 'Paint with us', 'みんなの絵'], ['maze', 'Trap maze', 'この先ワナあり'], ['letter', 'Old letter of the day', '今日のくずし字']].map(([id, ...n]) => { const a = document.createElement('a'), i = new Image(), s = document.createElement('span'); a.href = `https://github.com/${OWNER}/${OWNER}/blob/toybox/${id}.md`; i.loading = 'lazy'; i.alt = ''; i.width = 1000; i.height = 500; i.src = `gallery/${lang === 'ja' ? 'ja/' : ''}${id}.svg`; s.textContent = L(...n); a.append(i, s); return a; }));
  dress(); show(); setTimeout(() => old.forEach((u) => URL.revokeObjectURL(u)), 4000);
}
/** The analysis cards in the style that is picked. Only this part is redrawn when the style changes. */
function dress() {
  const L = speak(lang), T = STYLES.find((s) => s.id === style), card = (c) => (D ? blob(drawCard(c.id, style, D, L)) : `gallery/${lang === 'ja' ? 'ja/' : ''}cards/${style}/${c.id}.svg`);
  $('styles').replaceChildren(...STYLES.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = L(...s.name); b.setAttribute('aria-pressed', s.id === style); b.onclick = () => { style = s.id; link(); dress(); }; return b; }));
  $('stylenote').textContent = L(...T.note); $('cards').replaceChildren(...CARDS.map((c) => { const i = new Image(); i.loading = 'lazy'; i.alt = L(...c.name); i.width = c.w ?? 600; i.height = 300; if (c.w) i.className = 'wide'; i.src = card(c); return i; }));
  $('cardcode').hidden = !user; if (user) $('cardcode').textContent = `![](https://raw.githubusercontent.com/${user}/${user}/toybox/cards/${style}/hero.svg)\n<img src="https://raw.githubusercontent.com/${user}/${user}/toybox/cards/${style}/year.svg" width="49%"> <img src="https://raw.githubusercontent.com/${user}/${user}/toybox/cards/${style}/rhythm.svg" width="49%">`;
}
function link() { const u = new URL(location.pathname, location.origin); if (user) u.searchParams.set('user', user); if (picked !== 'card') u.searchParams.set('toy', picked); if (style !== 'neon') u.searchParams.set('style', style); history.replaceState(null, '', u); return u.href; }
const gh = async (p) => { const r = await fetch('https://api.github.com' + p); if (!r.ok) throw Object.assign(new Error(r.status), { status: r.status }); return r.json(); };
const profile = async (n) => { try { return (await gh(`/repos/${n}/${n}`)).default_branch; } catch (e) { return e.status === 404 ? null : 'main'; } };
async function make(name) {
  name = name.trim().replace(/^@|^(https?:\/\/)?(www\.)?github\.com\//gi, '').replace(/\/.*$/, ''); $('user').value = name;
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name)) { $('note').textContent = w().bad; return; }
  const go = document.querySelector('#ask button'); go.disabled = true; $('note').textContent = w().busy(name);
  try {
    const [res, repos, home] = await Promise.all([fetch(`https://github-contributions-api.jogruber.de/v4/${name}?y=last`), gh(`/users/${name}/repos?per_page=100&sort=pushed`).catch((e) => (e.status === 404 ? [] : null)), profile(name)]);
    if (res.status === 404) { $('note').textContent = w().none(name); return; } if (!res.ok) throw new Error(res.status);
    const days = (await res.json()).contributions; if (!days?.length) throw new Error('empty');
    const own = (repos ?? []).filter((r) => !r.fork && !r.private), real = own[0]?.owner.login ?? name, commits = [];
    await Promise.all(own.slice(0, 3).map(async (r) => { try { for (const c of await gh(`/repos/${real}/${r.name}/commits?author=${real}&per_page=40`)) commits.push({ message: c.commit.message.split('\n')[0], at: c.commit.author.date, repo: r.name }); } catch { /* an empty repository, or the hourly limit */ } }));
    commits.sort((a, b) => (a.at < b.at ? 1 : -1)); const iso = new Date().toISOString();
    raw = { user: real, now: iso, today: local(iso, TZ).date, days: days.map((d) => ({ date: d.date, count: d.count })), repos: own.map((r) => ({ name: r.name, lang: r.language, stars: r.stargazers_count, pushed: r.pushed_at, created: r.created_at, size: r.size, archived: r.archived })), ...habits(commits, TZ), commits, commit: commits[0] ?? null };
    user = real; branch = home; $('note').textContent = repos === null ? w().limit : ''; link(); build();
  } catch (e) { console.warn(e); $('note').textContent = w().down; } finally { go.disabled = false; }
}
async function png() {
  const img = new Image(); img.src = blob(still(files[picked]).replace('width="1000" height="500"', 'width="2000" height="1000"')); await img.decode(); const c = document.createElement('canvas'); c.width = 2000; c.height = 1000; c.getContext('2d').drawImage(img, 0, 0, 2000, 1000);
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${user}-${picked}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
}
const copy = async (b, text) => { try { await navigator.clipboard.writeText(text); } catch { return; } const t = b.dataset.t; b.textContent = w().copied; setTimeout(() => { b.textContent = w()[t]; }, 1600); };
$('ask').onsubmit = (e) => { e.preventDefault(); make($('user').value); }; $('lang').onclick = () => { lang = lang === 'ja' ? 'en' : 'ja'; build(); }; $('png').onclick = png; $('share').onclick = (e) => copy(e.currentTarget, link()); $('copy').onclick = (e) => copy(e.currentTarget, $('code').textContent); $('again').onclick = async () => { branch = await profile(user); show(); };
build(); if (url.searchParams.get('user')) make(url.searchParams.get('user'));
