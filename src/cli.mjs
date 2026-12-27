#!/usr/bin/env node
/** What to do depends on why the workflow is running: a move, a pull request, a finished build, or the daily redraw. */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pictures, table, speak } from './box.mjs';
import { gather, rest } from './github.mjs';
import { local } from './data.mjs';
import { move, newState } from './toys/games.mjs';
import { review } from './toys/more.mjs';

const e = process.env, out = e.TOYBOX_OUT || 'toybox-dist', lang = e.TOYBOX_LANG === 'ja' ? 'ja' : 'en', L = speak(lang), tz = e.TOYBOX_TIMEZONE || 'UTC', token = e.GITHUB_TOKEN, repo = e.GITHUB_REPOSITORY || 'you/you';
const event = e.GITHUB_EVENT_PATH && existsSync(e.GITHUB_EVENT_PATH) ? JSON.parse(readFileSync(e.GITHUB_EVENT_PATH, 'utf8')) : {}, kind = e.GITHUB_EVENT_NAME ?? '';
const save = (files) => { mkdirSync(out, { recursive: true }); for (const [n, s] of Object.entries(files)) { mkdirSync(dirname(join(out, n)), { recursive: true }); writeFileSync(join(out, n), s); } };
const loadState = () => { try { return { ...newState(), ...JSON.parse(readFileSync(join(out, 'state.json'), 'utf8')) }; } catch { return newState(); } };
const keep = (state, today) => { if (existsSync(out)) for (const f of readdirSync(out)) if (/^maze-.*\.md$/.test(f)) rmSync(join(out, f)); save({ ...table(state, repo, today, lang, existsSync(join(out, 'cards', 'README.md'))), 'state.json': JSON.stringify(state) }); };

/** When many people play at once GitHub drops some of the waiting runs, so every run plays all the moves that are still open. */
async function waiting() {
  const now = event.issue && kind === 'issues' ? [event.issue] : []; let open = [];
  try { open = await rest(token, 'GET', `/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100`); } catch (err) { if (!now.length) return []; console.log(err.message); }
  const all = [...open, ...now].filter((i) => !i.pull_request && /^toybox:/i.test(i.title)); return [...new Map(all.map((i) => [i.number, i])).values()].sort((x, y) => x.number - y.number);
}
async function answer(state, today, i) {
  const r = move(state, i.title, i.user.login, today, L, `${repo}${today}`.toLowerCase()), page = { paint: 'canvas', reversi: 'reversi', escaped: 'maze' }[r.kind], home = `${e.GITHUB_SERVER_URL || 'https://github.com'}/${repo}/blob/${e.TOYBOX_BRANCH || 'toybox'}/${page ?? 'README'}.md`;
  await rest(token, 'POST', `/repos/${repo}/issues/${i.number}/comments`, { body: `${r.say}\n\n[${L('Back to the toybox', 'おもちゃ箱に戻る')}](${home})\n\n<sub>${L('The picture can take a minute or two to change.', '絵が変わるまで1、2分かかることがあります。')}</sub>` });
  await rest(token, 'PATCH', `/repos/${repo}/issues/${i.number}`, { state: 'closed', state_reason: r.ok ? 'completed' : 'not_planned' }); console.log(`#${i.number} ${r.say.split('\n')[0]}`);
}
const playAll = async (state, today) => { for (const i of await waiting()) await answer(state, today, i).catch((err) => console.log(`#${i.number} ${err.message}`)); };
async function onBuild(state) {
  const w = event.workflow_run, name = String(w.name).slice(0, 48);
  if (w.conclusion === 'success') { if (state.wreath && !state.wreath.back && state.wreath.name === name) state.wreath = { ...state.wreath, back: true, at: w.updated_at }; return; }
  if (w.conclusion !== 'failure') return;
  let cause = L('unknown', '不明'); try { const { jobs } = await rest(token, 'GET', `/repos/${repo}/actions/runs/${w.id}/jobs`); const j = jobs.find((q) => q.conclusion === 'failure'); cause = j?.steps?.find((q) => q.conclusion === 'failure')?.name ?? j?.name ?? cause; } catch { /* the notice goes out without a cause */ }
  const s = Math.max(1, Math.round((Date.parse(w.updated_at) - Date.parse(w.run_started_at ?? w.created_at)) / 1000)), age = s < 90 ? L(`${s} seconds`, `${s}秒`) : L(`${Math.round(s / 60)} minutes`, `${Math.round(s / 60)}分`);
  state.wreath = { name, cause: String(cause).slice(0, 60), age, who: w.actor?.login ?? '?', branch: String(w.head_branch ?? '').slice(0, 40), at: w.updated_at, back: false };
}
async function onPull() {
  const p = event.pull_request, seen = await rest(token, 'GET', `/repos/${repo}/issues/${p.number}/comments?per_page=100`); if (seen.some((c) => c.body?.includes('<!-- commit-toybox -->'))) return console.log('already reviewed');
  const files = (await rest(token, 'GET', `/repos/${repo}/pulls/${p.number}/files?per_page=100`)).map((f) => f.filename);
  const { body } = review({ number: p.number, title: p.title, user: p.user.login, additions: p.additions ?? 0, deletions: p.deletions ?? 0, files }, L);
  // On a pull request from a fork GitHub gives us a read-only token, so the review goes on the page of the run.
  try { await rest(token, 'POST', `/repos/${repo}/issues/${p.number}/comments`, { body: body + '\n\n<!-- commit-toybox -->' }); }
  catch (err) { if (!/ 403 /.test(err.message)) throw err; if (e.GITHUB_STEP_SUMMARY) appendFileSync(e.GITHUB_STEP_SUMMARY, body + '\n'); console.log(body); }
}
async function main() {
  const today = local(new Date().toISOString(), tz).date;
  if (kind.startsWith('pull_request')) return onPull();
  const state = loadState();
  if (kind === 'issues') { if (!/^toybox:/i.test(event.issue?.title ?? '')) return console.log('not a move'); await playAll(state, today); return keep(state, today); }
  if (kind === 'workflow_run') { await onBuild(state); await playAll(state, today); return keep(state, today); }
  const user = e.TOYBOX_USER || repo.split('/')[0]; let metro = null; const file = e.TOYBOX_METRO; if (file && existsSync(file)) metro = JSON.parse(readFileSync(file, 'utf8'));
  rmSync(join(out, 'cards'), { recursive: true, force: true }); save(pictures(await gather(user, token, tz, metro, e.TOYBOX_HIDE), lang, today, { styles: e.TOYBOX_STYLES || 'all', name: e.TOYBOX_NAME, tagline: e.TOYBOX_TAGLINE })); await playAll(state, today); keep(state, today); console.log(`${readdirSync(out).length} files in ${out}`);
}
if (process.argv[1]?.endsWith('cli.mjs')) main().catch((err) => { console.error('commit-toybox: ' + err.message); process.exit(1); });
