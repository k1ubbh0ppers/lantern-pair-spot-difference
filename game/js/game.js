// Lantern Pair — game flow: scenes, hunting, combo scoring, hints, the atlas
// of eight places, achievements, and keyboard play beside the mouse.

import { THEMES, DIFFICULTIES, ACHIEVEMENTS } from './themes.js';
import { buildScene, paintBackdrop, PANEL_W, PANEL_H } from './scene.js';
import { drawProp } from './props.js';
import { SoundKit } from './audio.js';
import { hashSeed, clamp } from './rng.js';

const $ = (id) => document.getElementById(id);
const els = {
  a: $('panel-a'), b: $('panel-b'), sceneName: $('scene-name'),
  remain: $('remain-num'), score: $('score'), combo: $('combo'),
  clock: $('clock'), found: $('found-count'), pips: $('pips'),
  message: $('message'), diffChip: $('diff-chip'), hintCount: $('hint-count'),
  hintBtn: $('hint-btn'), pauseBtn: $('pause-btn'), soundBtn: $('sound-btn'),
  menuBtn: $('menu-btn'), menu: $('menu'), pause: $('pause'), result: $('result'),
  themeGrid: $('theme-grid'), totalStars: $('total-stars'),
  achievements: $('achievements'), floaters: $('floaters'), levelChip: $('level-chip'),
};
const sound = new SoundKit();
const params = new URLSearchParams(location.search);

const store = {
  read() {
    try { return JSON.parse(localStorage.getItem('lantern-pair') || '{}'); }
    catch { return {}; }
  },
  write(data) {
    try { localStorage.setItem('lantern-pair', JSON.stringify(data)); } catch { /* private mode */ }
  },
};
const save = Object.assign({ stars: {}, achievements: [], best: 0 }, store.read());

const game = {
  themeIndex: 0,
  difficulty: 'normal',
  scene: null,
  seed: 1,
  state: 'menu', // menu | playing | paused | won | lost
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 180,
  lastTick: 0,
  hintDiff: null,
  hintUntil: 0,
  particles: [],
  wrongMarks: [],
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  shuffleCount: 0,
};

function theme() { return THEMES[game.themeIndex]; }
function diffConfig() { return DIFFICULTIES[game.difficulty]; }
function foundCount() { return game.scene.diffs.filter((d) => d.found).length; }
function remaining() { return game.scene.diffs.length - foundCount(); }

function startScene(themeIndex, difficulty, seedOverride) {
  game.themeIndex = themeIndex;
  game.difficulty = difficulty;
  game.shuffleCount += 1;
  game.seed = seedOverride ?? hashSeed(`${theme().id}-${difficulty}-${game.shuffleCount}-${Date.now() % 100000}`);
  const cfg = diffConfig();
  game.scene = buildScene(theme(), game.seed, cfg.diffs);
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = cfg.hints;
  game.hintsUsed = 0;
  game.timeLeft = cfg.seconds;
  game.hintDiff = null;
  game.particles = [];
  game.wrongMarks = [];
  game.state = 'playing';
  els.menu.classList.add('hidden');
  els.pause.classList.add('hidden');
  els.result.classList.add('hidden');
  setMessage(`${theme().name}: ${cfg.diffs} changes hide between the twins. Click one.`);
  syncHud();
  sound.startAmbient();
}

function setMessage(text) { els.message.textContent = text; }

function syncHud() {
  const cfg = diffConfig();
  els.sceneName.textContent = `${theme().name} · Spot the Difference`;
  els.remain.textContent = String(remaining());
  els.score.textContent = game.score.toLocaleString('en-US');
  els.combo.textContent = `×${Math.max(1, game.combo)}`;
  els.found.textContent = `${foundCount()} / ${game.scene.diffs.length}`;
  els.hintCount.textContent = String(game.hintsLeft);
  els.hintBtn.disabled = game.hintsLeft <= 0 || game.state !== 'playing';
  els.diffChip.textContent = `${cfg.label} · ${game.scene.diffs.length} differences`;
  els.levelChip.textContent = `Scene ${game.themeIndex + 1} of ${THEMES.length}`;
  const mins = Math.floor(Math.max(0, game.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, game.timeLeft) % 60);
  els.clock.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  els.clock.classList.toggle('low', game.timeLeft <= 20 && game.state === 'playing');
  els.pips.innerHTML = '';
  game.scene.diffs.forEach((d) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (d.found ? ' done' : '');
    pip.textContent = '✓';
    els.pips.appendChild(pip);
  });
}

function unlock(id) {
  if (!save.achievements.includes(id)) {
    save.achievements.push(id);
    store.write(save);
    const found = ACHIEVEMENTS.find((a) => a.id === id);
    if (found) setMessage(`Achievement unlocked: ${found.label}`);
  }
}

function floater(panel, x, y, text, cls = '') {
  const stage = $('stage').getBoundingClientRect();
  const rect = panel.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'floater ' + cls;
  node.textContent = text;
  node.style.left = `${rect.left - stage.left + (x / PANEL_W) * rect.width}px`;
  node.style.top = `${rect.top - stage.top + (y / PANEL_H) * rect.height}px`;
  els.floaters.appendChild(node);
  setTimeout(() => node.remove(), 1200);
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2;
    const speed = 40 + (i % 5) * 22;
    game.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 34,
      life: 0.85, age: 0,
      color: ['#5fe3b3', '#ffc44d', '#fff7e8', '#ff8fd1'][i % 4],
      r: 2.4 + (i % 3),
    });
  }
}

const FIND_LINES = [
  'Found it. The twin blinks first.',
  'Sharp eye — that one was hiding in plain sight.',
  'Ringed on both pictures. Keep the chain alive.',
  'Yes. One less secret between them.',
  'Caught. The lanterns approve.',
];

function guess(x, y, panel) {
  if (game.state !== 'playing') return;
  const hit = game.scene.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) {
    hit.found = true;
    hit.foundAt = performance.now();
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = diffConfig().baseScore * Math.max(1, game.combo);
    game.score += gained;
    if (game.hintDiff === hit) game.hintDiff = null;
    burst(hit.x, hit.y);
    floater(panel, hit.x, hit.y - 18, `+${gained}`, game.combo >= 4 ? 'combo' : '');
    if (game.combo >= 3) floater(panel, hit.x, hit.y + 30, `COMBO ×${game.combo}`, 'combo');
    sound.find(game.combo);
    unlock('first-find');
    if (game.combo >= 5) unlock('combo-5');
    setMessage(remaining() > 0
      ? `${FIND_LINES[foundCount() % FIND_LINES.length]} ${remaining()} still hiding.`
      : 'That was the last one.');
    if (remaining() === 0) finish(true);
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMarks.push({ x, y, at: performance.now() });
    floater(panel, x, y - 14, '−5s', 'bad');
    sound.wrong();
    setMessage('Not a change — the twins agree there. Five seconds burn away.');
    if (game.timeLeft <= 0) finish(false);
  }
  syncHud();
}

function useHint() {
  if (game.state !== 'playing' || game.hintsLeft <= 0) return;
  const open = game.scene.diffs.filter((d) => !d.found);
  if (!open.length) return;
  game.hintDiff = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = performance.now() + 2600;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  sound.hint();
  setMessage('A lantern glows around one hiding change. Quick, before it fades.');
  syncHud();
}

function finish(won) {
  game.state = won ? 'won' : 'lost';
  sound.stopAmbient();
  let stars = 0;
  if (won) {
    const timeBonus = Math.floor(game.timeLeft) * 10;
    game.score += timeBonus;
    stars = 1 + (game.mistakes <= 2 ? 1 : 0) + (game.hintsUsed === 0 && game.mistakes === 0 ? 1 : 0);
    const prev = save.stars[theme().id] || 0;
    save.stars[theme().id] = Math.max(prev, stars);
    save.best = Math.max(save.best, game.score);
    store.write(save);
    if (game.hintsUsed === 0) unlock('no-hint');
    if (game.mistakes === 0) unlock('flawless');
    if (game.difficulty === 'expert') unlock('expert-clear');
    if (stars === 3) unlock('three-stars');
    if (game.timeLeft >= 60) unlock('speedy');
    if (THEMES.every((t) => (save.stars[t.id] || 0) > 0)) unlock('all-scenes');
    sound.win();
  } else {
    sound.lose();
    game.scene.diffs.forEach((d) => { d.revealed = true; });
  }
  $('result-stars').textContent = won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
  $('result-title').textContent = won ? 'Every change found' : 'The lanterns dimmed';
  $('result-line').textContent = won
    ? `${theme().name} is solved. Time bonus banked, combo best ×${Math.max(1, game.bestCombo)}.`
    : `${remaining()} change${remaining() === 1 ? '' : 's'} stayed hidden — they are ringed in rose. Study them, then retry.`;
  $('result-grid').innerHTML = [
    ['Score', game.score.toLocaleString('en-US')],
    ['Found', `${foundCount()} / ${game.scene.diffs.length}`],
    ['Mistakes', String(game.mistakes)],
    ['Hints used', String(game.hintsUsed)],
  ].map(([label, value]) => `<div><label>${label}</label><strong>${value}</strong></div>`).join('');
  setTimeout(() => els.result.classList.remove('hidden'), won ? 650 : 900);
  buildMenu();
  syncHud();
}

// ---------------------------------------------------------------- painting

function drawMarker(ctx, d, now) {
  const pop = d.foundAt ? clamp((now - d.foundAt) / 260, 0, 1) : 1;
  const r = (d.r + 4) * (0.6 + 0.4 * pop) + Math.sin(now / 420 + d.x) * 1.2;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,247,232,0.95)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#1fae76';
  ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.fillStyle = '#1fae76';
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.4, by + 4.4); ctx.lineTo(bx + 5.6, by - 4.6);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(canvas, elements, now) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  paintBackdrop(ctx, theme(), game.seed);
  for (const el of elements) drawProp(ctx, el);

  if (game.hintDiff && now < game.hintUntil && !game.hintDiff.found) {
    const d = game.hintDiff;
    const pulse = 1 + Math.sin(now / 130) * 0.13;
    ctx.save();
    ctx.strokeStyle = '#ffc44d';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 16) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,196,77,0.16)';
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 16) * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const d of game.scene.diffs) {
    if (d.found) drawMarker(ctx, d, now);
    else if (d.revealed) {
      ctx.save();
      ctx.strokeStyle = '#ff5d7e'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  for (const mark of game.wrongMarks) {
    const age = (now - mark.at) / 700;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5d7e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
    ctx.restore();
  }
  for (const p of game.particles) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (game.crosshair.visible && game.state === 'playing') {
    const { x, y } = game.crosshair;
    ctx.save();
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ff7a45';
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.restore();
  }
  if (game.state === 'paused') {
    ctx.fillStyle = 'rgba(24,14,42,0.88)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 34px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COVERED', PANEL_W / 2, PANEL_H / 2);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - game.lastTick) / 1000 || 0);
  game.lastTick = now;
  if (game.state === 'playing' && !game.frozen) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.timeLeft = 0; finish(false); }
    const shownSecond = Math.ceil(game.timeLeft);
    if (shownSecond !== game.shownSecond) { game.shownSecond = shownSecond; syncHud(); }
  }
  game.particles = game.particles.filter((p) => (p.age += dt) < p.life);
  for (const p of game.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; }
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 700);
  drawPanel(els.a, game.scene.original, now);
  drawPanel(els.b, game.scene.twin, now);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- the atlas

function buildMenu() {
  els.themeGrid.innerHTML = '';
  let total = 0;
  THEMES.forEach((t, index) => {
    const stars = save.stars[t.id] || 0;
    total += stars;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'theme-card';
    const thumb = document.createElement('canvas');
    thumb.width = 560; thumb.height = 300;
    const ctx = thumb.getContext('2d');
    const seed = hashSeed(t.id + '-thumb');
    const scene = buildScene(t, seed, 5);
    ctx.save();
    ctx.scale(1, 300 / PANEL_H);
    paintBackdrop(ctx, t, seed);
    for (const el of scene.original) drawProp(ctx, el);
    ctx.restore();
    const meta = document.createElement('div');
    meta.className = 'theme-meta';
    meta.innerHTML = `<h3>${index + 1}. ${t.name}</h3><p>${t.blurb}</p>` +
      `<div class="theme-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div>`;
    card.append(thumb, meta);
    card.addEventListener('click', () => { sound.ensure(); sound.click(); startScene(index, game.difficulty); });
    els.themeGrid.appendChild(card);
  });
  els.totalStars.textContent = `★ ${total} / ${THEMES.length * 3}`;
  els.achievements.innerHTML = ACHIEVEMENTS.map((a) => {
    const earned = save.achievements.includes(a.id);
    return `<span class="badge${earned ? ' earned' : ''}" title="${a.hint}">${earned ? '★ ' : ''}${a.label}</span>`;
  }).join('');
}

// ---------------------------------------------------------------- input

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
for (const canvas of [els.a, els.b]) {
  canvas.addEventListener('pointerdown', (event) => {
    sound.ensure();
    const point = panelPoint(canvas, event);
    game.crosshair = { ...point, visible: false };
    guess(point.x, point.y, canvas);
  });
}

document.querySelectorAll('#difficulty-row button').forEach((btn) => {
  btn.addEventListener('click', () => {
    game.difficulty = btn.dataset.diff;
    document.querySelectorAll('#difficulty-row button').forEach((b) => b.classList.toggle('active', b === btn));
    sound.ensure(); sound.click();
  });
});

function togglePause(force) {
  if (game.state === 'playing' || force === true) {
    if (game.state !== 'playing') return;
    game.state = 'paused';
    els.pause.classList.remove('hidden');
    sound.stopAmbient();
  } else if (game.state === 'paused') {
    game.state = 'playing';
    els.pause.classList.add('hidden');
    sound.startAmbient();
  }
  syncHud();
}

els.hintBtn.addEventListener('click', useHint);
els.pauseBtn.addEventListener('click', () => togglePause());
$('resume-btn').addEventListener('click', () => togglePause());
$('quit-btn').addEventListener('click', () => { els.pause.classList.add('hidden'); game.state = 'menu'; buildMenu(); els.menu.classList.remove('hidden'); });
els.menuBtn.addEventListener('click', () => { game.state = 'menu'; sound.stopAmbient(); buildMenu(); els.menu.classList.remove('hidden'); });
els.soundBtn.addEventListener('click', () => {
  sound.ensure();
  els.soundBtn.textContent = sound.toggleMute() ? 'Sound off' : 'Sound on';
});
$('next-btn').addEventListener('click', () => startScene((game.themeIndex + 1) % THEMES.length, game.difficulty));
$('again-btn').addEventListener('click', () => startScene(game.themeIndex, game.difficulty));
$('result-menu-btn').addEventListener('click', () => { els.result.classList.add('hidden'); game.state = 'menu'; buildMenu(); els.menu.classList.remove('hidden'); });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (game.state !== 'playing') return;
  const step = event.shiftKey ? 34 : 15;
  const c = game.crosshair;
  if (key === 'arrowleft') { c.x = clamp(c.x - step, 8, PANEL_W - 8); c.visible = true; }
  else if (key === 'arrowright') { c.x = clamp(c.x + step, 8, PANEL_W - 8); c.visible = true; }
  else if (key === 'arrowup') { c.y = clamp(c.y - step, 8, PANEL_H - 8); c.visible = true; }
  else if (key === 'arrowdown') { c.y = clamp(c.y + step, 8, PANEL_H - 8); c.visible = true; }
  else if (key === ' ' || key === 'enter') { c.visible = true; guess(c.x, c.y, els.b); }
  else return;
  event.preventDefault();
});

// ---------------------------------------------------------------- boot

function presetShot(shot) {
  // Deterministic mid-game states for the maker's screenshots: the same code
  // paths a player reaches, with finds already ringed and the clock running.
  const setups = {
    1: { theme: 0, diff: 'normal', found: 4, score: 1850, combo: 4, time: 84, seed: 20261215 },
    2: { theme: 1, diff: 'hard', found: 5, score: 2640, combo: 3, time: 121, seed: 777001, hint: true },
    3: { theme: 6, diff: 'normal', found: 2, score: 450, combo: 2, time: 142, seed: 424242, menu: true },
    4: { theme: 3, diff: 'expert', found: 9, score: 6120, combo: 6, time: 96, seed: 909090 },
  };
  const setup = setups[shot];
  if (!setup) return false;
  game.frozen = true;
  startScene(setup.theme, setup.diff, setup.seed);
  game.scene.diffs.slice(0, setup.found).forEach((d) => { d.found = true; });
  game.score = setup.score;
  game.combo = setup.combo;
  game.bestCombo = setup.combo;
  game.timeLeft = setup.time;
  if (setup.hint) {
    game.hintDiff = game.scene.diffs[setup.found];
    game.hintUntil = performance.now() + 60000;
    game.hintsLeft -= 1;
    game.hintsUsed = 1;
    setMessage('A lantern glows around one hiding change. Quick, before it fades.');
  } else if (setup.combo >= 4) {
    setMessage(`Combo ×${setup.combo} — every next find pays ${setup.combo} times. ${remaining()} still hiding.`);
  }
  if (setup.menu) {
    save.stars = { 'lantern-market': 3, 'harbor-sunset': 2, 'tea-mountain': 3, 'snow-village': 1, 'cherry-town': 2 };
    save.achievements = ['first-find', 'combo-5', 'no-hint', 'flawless', 'three-stars'];
    game.state = 'menu';
    buildMenu();
    els.menu.classList.remove('hidden');
  }
  syncHud();
  return true;
}

buildMenu();
const shot = Number(params.get('shot') || 0);
if (!presetShot(shot)) {
  startScene(0, 'normal', hashSeed('lantern-market-first'));
  game.state = 'menu';
  els.menu.classList.remove('hidden');
  syncHud();
}
requestAnimationFrame(frame);
