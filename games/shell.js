// Everything the canvas games share: the stage, the best score, the start and game-over screens, and the loop.
// A game calls Game.run({ id, lost, reset, tap, move, update, draw }):
//   reset()         sets up a new round          tap()     a press or the Space key while playing
//   update(dt)      moves things while playing   move(x)   where the finger or mouse is
//   draw(ctx, dt)   paints every frame           lost      the words shown when a round ends
// and uses Game.add(points) to score and Game.over() to end the round.
const Game = {
  W: 400, H: 700, left: 0, right: 400,   // the stage in game units; left and right reach the window's edges
  state: 'ready', score: 0, best: 0,
  run(game) {
    if (self !== top) document.documentElement.classList.add('embed');   // shown in the phone on the home page
    const $ = id => document.getElementById(id), c = $('c'), ctx = c.getContext('2d'), key = game.id + '-best';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scale = 1, ended = -1e9, shake = 0, last = 0;
    try { this.best = +localStorage.getItem(key) || 0 } catch {}
    const showBest = () => { $('best').textContent = 'Best ' + this.best };
    const toStage = e => e.clientX / scale + this.left;

    const resize = () => {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      c.width = innerWidth * d; c.height = innerHeight * d;
      scale = Math.min(innerWidth / this.W, innerHeight / 600) || 1;
      this.H = innerHeight / scale; this.left = (this.W - innerWidth / scale) / 2; this.right = this.W - this.left;
      ctx.setTransform(d * scale, 0, 0, d * scale, -this.left * d * scale, 0);
    };
    const start = () => {
      if (this.state === 'play' || performance.now() - ended < 700) return;
      this.state = 'play'; this.score = 0; $('score').textContent = 0; $('score').hidden = false; $('panel').hidden = true;
      game.reset();
    };
    this.add = points => {
      this.score += points; $('score').textContent = this.score;
      if (!calm) $('score').animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], 180);
    };
    this.over = () => {
      const record = this.score > this.best;
      this.state = 'over'; ended = performance.now(); shake = calm ? 0 : .35;
      if (record) { this.best = this.score; try { localStorage.setItem(key, this.best) } catch {} showBest() }
      $('msg').textContent = record ? 'New best!' : game.lost; $('msg').classList.add('long');
      $('toon').setAttribute('mood', record ? 'happy' : 'ouch'); $('toon').hidden = false;
      $('hint').textContent = 'You scored ' + this.score; $('go').textContent = 'Play again';
      setTimeout(() => { $('score').hidden = true; $('panel').hidden = false }, 600);
    };
    const frame = t => {
      const dt = Math.max(0, Math.min((t - last) / 1000, .04)); last = t;
      if (this.state === 'play') game.update?.(dt);
      ctx.save();
      if ((shake -= dt) > 0) ctx.translate((Math.random() - .5) * 40 * shake, (Math.random() - .5) * 40 * shake);
      game.draw(ctx, dt); ctx.restore();
      requestAnimationFrame(frame);
    };
    addEventListener('resize', resize);
    c.addEventListener('pointerdown', e => { if (this.state === 'play') game.tap?.(); else start(); game.move?.(toStage(e)) });
    c.addEventListener('pointermove', e => { if (this.state === 'play') game.move?.(toStage(e)) });
    $('go').addEventListener('click', start);
    addEventListener('keydown', e => {
      if (e.code !== 'Space' || e.repeat || e.target.tagName === 'A') return;
      e.preventDefault(); if (this.state === 'play') game.tap?.(); else start();
    });
    resize(); game.reset(); showBest(); requestAnimationFrame(frame);
  },
};
