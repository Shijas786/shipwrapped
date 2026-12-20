import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { count, initials, Post, Studio } from './studio';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-800.css';
import { sound } from './lib/sound';
import './styles.css';

type Badge = { title: string; tagline: string; emoji_free_badge: string };
type Builder = { login: string; name: string | null; avatar_url: string; shippingScore: number; shippingGrade: string; archetype: Badge };
export type Wrapped = Builder & {
  capturedAt?: string;
  calendar: { total: number; active: number; longest: number; weeks: number[] } | null;
  stale: boolean; public_repos: number; totalStars: number; totalForks: number; estimatedShips2026: number;
  reposActive2026: number; peakVibe: string; niceNote: string; naughtyRoast: string;
  topLanguages: { name: string; color: string; percentage: number }[];
  topRepos: { name: string; url: string; description: string | null; language: string | null; color: string; stars: number; forks: number }[];
};
type Duel = { a: Wrapped; b: Wrapped; stale: boolean; winner: string | null; summary: string; metrics: { label: string; a: number; b: number }[] };
type IconName = 'snow' | 'arrow' | 'back' | 'gift' | 'duel' | 'trophy' | 'sound' | 'mute' | 'github' | 'link' | 'download' | 'star' | 'fork' | 'crown';
const paths: Record<IconName, ReactNode> = {
  snow: <><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>, back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  gift: <><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8H8a2.5 2.5 0 1 1 2.5-2.5L12 8Zm0 0h4a2.5 2.5 0 1 0-2.5-2.5L12 8Z"/></>,
  duel: <><path d="m5 4 15 15m-5-3 4-4M4 20l5-5m4-4 7-7m-4 0h4v4M4 16v4h4M4 8V4h4m8 16h4v-4"/></>,
  trophy: <><path d="M8 4h8v7a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8"/></>,
  sound: <><path d="M3 9v6h4l5 4V5L7 9H3m12 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></>,
  mute: <path d="M3 9v6h4l5 4V5L7 9H3m12 1 5 5m0-5-5 5"/>,
  github: <path d="M9 20c-4 1-4-2-6-2m12 4v-3.9c0-1 .2-1.4-.5-2C18 15.7 21 14.4 21 9a4.3 4.3 0 0 0-1-3c.1-.3.4-1.6-.2-3-1.3-.3-3 1-3.5 1.4a13 13 0 0 0-8.6 0C7.2 4 5.5 2.7 4.2 3c-.6 1.4-.3 2.7-.2 3a4.3 4.3 0 0 0-1 3c0 5.4 3 6.7 6.5 7.1-.7.6-.5 1.4-.5 2V22"/>,
  link: <path d="m9 15 6-6m-7 4-2 2a3 3 0 1 0 4 4l3-3m-2-8 3-3a3 3 0 0 1 4 4l-2 2"/>,
  download: <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9L12 3Z"/>,
  fork: <><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7m-6 5v5"/></>,
  crown: <path d="m3 6 4 4 5-6 5 6 4-4-2 11H5L3 6Zm2 14h14"/>,
};
function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let w = 0, h = 0, frame = 0;
    const dots = Array.from({ length: 65 }, () => ({ x: Math.random(), y: Math.random(), r: .3 + Math.random() * 1.6, v: .00015 + Math.random() * .0006 }));
    const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach((dot, i) => {
        dot.y = (dot.y + dot.v) % 1;
        ctx.fillStyle = i % 8 === 0 ? '#f2bd67aa' : '#b9eedd75';
        ctx.beginPath();
        ctx.arc(dot.x * w + Math.sin(dot.y * 11 + i) * 12, dot.y * h, dot.r, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    resize();
    addEventListener('resize', resize);
    draw();
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="snow" aria-hidden="true"/>;
}

function useRequest<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null });
  const [version, refresh] = useState(0);
  useEffect(() => {
    if (!path) return;
    const abort = new AbortController();
    setState({ path });
    fetch(path, { signal: abort.signal }).then(async response => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Something went wrong. Try again.');
      setState({ path, data: body });
    }).catch(error => { if (!abort.signal.aborted) setState({ path, error: error.message }); });
    return () => abort.abort();
  }, [path, version]);
  const active = state.path === path ? state : { data: undefined, error: undefined };
  return { ...active, loading: !!path && !active.data && !active.error, retry: () => refresh(x => x + 1) };
}
const demos = ['torvalds', 'shadcn', 'rauchg', 'Shijas786'];
function follow(go: (path: string) => void) {
  return (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(event.currentTarget.pathname);
  };
}
const sections = ['Builder ID', 'Language DNA', 'Trophy Shelf', 'Santa’s Verdict', 'Share Card'];
const tabs: { label: string; href: string; icon: IconName }[] = [
  { label: 'Unwrap', href: '/', icon: 'gift' }, { label: 'Compare', href: '/compare', icon: 'duel' }, { label: 'Leaderboard', href: '/leaderboard', icon: 'trophy' },
];

function Avatar({ builder, size = 52 }: { builder: Builder; size?: number }) {
  const [failed, setFailed] = useState(false);
  return <span className="avatar" style={{ width: size, height: size }}>{initials(builder.name || builder.login)}
    {builder.avatar_url && !failed && <img src={builder.avatar_url} alt="" onError={() => setFailed(true)}/>}</span>;
}
function Counter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setDisplay(value); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 620);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span aria-label={value.toLocaleString()}>{count(display)}</span>;
}

function Status({ error, retry }: { error?: string; retry: () => void }) {
  return <div className="panel status" role={error ? 'alert' : 'status'}>
    <Icon name={error ? 'snow' : 'gift'} size={30}/><h2>{error ? 'A snag at the workshop' : 'Unwrapping GitHub…'}</h2>
    <p>{error ?? 'The elves are counting stars and sorting commits.'}</p>
    {error && <button className="button secondary" onClick={retry}>Try again</button>}
  </div>;
}

function Landing({ go }: { go: (path: string) => void }) {
  const [username, setUsername] = useState('');
  const launch = (name: string) => { if (name.trim()) go('/u/' + encodeURIComponent(name.trim().replace(/^@/, ''))); };
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><span className="pulse"/> GITHUB YEAR IN REVIEW / 2026</p>
        <h1>Your code built<br/><em>a skyline.</em></h1>
        <p className="hero-description">Each tower is one week of GitHub contributions. Unwrap your city, hear it play, and share your year in code.</p>
        <form className="lookup" onSubmit={event => { event.preventDefault(); launch(username); }}>
          <label className="username-field"><Icon name="github" size={21}/><input aria-label="GitHub username" placeholder="Enter GitHub username" value={username} onChange={e => setUsername(e.target.value)} required maxLength={39} autoCapitalize="none" spellCheck={false}/></label>
          <button className="button primary" type="submit">Unwrap 2026 <Icon name="arrow"/></button>
        </form>
        <div className="demos"><span>QUICK UNWRAP</span>{demos.map(name => <button key={name} onClick={() => launch(name)}>{name}<span>↗</span></button>)}</div>
        <p className="quiet github-note"><Icon name="link" size={14}/> Public GitHub data only. No sign-in required.</p>
      </div>
      <button className="hero-art" onClick={() => launch('Shijas786')} aria-label="Open Shijas786’s story">
        <img src="/sample.png" alt="Example contribution skyline for Shijas786"/>
        <span className="ornament-spark spark-a">✦</span><span className="ornament-spark spark-b">✧</span>
        <span className="hero-coordinate coord-a">PLAY A REAL STORY ↗</span>
      </button>
    </section>
    <section className="feature-row" aria-label="What’s inside">
      {([
        ['gift', '01', 'Five chapters', 'From language DNA to Santa’s verdict.'],
        ['duel', '02', 'Builder duels', 'Put two GitHub years head to head.'],
        ['download', '03', 'Skyline studio', 'Three palettes. Save a PNG or post on X.'],
      ] as const).map(([icon, num, title, body]) => <article key={num} className="panel feature"><div className="feature-icon"><Icon name={icon}/></div><div><h2>{title}</h2><p>{body}</p></div><span>{num}</span></article>)}
    </section>
  </>;
}

function Story({ username, go }: { username: string; go: (path: string) => void }) {
  const request = useRequest<Wrapped>('/api/wrapped/' + encodeURIComponent(username));
  const [slide, setSlide] = useState(0);
  const [roast, setRoast] = useState(false);
  const [burst, setBurst] = useState(0);
  const data = request.data;
  function move(next: number) {
    const target = Math.max(0, Math.min(next, sections.length - 1));
    if (target !== slide) { setSlide(target); void sound.play('slide'); }
  }
  useEffect(() => {
    if (!data) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(slide - 1); }
      const activateControl = e.target instanceof HTMLElement && e.target.closest('button, a');
      if (e.key === 'ArrowRight' || (e.code === 'Space' && !activateControl)) { e.preventDefault(); move(slide + 1); }
    };
    addEventListener('keydown', handler);
    return () => removeEventListener('keydown', handler);
  }, [slide, data]);
  if (!data) return <Status error={request.error} retry={request.retry}/>;
  return <section className="story">
    <div className="story-top"><a href="/" onClick={follow(go)}><Icon name="back" size={15}/> Unwrap another</a><button onClick={() => move(4)}>Share card ↗</button></div>
    {data.stale && <p className="notice">Showing the latest saved snapshot while GitHub catches up.</p>}
    <div className="progress" aria-label="Story chapters">{sections.map((name, i) => <button key={name} className={i <= slide ? 'filled' : ''} aria-label={name} aria-current={i === slide ? 'step' : undefined} onClick={() => move(i)}/>)}</div>
    <article className={'panel story-panel ' + (slide === 3 ? (roast ? 'naughty' : 'nice') : '')} key={slide}>
      <div className="eyebrow">CHAPTER 0{slide + 1} / 05 <span className="eyebrow-line"/></div>
      {slide === 0 && <>
        <Studio data={data} intro/>
        <div className="stats">{[[data.totalStars, 'Stars'], [data.public_repos, 'Public repos'], [data.reposActive2026, 'Active repos in 2026']].map(([value, label]) => <div key={label}><strong><Counter value={Number(value)}/></strong><span>{label}</span></div>)}</div>
      </>}
      {slide === 1 && <><h1>Language DNA</h1><p className="slide-intro">Your <b>{data.peakVibe}</b> energy, translated into code.</p>
        <div className="languages">{data.topLanguages.length ? data.topLanguages.map((lang, i) => <div key={lang.name} className="language"><div><span><i style={{ background: lang.color }}/>{lang.name}</span><span>{lang.percentage}%</span></div><div className="meter"><i style={{ width: lang.percentage + '%', background: lang.color, animationDelay: (i * .06) + 's' }}/></div></div>) : <p className="notice">No primary languages reported for these public repositories.</p>}</div>
        <p className="quiet">Share of sampled repositories with a known primary language.</p></>}
      {slide === 2 && <><h1>2026 Trophy Shelf</h1><p className="slide-intro">The public repositories that made the most noise.</p><div className="repos">
        {data.topRepos.length ? data.topRepos.map((repo, i) => <a className="repo" key={repo.url} href={repo.url} target="_blank" rel="noreferrer"><span className="repo-index">0{i + 1}</span><div><strong>{repo.name} ↗</strong><p>{repo.description || 'No public description.'}</p><span><i style={{ background: repo.color }}/>{repo.language || 'Unclassified'}</span></div><div className="repo-stats"><span><Icon name="star" size={15}/>{count(repo.stars)}</span><span><Icon name="fork" size={15}/>{count(repo.forks)}</span></div></a>) : <p className="notice">No public repositories yet. The shelf is ready for your first ship.</p>}
      </div></>}
      {slide === 3 && <><h1>Santa’s Verdict</h1><p className="slide-intro">The workshop ran the numbers. Pick a list.</p><div className="segmented">{['Nice List', 'Naughty List Roast'].map((label, i) => <button key={label} aria-pressed={roast === Boolean(i)} onClick={() => { setRoast(Boolean(i)); setBurst(x => x + 1); void sound.play(i ? 'naughty' : 'nice'); }}>{label}</button>)}</div>
        <blockquote key={String(roast)}>{roast ? data.naughtyRoast : data.niceNote}</blockquote>
        <p className="quiet">Verdict counts repos and stars; the skyline counts contribution-calendar activity — same snapshot, two lenses.</p>
        {burst > 0 && <div className="burst" key={burst} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 360 / 14}deg)` }}/>)}</div>}</>}
      {slide === 4 && <><Studio data={data}/><button className="challenge" onClick={() => go('/compare?a=' + encodeURIComponent(data.login))}>Challenge another builder ↗</button></>}
    </article>
    <div className="story-controls"><button className="button secondary" disabled={slide === 0} onClick={() => move(slide - 1)}><Icon name="back"/> Prev</button><span>{sections[slide]} · {slide + 1} / 5</span><button className="button secondary" disabled={slide === 4} onClick={() => move(slide + 1)}>Next <Icon name="arrow"/></button></div>
    <p className="quiet sample-note">Skyline: 2026 contributions visible on GitHub. Grade: up to 100 public repos, their stars, languages and recent public activity. Not a measure of skill.</p>
  </section>;
}

function Compare({ query, go }: { query: URLSearchParams; go: (path: string) => void }) {
  const a = query.get('a') ?? '', b = query.get('b') ?? '';
  const [first, setFirst] = useState(a), [second, setSecond] = useState(b);
  const request = useRequest<Duel>(a && b ? '/api/compare/' + encodeURIComponent(a) + '/' + encodeURIComponent(b) : null);
  const duel = request.data;
  const launch = (x: string, y: string) => {
    if (x.trim() && y.trim()) {
      void sound.unlock();
      go('/compare?' + new URLSearchParams({ a: x.trim(), b: y.trim() }));
    }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); launch(first, second); };
  useEffect(() => { if (duel) void sound.play('duel'); }, [duel]);
  return <section className="inner-page"><header className="page-head"><p className="eyebrow">THE WINTER WORKSHOP / 02</p><h1>Builder <em>duel.</em></h1><p>Two builders. Six metrics. One GitHub year to settle it.</p></header>
    <div className="panel compare-search"><form onSubmit={submit}><label>BUILDER ONE<input value={first} onChange={e => setFirst(e.target.value)} placeholder="torvalds" required maxLength={39}/></label><span className="versus">VS</span><label>BUILDER TWO<input value={second} onChange={e => setSecond(e.target.value)} placeholder="rauchg" required maxLength={39}/></label><button className="button primary"><Icon name="duel"/> Reveal duel</button></form>
      <div className="demos"><span>QUICK MATCHUPS</span><button onClick={() => launch('torvalds', 'rauchg')}>torvalds vs rauchg ↗</button><button onClick={() => launch('shadcn', 'Shijas786')}>shadcn vs Shijas786 ↗</button></div></div>
    {(request.loading || request.error) && <Status error={request.error} retry={request.retry}/>}
    {duel && <article className="panel duel-panel">
      {duel.stale && <p className="notice">Showing a saved snapshot while GitHub catches up.</p>}
      <div className="duel-builders">{[duel.a, duel.b].map((builder, i) => <a key={i} href={'/u/' + builder.login} onClick={follow(go)}><Avatar builder={builder}/><strong>@{builder.login}</strong>{duel.winner === builder.login && <Icon name="crown" size={22}/>}</a>)}</div>
      <div className="duel-metrics">{duel.metrics.map(metric => { const max = Math.max(1, metric.a, metric.b); return <div key={metric.label}><div><strong>{count(metric.a)}</strong><span>{metric.label}</span><strong>{count(metric.b)}</strong></div><div className="duel-bars"><div className="meter"><i style={{ width: metric.a / max * 100 + '%' }}/></div><div className="meter"><i style={{ width: metric.b / max * 100 + '%' }}/></div></div></div>; })}</div>
      <div className="duel-verdict"><Icon name="crown" size={25}/><strong>{duel.winner ? '@' + duel.winner + ' wins' : 'A holiday draw'}</strong><p>{duel.summary}</p></div>
      <Post text={`GitHub showdown: ${duel.a.login} vs ${duel.b.login}. ${duel.summary.replace('@', '')}`} url={location.href}/>
    </article>}
  </section>;
}

function Leaderboard({ go }: { go: (path: string) => void }) {
  const request = useRequest<Builder[]>('/api/leaderboard');
  return <section className="inner-page"><header className="page-head"><p className="eyebrow">THE WINTER WORKSHOP / 03</p><h1>Shipping <em>leaderboard.</em></h1><p>Live rankings from builders unwrapped on this server.</p></header>
    {!request.data ? <Status error={request.error} retry={request.retry}/> : request.data.length === 0 ? <div className="panel status"><Icon name="trophy" size={30}/><h2>The board is waiting for its first builder.</h2><button className="button primary" onClick={() => go('/')}>Unwrap a builder <Icon name="arrow"/></button></div> :
      <div className="panel leaderboard"><table><thead><tr><th scope="col">RANK</th><th scope="col">BUILDER</th><th scope="col">GRADE</th><th scope="col">SHIP SCORE</th></tr></thead><tbody>{request.data.map((builder, i) => <tr key={builder.login}><td>{String(i + 1).padStart(2, '0')}</td><td><a href={'/u/' + builder.login} onClick={follow(go)}><Avatar builder={builder} size={38}/><span><strong>{builder.name || builder.login}</strong><small>@{builder.login}</small></span></a></td><td><span className="badge">{builder.shippingGrade}</span></td><td>{builder.shippingScore}</td></tr>)}</tbody></table></div>}
  </section>;
}

function App() {
  const [url, setUrl] = useState(location.pathname + location.search);
  const [enabled, setEnabled] = useState(sound.enabled);
  const current = new URL(url, location.origin);
  const path = current.pathname;
  const raw = path.match(/^\/u\/([^/]+)\/?$/)?.[1];
  let username = '';
  if (raw) { try { username = decodeURIComponent(raw); } catch { username = raw; } }
  const go = (next: string) => {
    if (next === url) return;
    history.pushState(null, '', next);
    setUrl(next);
    scrollTo({ top: 0, behavior: 'instant' });
  };
  useEffect(() => {
    const pop = () => setUrl(location.pathname + location.search);
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  return <><Snow/><header className="topbar"><div className="navframe"><a className="brand" href="/" onClick={follow(go)}><span className="brand-mark"><Icon name="snow" size={21}/></span><strong>ShipWrapped</strong><small>2026</small></a>
    <nav aria-label="Main navigation">{tabs.map(tab => { const active = tab.href === path || (tab.href === '/' && !!username); return <a href={tab.href} key={tab.href} aria-current={active ? 'page' : undefined} onClick={follow(go)}><Icon name={tab.icon} size={16}/>{tab.label}</a>; })}</nav>
    <button className="sound" aria-label={enabled ? 'Mute sound' : 'Unmute sound'} title={enabled ? 'Mute sound' : 'Unmute sound'} onClick={() => { const next = sound.toggle(); setEnabled(next); if (next) void sound.play('nice'); }}><Icon name={enabled ? 'sound' : 'mute'} size={19}/></button>
  </div></header><main className="frame">
    {username ? <Story key={username} username={username} go={go}/> : path === '/compare' ? <Compare key={url} query={current.searchParams} go={go}/> : path === '/leaderboard' ? <Leaderboard go={go}/> : <Landing go={go}/>}
  </main><footer className="frame footer"><span><Icon name="snow" size={15}/> ShipWrapped 2026</span><span>Made for builders who shipped anyway.</span><span>PUBLIC GITHUB DATA</span></footer></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
