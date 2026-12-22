(() => {
  const products = window.AMORE_PRODUCTS, titles = window.AMORE_TITLES, contact = window.AMORE_CONFIG;
  const $ = id => document.getElementById(id);
  const root = document.documentElement, book = $("book"), prev = $("prev"), next = $("next"), counter = $("counter");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const STRIPS = 8;
  const pad = n => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 16 2.5 12.4 2.5 8.7 2.5 5.9 4.6 4 7 4c2.1 0 3.9 1.2 5 3.3C13.1 5.200 14.9 4 17 4c2.4 0 4.5 1.9 4.5 4.700 0 3.700-3 7.300-9.500 11.800z"/></svg>';

  /* ---------- favourites ---------- */
  let picks = [];
  try { picks = JSON.parse(localStorage.getItem("amore-picks") || "[]").filter(i => products[i]); } catch (e) { picks = []; }
  function togglePick(i) {
    picks = picks.includes(i) ? picks.filter(x => x !== i) : [...picks, i].sort((a, b) => a - b);
    try { localStorage.setItem("amore-picks", JSON.stringify(picks)); } catch (e) {}
    paintPicks();
  }

  /* ---------- pages ---------- */
  const lights = [[146,134],[223,116],[339,117],[397,45],[67,33],[57,441],[8,392],[1016,31],[1117,18],[1282,96],[1467,166],[1532,7],[1580,91],[1656,118]];
  const glints = [[722,133],[417,416],[835,660]];
  const spot = (cls, [x, y], i) => `<i class="${cls}" style="left:${x / 16.71}%;top:${y / 9.41}%;animation-delay:${-((i * 1.37) % 6).toFixed(2)}s"></i>`;

  const card = (p, i) => `<article class="card">
      <button class="photo" type="button" data-view="${i}" aria-label="See ${esc(p.name)} larger"><img src="${p.src}" alt="${esc(p.name)}" draggable="false" style="--y:${p.y}%"></button>
      <div class="cap"><div><h3 class="name">${esc(p.name)}</h3><p class="no">${p.no}</p></div>
      <button class="heart" type="button" data-pick="${i}">${HEART}</button></div>
    </article>`;

  const whatsapp = text => `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
  const listed = i => `${products[i].no}  ${products[i].name}`;
  const reach = `<a href="tel:${contact.phone.replace(/\s/g, "")}">${contact.phone}</a>
    <a href="https://www.instagram.com/${contact.instagram}/" target="_blank" rel="noopener">@${contact.instagram}</a>
    <a href="mailto:${contact.email}">${contact.email}</a>`;

  book.innerHTML =
    `<article class="page cover"><div class="art"><img src="assets/cover-new-year.webp" alt="AMORE, handcrafted for you. New Year Collection." draggable="false">
       ${lights.map((l, i) => spot("light", l, i)).join("")}${glints.map((l, i) => spot("glint", l, i * 1.46)).join("")}</div>
       <div class="cover-foot"><p>Twenty pieces, handcrafted for you.</p><span>Tap to open</span></div></article>` +
    titles.map((title, s) => `<article class="page spread"><div class="panel">
       <header class="top"><div><p class="eyebrow">AMORE · The New Year</p><h2 class="title">${title}</h2></div><p class="note">Handcrafted<br>for you · 2027</p></header>
       <div class="grid">${products.slice(s * 4, s * 4 + 4).map((p, j) => card(p, s * 4 + j)).join("")}</div>
       <footer class="folio"><span>AMORE · Handcrafted for you</span><span>${pad(s * 2 + 1)} — ${pad(s * 2 + 2)}</span></footer></div></article>`).join("") +
    `<article class="page ending"><canvas aria-hidden="true"></canvas>
       <div class="frame" aria-hidden="true"><svg></svg></div>
       <img class="logo" src="assets/logo-ivory.webp" alt="AMORE, handcrafted for you" draggable="false">
       <div class="farewell"><h2><span class="sr">2027</span> Here’s to a year in full bloom.</h2>
       <p class="lead"></p><ul class="picks"></ul><a class="act" target="_blank" rel="noopener"></a><div class="reach">${reach}</div></div></article>`;

  const pages = [...book.children], LAST = pages.length - 1, ending = pages[LAST];
  const canvas = ending.querySelector("canvas"), show = window.AmoreFireworks(canvas, "2027");

  function paintPicks(scope = document) {
    scope.querySelectorAll("[data-pick]").forEach(b => {
      const i = +b.dataset.pick, on = picks.includes(i);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", `Add ${products[i].name} to favourites`);
    });
    ending.querySelector(".lead").textContent = picks.length
      ? "Your favourites are ready to send. We’ll take it from there."
      : "Every piece is handcrafted for you. Message us to ask about one, or to order.";
    const list = ending.querySelector(".picks"), act = ending.querySelector(".act");
    list.classList.toggle("many", picks.length > 7);
    list.innerHTML = picks.map(i => `<li><button type="button" data-view="${i}" aria-label="See ${esc(products[i].name)} larger"><img src="${products[i].src}" alt="" draggable="false"></button></li>`).join("");
    act.textContent = picks.length ? "Send my favourites on WhatsApp" : "Chat with us on WhatsApp";
    act.href = whatsapp(picks.length ? contact.favourites + "\n" + picks.map(listed).join("\n") : contact.greeting);
  }

  /* ---------- sizing ---------- */
  let w = 0, h = 0, single = false;
  function fit() {
    if (turn) turn.finish();
    const vw = root.clientWidth, vh = innerHeight, short = vh <= 520;
    single = vw < vh * .95;
    if (single) { h = Math.max(480, vh - (vh <= 700 ? 92 : 146)); w = Math.min(vw - 20, h * .8); h = Math.min(h, w * 1.95); }
    else { w = Math.min(vw - 48, 1560, (vh - (short ? 100 : 142)) * 1671 / 941); if (short) w = Math.max(w, Math.min(vw - 24, 720)); h = w * 941 / 1671; }
    w = Math.floor(w / 16) * 16; h = Math.round(h);
    root.style.setProperty("--w", w + "px"); root.style.setProperty("--h", h + "px");
    document.body.classList.toggle("single", single);
    drawFrame(); show.resize();
  }
  /* the cover's notched card border, redrawn to suit any page shape */
  function drawFrame() {
    const svg = ending.querySelector(".frame svg"), W = svg.clientWidth, H = svg.clientHeight, r = Math.max(14, w * .022);
    if (!W) return;
    const path = (o, r) => `M${o + r} ${o}H${W - o - r}A${r} ${r} 0 0 0 ${W - o} ${o + r}V${H - o - r}A${r} ${r} 0 0 0 ${W - o - r} ${H - o}H${o + r}A${r} ${r} 0 0 0 ${o} ${H - o - r}V${o + r}A${r} ${r} 0 0 0 ${o + r} ${o}Z`;
    svg.innerHTML = `<path d="${path(0, r)}"/><path d="${path(6, r)}"/>`;
  }

  /* ---------- page state ---------- */
  let cur = 0, turn = null;
  function rest() {
    pages.forEach((p, i) => {
      p.classList.remove("half-l", "half-r");
      p.classList.toggle("show", i === cur); p.classList.toggle("live", i === cur);
      p.inert = i !== cur; p.style.zIndex = "";
    });
    if (cur === LAST) show.start(); else { show.stop(); show.clear(); }
  }
  function label(n) {
    prev.disabled = n === 0;
    next.textContent = n === 0 ? "Open →" : n === LAST ? "To cover" : "Turn page →";
    const s = n === 0 ? "Cover" : n === LAST ? "Thank you" : `${pad(n)} / ${pad(LAST - 1)}`;
    if (counter.textContent !== s) counter.textContent = s;
    $("hint").textContent = n === 0 ? "Tap the cover to open it." : n === LAST ? "Tap anywhere on the page to launch a firework." : "Drag or swipe a page to turn it. Tap a photo to see it larger.";
  }

  function clone(i, x) {
    const c = pages[i].cloneNode(true);
    c.classList.remove("half-l", "half-r", "show"); c.classList.add("clone"); c.inert = true;
    c.style.left = x + "px"; c.style.zIndex = "";
    if (i === LAST && canvas.width) {
      const k = c.querySelector("canvas"); k.width = canvas.width; k.height = canvas.height; k.getContext("2d").drawImage(canvas, 0, 0);
    }
    return c;
  }
  const el = (cls, parent) => { const d = document.createElement("div"); d.className = cls; parent.append(d); return d; };

  /* Cover: two doors, opening from the bow */
  function buildDoors(a, b) {
    pages[a].classList.remove("show"); pages[b].classList.add("show");
    const glow = el("glow", book), box = el("turner", book);
    const doors = ["l", "r"].map((side, i) => {
      const d = el("door " + side, box); el("face", d).append(clone(a, i ? -w / 2 : 0)); el("face back", d);
      return d;
    });
    return {
      set(p) {
        const angle = 122 * p;
        doors[0].style.transform = `rotateY(${-angle}deg)`; doors[1].style.transform = `rotateY(${angle}deg)`;
        box.style.opacity = clamp((1 - p) / .28, 0, 1);
        glow.style.opacity = clamp((1 - p) * 1.3, 0, 1);
        pages[b].style.transform = `scale(${.95 + .05 * p})`;
        doors.forEach(d => d.style.setProperty("--shade", (.45 * Math.sin(Math.min(angle, 90) * Math.PI / 180)).toFixed(3)));
      },
      clear() { glow.remove(); box.remove(); pages[b].style.transform = ""; }
    };
  }

  /* Paper: a leaf made of narrow strips, each bending a little more than the last */
  function buildLeaf(a, b) {
    pages[a].classList.add("show"); pages[b].classList.add("show");
    pages[a].style.zIndex = 1; pages[b].style.zIndex = 2;
    if (single) pages[a].classList.remove("show");
    else { pages[a].classList.add("half-l"); pages[b].classList.add("half-r"); }
    const left = single ? null : el("cast l", book), right = el("cast r", book), box = el("turner", book);
    if (single) { right.style.left = 0; right.style.width = "100%"; }
    const leafW = single ? w : w / 2, sw = leafW / STRIPS, from = single ? 0 : w / 2, strips = [];
    let host = box;
    for (let k = 0; k < STRIPS; k++) {
      const s = el("strip", host); s.style.width = sw + "px"; s.style.left = (k ? sw : from) + "px";
      const front = el("face", s), back = el("face back", s), lap = k < STRIPS - 1 ? 1 : 0;
      front.style.width = back.style.width = sw + lap + "px";
      front.append(clone(a, -(from + k * sw)));
      if (single) back.classList.add("blank"); else back.append(clone(b, -(from - (k + 1) * sw - lap)));
      strips.push({ s, front, back }); host = s;
    }
    return {
      set(p) {
        const spine = -180 * p, bend = -5.5 * Math.sin(2 * Math.PI * p) - 1.6 * Math.sin(Math.PI * p);
        let total = 0;
        strips.forEach(({ s, front, back }, k) => {
          const turnBy = k ? bend : spine; total += turnBy;
          s.style.transform = `rotateY(${turnBy.toFixed(3)}deg)`;
          const edge = Math.abs(Math.sin(total * Math.PI / 180));
          front.style.setProperty("--shade", (.3 * edge).toFixed(3));
          back.style.setProperty("--shade", (.2 * edge).toFixed(3));
        });
        right.style.opacity = Math.max(0, Math.cos(p * Math.PI)) * Math.min(1, p * 8);
        if (left) left.style.opacity = Math.max(0, -Math.cos(p * Math.PI)) * Math.min(1, (1 - p) * 8);
        if (single) box.style.opacity = clamp((1 - p) / .15, 0, 1);
      },
      clear() { left && left.remove(); right.remove(); box.remove(); }
    };
  }

  function startTurn(to) {
    if (turn) turn.finish();
    if (to === cur || to < 0 || to > LAST) return null;
    const from = cur, a = Math.min(cur, to), b = Math.max(cur, to), forward = to > cur;
    show.stop();
    const rig = a === 0 ? buildDoors(a, b) : buildLeaf(a, b);
    let p = forward ? 0 : 1, raf = 0, dest = to;
    const me = {
      forward,
      drag(d) { p = clamp(forward ? d : 1 - d, 0, 1); rig.set(p); },
      go(commit, ms, ease, then) {
        dest = commit ? to : from; label(dest);
        const p0 = p, p1 = commit === forward ? 1 : 0, t0 = performance.now();
        const tick = now => {
          const q = clamp((now - t0) / ms, 0, 1);
          p = p0 + (p1 - p0) * ease(q); rig.set(p);
          if (q < 1) raf = requestAnimationFrame(tick); else { me.finish(); then && then(); }
        };
        raf = requestAnimationFrame(tick);
      },
      peek() {
        dest = from; const t0 = performance.now();
        const tick = now => {
          const q = clamp((now - t0) / 1500, 0, 1); p = .075 * Math.sin(q * Math.PI) ** 2; rig.set(p);
          if (q < 1) raf = requestAnimationFrame(tick); else me.finish();
        };
        raf = requestAnimationFrame(tick);
      },
      finish() { if (turn !== me) return; cancelAnimationFrame(raf); turn = null; rig.clear(); cur = dest; label(cur); rest(); }
    };
    turn = me; rig.set(p); return me;
  }

  const inOut = q => q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2, out = q => 1 - (1 - q) ** 3;
  function goTo(n) {
    touched = true;
    if (turn) turn.finish();
    n = clamp(n, 0, LAST); if (n === cur) return;
    if (calm.matches) { cur = n; label(cur); rest(); return; }
    startTurn(n).go(true, Math.min(cur, n) === 0 ? 1500 : 1150, inOut);
  }
  const forwardOne = () => { if (turn) turn.finish(); goTo(cur === LAST ? 0 : cur + 1); };
  const backOne = () => { if (turn) turn.finish(); goTo(cur - 1); };
  next.addEventListener("click", forwardOne);
  prev.addEventListener("click", backOne);
  addEventListener("keydown", e => {
    if (viewer.open) { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); return; }
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); if (turn) turn.finish(); if (cur < LAST) goTo(cur + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); backOne(); }
    if (e.key === "Home") goTo(0);
    if (e.key === "End") goTo(LAST);
  });

  /* ---------- drag / swipe the paper itself ---------- */
  let grab = null, dragged = false, touched = false;
  book.addEventListener("pointerdown", e => {
    dragged = false; touched = true;
    if (e.button || !e.isPrimary) return;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, v: 0, lx: e.clientX, lt: e.timeStamp, turn: null };
  });
  book.addEventListener("pointermove", e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (!grab.turn) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      dragged = true;
      if (turn) turn.finish();
      const to = cur + (dx < 0 ? 1 : -1);
      if (calm.matches) { grab = null; goTo(to); return; }
      grab.turn = startTurn(to);
      if (!grab.turn) { grab = null; return; }
      grab.x = e.clientX; book.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - grab.lt; if (dt > 0) grab.v = .6 * grab.v + .4 * (e.clientX - grab.lx) / dt;
    grab.lx = e.clientX; grab.lt = e.timeStamp;
    const d = (e.clientX - grab.x) / (w * .85);
    if (turn === grab.turn) grab.turn.drag(clamp(grab.turn.forward ? -d : d, 0, 1)), grab.d = grab.turn.forward ? -d : d;
  });
  const drop = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab; grab = null;
    if (dragged) setTimeout(() => { dragged = false; }, 0);   // only swallow the click this drag produces
    if (!g.turn || turn !== g.turn) return;
    const speed = g.turn.forward ? -g.v : g.v, commit = e.type !== "pointercancel" && (speed > .35 || (g.d > .3 && speed > -.35));
    g.turn.go(commit, commit ? 650 : 420, out);
  };
  book.addEventListener("pointerup", drop); book.addEventListener("pointercancel", drop);
  book.addEventListener("dragstart", e => e.preventDefault());

  book.addEventListener("click", e => {
    if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); return; }
    const heart = e.target.closest("[data-pick]"), view = e.target.closest("[data-view]");
    if (heart) { togglePick(+heart.dataset.pick); pop(heart); }
    else if (view) openViewer(+view.dataset.view, view);
    else if (cur === 0 && e.target.closest(".cover")) goTo(1);
    else if (cur === LAST && !e.target.closest("a")) { const r = canvas.getBoundingClientRect(); show.launch(e.clientX - r.left, e.clientY - r.top); }
  }, true);
  function pop(b) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }

  /* ---------- large view ---------- */
  const viewer = $("viewer"), vImg = $("viewerImg"), vHeart = $("viewerHeart");
  let vi = 0, opener = null;
  vHeart.innerHTML = HEART;
  function place(i) {
    vi = (i + products.length) % products.length;
    const p = products[vi];
    vImg.src = p.src; vImg.alt = p.name; $("viewerAsk").href = whatsapp(`${contact.askAbout}\n${listed(vi)}`);
    $("viewerName").textContent = p.name; $("viewerNo").textContent = p.no;
    vHeart.dataset.pick = vi; paintPicks(viewer);
  }
  function openViewer(i, from) {
    opener = from; place(i); viewer.showModal();
    if (calm.matches) return;
    const a = from.getBoundingClientRect(), b = vImg.getBoundingClientRect(), s = Math.max(a.width / b.width, a.height / b.height);
    vImg.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})`, opacity: .4 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
    viewer.animate([{ backgroundColor: "#1c0a0d00" }, {}], { duration: 380 });
  }
  function step(d) {
    place(vi + d);
    if (!calm.matches) vImg.animate([{ transform: `translateX(${d * 46}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  $("viewerPrev").addEventListener("click", () => step(-1));
  $("viewerNext").addEventListener("click", () => step(1));
  $("viewerClose").addEventListener("click", () => viewer.close());
  vHeart.addEventListener("click", () => { togglePick(vi); pop(vHeart); });
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", () => { if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });
  let vx = null;
  viewer.addEventListener("touchstart", e => { vx = e.touches.length === 1 ? e.changedTouches[0].clientX : null; }, { passive: true });
  viewer.addEventListener("touchend", e => { if (vx === null) return; const d = e.changedTouches[0].clientX - vx; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); vx = null; }, { passive: true });

  /* ---------- go ---------- */
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); }, 80); });
  addEventListener("beforeprint", () => { if (turn) turn.finish(); document.body.classList.remove("single"); pages.forEach(p => p.classList.add("live")); });
  addEventListener("afterprint", () => { fit(); rest(); });
  paintPicks(); fit(); label(0); rest();
  /* a small invitation: the cover parts for a moment, then closes */
  if (!calm.matches) setTimeout(() => { if (!touched && cur === 0 && !turn && !document.hidden) { const t = startTurn(1); t && t.peek(); } }, 1800);
})();
