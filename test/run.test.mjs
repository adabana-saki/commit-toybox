/** Runs the whole Action against a pretend GitHub. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const now = Date.now(), iso = (d) => new Date(now - d * 864e5).toISOString(), dir = mkdtempSync(join(tmpdir(), 'toybox-')), out = join(dir, 'out'), log = []; let open = [], comments = [], readOnly = false;
const user = { id: 'U1', login: 'amy', contributionsCollection: { contributionCalendar: { weeks: Array.from({ length: 53 }, (_, w) => ({ contributionDays: Array.from({ length: 7 }, (_, d) => ({ date: iso(370 - w * 7 - d).slice(0, 10), contributionCount: (w * d) % 5 })) })) } }, repositories: { nodes: [{ name: 'teapot', isArchived: false, isPrivate: false, createdAt: iso(300), pushedAt: iso(0), diskUsage: 90, stargazerCount: 1, primaryLanguage: { name: 'Go' } }, { name: 'secret-plans', isArchived: false, isPrivate: true, createdAt: iso(9), pushedAt: iso(0), diskUsage: 1, stargazerCount: 0, primaryLanguage: null }] }, readme: { isPrivate: false, object: { text: '![a](b) <img src=c>' } } };
const server = createServer((q, r) => { let b = ''; q.on('data', (c) => (b += c)); q.on('end', () => {
  const body = b && JSON.parse(b); log.push([q.method, q.url, body]); const send = (j, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(j)); };
  if (q.url === '/graphql') return send({ data: body.query.includes('repositories(') ? { user } : { user: { id: 'U1' }, c0: { defaultBranchRef: { target: { history: { nodes: [{ messageHeadline: 'Boil <water> & wait', committedDate: iso(0) }] } } } }, s0: { stargazers: { edges: [{ starredAt: iso(1), node: { login: 'bob' } }] } } } });
  if (q.url.includes('/issues?')) return send(open);
  if (q.url.endsWith('/jobs')) return send({ jobs: [{ name: 'build', conclusion: 'failure', steps: [{ name: 'Set up', conclusion: 'success' }, { name: 'Run npm test', conclusion: 'failure' }] }] });
  if (q.url.includes('/files')) return send([{ filename: 'src/a.js' }]);
  if (q.method === 'GET' && q.url.includes('/comments')) return send(comments); return readOnly && q.method === 'POST' ? send({}, 403) : send({});
}); });
await new Promise((ok) => server.listen(0, ok)); const port = server.address().port;
const run = (name, event, extra) => new Promise((ok) => { const f = join(dir, 'event.json'); writeFileSync(f, JSON.stringify(event ?? {})); log.length = 0; const p = spawn(process.execPath, ['src/cli.mjs'], { env: { PATH: process.env.PATH, GITHUB_API_URL: `http://127.0.0.1:${port}`, GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'amy/amy', GITHUB_EVENT_NAME: name, GITHUB_EVENT_PATH: f, TOYBOX_OUT: out, GITHUB_STEP_SUMMARY: join(dir, 'summary.md'), ...extra } }); let e = ''; p.stderr.on('data', (c) => (e += c)); p.on('close', (code) => ok({ code, e })); });
const every = () => readdirSync(out, { recursive: true }).map(String).filter((f) => statSync(join(out, f)).isFile());
const state = () => JSON.parse(readFileSync(join(out, 'state.json'), 'utf8')), issue = (title, login = 'bob') => ({ issue: { number: 7, title, user: { login } } });
test('the daily run draws everything and keeps private work private', async () => {
  const { code, e } = await run('schedule'); assert.equal(code, 0, e); for (const f of ['card.svg', 'today.svg', 'reversi.md', 'maze.md', 'README.md', 'state.json', 'wreath.svg', 'cards/README.md', 'cards/kawaii/hero.svg', 'cards/neon/spotlight.svg']) assert.ok(existsSync(join(out, f)), f);
  for (const f of every()) assert.doesNotMatch(readFileSync(join(out, f), 'utf8'), /secret-plans/, f); assert.match(readFileSync(join(out, 'phone.svg'), 'utf8'), /bob starred teapot/);
});
test('a move is played, answered and closed, and the other pictures stay', async () => {
  const { code, e } = await run('issues', issue('toybox: reversi d3')); assert.equal(code, 0, e); assert.equal(state().reversi.log.length, 2); const [c, p] = log.filter((l) => l[0] !== 'GET'); assert.equal(c[0], 'POST'); assert.match(c[2].body, /You played d3/); assert.deepEqual(p[2], { state: 'closed', state_reason: 'completed' }); assert.ok(existsSync(join(out, 'card.svg')));
  await run('issues', issue('toybox: reversi a1', 'cat')); assert.equal(state().reversi.log.length, 2); assert.equal(log.find((l) => l[0] === 'PATCH')[2].state_reason, 'not_planned');
});
test('moves that were skipped in a rush are played later, in order', async () => {
  const mk = (number, title, login, more) => ({ number, title, user: { login }, ...more }); open = [mk(9, 'toybox: paint B2 blue', 'dan'), mk(8, 'toybox: paint B2 red', 'eve'), mk(7, 'toybox: paint C3 green', 'bob'), mk(4, 'A real bug', 'zed'), mk(5, 'toybox: paint D4 red', 'pat', { pull_request: {} })];
  assert.equal((await run('issues', { issue: open[2] })).code, 0); const s = state().canvas; assert.equal(s.cells.B2, 'blue', 'the later painter is on top'); assert.equal(s.cells.C3, 'green'); assert.equal(s.cells.D4, undefined); assert.deepEqual(log.filter((l) => l[0] === 'PATCH').map((l) => l[1].split('/').at(-1)), ['7', '8', '9']); open = [];
});
test('ordinary issues are left alone', async () => { const { code } = await run('issues', issue('Your site is down')); assert.equal(code, 0); assert.equal(log.length, 0); });
test('a failed check gets flowers, and a later success takes them back', async () => {
  const w = { id: 5, name: 'test', actor: { login: 'amy' }, head_branch: 'main', run_started_at: iso(0.001), updated_at: iso(0) }; assert.equal((await run('workflow_run', { workflow_run: { ...w, conclusion: 'failure' } })).code, 0); assert.equal(state().wreath.cause, 'Run npm test'); assert.equal(state().reversi.log.length, 2, 'games survive');
  await run('workflow_run', { workflow_run: { ...w, name: 'other', conclusion: 'success' } }); assert.equal(state().wreath.back, false); await run('workflow_run', { workflow_run: { ...w, conclusion: 'success' } }); assert.equal(state().wreath.back, true);
});
test('a pull request is reviewed once', async () => {
  const p = { pull_request: { number: 3, title: 'Pour faster', user: { login: 'bob' }, additions: 9, deletions: 1 } }; assert.equal((await run('pull_request', p)).code, 0); const said = log.find((l) => l[0] === 'POST'); assert.match(said[2].body, /Pour faster/); comments = [{ body: said[2].body }]; await run('pull_request', p); assert.ok(!log.some((l) => l[0] === 'POST'));
  comments = []; readOnly = true; assert.equal((await run('pull_request', p)).code, 0, 'a fork is no reason to fail'); assert.match(readFileSync(join(dir, 'summary.md'), 'utf8'), /Pour faster/); readOnly = false;
});
test('hidden repositories stay out of every picture', async () => {
  const kept = user.repositories.nodes; user.repositories.nodes = [...kept, { ...kept[0], name: 'Old-Homework' }]; const seen = () => every().filter((f) => /old-homework/i.test(readFileSync(join(out, f), 'utf8')));
  assert.equal((await run('schedule')).code, 0); assert.ok(seen().includes('city.svg')); assert.equal((await run('schedule', {}, { TOYBOX_HIDE: 'amy/other, old-homework' })).code, 0); assert.deepEqual(seen(), []); user.repositories.nodes = kept;
});
test('a missing token or user fails with a clear message', async () => { user.repositories.nodes = []; assert.equal((await run('schedule')).code, 0, 'no repositories is fine'); server.close(); server.closeAllConnections(); assert.equal((await run('schedule')).code, 1); });
