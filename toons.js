// The Dundashi cast and drawing helpers, shared by the home page and every game.
//   <game-toon name="dun"></game-toon>  puts a character on a page: dun, shi, dash, or bit0 to bit5
//   Toon.sprite('dash', 120)            gives a canvas picture of one, to draw inside a game
//   Toon.jelly(...) and Toon.face(...)  draw glossy blocks and faces straight onto a canvas
const Toon = (() => {
  const INK = '#231651', MOUTH = '#5c0f3a';
  // [light, main, dark] of each candy colour
  const CANDY = [
    ['#ff9f94', '#ff5a5f', '#cf2b48'],   // coral
    ['#8fd6ff', '#2f9dff', '#1763d3'],   // blue
    ['#9bf3b4', '#33cd72', '#128f4c'],   // green
    ['#dcb0ff', '#a45bff', '#7029d9'],   // violet
    ['#ffa6d3', '#ff4f9e', '#cc2170'],   // pink
    ['#8ff4ec', '#1fcfcf', '#0a90a3'],   // teal
  ];
  const RAINBOW = [0, 4, 3, 1, 5, 2, 5, 1, 3, 4].map(i => CANDY[i]);   // up through the colors and back
  let count = 0;

  /* ---------- SVG building blocks ---------- */
  const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const linear = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(list)}</linearGradient>`;
  const radial = (id, x, y, r, list) => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(list)}</radialGradient>`;
  // Soft light from the top left and a darker edge, laid over any body shape
  const shade = u => radial(u + 's', .36, .26, .82, [[0, '#fff', .42], [.38, '#fff', 0], [.7, INK, 0], [1, INK, .36]]);
  const common = (u, light, dark) => shade(u) + linear(u + 'w', [[0, '#cfd6ff'], [.4, '#fff']]) + radial(u + 'i', .5, .85, .8, [[0, light], [.9, dark]]);
  const dot = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const line = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const solid = (u, d) => `<path d="${d}" fill="url(#${u}b)"/><path d="${d}" fill="url(#${u}s)"/>`;

  // Both eyes. The .eye groups blink and the .look groups follow the pointer.
  function eyes(u, cx, y, gap, r, mood) {
    return [-1, 1].map(side => {
      const x = cx + side * gap, w = r * .36;
      if (mood === 'happy') return line(`M${x - r * .75} ${y + r * .3}Q${x} ${y - r * .95} ${x + r * .75} ${y + r * .3}`, INK, w);
      if (mood === 'shut') return line(`M${x - r * .75} ${y}Q${x} ${y + r * .75} ${x + r * .75} ${y}`, INK, w);
      if (mood === 'ouch') return line(`M${x + side * r * .6} ${y - r * .6}L${x - side * r * .5} ${y}L${x + side * r * .6} ${y + r * .6}`, INK, w);
      const pupil = mood === 'blank' ? '' : `<g class="look">${dot(x, y + r * .08, r * .72, r * .8, `url(#${u}i)`)}${dot(x, y + r * .04, r * .5, r * .58, '#170b3d')}${dot(x - r * .24, y - r * .3, r * .24, r * .27, '#fff')}${dot(x + r * .26, y + r * .38, r * .12, r * .13, '#fff', 'opacity=".85"')}</g>`;
      return `<g class="eye">${dot(x, y, r, r * 1.14, `url(#${u}w)`)}${pupil}</g>`;
    }).join('');
  }
  const grin = (x, y, w, h) =>
    `<path d="M${x - w} ${y}Q${x} ${y + h * .4} ${x + w} ${y}Q${x + w * .9} ${y + h} ${x} ${y + h}Q${x - w * .9} ${y + h} ${x - w} ${y}Z" fill="${MOUTH}"/>` +
    `<path d="M${x - w * .88} ${y + h * .1}Q${x} ${y + h * .44} ${x + w * .88} ${y + h * .1}L${x + w * .8} ${y + h * .32}Q${x} ${y + h * .66} ${x - w * .8} ${y + h * .32}Z" fill="#fff"/>` +
    `<path d="M${x - w * .52} ${y + h * .84}Q${x} ${y + h * .52} ${x + w * .52} ${y + h * .84}Q${x} ${y + h * 1.12} ${x - w * .52} ${y + h * .84}Z" fill="#ff6f9c"/>`;
  const gasp = (x, y, r) => dot(x, y, r, r * 1.2, MOUTH) + dot(x, y + r * .6, r * .6, r * .4, '#ff6f9c');

  /* ---------- The cast, each on a 220 x 230 stage ---------- */
  const DUN = 'M110 60C172 60 191 78 191 134C191 190 172 208 110 208C48 208 29 190 29 134C29 78 48 60 110 60Z';
  const SHI = 'M110 78C160 78 190 108 190 148C190 190 158 209 110 209C62 209 30 190 30 148C30 108 60 78 110 78Z';
  const DASH = 'M110 72C154 72 182 102 182 144C182 186 154 209 110 209C66 209 38 186 38 144C38 102 66 72 110 72Z';
  const floor = dot(110, 223, 68, 7, INK, 'opacity=".2" class="floor"');
  const cast = {
    // Builder block with a miner's helmet
    dun: (u, m) => `<defs>${linear(u + 'b', [[0, '#ffa582'], [.45, '#ff7146'], [1, '#e23f2e']])}${linear(u + 'h', [[0, '#a5fff4'], [.5, '#25d6c9'], [1, '#0c93a4']])}${common(u, '#7fe6ff', '#1c5fd0')}</defs>${floor}
      ${dot(78, 209, 26, 13, '#b32a25')}${dot(142, 209, 26, 13, '#b32a25')}
      ${line('M42 146C20 150 10 164 13 182', '#e6492f', 26)}
      <g class="arm" style="transform-origin:182px 142px">${line('M180 144C202 136 210 118 207 97', '#e6492f', 26)}</g>
      ${solid(u, DUN)}
      ${dot(56, 162, 13, 8, '#ff2f62', 'opacity=".4"')}${dot(164, 162, 13, 8, '#ff2f62', 'opacity=".4"')}
      ${eyes(u, 110, 130, 29, 23, m)}
      ${m === 'ouch' ? gasp(110, 176, 11) : grin(110, 163, 25, 27)}
      <path d="M52 84C48 18 172 18 168 84Z" fill="url(#${u}h)"/>
      <path d="M95 38C99 34 121 34 125 38L130 84H90Z" fill="#e9fffc" opacity=".5"/>
      ${line('M66 66C68 50 76 42 84 38', '#fff', 7, 'opacity=".6"')}
      <path d="M34 88C34 72 186 72 186 88C186 101 34 101 34 88Z" fill="#0a7f92"/><path d="M34 84C34 69 186 69 186 84C186 94 34 94 34 84Z" fill="url(#${u}h)"/>
      ${dot(110, 66, 17, 17, '#0a7f92')}${dot(110, 65, 13, 13, '#e8fbff')}${dot(110, 65, 13, 13, '#6fdcff', 'opacity=".45"')}${dot(105, 60, 5, 4, '#fff')}`,

    // Puzzle bunny with a gem on the forehead
    shi: (u, m) => `<defs>${linear(u + 'b', [[0, '#d3abff'], [.45, '#9d60ff'], [1, '#6a2be0']])}${common(u, '#9dfff0', '#0b8f9e')}</defs>${floor}
      ${dot(190, 188, 17, 16, '#e6d2ff')}${dot(186, 182, 8, 7, '#fff', 'opacity=".8"')}
      <g class="ear" style="transform-origin:82px 92px"><path d="M66 100C40 62 36 16 56 8C80 0 100 46 98 90Z" fill="url(#${u}b)"/><path d="M71 86C56 58 53 28 61 23C74 22 86 56 86 84Z" fill="#ff9fd4"/></g>
      <g class="ear two" style="transform-origin:138px 92px"><path d="M122 90C124 52 138 22 160 20C182 18 202 40 206 68C192 60 178 62 170 72C166 84 160 94 152 100Z" fill="url(#${u}b)"/><path d="M134 86C136 60 146 36 160 34C166 34 172 38 176 44C164 52 154 68 150 90Z" fill="#ff9fd4"/></g>
      ${dot(80, 209, 25, 12, '#5520bd')}${dot(140, 209, 25, 12, '#5520bd')}
      ${line('M42 162C24 162 16 150 19 136', '#7a3aec', 22)}${line('M178 162C196 162 204 150 201 136', '#7a3aec', 22)}
      ${solid(u, SHI)}
      ${dot(110, 186, 42, 20, '#fff', 'opacity=".16"')}
      ${dot(52, 172, 14, 9, '#ff6fc4', 'opacity=".7"')}${dot(168, 172, 14, 9, '#ff6fc4', 'opacity=".7"')}
      ${eyes(u, 110, 143, 29, 26, m)}
      ${m === 'ouch' ? gasp(110, 188, 9) : `<path d="M102 180Q110 202 118 180Z" fill="${MOUTH}"/>${dot(110, 189, 4.5, 3.5, '#ff6f9c')}${line('M94 175Q102 186 110 177Q118 186 126 175', '#3a1390', 5)}`}
      <path d="M110 86L122 98L110 114L98 98Z" fill="#35dbe6"/><path d="M110 86L122 98H98Z" fill="#c9fbff"/><path d="M110 114L104 98H116Z" fill="#8df1f6"/>`,

    // Speedy one with flying goggles, scarf and running shoes
    dash: (u, m) => `<defs>${linear(u + 'b', [[0, '#ffa9d0'], [.45, '#ff559f'], [1, '#db2273']])}${linear(u + 'h', [[0, '#ff8f5e'], [1, '#f03a5c']])}${linear(u + 'c', [[0, '#3ff0cf'], [1, '#0fa79c']])}${linear(u + 'g', [[0, '#c9faff'], [.5, '#4cc9ff'], [1, '#2a6df0']])}${common(u, '#ffb27f', '#8d2bd6')}</defs>${floor}
      <g class="tail" style="transform-origin:62px 192px"><path d="M66 184C44 176 28 196 4 184C12 200 6 212 -4 222C24 228 48 216 70 204Z" fill="url(#${u}c)"/><path d="M58 196C42 200 28 206 12 208" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/></g>
      <path d="M58 112C32 100 14 76 12 48C28 62 44 64 56 60C46 42 46 22 56 6C66 26 82 34 98 34C98 22 106 10 118 4C120 26 158 44 164 104Z" fill="url(#${u}h)"/>
      <path d="M58 216H102C107 216 107 225 102 225H58C53 225 53 216 58 216Z" fill="#fff"/><path d="M57 217C54 198 70 192 84 198L103 213V217Z" fill="#3b7bff"/>
      <path d="M118 216H162C167 216 167 225 162 225H118C113 225 113 216 118 216Z" fill="#fff"/><path d="M117 217C114 198 130 192 144 198L163 213V217Z" fill="#3b7bff"/>
      ${line('M48 160C30 164 24 174 30 184', '#e0337e', 21)}<g class="arm" style="transform-origin:172px 156px">${line('M172 158C190 154 198 142 196 126', '#e0337e', 21)}</g>
      ${solid(u, DASH)}
      ${dot(62, 164, 12, 8, '#d3126a', 'opacity=".4"')}${dot(158, 164, 12, 8, '#d3126a', 'opacity=".4"')}
      ${eyes(u, 110, 144, 26, 21, m)}
      ${m === 'ouch' ? gasp(110, 180, 9) : grin(113, 168, 20, 20)}
      <path d="M46 176C70 197 150 197 174 176C179 185 176 194 169 198C144 212 76 212 51 198C44 194 41 185 46 176Z" fill="url(#${u}c)"/>
      <path d="M41 128C46 86 174 86 179 128L176 112C160 82 60 82 44 112Z" fill="#33207c"/><path d="M43 120C52 88 168 88 177 120L173 106C156 80 64 80 47 106Z" fill="#33207c"/>
      ${[84, 136].map(x => dot(x, 99, 23, 20, '#33207c') + dot(x, 98, 19, 16, '#fff') + dot(x, 98, 16, 13, `url(#${u}g)`) + line(`M${x - 8} 95Q${x - 4} 89 ${x + 2} 89`, '#fff', 4, 'opacity=".9"')).join('')}`,
  };

  /* ---------- Six little ones on a 100 x 100 stage, each its own shape ---------- */
  // Rounds the corners of a polygon by k
  function soft(points, k) {
    const at = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(.5, k / d); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t].map(v => v.toFixed(1)).join(' ') };
    return points.map((p, i) => `${i ? 'L' : 'M'}${at(p, points.at(i - 1))}Q${p.map(v => v.toFixed(1)).join(' ')} ${at(p, points[(i + 1) % points.length])}`).join('') + 'Z';
  }
  const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), r = i % 2 ? 33 : 53; return [50 + Math.cos(a) * r, 54 + Math.sin(a) * r] });
  const smile = (x, y, w) => `<path d="M${x - w} ${y}Q${x} ${y + w * .5} ${x + w} ${y}Q${x + w * .7} ${y + w * 1.4} ${x} ${y + w * 1.4}Q${x - w * .7} ${y + w * 1.4} ${x - w} ${y}Z" fill="${MOUTH}"/>` + dot(x, y + w * 1.08, w * .5, w * .3, '#ff6f9c');
  const BITS = [
    { d: 'M50 8C76 8 93 26 93 51C93 76 76 93 50 93C24 93 7 76 7 51C7 26 24 8 50 8Z', eye: [48, 16, 12.5], mouth: smile(50, 63, 11) },
    { d: soft([[7, 9], [93, 9], [93, 93], [7, 93]], 26), eye: [46, 18, 12.5], mouth: line('M38 67Q50 75 62 67', INK, 4.5) + '<path d="M44 70.500h5.500v7q-2.700 2-5.500 0zM50.500 70.500h5.500v7q-2.800 2-5.500 0z" fill="#fff"/>' },
    { d: soft([[50, -4], [104, 94], [-4, 94]], 30), eye: [58, 14, 11.5], mouth: dot(50, 77, 5.5, 6, MOUTH) },
    { d: soft(star, 13), eye: [51, 13.5, 11], mouth: smile(50, 65, 8.5) },
    { d: 'M50 94C16 72 5 54 5 34C5 18 17 8 30 8C40 8 47 14 50 21C53 14 60 8 70 8C83 8 95 18 95 34C95 54 84 72 50 94Z', eye: [42, 17, 12.5], mouth: line('M42 60Q46 67 50 61Q54 67 58 60', INK, 4) },
    { d: 'M50 3C57 22 90 38 90 63C90 83 72 95 50 95C28 95 10 83 10 63C10 38 43 22 50 3Z', eye: [58, 16, 12.5], mouth: line('M43 76Q50 83 57 76', INK, 4.5) },
  ];
  BITS.forEach((b, i) => {
    const [light, main, dark] = CANDY[i], [y, gap, r] = b.eye;
    cast['bit' + i] = (u, m) => `<defs>${linear(u + 'b', [[0, light], [.5, main], [1, dark]])}${common(u, '#7a62ff', '#2b1470')}</defs>
      ${solid(u, b.d)}${dot(50 - gap - r * .9, y + r * 1.25, 6, 3.8, '#fff', 'opacity=".3"')}${dot(50 + gap + r * .9, y + r * 1.25, 6, 3.8, '#fff', 'opacity=".3"')}
      ${eyes(u, 50, y, gap, r, m)}${m === 'ouch' ? gasp(50, y + r * 2, 6) : b.mouth}`;
  });

  function svg(name, mood) {
    const box = name.startsWith('bit') ? [100, 100] : [220, 230];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box.join(' ')}" width="${box[0]}" height="${box[1]}">${cast[name]('t' + ++count, mood)}</svg>`;
  }
  // As an image address, without the shadow on the floor
  const url = (name, mood) => 'data:image/svg+xml,' + encodeURIComponent(svg(name, mood).replace(floor, ''));

  /* ---------- Characters on a page ---------- */
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
    game-toon{display:inline-block;line-height:0}
    game-toon svg{display:block;width:100%;height:auto;overflow:visible}
    game-toon .eye{transform-box:fill-box;transform-origin:50% 55%;animation:toon-blink var(--blink,5s) var(--when,0s) infinite}
    game-toon .look{transform:translate(var(--lx,0),var(--ly,0));transition:transform .18s ease-out}
    game-toon .arm{animation:toon-arm 1.6s ease-in-out infinite alternate}
    game-toon .ear{animation:toon-ear 2.4s ease-in-out infinite alternate}
    game-toon .two{animation-delay:-.9s}
    game-toon .tail{animation:toon-tail .9s ease-in-out infinite alternate}
    @keyframes toon-blink{0%,94%,100%{transform:none}97%{transform:scaleY(.06)}}
    @keyframes toon-arm{from{transform:rotate(-7deg)}to{transform:rotate(14deg)}}
    @keyframes toon-ear{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
    @keyframes toon-tail{from{transform:rotate(-6deg) scaleX(.94)}to{transform:rotate(8deg) scaleX(1.05)}}
    @media (prefers-reduced-motion:reduce){game-toon *{animation:none!important;transition:none!important}}` }));
  customElements.define('game-toon', class extends HTMLElement {
    static observedAttributes = ['name', 'mood'];
    connectedCallback() {
      this.setAttribute('aria-hidden', 'true');
      this.style.setProperty('--blink', (4 + Math.random() * 3).toFixed(2) + 's');
      this.style.setProperty('--when', (-Math.random() * 6).toFixed(2) + 's');
      this.draw();
    }
    attributeChangedCallback() { if (this.isConnected) this.draw() }
    draw() { this.innerHTML = svg(this.getAttribute('name'), this.getAttribute('mood')) }
  });

  // Eyes follow the pointer, and glance around when there isn't one (as on a phone)
  let lastMove = 0, queued = null;
  const aim = (t, dx, dy) => {
    const d = Math.hypot(dx, dy) || 1, far = Math.min(1, d / 140) * (t.getAttribute('name').startsWith('bit') ? 3.4 : 6.5);
    t.style.setProperty('--lx', (dx / d * far).toFixed(1) + 'px'); t.style.setProperty('--ly', (dy / d * far).toFixed(1) + 'px');
  };
  const all = () => document.querySelectorAll('game-toon');
  addEventListener('pointermove', e => {
    lastMove = performance.now();
    if (!queued) requestAnimationFrame(() => {
      for (const t of all()) { const b = t.getBoundingClientRect(); if (b.width) aim(t, queued.clientX - b.left - b.width / 2, queued.clientY - b.top - b.height * .6) }
      queued = null;
    });
    queued = e;
  }, { passive: true });
  setInterval(() => { if (performance.now() - lastMove > 3000 && !document.documentElement.classList.contains('paused')) for (const t of all()) if (Math.random() < .5) aim(t, Math.random() * 300 - 150, Math.random() * 160 - 80) }, 1700);

  /* ---------- For the canvas games ---------- */
  function sprite(name, size, mood) {
    const c = document.createElement('canvas'), img = new Image(), k = name.startsWith('bit') ? 1 : 230 / 220;
    c.width = size * 2; c.height = Math.round(size * 2 * k);
    img.onload = () => c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    img.src = url(name, mood);
    return c;
  }
  // Glossy rounded block. color is one of CANDY.
  function jelly(x, left, top, w, h, color) {
    const r = Math.min(12, w / 2, h / 2), lip = Math.min(6, h * .16), g = x.createLinearGradient(0, top, 0, top + h);
    g.addColorStop(0, color[0]); g.addColorStop(.45, color[1]); g.addColorStop(1, color[1]);
    x.fillStyle = color[2]; x.beginPath(); x.roundRect(left, top, w, h, r); x.fill();
    x.fillStyle = g; x.beginPath(); x.roundRect(left, top, w, h - lip, r); x.fill();
    if (w > 16) { x.fillStyle = 'rgba(255,255,255,.42)'; x.beginPath(); x.roundRect(left + 6, top + 4, w - 12, h * .14, h * .07); x.fill() }
  }
  // A face about 50 wide at scale 1. look is where the pupils point, each from -1 to 1.
  function face(x, cx, cy, s, look = [0, 0], mood = 'open') {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 3;
    const stroke = d => x.stroke(new Path2D(d)), oval = (a, b, rx, ry, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill() };
    for (const side of [-1, 1]) {
      const e = side * 11;
      if (mood === 'happy') stroke(`M${e - 6} 0Q${e} -10 ${e + 6} 0`);
      else if (mood === 'shut') stroke(`M${e - 6} -3Q${e} 4 ${e + 6} -3`);
      else {
        const big = mood === 'shock' ? 9 : 8;
        oval(e, -3, big, big * 1.1, '#fff');
        oval(e + look[0] * 3, -3 + look[1] * 3.4, mood === 'shock' ? 3 : 5, mood === 'shock' ? 3.4 : 5.6, '#170b3d');
        if (mood !== 'shock') oval(e + look[0] * 3 - 1.6, -5 + look[1] * 3.4, 1.7, 1.9, '#fff');
        if (mood === 'grump') { x.lineWidth = 4.5; stroke(`M${e + side * 9} -14L${e - side * 7} -8`); x.lineWidth = 3 }
      }
    }
    if (mood === 'shock') oval(0, 12, 4.5, 5.5, MOUTH);
    else if (mood === 'grump') stroke('M-6 13Q0 8 6 13');
    else { x.fillStyle = MOUTH; x.fill(new Path2D('M-7 8Q0 11 7 8Q6 16 0 16Q-6 16 -7 8Z')) }
    x.restore();
  }
  // A sky that changes as `at` grows. skies is a list of [at, top color, bottom color].
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t))})` };
  function sky(x, left, w, h, skies, at) {
    let i = 0; while (i < skies.length - 2 && at > skies[i + 1][0]) i++;
    const a = skies[i], b = skies[i + 1], t = Math.max(0, Math.min(1, (at - a[0]) / (b[0] - a[0]))), g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, blend(a[1], b[1], t)); g.addColorStop(1, blend(a[2], b[2], t));
    x.fillStyle = g; x.fillRect(left, 0, w, h);
  }
  const CLOUD = typeof Path2D === 'undefined' ? null : new Path2D('M-85 42C-107 42 -115 28 -109 14C-105 4 -93 0 -83 2C-81 -18 -63 -32 -41 -28C-31 -40 -5 -44 13 -32C25 -24 31 -14 31 -4C53 -10 77 2 79 20C81 36 67 42 53 42Z');
  function cloud(x, cx, cy, s, fill = 'rgba(255,255,255,.8)') { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = fill; x.fill(CLOUD); x.restore() }
  function gem(x, cx, cy, s) {
    const cut = (pts, f) => { x.fillStyle = f; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(cx + a * s, cy + b * s)); x.closePath(); x.fill() };
    cut([[-14, -5], [-8, -13], [8, -13], [14, -5], [0, 15]], '#17b3d6'); cut([[-14, -5], [-8, -13], [8, -13], [14, -5]], '#a9f6ff'); cut([[-6, -5], [6, -5], [0, 15]], '#62e2f5'); cut([[-6, -5], [0, -13], [6, -5]], '#fff');
  }
  // Confetti and floating words. Start them with burst and say, then draw every frame.
  function sparks() {
    let bits = [], words = [];
    return {
      get busy() { return bits.length + words.length > 0 },
      burst(px, py, colors, n = 16, power = 280) {
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = power * (.35 + Math.random() * .65); bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * .5, a, r: 3 + Math.random() * 4, life: .5 + Math.random() * .35, c: colors[i % colors.length] }) }
      },
      say(text, px, py, size = 30) { words.push({ text, x: px, y: py, size, life: 1 }) },
      draw(x, dt) {
        bits = bits.filter(b => (b.life -= dt) > 0); words = words.filter(w => (w.life -= dt * 1.1) > 0);
        for (const b of bits) {
          b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += 8 * dt;
          x.save(); x.globalAlpha = Math.min(1, b.life * 4); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.c; x.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); x.restore();
        }
        x.save(); x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = INK;
        for (const w of words) {
          const y = w.y - (1 - w.life) * 46; x.globalAlpha = Math.min(1, w.life * 3);
          x.font = `${w.size * (.6 + .4 * Math.min(1, (1 - w.life) * 8))}px "Lilita One",sans-serif`;
          x.lineWidth = w.size * .28; x.strokeText(w.text, w.x, y); x.fillStyle = '#fff'; x.fillText(w.text, w.x, y);
        }
        x.restore();
      },
    };
  }
  return { CANDY, RAINBOW, BITS, svg, url, sprite, jelly, face, sky, cloud, gem, sparks };
})();
