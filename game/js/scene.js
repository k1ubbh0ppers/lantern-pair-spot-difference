// Scene building and painting. A scene is a list of props placed by a seeded
// rng over a painted backdrop; the twin is the same list with a handful of
// props mutated, and each mutation becomes one findable difference.

import { makeRng, clamp } from './rng.js';

export const PANEL_W = 560;
export const PANEL_H = 420;

const SKY_PROPS = new Set(['star', 'cloud', 'gull', 'bird', 'kite']);
const BIG_PROPS = new Set(['stall', 'house', 'pagoda', 'temple', 'lighthouse', 'tent', 'cherry', 'pine', 'palm', 'boat', 'camel', 'snowman']);
const ZONE = (type) => SKY_PROPS.has(type) ? [34, 128] : BIG_PROPS.has(type) ? [168, 268] : [262, 384];
const SIZE = (type, rng) => SKY_PROPS.has(type) ? rng.range(15, 25)
  : BIG_PROPS.has(type) ? rng.range(34, 50) : rng.range(20, 33);

export function buildScene(theme, seed, diffCount) {
  const rng = makeRng(seed);
  const original = [];
  let guard = 0;
  while (original.length < 66 && guard++ < 900) {
    const type = rng.pick(theme.props);
    const [yLo, yHi] = ZONE(type);
    const el = {
      id: original.length,
      type,
      x: rng.range(34, PANEL_W - 34),
      y: rng.range(yLo, yHi),
      s: SIZE(type, rng),
      color: rng.pick(theme.accents),
      color2: rng.pick(theme.accents),
      variant: rng.int(0, 2),
      flip: rng.chance(0.5) ? 1 : -1,
      word: rng.pick(theme.words),
    };
    if (el.color2 === el.color) el.color2 = theme.accents[(theme.accents.indexOf(el.color) + 2) % theme.accents.length];
    const crowded = original.some((o) => Math.abs(o.x - el.x) < (o.s + el.s) * 0.72 && Math.abs(o.y - el.y) < (o.s + el.s) * 0.55);
    if (!crowded) original.push(el);
  }
  original.sort((a, b) => a.y - b.y);

  // Choose spread-out props to mutate so differences cover the whole picture.
  const kinds = rng.shuffle(['recolor', 'vanish', 'grow', 'word', 'flip', 'pattern', 'shrink', 'recolor', 'appear', 'vanish', 'grow', 'word', 'flip', 'pattern', 'recolor']);
  const twin = original.map((el) => ({ ...el }));
  const diffs = [];
  const candidates = rng.shuffle(original.filter((el) => el.s >= 17));
  for (const el of candidates) {
    if (diffs.length >= diffCount) break;
    if (diffs.some((d) => Math.hypot(d.x - el.x, d.y - el.y) < 78)) continue;
    let kind = kinds[diffs.length % kinds.length];
    if (kind === 'word' && el.type !== 'sign' && el.type !== 'banner') kind = 'recolor';
    if (kind === 'flip' && !['sign', 'flag', 'cat', 'boat', 'camel', 'bird', 'gull', 'kite', 'sled'].includes(el.type)) kind = 'pattern';
    const target = twin.find((t) => t.id === el.id);
    if (kind === 'recolor') {
      const others = theme.accents.filter((c) => c !== el.color);
      target.color = rng.pick(others);
    } else if (kind === 'vanish') {
      twin.splice(twin.indexOf(target), 1);
    } else if (kind === 'grow') {
      target.s = el.s * 1.45;
    } else if (kind === 'shrink') {
      target.s = el.s * 0.58;
    } else if (kind === 'word') {
      target.word = rng.pick(theme.words.filter((w) => w !== el.word));
    } else if (kind === 'flip') {
      target.flip = -el.flip;
      if (el.type === 'sign' || el.type === 'banner') target.word = rng.pick(theme.words.filter((w) => w !== el.word));
    } else if (kind === 'pattern') {
      target.variant = (el.variant + 1) % 3;
      target.color2 = rng.pick(theme.accents.filter((c) => c !== el.color2));
    } else if (kind === 'appear') {
      const extra = { ...el, id: 1000 + diffs.length, x: clamp(el.x + rng.range(-46, 46), 36, PANEL_W - 36), y: clamp(el.y + rng.range(-30, 30), 40, PANEL_H - 34) };
      twin.push(extra);
      diffs.push({ x: extra.x, y: extra.y, r: Math.max(30, extra.s * 1.05), kind, found: false });
      continue;
    }
    diffs.push({ x: el.x, y: el.y, r: Math.max(30, el.s * 1.05), kind, found: false });
  }
  twin.sort((a, b) => a.y - b.y);
  return { original, twin, diffs };
}

// ---------------------------------------------------------------- painting

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function silhouette(ctx, rng, baseY, amp, color, jagged) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  let x = 0;
  while (x < PANEL_W) {
    const w = rng.range(38, 92);
    const peak = baseY - rng.range(amp * 0.35, amp);
    if (jagged) { ctx.lineTo(x + w / 2, peak); ctx.lineTo(x + w, baseY - rng.range(0, amp * 0.3)); }
    else ctx.quadraticCurveTo(x + w / 2, peak, x + w, baseY - rng.range(0, amp * 0.25));
    x += w;
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();
}

function skyline(ctx, rng, baseY, color) {
  ctx.fillStyle = color;
  let x = -8;
  while (x < PANEL_W) {
    const w = rng.range(42, 78);
    const h = rng.range(52, 128);
    ctx.fillRect(x, baseY - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - rng.range(14, 30));
    ctx.lineTo(x + w + 4, baseY - h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,0.85)';
    for (let wy = baseY - h + 14; wy < baseY - 14; wy += 20) {
      for (let wx = x + 8; wx < x + w - 8; wx += 17) {
        if (rng.chance(0.55)) ctx.fillRect(wx, wy, 7, 10);
      }
    }
    ctx.fillStyle = color;
    x += w + rng.range(2, 14);
  }
}

export function paintBackdrop(ctx, theme, seed) {
  const rng = makeRng(seed ^ 0x51ab);
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(0.55, theme.sky[1]);
  sky.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Celestial body with a halo, plus stars on night themes.
  const cx = PANEL_W - 86, cy = 66;
  const halo = ctx.createRadialGradient(cx, cy, 6, cx, cy, 92);
  halo.addColorStop(0, 'rgba(255,240,190,0.75)');
  halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 96, cy - 96, 192, 192);
  ctx.fillStyle = theme.celestialColor;
  ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.fill();
  if (theme.celestial === 'moon') {
    ctx.fillStyle = theme.sky[0];
    ctx.beginPath(); ctx.arc(cx + 13, cy - 7, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) {
      const sx = rng.range(4, PANEL_W - 4), sy = rng.range(4, 190);
      ctx.globalAlpha = rng.range(0.35, 1);
      ctx.fillRect(sx, sy, rng.range(1.2, 2.6), rng.range(1.2, 2.6));
    }
    ctx.globalAlpha = 1;
  }

  const kind = theme.backdrop;
  if (kind === 'market' || kind === 'snow') skyline(ctx, rng, 292, theme.far);
  else silhouette(ctx, rng, 268, kind === 'terraces' || kind === 'jungle' ? 118 : 82, theme.far, kind === 'desert' ? false : true);
  silhouette(ctx, rng, 322, 56, theme.mid, false);

  // Ground band with its own texture per backdrop.
  const groundY = kind === 'harbor' || kind === 'river' || kind === 'beach' ? 300 : 318;
  const g = ctx.createLinearGradient(0, groundY, 0, PANEL_H);
  g.addColorStop(0, theme.ground);
  g.addColorStop(1, theme.mid);
  ctx.fillStyle = g;
  ctx.fillRect(0, groundY, PANEL_W, PANEL_H - groundY);
  ctx.fillStyle = theme.groundLine;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, groundY, PANEL_W, 3);
  ctx.globalAlpha = 1;

  if (kind === 'terraces') {
    ctx.strokeStyle = 'rgba(216,247,160,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 252 + i * 34);
      ctx.bezierCurveTo(150, 232 + i * 34, 380, 272 + i * 34, PANEL_W, 246 + i * 34);
      ctx.stroke();
    }
  } else if (kind === 'desert') {
    ctx.strokeStyle = 'rgba(255,240,184,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 300 + i * 32);
      ctx.bezierCurveTo(160, 272 + i * 32, 360, 326 + i * 32, PANEL_W, 292 + i * 32);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(64,180,200,0.85)';
    ctx.beginPath(); ctx.ellipse(400, 392, 118, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(372, 388, 52, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'harbor' || kind === 'river' || kind === 'beach') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 26; i++) {
      const y = groundY + 12 + rng.range(0, PANEL_H - groundY - 22);
      const x = rng.range(6, PANEL_W - 70);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(22, 62), y); ctx.stroke();
    }
    if (kind === 'beach') {
      ctx.fillStyle = '#f7e3a8';
      ctx.beginPath();
      ctx.moveTo(0, PANEL_H); ctx.lineTo(0, 356);
      ctx.bezierCurveTo(170, 332, 390, 372, PANEL_W, 348);
      ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 356);
      ctx.bezierCurveTo(170, 332, 390, 372, PANEL_W, 348); ctx.stroke();
    }
  } else {
    // Speckled ground: stones, petals, snow sparkle or market cobbles.
    for (let i = 0; i < 130; i++) {
      ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.ellipse(rng.range(4, PANEL_W - 4), rng.range(groundY + 8, PANEL_H - 5), rng.range(2, 6), rng.range(1.2, 2.6), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (kind === 'market' || kind === 'snow') {
    // Strings of festoon lights sagging across the top of the scene.
    for (let row = 0; row < 2; row++) {
      const y0 = 26 + row * 44;
      ctx.strokeStyle = 'rgba(20,12,30,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + 54, PANEL_W + 6, y0 - 4); ctx.stroke();
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const x = -6 + t * (PANEL_W + 12);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 54) + t * t * (y0 - 4);
        ctx.fillStyle = theme.accents[i % theme.accents.length];
        ctx.beginPath(); ctx.arc(x, y + 7, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,190,0.35)';
        ctx.beginPath(); ctx.arc(x, y + 7, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (kind === 'jungle') {
    ctx.fillStyle = 'rgba(10,46,32,0.9)';
    for (let i = 0; i < 26; i++) {
      const x = rng.range(-10, PANEL_W + 10);
      ctx.beginPath();
      ctx.ellipse(x, rng.range(-14, 26), rng.range(20, 44), rng.range(9, 17), rng.range(-0.7, 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    for (let i = 0; i < 34; i++) {
      ctx.beginPath(); ctx.arc(rng.range(6, PANEL_W - 6), rng.range(120, 400), rng.range(1.4, 2.8), 0, Math.PI * 2); ctx.fill();
    }
  }
  // Soft vignette so the picture edges feel painted, not cropped.
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,6,20,0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export { roundRect };
