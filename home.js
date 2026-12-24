// Home page: game cards that play themselves, the phone's game switcher, and the pile of little ones to pop.
const { CANDY, RAINBOW, BITS, sprite, jelly, face, sky, cloud, gem, sparks } = Toon;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), limit = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });

/* ---------- Self-playing previews, drawn on a 400 x 300 stage ---------- */
const DEMOS = {
  stack() {
    const BH = 44, SKIES = [[0, '#6f4bff', '#ff9ccb'], [10, '#3a45e0', '#b774ff']]; let blocks, cur, cam, wait, time = 0;
    const next = () => { const t = blocks.at(-1), d = blocks.length % 2 ? 1 : -1; cur = { w: t.w, x: d > 0 ? -t.w : 400, d, off: Math.random() < .4 ? 0 : rand(-16, 16) } };
    const reset = () => { blocks = [{ x: 110, w: 180 }]; cam = 0; wait = 0; next() };
    reset();
    return (x, dt) => {
      time += dt;
      if (cur) {
        const t = blocks.at(-1), goal = t.x + cur.off;
        cur.x += cur.d * 330 * dt;
        if ((cur.x - goal) * cur.d >= 0) {
          const l = Math.max(goal, t.x), r = Math.min(goal + cur.w, t.x + t.w);
          blocks.push({ x: l, w: r - l, glad: cur.off ? 0 : time + .7 });
          if (blocks.length > 13 || r - l < 50) { cur = null; wait = 1.2 } else next();
        }
      } else if ((wait -= dt) < 0) reset();
      cam += (Math.max(0, blocks.length - 3) * BH - cam) * Math.min(1, dt * 6);
      sky(x, 0, 400, 300, SKIES, cam / BH);
      cloud(x, 70, 70 + cam * .3, .6, 'rgba(255,255,255,.45)'); cloud(x, 340, 120 + cam * .5 - 200, .8, 'rgba(255,255,255,.45)'); cloud(x, 330, 50 + cam * .3, .5, 'rgba(255,255,255,.45)');
      x.fillStyle = '#27b062'; x.beginPath(); x.ellipse(200, 268 + 120 + cam, 330, 126, 0, 0, 7); x.fill();
      const top = i => 268 - (i + 1) * BH + cam, look = i => cur ? [limit((cur.x + cur.w / 2 - blocks[i].x - blocks[i].w / 2) / 90, -1, 1), limit((top(blocks.length) - top(i)) / 90, -1, 1)] : [0, 0];
      blocks.forEach((b, i) => {
        if (top(i) > 300) return;
        jelly(x, b.x, top(i), b.w, BH, RAINBOW[i % 10]); face(x, b.x + b.w / 2, top(i) + BH * .5, 1, look(i), b.glad > time ? 'happy' : (time + i * .7) % 3.7 < .13 ? 'shut' : 'open');
      });
      if (cur) { jelly(x, cur.x, top(blocks.length), cur.w, BH, RAINBOW[blocks.length % 10]); face(x, cur.x + cur.w / 2, top(blocks.length) + BH * .5, 1, [cur.d * .5, .8]) }
    };
  },
  pop() {
    const N = 8, M = 6, S = 46, pics = [0, 1, 2, 3].map(k => [sprite('bit' + k, 50), sprite('bit' + k, 50, 'happy')]); let cols, wait, hot;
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
    const fx = sparks(); reset();
    return (x, dt) => {
      if ((wait -= dt) < 0) {
        if (hot) {
          for (const t of hot) fx.burst(37 + t.x * S, 277 - t.y * S, CANDY[t.k], 6, 200);
          cols = cols.map(c => c.filter(t => !hot.has(t))).filter(c => c.length); hot = null; wait = .7;
        } else { hot = biggest(); wait = .5; if (hot.size < 2) reset() }
      }
      const e = Math.min(1, dt * 11), g = x.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, '#7b3fe4'); g.addColorStop(1, '#2a1868'); x.fillStyle = g; x.fillRect(0, 0, 400, 300);
      cols.forEach((col, c) => col.forEach((t, r) => {
        t.x += (c - t.x) * e; t.y += (r - t.y) * e;
        const on = hot?.has(t), s = on ? 49 : 43;
        x.drawImage(pics[t.k][on ? 1 : 0], 39 + t.x * S - s / 2, 275 - t.y * S - s / 2, s, s);
      }));
      fx.draw(x, dt);
    };
  },
  dodge() {
    const rows = [], pic = sprite('dash', 72), SKIES = [[0, '#1f7bff', '#7fe3ff'], [1, '#1f7bff', '#7fe3ff']]; let px = 200, lean = 0, n = 0, time = 0, trail = [];
    const add = y => { const l = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); rows.push({ y, l: l.slice(0, 3), gem: Math.floor(Math.random() * 5), c: CANDY[[0, 3, 2, 4][n++ % 4]] }) };
    add(20); add(-130);
    return (x, dt) => {
      time += dt; rows.forEach(r => { r.y += 165 * dt });
      if (rows[0].y > 380) rows.shift();
      if (rows.at(-1).y > -10) add(rows.at(-1).y - 150);
      const next = rows.find(r => r.y < 250), from = px;
      if (next) { const goal = [0, 1, 2, 3, 4].filter(l => !next.l.includes(l)).map(l => l * 80 + 40).sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0]; px += limit(goal - px, -520 * dt, 520 * dt) }
      if (dt) lean += ((px - from) / dt / 1100 - lean) * Math.min(1, dt * 12);
      sky(x, 0, 400, 300, SKIES, 0);
      cloud(x, 90, (time * 50) % 400 - 50, .7, 'rgba(255,255,255,.5)'); cloud(x, 320, (time * 70 + 200) % 400 - 50, .9, 'rgba(255,255,255,.5)');
      for (const r of rows) {
        for (const l of r.l) { jelly(x, l * 80 + 2, r.y, 76, 40, r.c); face(x, l * 80 + 40, r.y + 20, .9, [limit((px - l * 80 - 40) / 90, -1, 1), .8], 'grump') }
        if (r.gem >= 0) { const gy = r.y - 55; if (Math.abs(gy - 232) < 26 && Math.abs(px - r.gem * 80 - 40) < 34) r.gem = -1; else gem(x, r.gem * 80 + 40, gy + Math.sin(time * 5) * 3, 1) }
      }
      trail.push({ x: px, y: 262, life: 1 }); trail = trail.filter(t => (t.life -= dt * 3) > 0);
      for (const t of trail) { t.y += 170 * dt; x.fillStyle = `rgba(255,255,255,${t.life * .5})`; x.beginPath(); x.arc(t.x, t.y, 12 * t.life + 2, 0, 7); x.fill() }
      x.save(); x.translate(px, 232); x.rotate(lean); x.drawImage(pic, -36, -42, 72, 75); x.restore();
    };
  },
};

/* ---------- One animation loop; only things on screen are drawn ---------- */
const scenes = []; let paused = false, last = 0;
const watch = new IntersectionObserver(es => es.forEach(e => { scenes.find(s => s.canvas === e.target).on = e.isIntersecting }));
function addScene(canvas, draw) { scenes.push({ canvas, draw, on: false }); watch.observe(canvas) }
function loop(t) {
  const dt = limit((t - last) / 1000, 0, .04); last = t;
  if (!paused) for (const s of scenes) if (s.on) s.draw(dt);
  requestAnimationFrame(loop);
}

/* ---------- Game cards ---------- */
for (const g of GAMES) {
  const li = el('li', '', 'card'), a = el('a'), foot = el('div', '', 'foot'), best = el('span', '', 'best'), peek = el('game-toon', '', 'peek');
  let art = el('img', '', 'view');
  if (DEMOS[g.folder] && !calm) {
    art = el('canvas', '', 'view'); art.width = 800; art.height = 600; art.setAttribute('aria-hidden', 'true');
    const x = art.getContext('2d'), draw = DEMOS[g.folder](); x.scale(2, 2);
    addScene(art, dt => draw(x, dt));
  } else { art.src = `games/${g.folder}/cover.svg?v=4`; art.alt = '' }
  a.href = `games/${g.folder}/`; best.dataset.game = g.folder; peek.setAttribute('name', g.toon);
  li.style.setProperty('--c', CANDY[g.color][1]); li.style.setProperty('--d', CANDY[g.color][2]);
  foot.append(el('span', g.type, 'type'), best, el('span', 'Play', 'btn'));
  a.append(art, el('h3', g.title), el('p', g.about), foot); li.append(peek, a); $('games').append(li);
}
function showBests() {
  document.querySelectorAll('.best').forEach(b => {
    let v = 0; try { v = +localStorage.getItem(b.dataset.game + '-best') || 0 } catch {}
    b.textContent = v ? 'Your best: ' + v : '';
  });
}
showBests(); addEventListener('storage', showBests); addEventListener('pageshow', showBests);

/* ---------- Phone: switch between games ---------- */
GAMES.forEach((g, i) => {
  const b = el('button', g.title, 'btn ' + ['pink', 'violet', 'blue'][i % 3]); b.type = 'button'; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    $('screen').contentWindow.location.replace(new URL(`games/${g.folder}/`, location.href));   // no extra Back steps
    $('screen').title = g.title + ', a playable game';
    for (const o of $('switch').children) o.setAttribute('aria-pressed', o === b);
  };
  $('switch').append(b);
});

/* ---------- Characters jump when tapped ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('game-toon'); if (!t || calm) return;
  t.setAttribute('mood', 'happy'); setTimeout(() => t.removeAttribute('mood'), 900);
  t.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(6%) scale(1.14,.82)', offset: .15 }, { transform: 'translateY(-34%) scale(.92,1.1) rotate(8deg)', offset: .45 }, { transform: 'translateY(4%) scale(1.12,.86)', offset: .78 }, { transform: 'none' }], { duration: 750, easing: 'ease-out' });
});

/* ---------- Pile of little ones: push with the mouse, tap to pop ---------- */
{
  const c = $('pile'), x = c.getContext('2d'), STEP = 1 / 120, fx = sparks();
  const pics = BITS.map((_, k) => ({ blank: sprite('bit' + k, 90, 'blank'), shut: sprite('bit' + k, 90, 'shut') }));
  let W = 0, H = 0, balls = [], popped = 0, spare = 0, time = 0, mouse = null, eyes = null;
  const drop = y => { const r = rand(26, 44), px = rand(r, W - r); balls.push({ x: px, y, ox: px + rand(-1, 1), oy: y, r, a: rand(-2, 2), k: Math.floor(Math.random() * BITS.length), wink: rand(0, 5) }) };
  function fit() {
    const w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2);
    if (w === W) return;
    W = w; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const n = limit(Math.round(W * 210 / 5200), 12, 48);
    while (balls.length < n) drop(-rand(40, 900));
    balls.length = n;
    if (calm) settle();
  }
  function settle() { for (let i = 0; i < 900; i++) step(); draw(0); setTimeout(() => draw(0), 400) }   // for reduced motion; the second draw is for pictures still loading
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
        b.x = limit(b.x, b.r, W - b.r);
        if (b.y > H - b.r) { b.y = H - b.r; b.ox += (b.x - b.ox) * .06 }
      }
    }
    for (const b of balls) {     // cap speed so nothing is flung away, and wobble back upright
      const dx = b.x - b.ox, dy = b.y - b.oy, d = Math.hypot(dx, dy); b.a = (b.a + dx / b.r) * .997;
      if (d > 9) { b.ox = b.x - dx / d * 9; b.oy = b.y - dy / d * 9 }
    }
  }
  function draw(dt) {
    time += dt; x.clearRect(0, 0, W, H);
    for (const b of balls) {
      const s = b.r * 2.14, k = s / 100, [ey, gap, er] = BITS[b.k].eye, shut = (time + b.wink) % 4.6 < .14;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(k, k);
      x.drawImage(pics[b.k][shut ? 'shut' : 'blank'], -50, -50, 100, 100);
      if (!shut) {
        let lx = 0, ly = 0;
        if (eyes) { const dx = eyes.x - b.x, dy = eyes.y - b.y, d = Math.hypot(dx, dy) || 1, co = Math.cos(b.a), si = Math.sin(b.a); lx = (dx * co + dy * si) / d * 3.6; ly = (dy * co - dx * si) / d * 3.6 }
        for (const side of [-1, 1]) {
          const px = side * gap + lx, py = ey - 50 + ly;
          x.fillStyle = '#170b3d'; x.beginPath(); x.ellipse(px, py, er * .62, er * .7, 0, 0, 7); x.fill();
          x.fillStyle = '#fff'; x.beginPath(); x.arc(px - er * .2, py - er * .26, er * .22, 0, 7); x.fill();
        }
      }
      x.restore();
    }
    fx.draw(x, dt);
  }
  const at = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } };
  addEventListener('pointermove', e => { eyes = at(e) }, { passive: true });
  c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = at(e) });
  c.addEventListener('pointerleave', () => { mouse = null });
  c.addEventListener('click', e => {
    if (paused) return;
    const p = at(e), i = balls.findIndex(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6);
    if (i < 0) return;
    const [b] = balls.splice(i, 1);
    for (const o of balls) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if (d < 150) { o.ox -= dx / d * 4; o.oy -= dy / d * 4 - 2 } }
    drop(-60); $('popped').textContent = `${++popped} popped`;
    if (calm) return settle();
    fx.burst(b.x, b.y, ['#fff', ...CANDY[b.k]], 18, 340); fx.say('Pop!', limit(b.x, 50, W - 50), b.y - 10, 32);
  });
  fit(); addEventListener('resize', fit);
  if (!calm) addScene(c, dt => { for (spare += dt; spare >= STEP; spare -= STEP) step(); draw(dt) });
}

if (calm) $('pause').hidden = true;
$('pause').onclick = () => {
  paused = document.documentElement.classList.toggle('paused');
  $('pause').title = paused ? 'Resume animations' : 'Pause animations'; $('pause').setAttribute('aria-label', $('pause').title);
};
requestAnimationFrame(loop);
