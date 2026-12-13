import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { createRequire } from 'node:module';
import type { Wrapped } from './github.js';

const require = createRequire(import.meta.url);
GlobalFonts.registerFromPath(require.resolve('@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff'), 'Grotesk');

const palettes = {
  aurora: ['#060d24', '#095776', '#64ffca', '#fedd98', '#0e4561', '#0c2942'],
  ember: ['#210f32', '#b14355', '#ffa176', '#fff5b8', '#853654', '#471f43'],
  violet: ['#140e38', '#5343ac', '#e99aff', '#ffedc7', '#533b87', '#2f235f'],
};
export function theme(value: unknown) {
  return value === 'ember' || value === 'violet' ? value : 'aurora';
}

// One building per seven-day bucket, starting Jan 1. A quiet week leaves a gap.
export async function renderCard(data: Wrapped | null, mode: keyof typeof palettes) {
  const [ink, sky, light, gold, far, near] = palettes[mode];
  const c = createCanvas(1200, 630);
  const ctx = c.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 480);
  gradient.addColorStop(0, ink);
  gradient.addColorStop(.46, sky);
  gradient.addColorStop(.86, light);
  gradient.addColorStop(1, gold);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 630);
  let seed = 23;
  for (const char of data?.login ?? 'winter') seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function star(x: number, y: number, size: number) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    for (const [a, b] of [[1,0],[0,1],[-1,0],[0,-1]]) ctx.quadraticCurveTo(x, y, x + size * a, y + size * b);
    ctx.fill();
  }
  ctx.fillStyle = gold;
  ctx.shadowBlur = 85;
  ctx.shadowColor = gold;
  ctx.beginPath();
  ctx.arc(932, 207, 106, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  for (let i = 0; i < 260; i++) {
    const x = random() * 1200, y = random() * 375;
    if (x < 690 && y < 245) continue;
    if (i % 13 === 0) star(x,y,6 + random()*9);
    else ctx.fillRect(x, y, 2, 2);
  }
  for (let j = 0; j < 3; j++) {
    ctx.fillStyle = [far, near, ink][j];
    ctx.beginPath();
    ctx.moveTo(0, 530);
    for (let x = 0; x <= 1200; x += 6) {
      const y = 326 + j * 54 + Math.sin(x * .014 + j*2) * 36 + Math.cos(x * .037 + j*3) * 12 + random()*10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1200, 530);
    ctx.fill();
  }
  function pine(x: number, h: number) {
    ctx.fillStyle = ink;
    for (let i = 0; i < 4; i++) {
      const y = 490 - h + i*h*.18;
      const width = (.1 + i*.036)*h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y + h*.46);
      ctx.lineTo(x - width, y + h*.46);
      ctx.fill();
    }
  }
  for (let i = 0; i < 45; i++) pine(random()*1200, 36 + random()*55);
  for (const x of [0, 32, 64, 1137, 1170, 1200]) pine(x, 136 + random()*145);
  const weeks = data?.calendar?.weeks;
  const max = Math.max(1, ...weeks ?? []);
  weeks?.forEach((n, i) => {
    if (!n) return;
    const x = 97 + i * 19;
    const height = Math.round(60 + 155 * Math.sqrt(n/max));
    ctx.fillStyle = ink;
    ctx.fillRect(x, 490-height, 17, height);
    ctx.fillStyle = light;
    ctx.fillRect(x, 490-height, 17, 3);
    for (let j = 10; j < height - 5; j += 9) {
      for (let k = 3; k <= 11; k += 7) {
        ctx.fillStyle = random() > .67 ? gold : near;
        ctx.fillRect(x+k,490-height+j,4,4);
      }
    }
  });
  ctx.fillStyle = ink;
  ctx.fillRect(0, 488, 1200, 142);
  ctx.textAlign = 'left';
  function label(text: string, x: number, y: number, size: number, fill = '#fffaf0', width = 1040) {
    ctx.font = `bold ${size}px Grotesk`;
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y, width);
  }
  ctx.fillStyle = light;
  star(76, 64, 22);
  label('ShipWrapped   /   2026', 110, 74, 30, light);
  label(data ? `@${data.login}` : 'Your year in code.', 55, 164, 80, '#fffaf0', 702);
  label(data ? `${data.archetype.title}   /   ${data.shippingGrade}` : 'Every week shapes your skyline.', 60, 216, 35, gold, 700);
  const stats = !data ? [['01','UNWRAP'],['02','COMPARE'],['03','SHARE']] :
    data.calendar ? [[data.calendar.total,'CONTRIBUTIONS'], [data.calendar.active, 'ACTIVE DAYS'], [data.calendar.longest + ' days','BEST STREAK']] :
      [[data.totalStars,'SAMPLED STARS'], [data.public_repos,'PUBLIC REPOS'], [data.reposActive2026,'ACTIVE IN 2026']];
  stats.forEach(([n, title], i) => {
    label(n.toLocaleString('en-US'), 60 + i*380, 556, 49);
    label(String(title), 62 + i*380, 591, 21, light);
    if (i) { ctx.fillStyle = near; ctx.fillRect(365 + (i-1)*380, 520, 2, 70); }
  });
  return c.encode('png');
}
