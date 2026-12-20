import express, { type ErrorRequestHandler } from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compare, createGitHub, GitHubError, type Wrapped } from './github.js';
import { renderCard, theme } from './card.js';

const app = express();
const github = createGitHub();
const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const index = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const slug = process.env.SHIPMAS_PROJECT_SLUG?.trim();
const escapeAttribute = (value: string) => value.replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const html = slug ? index.replace('</head>', () =>
  `<script defer src="https://app.merryshipmas.com/u.js" data-project="${escapeAttribute(slug)}"></script>\n</head>`) : index;

app.disable('x-powered-by');
app.get('/api/health', (_req, res) => res.json({ ok: true, version: '1.0.0' }));
app.get('/api/wrapped/:username', async (req, res) => {
  const { data, stale } = await github.wrapped(req.params.username);
  res.json({ ...data, stale });
});
app.get('/api/compare/:userA/:userB', async (req, res) => {
  const [a, b] = await Promise.all([github.wrapped(req.params.userA), github.wrapped(req.params.userB)]);
  res.json({ a: a.data, b: b.data, stale: a.stale || b.stale, ...compare(a.data, b.data) });
});
app.get('/api/leaderboard', (_req, res) => res.json(github.leaderboard()));
const images = new Map<string, { profile: Wrapped | null; buffer: Promise<Buffer> }>();
app.get(['/card.png', '/card/:username.png'], async (req, res) => {
  const username = typeof req.params.username === 'string' ? req.params.username : '';
  const mode = theme(req.query.theme);
  const version = typeof req.query.v === 'string' ? req.query.v : '';
  const key = `${username?.toLowerCase() ?? ''}:${mode}:${version}`;
  const profile = username
    ? (version ? github.snapshot(username, version) : null) ?? (await github.wrapped(username)).data
    : null;
  let image = images.get(key);
  if (!image || image.profile !== profile) {
    image = { profile, buffer: renderCard(profile, mode) };
    image.buffer.catch(() => { if (images.get(key) === image) images.delete(key); });
    images.set(key, image);
    if (images.size > 80) images.delete(images.keys().next().value!);
  }
  res.type('image/png').set('Cache-Control', 'public, no-cache').send(await image.buffer);
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(express.static(publicDir, { index: false, redirect: false }));
app.get(['/', '/u/:username', '/compare', '/leaderboard'], (req, res) => {
  const name = typeof req.params.username === 'string' ? req.params.username : '';
  const valid = name && /^[a-z\d-]{1,39}$/i.test(name);
  const title = valid ? `@${name} • GitHub 2026 | ShipWrapped` : 'ShipWrapped 2026 • Your year in code';
  const base = process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` :
    `${req.protocol}://${req.get('host')}`;
  const image = escapeAttribute(base + (valid ? `/card/${name}.png?theme=${theme(req.query.theme)}` : '/card.png'));
  const description = 'See your GitHub year as a winter skyline. Each tower is a week of contributions.';
  res.type('html').send(html.replace('</head>', () => `
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    </head>`));
});
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error instanceof GitHubError ? error.status : error instanceof URIError ? 400 : 500;
  if (status === 429) res.set('Retry-After', '60');
  res.status(status).json({ error: error instanceof GitHubError ? error.message :
    status === 400 ? 'Invalid request path.' : 'Something went wrong. Please try again.' });
};
app.use(handleError);
app.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('ShipWrapped is listening.'));
