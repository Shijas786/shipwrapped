import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, createGitHub, summarize, readCalendar } from '../dist/server/github.js';
import { renderCard, theme } from '../dist/server/card.js';

const user = { login: 'builder', name: null, avatar_url: '', bio: null, followers: 3, public_repos: 2, created_at: '2019-01-01' };
const repos = [
  { name: 'north', language: 'TypeScript', pushed_at: '2026-01-02', stargazers_count: 9, forks_count: 1, html_url: 'https://github.com/builder/north', description: null, fork: false },
  { name: 'south', language: 'Ruby', pushed_at: '2025-01-02', stargazers_count: 2, forks_count: 1, html_url: 'https://github.com/builder/south', description: null, fork: false },
];
const events = [
  { type: 'PushEvent', created_at: '2026-01-02T23:00:00Z' },
  { type: 'PushEvent', created_at: '2025-01-02' },
  { type: 'WatchEvent', created_at: '2026-01-02' },
];

test('computes sampled repository and 2026 activity totals, verdict and duel', () => {
  const stats = summarize(user, repos, events);
  assert.equal(stats.totalStars, 11);
  assert.equal(stats.totalForks, 2);
  assert.equal(stats.reposActive2026, 1);
  assert.equal(stats.estimatedShips2026, 1);
  assert.equal(stats.peakVibe, 'Midnight Architect');
  assert.equal(stats.topLanguages[0].percentage, 50);
  assert.equal(stats.topRepos[0].name, 'north');
  assert.match(stats.niceNote, /north/);
  assert.match(stats.naughtyRoast, /11/);
  const weaker = summarize({ ...user, login: 'other', followers: 0, public_repos: 0 }, [], []);
  assert.equal(compare(stats, weaker).winner, 'builder');
  assert.equal(compare(stats, stats).winner, null);
});

test('handles an empty GitHub profile and empty leaderboard', () => {
  const stats = summarize({ ...user, public_repos: 0 }, [], []);
  assert.equal(stats.shippingScore, 0);
  assert.equal(stats.peakVibe, 'Stealth Mode');
  assert.deepEqual(stats.topLanguages, []);
  assert.deepEqual(stats.topRepos, []);
  assert.deepEqual(createGitHub().leaderboard(), []);
});

test('deduplicates concurrent fetches, caches across cases, and serves stale on rate limit', async () => {
  let time = 0, calls = 0, limited = false;
  const app = createGitHub(async url => {
    calls++;
    if (limited) return new Response(null, { status: 403, headers: { 'x-ratelimit-remaining': '0' } });
    return Response.json(url.includes('/repos?') ? repos : url.includes('/events/public') ? events : user);
  }, () => time);
  const [first, second] = await Promise.all([app.wrapped('BUILDER'), app.wrapped('builder')]);
  assert.deepEqual(first, second);
  time = 14 * 60_000;
  assert.equal((await app.wrapped('builder')).stale, false);
  assert.equal(calls, 4);
  assert.equal(app.leaderboard()[0].login, 'builder');
  time = 60 * 60_000;
  limited = true;
  assert.equal((await app.wrapped('builder')).stale, true);
  await assert.rejects(app.wrapped('new-builder'), { status: 429 });
});

test('rejects invalid and missing usernames with clean status codes', async () => {
  const app = createGitHub(async () => new Response(null, { status: 404 }));
  await assert.rejects(app.wrapped('no/such/user'), { status: 400 });
  await assert.rejects(app.wrapped('missing'), { status: 404 });
});

test('joins calendar labels in date order and renders share cards', async () => {
  const markup = [8,1,2,3,4,5,6,7].map(day => `<td data-date="2026-01-0${day}" id="contribution-day-component-0-${day}"></td>
    <tool-tip for="contribution-day-component-0-${day}">${day === 3 ? 'No' : day} contributions on January ${day}.</tool-tip>`).join('');
  const calendar = readCalendar(markup);
  assert.equal(calendar.total, 33);
  assert.equal(calendar.longest, 5);
  assert.deepEqual(calendar.weeks.slice(0,2), [25,8]);
  assert.equal(readCalendar('No data'), null);
  const stats = summarize(user, repos, events, calendar);
  const png = await renderCard(stats, theme('violet'));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.equal(theme('unknown'), 'aurora');
  assert.notDeepEqual(await renderCard(stats, 'aurora'), png);
});
