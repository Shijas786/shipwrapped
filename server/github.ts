type Profile = {
  login: string; name: string | null; avatar_url: string; bio: string | null;
  followers: number; public_repos: number; created_at: string;
};
type Repository = {
  name: string; html_url: string; description: string | null; language: string | null;
  stargazers_count: number; forks_count: number; pushed_at: string; fork: boolean;
};
type Activity = { type: string; created_at: string };

export const YEAR = 2026;
export function readCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(id, Number(count.replaceAll(',', '')) || 0);
  }
  const days = new Map<number, number>();
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="2026-\d\d-\d\d"[^>]*>/g)) {
    const count = counts.get(tag.match(/\bid="([^"]+)"/)?.[1] ?? '');
    if (count === undefined) continue;
    const index = (Date.parse(tag.match(/data-date="([^"]+)"/)![1]) - Date.UTC(YEAR, 0, 1)) / 86400000;
    days.set(index, count);
  }
  if (!days.has(0) || days.size < 7) return null;
  const weeks = Array<number>(53).fill(0);
  let total = 0, active = 0, streak = 0, longest = 0;
  for (let i = 0; i < 365; i++) {
    const n = days.get(i) ?? 0;
    total += n;
    if (n) active++;
    streak = n ? streak + 1 : 0;
    longest = Math.max(longest, streak);
    weeks[Math.floor(i / 7)] += n;
  }
  return { total, active, longest, weeks };
}
const COLORS: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572a5', Ruby: '#cc342d',
  Rust: '#dea584', Go: '#00add8', C: '#a8b9cc', 'C++': '#f34b7d', HTML: '#e34c26',
  CSS: '#a78bfa', Shell: '#89e051', Java: '#b07219', Solidity: '#aa8df2',
};
const inYear = (value: string) => new Date(value).getUTCFullYear() === YEAR;

export function summarize(user: Profile, repos: Repository[], activity: Activity[], calendar: ReturnType<typeof readCalendar> = null) {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const reposActive2026 = repos.filter(repo => inYear(repo.pushed_at)).length;
  const ships = activity.filter(event => inYear(event.created_at) &&
    ['PushEvent', 'ReleaseEvent', 'CreateEvent'].includes(event.type));
  const estimatedShips2026 = ships.length;
  const languages = new Map<string, number>();
  for (const repo of repos) if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
  const classified = [...languages.values()].reduce((a, b) => a + b, 0);
  const topLanguages = [...languages].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, percentage: Math.round(count / classified * 100), color: COLORS[name] ?? '#6ee7b7' }));
  const topRepos = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count ||
    Date.parse(b.pushed_at) - Date.parse(a.pushed_at)).slice(0, 3).map(repo => ({
    name: repo.name, url: repo.html_url, description: repo.description, language: repo.language,
    color: repo.language ? COLORS[repo.language] ?? '#6ee7b7' : '#64748b',
    stars: repo.stargazers_count, forks: repo.forks_count,
  }));
  const vibe = { night: 0, early: 0, weekend: 0 };
  for (const event of ships) {
    const time = new Date(event.created_at);
    if ([0, 6].includes(time.getUTCDay())) vibe.weekend++;
    else if (time.getUTCHours() < 5 || time.getUTCHours() >= 22) vibe.night++;
    else if (time.getUTCHours() < 10) vibe.early++;
  }
  const peakVibe = vibe.weekend > vibe.early && vibe.weekend > vibe.night ? 'Weekend Warrior'
    : vibe.night > 0 && vibe.night >= vibe.early ? 'Midnight Architect'
    : vibe.early > 0 ? 'Early-Bird Shipper' : ships.length ? 'Daylight Deployer' : 'Stealth Mode';
  const shippingScore = Math.round(Math.min(100, Math.log10(totalStars + 1) * 7 +
    Math.min(reposActive2026, 25) * 1.4 + Math.min(estimatedShips2026, 25) * 1.2 + Math.min(languages.size, 5) * 2));
  const shippingGrade = shippingScore >= 90 ? 'S+' : shippingScore >= 75 ? 'S' : shippingScore >= 55 ? 'A+'
    : shippingScore >= 35 ? 'A' : 'B+';
  const archetype = languages.size >= 5
    ? { title: 'The Polyglot', tagline: 'One toolbox was never going to be enough.', emoji_free_badge: 'POLYGLOT' }
    : totalStars >= 1000 ? { title: 'The Open Source North Star', tagline: 'Builders find their way by your commits.', emoji_free_badge: 'NORTH STAR' }
    : estimatedShips2026 >= 8 ? { title: 'The Relentless Shipper', tagline: 'A green square is your kind of confetti.', emoji_free_badge: 'SHIPPER' }
    : { title: 'The Workshop Architect', tagline: 'Good things grow one commit at a time.', emoji_free_badge: 'ARCHITECT' };
  const repo = topRepos[0]?.name;
  const language = topLanguages[0]?.name;
  return {
    login: user.login, name: user.name, avatar_url: user.avatar_url, bio: user.bio, followers: user.followers,
    public_repos: user.public_repos, created_at: user.created_at, capturedAt: new Date().toISOString(),
    totalStars, totalForks, reposActive2026, estimatedShips2026, topLanguages, topRepos, calendar,
    peakVibe, shippingGrade, shippingScore, archetype, languageDiversity: languages.size,
    niceNote: repo ? `${repo} earned the workshop’s respect. ${language ? `Your ${language} streak is turning ideas into something people can use.` : 'You put your work out where others can build on it.'}`
      : `Santa sees @${user.login} keeping the public slate clean. There’s room for a first great ship.`,
    naughtyRoast: repo ? `Santa counted ${user.public_repos} public repos and ${totalStars} sampled stars. Meanwhile ${repo} is still waiting for everyone to stop saying “one more quick change.”`
      : `Zero visible repos. Even Santa’s workshop has a public release schedule, @${user.login}.`,
  };
}

export type Wrapped = ReturnType<typeof summarize>;
export class GitHubError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function createGitHub(fetcher: typeof fetch = fetch, now = Date.now) {
  const ttl = 60 * 60_000;
  const cache = new Map<string, { data: Wrapped; time: number }>();
  const pending = new Map<string, Promise<{ data: Wrapped; stale: boolean }>>();
  const snaps = new Map<string, Wrapped>();
  const board = new Map<string, Pick<Wrapped, 'login' | 'name' | 'avatar_url' | 'shippingScore' | 'shippingGrade' | 'archetype'>>();

  async function request<T>(endpoint: string): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'ShipWrapped/1.0' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const response = await fetcher(`https://api.github.com${endpoint}`, { headers, signal: AbortSignal.timeout(8_000) });
    if (response.status === 404) throw new GitHubError(404, 'That GitHub username was not found.');
    if (response.status === 429 || (response.status === 403 &&
      (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after')))) {
      throw new GitHubError(429, 'GitHub is rate-limiting requests. Give it a moment and try again.');
    }
    if (!response.ok) throw new GitHubError(502, 'GitHub is temporarily unavailable. Please try again.');
    return await response.json() as T;
  }

  async function wrapped(username: string) {
    const key = username.toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(key))
      throw new GitHubError(400, 'Enter a valid GitHub username.');
    const old = cache.get(key);
    if (old && now() - old.time < ttl) return { data: old.data, stale: false };
    const inFlight = pending.get(key);
    if (inFlight) return inFlight;
    const work = (async () => {
      try {
        const user = await request<Profile>(`/users/${key}`);
        const [repos, events, calendar] = await Promise.all([
          request<Repository[]>(`/users/${key}/repos?type=owner&sort=pushed&direction=desc&per_page=100`),
          request<Activity[]>(`/users/${key}/events/public?per_page=100`),
          fetcher(`https://github.com/users/${key}/contributions?from=${YEAR}-01-01&to=${YEAR}-12-31`,
            { signal: AbortSignal.timeout(4500), headers: { 'Accept-Language': 'en' } })
            .then(async r => r.ok ? readCalendar(await r.text()) : null).catch(() => null),
        ]);
        const data = summarize(user, repos, events, calendar);
        cache.delete(key);
        cache.set(key, { data, time: now() });
        snaps.set(`${key}:${data.capturedAt}`, data);
        if (snaps.size > 800) snaps.delete(snaps.keys().next().value!);
        if (cache.size > 500) cache.delete(cache.keys().next().value!);
        const { login, name, avatar_url, shippingScore, shippingGrade, archetype } = data;
        board.set(key, { login, name, avatar_url, shippingScore, shippingGrade, archetype });
        if (board.size > 500) board.delete(board.keys().next().value!);
        return { data, stale: false };
      } catch (error) {
        if (error instanceof GitHubError && error.status < 500 && error.status !== 429) throw error;
        if (old) return { data: old.data, stale: true };
        throw error instanceof GitHubError ? error : new GitHubError(502, 'GitHub could not be reached. Please try again.');
      } finally {
        pending.delete(key);
      }
    })();
    pending.set(key, work);
    return work;
  }

  return {
    wrapped,
    snapshot: (username: string, capturedAt: string) => snaps.get(`${username.toLowerCase()}:${capturedAt}`) ?? null,
    leaderboard: () => [...board.values()].sort((a, b) => b.shippingScore - a.shippingScore ||
      a.login.localeCompare(b.login)).slice(0, 25),
  };
}

export function compare(a: Wrapped, b: Wrapped) {
  const metrics = [
    { label: 'Stars', a: a.totalStars, b: b.totalStars },
    { label: 'Public Repos', a: a.public_repos, b: b.public_repos },
    { label: '2026 Activity', a: a.reposActive2026, b: b.reposActive2026 },
    { label: 'Language Diversity', a: a.languageDiversity, b: b.languageDiversity },
    { label: 'Followers', a: a.followers, b: b.followers },
    { label: 'Shipping Score', a: a.shippingScore, b: b.shippingScore },
  ];
  const winsA = metrics.filter(metric => metric.a > metric.b).length;
  const winsB = metrics.filter(metric => metric.b > metric.a).length;
  const winner = winsA === winsB ? null : winsA > winsB ? a.login : b.login;
  return { metrics, winner, summary: winner
    ? `@${winner} takes the duel, ${Math.max(winsA, winsB)}–${Math.min(winsA, winsB)} across the six metrics.`
    : `A holiday draw: ${winsA} category wins each. There’s room on the Nice List for both of you.` };
}
