import { digest, local, habits } from './data.mjs';
const API = process.env.GITHUB_API_URL || 'https://api.github.com';
const headers = (token) => ({ authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'commit-toybox' });
export async function rest(token, method, path, body) {
  const r = await fetch(API + path, { method, headers: headers(token), body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`GitHub answered ${r.status} to ${method} ${path}`);
  return r.status === 204 ? null : r.json();
}
async function graphql(token, query, variables) {
  const r = await fetch(process.env.GITHUB_GRAPHQL_URL || API + '/graphql', { method: 'POST', headers: headers(token), body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}. Is the token valid?`);
  const j = await r.json(); if (!j.data?.user) throw new Error(j.errors?.[0]?.message ?? `there is no GitHub user called "${variables.u}"`); return j.data;
}
/** Public facts only: private repositories never reach the pictures. */
export async function gather(user, token, tz = 'UTC', metro = null, hide = '') {
  const hidden = new Set(hide.toLowerCase().split(/[\s,]+/).filter(Boolean).map((n) => n.split('/').pop()));
  const { user: u } = await graphql(token, `query($u:String!){user(login:$u){id login contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}
    repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name isArchived isPrivate createdAt pushedAt diskUsage stargazerCount description primaryLanguage{name} languages(first:6,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
    readme:repository(name:$u){isPrivate object(expression:"HEAD:README.md"){... on Blob{text}}}}}`, { u: user });
  const nodes = u.repositories.nodes.filter((r) => !r.isPrivate && !hidden.has(r.name.toLowerCase())), repos = nodes.map((r) => ({ name: r.name, lang: r.primaryLanguage?.name ?? null, stars: r.stargazerCount, pushed: r.pushedAt, created: r.createdAt, size: r.diskUsage ?? 0, archived: r.isArchived, desc: r.description ?? null, langs: (r.languages?.edges ?? []).map((e) => [e.node.name, e.size]) }));
  const commits = [], stars = [];
  if (nodes.length) {
    const top = nodes.slice(0, 8), hot = nodes.filter((r) => r.stargazerCount).slice(0, 20), q = [...top.map((r, i) => `c${i}:repository(owner:$u,name:${JSON.stringify(r.name)}){defaultBranchRef{target{... on Commit{history(first:60,author:{id:$id}){totalCount nodes{messageHeadline committedDate}}}}}}`), ...hot.map((r, i) => `s${i}:repository(owner:$u,name:${JSON.stringify(r.name)}){stargazers(last:3){edges{starredAt node{login}}}}`)];
    const more = await graphql(token, `query($u:String!,$id:ID!){user(login:$u){id} ${q.join(' ')}}`, { u: u.login, id: u.id }).catch(() => ({}));
    top.forEach((r, i) => { const h = more[`c${i}`]?.defaultBranchRef?.target?.history; if (h?.totalCount != null) repos[i].commits = h.totalCount; for (const c of more[`c${i}`]?.defaultBranchRef?.target?.history?.nodes ?? []) commits.push({ message: c.messageHeadline, repo: r.name, at: c.committedDate }); });
    hot.forEach((r, i) => { for (const e of more[`s${i}`]?.stargazers?.edges ?? []) if (e.node.login !== u.login) stars.push({ who: e.node.login, repo: r.name, at: e.starredAt }); });
  }
  const newest = (a) => [...a].sort((x, y) => (x.at < y.at ? 1 : -1)), readme = u.readme && !u.readme.isPrivate ? u.readme.object?.text ?? null : null, now = new Date().toISOString();
  return digest({ user: u.login, now, today: local(now, tz).date, days: u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))), repos, ...habits(commits, tz), commits, commit: newest(commits)[0] ?? null, star: newest(stars)[0] ?? null, readmeImages: readme == null ? null : (readme.match(/<img\b|!\[/g) ?? []).length, metro });
}
