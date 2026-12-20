import { useEffect, useState } from 'react';
import type { Wrapped } from './main';
import { sound } from './lib/sound';

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join('') || '?';
}
export const count = (n: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export function Post({ text, url }: { text: string; url: string }) {
  const query = new URLSearchParams({ text, url, hashtags: 'ShipWrapped' });
  return <a className="button primary" target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?${query}`}>
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1 1h7l6 8 7-8h2l-8 10 8 12h-7l-6-9-7 9H1l8-10zM4 3l13 18h3L7 3z"/></svg>
    Post on X
  </a>;
}

function Music({ weeks }: { weeks: number[] }) {
  const [playing, play] = useState(false);
  const [week, show] = useState(-1);
  const max = Math.max(...weeks);
  useEffect(() => {
    if (!playing) return;
    let i = 0;
    function tick() {
      if (i >= weeks.length || !sound.enabled()) {
        play(false);
        show(-1);
        return;
      }
      const n = weeks[i];
      if (n) void sound.note(n / max);
      show(i++);
    }
    tick();
    const timer = setInterval(tick, 150);
    return () => clearInterval(timer);
  }, [playing, weeks, max]);
  if (!max) return <p className="quiet">No visible contributions yet in 2026. An empty valley, ready to build.</p>;
  return <div className="music">
    <button className="button secondary" onClick={() => {
      if (!sound.enabled()) return;
      void sound.unlock();
      show(-1);
      play(!playing);
    }} disabled={!sound.enabled()}>{!sound.enabled() ? 'Unmute to play' : playing ? '■  Stop' : '▶  Play my year'}</button>
    <div className="wave" aria-hidden="true">{weeks.map((n,i) => <i key={i} className={i===week ? 'now' : ''} style={{height: 3 + 34*Math.sqrt(n/max)}}/>)}</div>
    <span className="quiet">{week >= 0 ? `W${week+1} · ${weeks[week]}` : 'Jan → Dec'}</span>
  </div>;
}

const palettes = ['aurora','ember','violet'];
export function Studio({ data, intro = false }: { data: Wrapped; intro?: boolean }) {
  const selected = new URLSearchParams(location.search).get('theme') ?? '';
  const [mode, setMode] = useState(palettes.includes(selected) ? selected : 'aurora');
  const [message, notify] = useState('');
  const [failed, fail] = useState(false);
  const [rendering, setRendering] = useState(false);
  const url = `${location.origin}/u/${data.login}?theme=${mode}`;
  const image = `/card/${data.login}.png?theme=${mode}${data.capturedAt ? `&v=${encodeURIComponent(data.capturedAt)}` : ''}`;
  const stats = data.calendar;
  const text = stats ? `${stats.total.toLocaleString()} contributions. ${stats.active} active days. One GitHub skyline for ${data.login}.\n\nTurn your 2026 into a city you can hear:`
    : `${data.login} got ${data.archetype.title} in the 2026 GitHub yearbook. What’s your builder type?`;
  async function copy() {
    try { await navigator.clipboard.writeText(url); notify('Link copied.'); }
    catch { notify(url); }
  }
  return <>
    <div className="studio-title">
      <h1>{intro ? stats ? 'Your skyline' : 'Builder card' : 'Card studio'}</h1>
      {intro ? <Post text={text} url={url}/> : <div className="palettes">{palettes.map(value =>
        <button key={value} aria-label={value} title={value} aria-pressed={mode === value}
          className={value} onClick={() => {
            setMode(value); notify(''); fail(false); setRendering(true);
            history.replaceState(null, '', `${location.pathname}?theme=${value}`);
            void sound.play('nice');
          }}/>)}</div>}
    </div>
    {failed ? <p role="alert">Card unavailable. <button onClick={() => { fail(false); setRendering(true); }}>Retry</button></p> :
      <img className={'print' + (rendering ? ' rendering' : '')} src={image} alt={`${data.login}, ${data.archetype.title}, grade ${data.shippingGrade}. ${text}`}
        onLoad={() => setRendering(false)} onError={() => { setRendering(false); fail(true); }}/>}
    {intro ? stats ? <Music weeks={stats.weeks}/> : <p className="quiet">GitHub’s contribution calendar is unavailable. Showing public repository stats instead.</p> :
      <><div className="actions">
        <Post text={text} url={url}/>
        <a className="button secondary" href={image} download={`shipwrapped-2026-${data.login}-${mode}.png`} onClick={() => void sound.play('download')}>Download PNG</a>
        <button className="button secondary" onClick={copy}>Copy link</button>
        {typeof navigator.share === 'function' && <button className="button secondary" onClick={() => navigator.share({text,url}).catch(() => notify('Share canceled.'))}>More apps</button>}
      </div>
      <p role="status" className="quiet">{message || 'X opens a draft with your link. Attach the PNG for a full-size photo.'}</p></>}
  </>;
}
