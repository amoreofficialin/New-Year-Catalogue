/* The ending: gold rockets rise, burst, and their sparks gather into "2027".
   Tap anywhere on the page to launch another firework. */
window.AmoreFireworks = function (canvas, text) {
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const GOLD = ["#f6d58c", "#e2ae4e", "#fff0cd", "#d39a3a"];
  const pick = a => a[Math.random() * a.length | 0];
  const rand = (a, b) => a + Math.random() * (b - a);
  let W, H, raf = 0, last = 0, t = 0, nextAmbient = 0;
  let sparks = [], rays = [], rockets = [], digits = [];

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* Draw the numerals off-screen and keep points that land on ink */
  function sample() {
    const tall = H > W, cy = H * (tall ? .27 : .345), f = Math.min(H * .42, W * (tall ? .385 : .44));
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.font = `${f}px Perandory, Bellefair, "Times New Roman", serif`;
    x.textAlign = "left"; x.textBaseline = "alphabetic";
    const m = x.measureText(text), base = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    const gap = f * .03, widths = [...text].map(ch => x.measureText(ch).width);
    let left = (W - widths.reduce((a, b) => a + b, 0) - gap * (text.length - 1)) / 2;
    digits = [...text].map((ch, i) => {
      x.clearRect(0, 0, W, H); x.fillStyle = "#000"; x.fillText(ch, left, base);
      const d = x.getImageData(0, 0, W, H).data, ink = [];
      for (let py = 0; py < H; py += 1) for (let px = 0; px < W; px += 1) if (d[(py * W + px) * 4 + 3] > 140) ink.push([px, py]);
      const want = Math.min(ink.length, tall ? 480 : 1150), pts = [];
      for (let k = 0; k < want; k++) pts.push(ink[(k + Math.random()) / want * ink.length | 0]);
      const cx = left + widths[i] / 2; left += widths[i] + gap;
      return { pts, cx, cy };
    });
  }

  function rocket(x, y, onBurst, delay = 0) {
    const life = rand(.75, .95);
    rockets.push({ x0: x + rand(-.04, .04) * W, x, y0: H + 10, y, t: -delay, life, onBurst });
  }

  /* line-art bursts, drawn like the ones on the cover */
  function burst(x, y, r) {
    const n = 15 + (Math.random() * 5 | 0), rose = Math.random() < .25;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + rand(-.08, .08);
      rays.push({ x, y, a, r: r * rand(.7, 1.08), t: 0, life: rand(1.5, 2.1), w: rand(1.2, 2.4), c: rose ? "#e58a86" : pick(GOLD) });
    }
  }

  function digitBurst(d) {
    for (const [tx, ty] of d.pts) {
      const a = rand(0, Math.PI * 2), v = Math.sqrt(Math.random()) * H * .95;
      sparks.push({ x: d.cx, y: d.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tx, ty, t: 0, hold: rand(.35, .8),
        s: rand(.7, 1.7) * Math.max(.8, W / 1300), c: pick(GOLD), ph: rand(0, 6.28), sp: rand(1.5, 4) });
    }
  }

  function settle() {   // reduced motion: numerals simply present
    for (const d of digits) for (const [x, y] of d.pts) sparks.push({ x, y, vx: 0, vy: 0, tx: x, ty: y, t: 9, hold: 0, s: 1.5, c: pick(GOLD), ph: 1.5, sp: 0 });
  }

  function step(dt) {
    t += dt;
    rockets = rockets.filter(r => {
      r.t += dt;
      if (r.t < r.life) return true;
      r.onBurst(); return false;
    });
    for (const p of sparks) {
      p.t += dt;
      if (p.t < p.hold) { const k = Math.exp(-4.2 * dt); p.vx *= k; p.vy = p.vy * k + H * .12 * dt; }
      else { p.vx += ((p.tx - p.x) * 26 - p.vx * 9) * dt; p.vy += ((p.ty - p.y) * 26 - p.vy * 9) * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    rays = rays.filter(r => (r.t += dt) < r.life);
    if (t > nextAmbient) {
      nextAmbient = t + rand(1.8, 3.2);
      const side = Math.random() < .5 ? rand(.08, .2) : rand(.8, .92), y = H * rand(.12, .5), r = Math.min(W, H) * rand(.09, .16);
      rocket(W * side, y, () => burst(W * side, y, r));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    for (const r of rockets) {
      if (r.t < 0) continue;
      const at = q => { const e = 1 - Math.pow(1 - q, 2.2); return [r.x0 + (r.x - r.x0) * e, r.y0 + (r.y - r.y0) * e]; };
      const q = r.t / r.life, [x, y] = at(q), [bx, by] = at(Math.max(0, q - .16));
      const g = ctx.createLinearGradient(bx, by, x, y); g.addColorStop(0, "#f6d58c00"); g.addColorStop(1, "#fff0cd");
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(x, y); ctx.stroke();
    }
    for (const r of rays) {
      const q = r.t / r.life, head = 1 - Math.pow(1 - Math.min(1, q * 1.5), 3), tail = Math.max(.14, q * 1.15 - .15);
      if (tail >= head) continue;
      ctx.globalAlpha = Math.min(1, (1 - q) * 2); ctx.strokeStyle = r.c; ctx.lineWidth = r.w;
      ctx.beginPath();
      for (let k = 0; k <= 7; k++) {
        const s = tail + (head - tail) * k / 7, x = r.x + Math.cos(r.a) * r.r * s, y = r.y + Math.sin(r.a) * r.r * s + r.r * .3 * s * s;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    for (const p of sparks) {
      const flying = Math.hypot(p.vx, p.vy) > 60;
      ctx.globalAlpha = flying ? .95 : .62 + .38 * Math.sin(p.ph + t * p.sp);
      if (flying) {
        ctx.strokeStyle = p.c; ctx.lineWidth = p.s;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); ctx.stroke();
      } else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
    step(dt); draw(); raf = requestAnimationFrame(frame);
  }

  let running = false, ticket = 0;
  return {
    async start() {
      if (running) return;
      running = true; const mine = ++ticket;
      try { await Promise.race([document.fonts.load('100px "Bellefair"', text), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
      if (!running || mine !== ticket) return;
      size(); sample(); sparks = []; rays = []; rockets = []; t = 0; nextAmbient = 3.4;
      if (calm.matches) { settle(); draw(); return; }
      digits.forEach((d, i) => rocket(d.cx, d.cy, () => digitBurst(d), .15 + i * .28));
      last = performance.now(); raf = requestAnimationFrame(frame);
    },
    stop() { running = false; ticket++; cancelAnimationFrame(raf); },
    clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); },
    resize() { if (running && digits.length) { size(); sample(); sparks = []; rays = []; rockets = []; settle(); draw(); } },
    launch(x, y) {
      if (!running || calm.matches) return;
      rocket(x, y, () => burst(x, y, Math.min(W, H) * rand(.12, .2)));
    }
  };
};
