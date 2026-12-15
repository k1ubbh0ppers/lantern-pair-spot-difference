// Every prop the scenes can hold, drawn as a small painted vignette.
// A prop reads at a glance: bold silhouette, dark outline, one bright accent.
// variant 0/1/2 changes its pattern, which is itself a findable difference.

const OUTLINE = 'rgba(28,16,38,0.62)';

function ink(ctx, width = 2.2) {
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fill(); ctx.stroke();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
}
function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ink(ctx);
}
function shadow(ctx, s) {
  ctx.fillStyle = 'rgba(12,8,22,0.28)';
  ctx.beginPath(); ctx.ellipse(0, s * 0.92, s * 0.85, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
}

const DRAW = {
  lantern(ctx, el) {
    const s = el.s;
    line(ctx, 0, -s * 1.25, 0, -s * 0.72, OUTLINE, 2);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.5);
    glow.addColorStop(0, 'rgba(255,220,140,0.55)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.5, 0, Math.PI * 2); ctx.fill();
    ellipse(ctx, 0, 0, s * 0.72, s * 0.86, el.color);
    ctx.strokeStyle = 'rgba(28,16,38,0.35)'; ctx.lineWidth = 1.6;
    for (const t of [-0.42, 0, 0.42]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(t) * s + 3, s * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ink(ctx);
    box(ctx, -s * 0.3, -s * 0.98, s * 0.6, s * 0.18, '#8a4b16');
    box(ctx, -s * 0.3, s * 0.8, s * 0.6, s * 0.18, '#8a4b16');
    if (el.variant === 1) circle(ctx, 0, 0, s * 0.24, el.color2);
    if (el.variant === 2) { line(ctx, -s * 0.5, -s * 0.3, s * 0.5, -s * 0.3, el.color2, 4); line(ctx, -s * 0.55, s * 0.28, s * 0.55, s * 0.28, el.color2, 4); }
    line(ctx, 0, s * 0.98, 0, s * 1.3, el.color2, 3);
  },
  stall(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.85, -s * 0.05, s * 1.7, s * 0.85, '#7a4a2a');
    box(ctx, -s * 0.85, -s * 0.05, s * 1.7, s * 0.22, el.color2);
    for (let i = 0; i < 4; i++) circle(ctx, -s * 0.55 + i * s * 0.37, s * 0.45, s * 0.15, i % 2 ? el.color : '#ffe9a8');
    line(ctx, -s * 0.8, -s * 0.05, -s * 0.8, -s * 0.75, '#5d3a1e', 4);
    line(ctx, s * 0.8, -s * 0.05, s * 0.8, -s * 0.75, '#5d3a1e', 4);
    for (let i = 0; i < 5; i++) {
      const x = -s + i * s * 0.4;
      tri(ctx, x, -s * 0.72, x + s * 0.4, -s * 0.72, x + s * 0.2, -s * 0.38, i % 2 ? '#fff7e8' : el.color);
    }
    box(ctx, -s * 1.02, -s * 0.98, s * 2.04, s * 0.3, el.color);
  },
  sign(ctx, el) {
    const s = el.s; shadow(ctx, s);
    line(ctx, 0, s * 0.95, 0, -s * 0.35, '#5d3a1e', 5);
    box(ctx, -s * 0.95, -s * 0.95, s * 1.9, s * 0.72, el.color);
    box(ctx, -s * 0.82, -s * 0.84, s * 1.64, s * 0.5, '#fff7e8');
    ctx.fillStyle = '#33224a';
    ctx.font = `900 ${Math.max(11, s * 0.42)}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(el.word, 0, -s * 0.58);
    if (el.variant === 1) { circle(ctx, -s * 0.95, -s * 0.95, s * 0.14, el.color2); circle(ctx, s * 0.95, -s * 0.95, s * 0.14, el.color2); }
    if (el.variant === 2) tri(ctx, -s * 0.95, -s * 0.23, s * 0.95, -s * 0.23, 0, s * 0.05, el.color2);
  },
  banner(ctx, el) {
    const s = el.s;
    line(ctx, -s, -s * 0.7, s, -s * 0.7, OUTLINE, 2.4);
    for (let i = 0; i < 4; i++) {
      const x = -s + i * s * 0.5;
      tri(ctx, x, -s * 0.7, x + s * 0.5, -s * 0.7, x + s * 0.25, s * 0.15, i % 2 ? el.color : el.color2);
    }
    box(ctx, -s * 0.62, s * 0.28, s * 1.24, s * 0.44, el.color);
    ctx.fillStyle = '#fff7e8';
    ctx.font = `900 ${Math.max(10, s * 0.34)}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(el.word, 0, s * 0.51);
  },
  cat(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.save(); ctx.scale(el.flip, 1);
    ellipse(ctx, 0, s * 0.35, s * 0.62, s * 0.55, el.color);
    circle(ctx, s * 0.18, -s * 0.35, s * 0.46, el.color);
    tri(ctx, -s * 0.18, -s * 0.62, -s * 0.05, -s * 1.02, s * 0.16, -s * 0.7, el.color);
    tri(ctx, s * 0.34, -s * 0.72, s * 0.56, -s * 1.0, s * 0.6, -s * 0.55, el.color);
    tri(ctx, -s * 0.08, -s * 0.68, -s * 0.03, -s * 0.88, s * 0.08, -s * 0.7, '#ffb1c2');
    ctx.strokeStyle = el.color; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.arc(-s * 0.55, s * 0.45, s * 0.42, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    ink(ctx);
    circle(ctx, s * 0.05, -s * 0.4, s * 0.07, '#241a33');
    circle(ctx, s * 0.36, -s * 0.4, s * 0.07, '#241a33');
    tri(ctx, s * 0.16, -s * 0.26, s * 0.27, -s * 0.26, s * 0.21, -s * 0.17, '#ff8fa5');
    if (el.variant === 1) { line(ctx, -s * 0.4, s * 0.1, s * 0.3, s * 0.1, el.color2, 5); line(ctx, -s * 0.45, s * 0.45, s * 0.35, s * 0.45, el.color2, 5); }
    if (el.variant === 2) circle(ctx, s * 0.2, s * 0.05, s * 0.16, el.color2);
    ctx.restore();
  },
  kite(ctx, el) {
    const s = el.s;
    ctx.save(); ctx.scale(el.flip, 1);
    tri(ctx, 0, -s, s * 0.72, 0, 0, s * 0.2, el.color);
    tri(ctx, 0, -s, -s * 0.72, 0, 0, s * 0.2, el.color2);
    tri(ctx, -s * 0.72, 0, s * 0.72, 0, 0, s * 0.95, el.variant === 1 ? el.color : '#fff7e8');
    ctx.strokeStyle = 'rgba(255,247,232,0.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95);
    ctx.quadraticCurveTo(s * 0.5, s * 1.35, s * 0.1, s * 1.75); ctx.stroke();
    ink(ctx);
    for (let i = 0; i < 3; i++) tri(ctx, s * (0.22 - i * 0.05), s * (1.15 + i * 0.24), s * (0.48 - i * 0.05), s * (1.28 + i * 0.24), s * (0.16 - i * 0.05), s * (1.34 + i * 0.24), i % 2 ? el.color2 : el.color);
    ctx.restore();
  },
  umbrella(ctx, el) {
    const s = el.s; shadow(ctx, s);
    line(ctx, 0, s * 0.95, 0, -s * 0.25, '#5d3a1e', 4);
    for (let i = 0; i < 6; i++) {
      const a1 = Math.PI + (i / 6) * Math.PI;
      const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
      ctx.fillStyle = i % 2 ? '#fff7e8' : el.color;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.25);
      ctx.arc(0, -s * 0.25, s * 1.05, a1, a2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    circle(ctx, 0, -s * 1.32, s * 0.1, el.color2);
    if (el.variant === 2) ellipse(ctx, 0, s * 0.8, s * 0.7, s * 0.18, el.color2);
  },
  barrel(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ellipse(ctx, 0, 0, s * 0.62, s * 0.85, el.color);
    ctx.strokeStyle = 'rgba(28,16,38,0.4)'; ctx.lineWidth = 2;
    for (const t of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(t * s, -s * 0.8); ctx.lineTo(t * s, s * 0.8); ctx.stroke(); }
    ink(ctx);
    line(ctx, -s * 0.6, -s * 0.42, s * 0.6, -s * 0.42, el.color2, 5);
    line(ctx, -s * 0.6, s * 0.42, s * 0.6, s * 0.42, el.color2, 5);
    ellipse(ctx, 0, -s * 0.85, s * 0.5, s * 0.14, '#ffe9a8');
    if (el.variant === 1) circle(ctx, 0, 0, s * 0.2, el.color2);
  },
  star(ctx, el) {
    const s = el.s;
    ctx.fillStyle = el.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(ctx, 0, 0, s * 0.2, el.color2);
  },
  cloud(ctx, el) {
    const s = el.s;
    ctx.fillStyle = el.variant === 2 ? el.color : 'rgba(255,250,240,0.94)';
    ctx.beginPath();
    ctx.arc(-s * 0.55, s * 0.18, s * 0.42, 0, Math.PI * 2);
    ctx.arc(0, -s * 0.16, s * 0.58, 0, Math.PI * 2);
    ctx.arc(s * 0.58, s * 0.16, s * 0.44, 0, Math.PI * 2);
    ctx.arc(0, s * 0.3, s * 0.62, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    if (el.variant === 1) { circle(ctx, -s * 0.2, s * 0.05, s * 0.08, '#241a33'); circle(ctx, s * 0.24, s * 0.05, s * 0.08, '#241a33'); }
  },
  boat(ctx, el) {
    const s = el.s;
    ctx.save(); ctx.scale(el.flip, 1);
    line(ctx, 0, s * 0.45, 0, -s * 1.05, '#5d3a1e', 4);
    tri(ctx, s * 0.06, -s * 1.05, s * 0.06, s * 0.3, s * 0.78, s * 0.3, el.color);
    tri(ctx, -s * 0.06, -s * 0.85, -s * 0.06, s * 0.3, -s * 0.62, s * 0.3, el.color2);
    if (el.variant === 1) line(ctx, s * 0.1, -s * 0.55, s * 0.52, -s * 0.55, '#fff7e8', 5);
    ctx.fillStyle = '#7a4a2a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.42); ctx.lineTo(s * 0.95, s * 0.42);
    ctx.lineTo(s * 0.62, s * 0.9); ctx.lineTo(-s * 0.62, s * 0.9);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    line(ctx, -s * 0.95, s * 0.42, s * 0.95, s * 0.42, el.color, 6);
    tri(ctx, 0, -s * 1.05, s * 0.42, -s * 0.92, 0, -s * 0.78, el.color2);
    ctx.restore();
  },
  lighthouse(ctx, el) {
    const s = el.s; shadow(ctx, s);
    const beam = ctx.createLinearGradient(0, -s, s * 2.2, -s * 0.4);
    beam.addColorStop(0, 'rgba(255,240,170,0.55)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.95); ctx.lineTo(s * 2.3, -s * 1.35); ctx.lineTo(s * 2.3, -s * 0.25); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const wTop = s * (0.34 + i * 0.07), wBot = s * (0.41 + i * 0.07);
      const yTop = -s * 0.72 + i * s * 0.42, yBot = yTop + s * 0.42;
      ctx.fillStyle = i % 2 ? '#fff7e8' : el.color;
      ctx.beginPath();
      ctx.moveTo(-wTop, yTop); ctx.lineTo(wTop, yTop); ctx.lineTo(wBot, yBot); ctx.lineTo(-wBot, yBot);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    box(ctx, -s * 0.34, -s * 1.08, s * 0.68, s * 0.38, '#ffe9a8');
    tri(ctx, -s * 0.48, -s * 1.08, s * 0.48, -s * 1.08, 0, -s * 1.42, el.color2);
    circle(ctx, 0, -s * 0.89, s * 0.14, '#ffb03a');
  },
  gull(ctx, el) {
    const s = el.s;
    ctx.save(); ctx.scale(el.flip, 1);
    ellipse(ctx, 0, 0, s * 0.62, s * 0.34, '#ffffff');
    circle(ctx, s * 0.55, -s * 0.28, s * 0.3, '#ffffff');
    tri(ctx, s * 0.8, -s * 0.3, s * 1.25, -s * 0.16, s * 0.78, -s * 0.08, '#ffb03a');
    ctx.fillStyle = el.color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.15);
    ctx.quadraticCurveTo(-s * 0.7, -s * 1.0, -s * 1.3, -s * 0.75);
    ctx.quadraticCurveTo(-s * 0.65, -s * 0.3, s * 0.25, s * 0.05);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(ctx, s * 0.62, -s * 0.34, s * 0.07, '#241a33');
    if (el.variant === 1) line(ctx, -s * 0.5, s * 0.12, s * 0.4, s * 0.12, el.color2, 4);
    ctx.restore();
  },
  bird(ctx, el) {
    const s = el.s;
    ctx.save(); ctx.scale(el.flip, 1);
    ellipse(ctx, 0, 0, s * 0.6, s * 0.42, el.color);
    circle(ctx, s * 0.52, -s * 0.34, s * 0.34, el.color2);
    tri(ctx, s * 0.8, -s * 0.4, s * 1.3, -s * 0.2, s * 0.78, -s * 0.12, '#ffb03a');
    ellipse(ctx, -s * 0.12, -s * 0.05, s * 0.42, s * 0.24, el.color2, -0.5);
    tri(ctx, -s * 0.55, 0, -s * 1.2, -s * 0.35, -s * 1.05, s * 0.3, el.color);
    circle(ctx, s * 0.6, -s * 0.4, s * 0.08, '#241a33');
    if (el.variant === 2) tri(ctx, s * 0.35, -s * 0.62, s * 0.62, -s * 1.05, s * 0.68, -s * 0.55, el.color);
    ctx.restore();
  },
  buoy(ctx, el) {
    const s = el.s;
    ellipse(ctx, 0, s * 0.62, s * 0.85, s * 0.18, 'rgba(255,255,255,0.55)');
    tri(ctx, -s * 0.55, s * 0.55, s * 0.55, s * 0.55, 0, -s * 0.85, el.color);
    line(ctx, -s * 0.34, s * 0.05, s * 0.34, s * 0.05, '#fff7e8', 7);
    if (el.variant === 1) line(ctx, -s * 0.45, s * 0.34, s * 0.45, s * 0.34, el.color2, 6);
    circle(ctx, 0, -s * 0.92, s * 0.16, el.color2);
  },
  flag(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.save(); ctx.scale(el.flip, 1);
    line(ctx, -s * 0.5, s * 0.95, -s * 0.5, -s * 0.95, '#5d3a1e', 4);
    ctx.fillStyle = el.color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.2, -s * 1.15, s * 0.95, -s * 0.8);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.45, -s * 0.5, -s * 0.3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(ctx, s * 0.12, -s * 0.68, s * 0.17, el.variant === 1 ? '#fff7e8' : el.color2);
    ctx.restore();
  },
  fish(ctx, el) {
    const s = el.s;
    ctx.save(); ctx.scale(el.flip, 1);
    ellipse(ctx, 0, 0, s * 0.85, s * 0.45, el.color);
    tri(ctx, -s * 0.75, 0, -s * 1.35, -s * 0.5, -s * 1.35, s * 0.5, el.color2);
    tri(ctx, -s * 0.1, -s * 0.38, s * 0.35, -s * 0.85, s * 0.5, -s * 0.3, el.color2);
    circle(ctx, s * 0.5, -s * 0.12, s * 0.1, '#ffffff');
    circle(ctx, s * 0.53, -s * 0.12, s * 0.05, '#241a33');
    if (el.variant !== 2) { line(ctx, s * 0.05, -s * 0.4, s * 0.05, s * 0.4, '#fff7e8', 5); line(ctx, -s * 0.35, -s * 0.36, -s * 0.35, s * 0.36, '#fff7e8', 5); }
    ctx.restore();
  },
  pine(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.11, s * 0.45, s * 0.22, s * 0.55, '#5d3a1e');
    const greens = [el.color, el.color2, el.color];
    for (let i = 0; i < 3; i++) {
      const w = s * (0.95 - i * 0.24), y = s * (0.55 - i * 0.52);
      tri(ctx, -w, y, w, y, 0, y - s * 0.85, greens[i]);
    }
    if (el.variant === 1) for (let i = 0; i < 5; i++) circle(ctx, (i - 2) * s * 0.3, s * (0.25 - (i % 2) * 0.4), s * 0.09, i % 2 ? '#ffc44d' : '#ff5d5d');
    if (el.variant === 2) circle(ctx, 0, -s * 1.28, s * 0.13, '#ffc44d');
  },
  pagoda(ctx, el) {
    const s = el.s; shadow(ctx, s);
    for (let i = 0; i < 3; i++) {
      const w = s * (0.78 - i * 0.18), y = s * (0.85 - i * 0.58);
      box(ctx, -w * 0.62, y - s * 0.42, w * 1.24, s * 0.44, i % 2 ? '#fff3d8' : el.color2);
      ctx.fillStyle = el.color;
      ctx.beginPath();
      ctx.moveTo(-w, y - s * 0.4);
      ctx.quadraticCurveTo(0, y - s * 0.95, w, y - s * 0.4);
      ctx.quadraticCurveTo(0, y - s * 0.62, -w, y - s * 0.4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      box(ctx, -s * 0.13, y - s * 0.34, s * 0.26, s * 0.32, '#ffb03a');
    }
    line(ctx, 0, -s * 1.15, 0, -s * 1.45, '#8a4b16', 3);
    circle(ctx, 0, -s * 1.5, s * 0.1, '#ffc44d');
  },
  temple(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.85, s * 0.25, s * 1.7, s * 0.65, '#8c8578');
    for (let i = -2; i <= 2; i++) box(ctx, i * s * 0.34 - s * 0.09, -s * 0.28, s * 0.18, s * 0.55, '#a89f8c');
    box(ctx, -s * 0.95, -s * 0.42, s * 1.9, s * 0.18, '#6e675c');
    tri(ctx, -s * 0.8, -s * 0.42, s * 0.8, -s * 0.42, 0, -s * 1.15, el.color);
    circle(ctx, 0, -s * 0.62, s * 0.17, el.color2);
    box(ctx, -s * 0.2, s * 0.42, s * 0.4, s * 0.48, '#3a332a');
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-s * 0.9, -s * 0.4);
    ctx.quadraticCurveTo(-s * 0.55, s * 0.2, -s * 0.85, s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.9, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.6, s * 0.15, s * 0.88, s * 0.8); ctx.stroke();
    ink(ctx);
    if (el.variant === 1) circle(ctx, 0, -s * 1.28, s * 0.13, '#ffc44d');
  },
  house(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.78, -s * 0.18, s * 1.56, s * 1.08, el.color2);
    tri(ctx, -s * 0.98, -s * 0.18, s * 0.98, -s * 0.18, 0, -s * 1.02, el.color);
    box(ctx, s * 0.42, -s * 0.92, s * 0.24, s * 0.5, '#8c8578');
    box(ctx, -s * 0.18, s * 0.28, s * 0.38, s * 0.62, '#5d3a1e');
    circle(ctx, s * 0.1, s * 0.6, s * 0.045, '#ffc44d');
    box(ctx, -s * 0.62, s * 0.08, s * 0.34, s * 0.34, '#ffe9a8');
    box(ctx, s * 0.34, s * 0.08, s * 0.34, s * 0.34, '#ffe9a8');
    line(ctx, -s * 0.45, s * 0.08, -s * 0.45, s * 0.42, OUTLINE, 2);
    line(ctx, s * 0.51, s * 0.08, s * 0.51, s * 0.42, OUTLINE, 2);
    if (el.variant === 1) { circle(ctx, 0, -s * 0.52, s * 0.16, '#fff7e8'); }
    if (el.variant === 2) { line(ctx, -s * 0.78, s * 0.62, s * 0.78, s * 0.62, el.color, 5); }
  },
  snowman(ctx, el) {
    const s = el.s; shadow(ctx, s);
    circle(ctx, 0, s * 0.48, s * 0.55, '#ffffff');
    circle(ctx, 0, -s * 0.28, s * 0.4, '#ffffff');
    circle(ctx, 0, -s * 0.82, s * 0.3, '#ffffff');
    line(ctx, -s * 0.38, -s * 0.3, -s * 0.95, -s * 0.72, '#5d3a1e', 4);
    line(ctx, s * 0.38, -s * 0.3, s * 0.92, -s * 0.6, '#5d3a1e', 4);
    tri(ctx, s * 0.08, -s * 0.84, s * 0.62, -s * 0.74, s * 0.08, -s * 0.68, '#ff8a3d');
    circle(ctx, -s * 0.11, -s * 0.94, s * 0.045, '#241a33');
    circle(ctx, s * 0.13, -s * 0.94, s * 0.045, '#241a33');
    box(ctx, -s * 0.3, -s * 0.58, s * 0.6, s * 0.18, el.color);
    line(ctx, s * 0.28, -s * 0.42, s * 0.42, s * 0.05, el.color, 7);
    for (let i = 0; i < 3; i++) circle(ctx, 0, -s * 0.18 + i * s * 0.3, s * 0.06, el.color2);
    if (el.variant === 1) { box(ctx, -s * 0.34, -s * 1.32, s * 0.68, s * 0.1, '#33224a'); box(ctx, -s * 0.24, -s * 1.68, s * 0.48, s * 0.38, '#33224a'); }
  },
  gift(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.7, -s * 0.25, s * 1.4, s * 1.1, el.color);
    box(ctx, -s * 0.8, -s * 0.52, s * 1.6, s * 0.32, el.color2);
    box(ctx, -s * 0.13, -s * 0.52, s * 0.26, s * 1.37, '#ffe9a8');
    ellipse(ctx, -s * 0.3, -s * 0.72, s * 0.3, s * 0.17, el.color2, -0.6);
    ellipse(ctx, s * 0.3, -s * 0.72, s * 0.3, s * 0.17, el.color2, 0.6);
    if (el.variant === 1) circle(ctx, 0, s * 0.3, s * 0.17, '#fff7e8');
  },
  sled(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.save(); ctx.scale(el.flip, 1);
    box(ctx, -s * 0.85, -s * 0.15, s * 1.7, s * 0.22, el.color);
    for (let i = 0; i < 4; i++) line(ctx, -s * 0.7 + i * s * 0.45, -s * 0.15, -s * 0.7 + i * s * 0.45, s * 0.32, '#5d3a1e', 4);
    ctx.strokeStyle = el.color2; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 0.42); ctx.lineTo(s * 0.8, s * 0.42);
    ctx.quadraticCurveTo(s * 1.2, s * 0.42, s * 1.15, s * 0.02); ctx.stroke();
    ink(ctx);
    box(ctx, -s * 0.55, -s * 0.62, s * 0.62, s * 0.48, el.color2);
    box(ctx, -s * 0.62, -s * 0.78, s * 0.76, s * 0.18, '#ffe9a8');
    ctx.restore();
  },
  palm(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = s * 0.17;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95);
    ctx.quadraticCurveTo(s * 0.18, s * 0.1, s * 0.42, -s * 0.62); ctx.stroke();
    ink(ctx);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.95 - i * 0.19);
      const x = s * 0.42 + Math.cos(a) * s * 1.05;
      const y = -s * 0.62 + Math.sin(a) * s * 0.55 - s * 0.18;
      ctx.strokeStyle = i % 2 ? el.color : el.color2; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.62);
      ctx.quadraticCurveTo(s * 0.42 + Math.cos(a) * s * 0.62, -s * 0.62 + Math.sin(a) * s * 0.62 - s * 0.34, x, y + s * 0.3);
      ctx.stroke();
    }
    ink(ctx);
    circle(ctx, s * 0.3, -s * 0.5, s * 0.13, '#7a4a2a');
    circle(ctx, s * 0.55, -s * 0.44, s * 0.13, '#7a4a2a');
  },
  cherry(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.strokeStyle = '#5d3a2e'; ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95); ctx.lineTo(0, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.25); ctx.lineTo(-s * 0.55, -s * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(s * 0.58, -s * 0.42); ctx.stroke();
    ink(ctx);
    const blobs = [[-0.62, -0.55, 0.52], [0, -0.85, 0.62], [0.64, -0.58, 0.52], [-0.3, -0.32, 0.46], [0.34, -0.3, 0.46]];
    blobs.forEach(([bx, by, br], i) => circle(ctx, bx * s, by * s, br * s, i % 2 ? el.color2 : el.color));
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) circle(ctx, (i - 3) * s * 0.24, -s * (0.45 + (i % 3) * 0.22), s * 0.07, 'rgba(255,255,255,0.8)');
    if (el.variant === 1) circle(ctx, 0, -s * 0.55, s * 0.15, '#ff5d7e');
  },
  tent(ctx, el) {
    const s = el.s; shadow(ctx, s);
    tri(ctx, -s, s * 0.85, s, s * 0.85, 0, -s * 0.85, el.color);
    tri(ctx, -s * 0.34, s * 0.85, s * 0.34, s * 0.85, 0, -s * 0.18, '#3a2a1a');
    line(ctx, -s * 0.62, s * 0.3, s * 0.62, s * 0.3, el.color2, 5);
    if (el.variant === 1) line(ctx, -s * 0.82, s * 0.62, s * 0.82, s * 0.62, '#fff7e8', 5);
    line(ctx, 0, -s * 0.85, 0, -s * 1.2, '#5d3a1e', 3);
    tri(ctx, 0, -s * 1.2, s * 0.42, -s * 1.08, 0, -s * 0.94, el.color2);
  },
  camel(ctx, el) {
    const s = el.s; shadow(ctx, s);
    ctx.save(); ctx.scale(el.flip, 1);
    ellipse(ctx, 0, 0, s * 0.85, s * 0.45, '#d8a860');
    ellipse(ctx, -s * 0.28, -s * 0.42, s * 0.34, s * 0.3, '#d8a860');
    ellipse(ctx, s * 0.3, -s * 0.42, s * 0.3, s * 0.27, '#d8a860');
    box(ctx, -s * 0.42, -s * 0.72, s * 0.84, s * 0.3, el.color);
    if (el.variant === 1) line(ctx, -s * 0.42, -s * 0.57, s * 0.42, -s * 0.57, '#ffe9a8', 4);
    ctx.strokeStyle = '#d8a860'; ctx.lineWidth = s * 0.24;
    ctx.beginPath(); ctx.moveTo(s * 0.72, -s * 0.2);
    ctx.quadraticCurveTo(s * 1.05, -s * 0.75, s * 1.28, -s * 0.92); ctx.stroke();
    ink(ctx);
    ellipse(ctx, s * 1.36, -s * 0.92, s * 0.3, s * 0.18, '#d8a860');
    circle(ctx, s * 1.3, -s * 0.98, s * 0.05, '#241a33');
    for (const lx of [-0.58, -0.3, 0.42, 0.68]) line(ctx, lx * s, s * 0.32, lx * s, s * 0.95, '#c4934e', s * 0.15);
    line(ctx, -s * 0.85, -s * 0.1, -s * 1.05, s * 0.55, '#c4934e', 4);
    ctx.restore();
  },
  flower(ctx, el) {
    const s = el.s;
    line(ctx, 0, s * 0.95, 0, s * 0.1, '#2e7d4f', 4);
    ellipse(ctx, -s * 0.32, s * 0.55, s * 0.3, s * 0.14, '#3fae6a', -0.6);
    ellipse(ctx, s * 0.32, s * 0.72, s * 0.3, s * 0.14, '#2e7d4f', 0.6);
    const petals = el.variant === 2 ? 8 : 6;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * s * 0.42, -s * 0.28 + Math.sin(a) * s * 0.42, s * 0.34, s * 0.2, el.color, a);
    }
    circle(ctx, 0, -s * 0.28, s * 0.26, el.color2);
  },
  mushroom(ctx, el) {
    const s = el.s; shadow(ctx, s);
    box(ctx, -s * 0.28, -s * 0.05, s * 0.56, s * 0.85, '#fff3d8');
    ctx.fillStyle = el.color;
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.85, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    const spots = el.variant === 1 ? 2 : 4;
    for (let i = 0; i < spots; i++) {
      circle(ctx, (i - (spots - 1) / 2) * s * 0.36, -s * (0.42 + (i % 2) * 0.22), s * 0.13, '#fff7e8');
    }
    circle(ctx, -s * 0.12, s * 0.35, s * 0.06, '#241a33');
    circle(ctx, s * 0.14, s * 0.35, s * 0.06, '#241a33');
  },
};

export function drawProp(ctx, el) {
  const draw = DRAW[el.type] || DRAW.lantern;
  ctx.save();
  ctx.translate(el.x, el.y);
  ink(ctx);
  draw(ctx, el);
  ctx.restore();
}

export const PROP_TYPES = Object.keys(DRAW);
