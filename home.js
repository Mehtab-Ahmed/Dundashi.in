// Home page: game cards that play themselves, the phone's game switcher, and the pile of pieces to pop.
const INK = '#1d1a3d', COLORS = ['#ff6b4e', '#ffc928', '#37c2a5', '#6bb4f5'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });

/* ---------- Self-playing previews, drawn on a 400 x 300 stage ---------- */
const DEMOS = {
  stack() {
    const BH = 36; let blocks, cur, cam, wait;
    const next = () => { const t = blocks.at(-1), d = blocks.length % 2 ? 1 : -1; cur = { w: t.w, x: d > 0 ? -t.w : 400, d, off: Math.random() < .4 ? 0 : rand(-16, 16) } };
    const reset = () => { blocks = [{ x: 110, w: 180 }]; cam = 0; wait = 0; next() };
    reset();
    return (x, dt) => {
      if (cur) {
        const t = blocks.at(-1), goal = t.x + cur.off;
        cur.x += cur.d * 330 * dt;
        if ((cur.x - goal) * cur.d >= 0) {
          const l = Math.max(goal, t.x), r = Math.min(goal + cur.w, t.x + t.w);
          blocks.push({ x: l, w: r - l });
          if (blocks.length > 13 || r - l < 50) { cur = null; wait = 1.2 } else next();
        }
      } else if ((wait -= dt) < 0) reset();
      cam += (Math.max(0, blocks.length - 4) * BH - cam) * Math.min(1, dt * 6);
      const draw = (b, i) => { x.fillStyle = `hsl(${(12 + i * 24) % 360} 85% 62%)`; x.fillRect(b.x, 300 - (i + 1) * BH + cam, b.w, BH) };
      blocks.forEach(draw); if (cur) draw(cur, blocks.length);
    };
  },
  pop() {
    const N = 8, M = 6, S = 45; let cols, wait, hot;
    const reset = () => { cols = Array.from({ length: N }, (_, c) => Array.from({ length: M }, (_, r) => ({ k: Math.floor(Math.random() * 4), x: c, y: r + M + 1 + r * .4 }))); wait = 1.3; hot = null };
    const biggest = () => {
      let top = new Set(); const seen = new Set();
      cols.forEach((col, c) => col.forEach((t, r) => {
        if (seen.has(t)) return;
        const g = new Set(), todo = [[c, r]];
        while (todo.length) { const [a, b] = todo.pop(), o = cols[a]?.[b]; if (!o || o.k !== t.k || g.has(o)) continue; g.add(o); seen.add(o); todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]) }
        if (g.size > top.size) top = g;
      }));
      return top;
    };
    reset();
    return (x, dt) => {
      if ((wait -= dt) < 0) {
        if (hot) { cols = cols.map(c => c.filter(t => !hot.has(t))).filter(c => c.length); hot = null; wait = .7 }
        else { hot = biggest(); wait = .45; if (hot.size < 2) reset() }
      }
      const e = Math.min(1, dt * 11);
      cols.forEach((col, c) => col.forEach((t, r) => {
        t.x += (c - t.x) * e; t.y += (r - t.y) * e;
        const on = hot?.has(t), g = on ? 4 : 0;
        x.fillStyle = on ? '#fff8e3' : COLORS[t.k];
        x.beginPath(); x.roundRect(22 + t.x * S - g / 2, 300 - 8 - (t.y + 1) * S - g / 2, 41 + g, 41 + g, 8); x.fill();
      }));
    };
  },
  dodge() {
    const rows = []; let px = 200, n = 0;
    const add = y => { const l = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); rows.push({ y, l: l.slice(0, 3), c: COLORS[[0, 2, 3][n++ % 3]] }) };
    add(20); add(-120);
    return (x, dt) => {
      rows.forEach(r => r.y += 165 * dt);
      if (rows[0].y > 300) rows.shift();
      if (rows.at(-1).y > -10) add(rows.at(-1).y - 140);
      const next = rows.find(r => r.y < 262);
      if (next) { const goal = [0, 1, 2, 3, 4].filter(l => !next.l.includes(l)).map(l => l * 80 + 40).sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0]; const m = 520 * dt; px += Math.max(-m, Math.min(m, goal - px)) }
      for (const r of rows) { x.fillStyle = r.c; for (const l of r.l) x.fillRect(l * 80, r.y, 80, 32) }
      x.fillStyle = '#ffc928'; x.beginPath(); x.arc(px, 246, 17, 0, 7); x.fill();
    };
  },
};

/* ---------- One animation loop; only things on screen are drawn ---------- */
const scenes = []; let paused = false, last = 0;
const watch = new IntersectionObserver(es => es.forEach(e => { scenes.find(s => s.canvas === e.target).on = e.isIntersecting }));
function addScene(canvas, draw) { scenes.push({ canvas, draw, on: false }); watch.observe(canvas) }
function loop(t) {
  const dt = Math.min((t - last) / 1000, .04); last = t;
  if (!paused) for (const s of scenes) if (s.on) s.draw(dt);
  requestAnimationFrame(loop);
}

/* ---------- Game cards ---------- */
for (const g of GAMES) {
  const li = el('li'), a = el('a'), foot = el('div', '', 'foot'), best = el('span', '', 'best');
  let art = el('img');
  if (DEMOS[g.folder] && !calm) {
    art = el('canvas'); art.width = 800; art.height = 600; art.setAttribute('aria-hidden', 'true');
    const x = art.getContext('2d'), draw = DEMOS[g.folder](); x.scale(2, 2);
    addScene(art, dt => { x.fillStyle = INK; x.fillRect(0, 0, 400, 300); draw(x, dt) });
  } else { art.src = `games/${g.folder}/cover.svg`; art.alt = '' }
  a.href = `games/${g.folder}/`; best.dataset.game = g.folder;
  foot.append(el('span', g.type + ' game'), best);
  a.append(art, el('h3', g.title), el('p', g.about), foot); li.append(a); $('games').append(li);
}
function showBests() {
  document.querySelectorAll('.best').forEach(b => {
    let v = 0; try { v = +localStorage.getItem(b.dataset.game + '-best') || 0 } catch {}
    b.textContent = v ? 'Your best: ' + v : '';
  });
}
showBests(); addEventListener('storage', showBests); addEventListener('pageshow', showBests);

/* ---------- Phone: switch between games ---------- */
for (const g of GAMES) {
  const b = el('button', g.title); b.type = 'button'; b.setAttribute('aria-pressed', g === GAMES[0]);
  b.onclick = () => {
    $('screen').contentWindow.location.replace(new URL(`games/${g.folder}/`, location.href));   // no extra Back steps
     $('screen').title = g.title + ', a playable game';
    for (const o of $('switch').children) o.setAttribute('aria-pressed', o === b);
  };
  $('switch').append(b);
}

/* ---------- Pile of pieces: push with the mouse, tap to pop ---------- */
{
  const c = $('pile'), x = c.getContext('2d'), H = 340, STEP = 1 / 120;
  let W = 0, balls = [], bits = [], popped = 0, spare = 0, mouse = null;
  const drop = y => { const r = rand(24, 40), px = rand(r, W - r); balls.push({ x: px, y, ox: px + rand(-1, 1), oy: y, r, a: rand(0, 6), k: Math.floor(Math.random() * 4) }) };
  function fit() {
    const w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2);
    if (w === W) return;
    W = w; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.max(12, Math.min(46, Math.round(W * 200 / 4600)));
    while (balls.length < n) drop(-rand(40, 900));
    balls.length = n;
    if (calm) { for (let i = 0; i < 900; i++) step(); draw() }
  }
  function step() {
    for (const b of balls) {
      const vx = (b.x - b.ox) * .998, vy = (b.y - b.oy) * .998;
      b.ox = b.x; b.oy = b.y; b.x += vx; b.y += vy + 1500 * STEP * STEP;
      if (mouse) { const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy) || 1, m = b.r + 26; if (d < m) { b.x += dx / d * (m - d) * .12; b.y += dy / d * (m - d) * .12 } }
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, d2 = dx * dx + dy * dy;
        if (d2 >= m * m) continue;
        const d = Math.sqrt(d2) || 1, s = (m - d) / d / 2; p.x -= dx * s; p.y -= dy * s; q.x += dx * s; q.y += dy * s;
      }
      for (const b of balls) {
        b.x = Math.max(b.r, Math.min(W - b.r, b.x));
        if (b.y > H - b.r) { b.y = H - b.r; b.ox += (b.x - b.ox) * .06 }
      }
    }
    for (const b of balls) {     // cap speed so nothing is flung away
      const dx = b.x - b.ox, dy = b.y - b.oy, d = Math.hypot(dx, dy); b.a += dx / b.r;
      if (d > 9) { b.ox = b.x - dx / d * 9; b.oy = b.y - dy / d * 9 }
    }
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    for (const b of balls) {
      x.save(); x.translate(b.x, b.y); x.rotate(b.a);
      x.fillStyle = COLORS[b.k]; x.beginPath(); x.arc(0, 0, b.r, 0, 7); x.fill();
      const s = b.r * .42; x.fillStyle = INK; x.beginPath();
      if (b.k === 0) x.arc(0, 0, s, 0, 7);
      else if (b.k === 1) x.rect(-s * .9, -s * .9, s * 1.8, s * 1.8);
      else if (b.k === 2) { x.moveTo(0, -s * 1.15); x.lineTo(s * 1.1, s * .8); x.lineTo(-s * 1.1, s * .8) }
      else { x.moveTo(0, -s * 1.2); x.lineTo(s, 0); x.lineTo(0, s * 1.2); x.lineTo(-s, 0) }
      x.fill(); x.restore();
    }
    for (const p of bits) { x.globalAlpha = Math.max(0, p.life * 2); x.fillStyle = p.c; x.fillRect(p.x - 5, p.y - 5, 10, 10) }
    x.globalAlpha = 1;
  }
  const at = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } };
  c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = at(e) });
  c.addEventListener('pointerleave', () => { mouse = null });
  c.addEventListener('click', e => {
    if (paused) return;
    const p = at(e), i = balls.findIndex(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6);
    if (i < 0) return;
    const [b] = balls.splice(i, 1);
    for (const o of balls) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if (d < 150) { o.ox -= dx / d * 4; o.oy -= dy / d * 4 - 2 } }
    if (!calm) for (let n = 0; n < 12; n++) bits.push({ x: b.x, y: b.y, vx: rand(-320, 320), vy: rand(-420, 60), life: .6, c: COLORS[b.k] });
    drop(-60); $('popped').textContent = `${++popped} popped`;
    if (calm) { for (let n = 0; n < 500; n++) step(); draw() }
  });
  fit(); addEventListener('resize', fit);
  if (!calm) addScene(c, dt => {
    for (spare += dt; spare >= STEP; spare -= STEP) step();
    bits = bits.filter(p => (p.vy += 1100 * dt, p.x += p.vx * dt, p.y += p.vy * dt, (p.life -= dt) > 0));
    draw();
  });
}

if (calm) $('pause').hidden = true;
$('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Resume animations' : 'Pause animations' };
requestAnimationFrame(loop);
