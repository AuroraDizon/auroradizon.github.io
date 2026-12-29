const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

/* After a change here or in style.css, raise the ?v= number in index.html. Otherwise browsers mix the new page
   with the old file for a while. */

/* The solar system. Sizes are half the width and height of each orbit. The planets share one
   speed and stay a ninth of a turn apart, so they never bump into each other. Luna goes round Terra Nova,
   Europa round Jupitoria, and Tempest round Neptune (data-round in index.html). */
{
  const box = $("#system"), orbits = [...document.querySelectorAll(".orbit:not(.moon)")], planets = [...document.querySelectorAll(".planet:not(.moon)")];
  const paths = [...document.querySelectorAll(".orbit.moon")];
  const moons = [...document.querySelectorAll(".planet.moon")].map((el, i) => ({el, path: paths[i], home: planets.findIndex(p => p.getAttribute("href") === el.dataset.round)}));
  const start = [2.785, 5.578, 2.087, 4.879, 1.389, 4.181, 0.691, 3.483, 6.276];
  let W, H, size, near, turn = 0, last = 0, held = false;
  function measure(){
    W = box.clientWidth; H = box.clientHeight;
    const wide = W > 700;
    const rx = wide ? [.146, .186, .225, .264, .31, .353, .386, .418, .45].map(f => f * W) : [.216, .244, .271, .298, .327, .351, .372, .393, .414].map(f => f * W);
    const ry = wide ? [.238, .264, .289, .314, .342, .369, .392, .415, .438].map(f => f * H) : [.226, .254, .281, .308, .339, .367, .39, .413, .436].map(f => f * H);
    const px = wide ? [46, 58, 60, 60, 46, 82, 70, 44, 46] : [31, 34, 36, 37, 30, 44, 40, 29, 31];
    size = planets.map((_, i) => ({rx: rx[i], ry: ry[i], px: px[i]}));
    orbits.forEach((o, i) => { o.style.width = rx[i] * 2 + "px"; o.style.height = ry[i] * 2 + "px"; });
    planets.forEach((p, i) => p.style.setProperty("--s", px[i] + "px"));
    near = wide ? {rx: 92, ry: 78, px: 34, down: 14} : {rx: 64, ry: 58, px: 24, down: 13};
    for (const m of moons) {
      m.rx = Math.min(near.rx, W / 2 - size[m.home].rx - near.px / 2 - 2); // it stays on the screen
      m.path.style.width = m.rx * 2 + "px"; m.path.style.height = near.ry * 2 + "px";
      m.el.style.setProperty("--s", near.px + "px");
    }
    fitBelt();
    place();
  }
  function put(p, x, top){
    // keep the description box inside the window when its planet is near the edge
    const room = Math.max(0, W / 2 - 123);
    p.style.setProperty("--dx", Math.max(-room, Math.min(room, x)) - x + "px");
    p.style.transform = `translate(${x}px,${top}px)`;
  }
  /* The asteroid belt (belt.js) follows the fifth orbit, with Pallas in it. */
  const belt = makeBelt($("#belt"), "img/belt-rocks.webp", place);
  function fitBelt(){
    const [inside, own, outside] = size.slice(3, 6), wide = W > 700, k = wide ? .9 : .62;
    const reach = s => Math.min(70 * k, .78 * Math.min(own[s] - inside[s], outside[s] - own[s]));
    belt.lay(W, H, own.rx, own.ry, reach("rx"), reach("ry"), k, wide ? 2 : 4.5);
  }
  function place(){
    belt.draw(turn);
    planets.forEach((p, i) => {
      const a = start[i] + turn, s = size[i], x = Math.cos(a) * s.rx, y = Math.sin(a) * s.ry;
      put(p, x, y - s.px / 2);
      for (const m of moons) if (i === m.home) {
        // three times round for one of its planet's, and always on the outside when that is above or below the sun
        const b = Math.PI + a * 3, up = Math.sin(b) < 0;
        put(m.el, x + Math.cos(b) * m.rx, y + near.down + Math.sin(b) * near.ry - near.px / 2);
        m.el.classList.toggle("above", up); // its name stays clear of the planet
        m.path.style.transform = `translate(${x}px,${y + near.down}px)`;
      }
    });
  }
  function move(t){
    if (last && !held) { turn += Math.min(100, t - last) * .00006; place(); }
    last = t; requestAnimationFrame(move);
  }
  // hold still while someone is aiming at a planet
  for (const p of [...planets, ...moons.map(m => m.el)]) {
    for (const e of ["pointerenter", "focus"]) p.addEventListener(e, () => held = true);
    for (const e of ["pointerleave", "blur"]) p.addEventListener(e, () => held = false);
  }
  new ResizeObserver(measure).observe(box);
  measure();
  if (!still) requestAnimationFrame(move);
}

/* The night sky from Sol Light's sign-in screen: a milky way, coloured stars and falling stars. */
{
  const c = $("#sky"), g = c.getContext("2d"), R = Math.random;
  const tints = ["255,255,255", "255,244,220", "220,232,255", "255,226,180", "200,215,255"];
  let W = 0, H = 0, d = 1, band, stars = [], falls = [], last = 0;
  function cloud(k, x, y, r, col, a){
    const q = k.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`);
    k.fillStyle = q; k.beginPath(); k.arc(x, y, r, 0, 6.283); k.fill();
  }
  function paintBand(){
    const b = document.createElement("canvas"), k = b.getContext("2d"), len = Math.hypot(W, H);
    b.width = W; b.height = H; k.translate(W * .5, H * .45); k.rotate(-.5);
    for (let i = 0; i < 90; i++) cloud(k, (R() - .5) * len, (R() - .5) * R() * .28 * H, 40 + R() * 160, R() < .55 ? "150,160,220" : R() < .6 ? "200,150,90" : "170,120,200", .05 + R() * .05);
    for (let i = W * H / 260; i > 0; i--) {
      const s = R() < .9 ? .7 : 1.2;
      k.fillStyle = `rgba(255,255,255,${.15 + R() * .45})`; k.fillRect((R() - .5) * len, ((R() + R() + R()) / 3 - .5) * H * .55, s, s);
    }
    for (let i = 0; i < 26; i++) cloud(k, (R() - .5) * len * .8, (R() - .5) * H * .05, 30 + R() * 90, "4,5,12", .22);
    return b;
  }
  function reset(){
    d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d;
    band = paintBand(); falls = [];
    stars = Array.from({length: Math.round(W * H / 1900)}, () => ({x: R() * W, y: R() * H, r: R() ** 4 * 2.1 + .35, p: R() * 6.3, s: .3 + R() * 1.6, c: tints[R() * 5 | 0]}));
  }
  function fall(){
    const dir = R() < .7 ? 1 : -1, sp = 5 + R() * 7;
    return {x: dir > 0 ? R() * W * .7 : W * (.3 + R() * .7), y: R() * H * .35 - 20, vx: dir * sp * (.55 + R() * .3), vy: sp * (.6 + R() * .3), life: 1, len: 10 + R() * 16, w: .8 + R() * 1.4};
  }
  // a light that is strongest in the middle and fades away to nothing, with no edge
  const glows = {};
  function glow(x, y, r, col, a){
    let b = glows[col];
    if (!b) {
      b = glows[col] = document.createElement("canvas"); b.width = b.height = 128;
      const k = b.getContext("2d"), q = k.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let i = 0; i <= 20; i++) { const d = i / 20; q.addColorStop(d, `rgba(${col},${(1 - d) ** 2 * Math.exp(-4 * d)})`); }
      k.fillStyle = q; k.fillRect(0, 0, 128, 128);
    }
    g.globalAlpha = a; g.drawImage(b, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
  }
  function dot(x, y, r, col, a){ g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  function draw(t){
    const dt = last ? Math.min(100, t - last) / 16.67 : 1; last = t;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(band, 0, 0);
    for (const s of stars) {
      const a = still ? .75 : .65 + .35 * Math.sin(s.p + t / 1000 * s.s);
      dot(s.x, s.y, Math.min(s.r, .7 + s.r * .2), s.c, a);
      if (s.r > 1) glow(s.x, s.y, s.r * 6, s.c, a * Math.min(.75, s.r * .32));
    }
    if (still) return;
    if (falls.length < 4 && R() < .018 * dt) falls.push(fall());
    for (const f of falls) {
      const x = f.x - f.vx * f.len, y = f.y - f.vy * f.len, q = g.createLinearGradient(f.x, f.y, x, y);
      q.addColorStop(0, `rgba(255,248,230,${f.life})`); q.addColorStop(.25, `rgba(230,200,140,${f.life * .5})`); q.addColorStop(1, "rgba(200,170,120,0)");
      g.strokeStyle = q; g.lineWidth = f.w; g.lineCap = "round"; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(x, y); g.stroke();
      dot(f.x, f.y, f.w * .7, "255,250,240", f.life * .9); glow(f.x, f.y, f.w * 8, "255,230,180", f.life * .8);
      f.x += f.vx * dt; f.y += f.vy * dt; f.life -= .011 * dt;
    }
    falls = falls.filter(f => f.life > 0);
    requestAnimationFrame(draw);
  }
  let timer;
  addEventListener("resize", () => {
    // a phone's address bar sliding away is not a real change of size
    if (innerWidth === W && Math.abs(innerHeight - H) < 150) return;
    clearTimeout(timer); timer = setTimeout(() => { reset(); if (still) draw(0); }, 150);
  });
  // when the graphics card starts anew, the browser forgets the pictures and the scale
  c.addEventListener("contextrestored", () => { for (const k in glows) delete glows[k]; reset(); if (still) draw(0); });
  reset(); requestAnimationFrame(draw);
}

/* Luna's clock, with silver seven-part digits */
{
  const parts = ["6,0 44,0 36,8 14,8", "48,4 48,44 40,38 40,12", "48,52 48,92 40,84 40,58", "6,96 44,96 36,88 14,88", "2,52 2,92 10,84 10,58", "2,4 2,44 10,38 10,12", "7,48 13,44 37,44 43,48 37,52 13,52"];
  const lit = ["012345", "12", "01643", "01623", "5612", "05623", "056432", "012", "0123456", "012356"];
  const digit = (n, x) => `<g transform="translate(${x})">` + parts.map((p, i) => `<polygon points="${p}" fill="${lit[n]?.includes(i) ? "#e4eaf5" : "#ffffff0d"}"/>`).join("") + "</g>";
  function tick(){
    const d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes();
    $("#time").innerHTML = `<svg viewBox="-2 -2 304 100">${digit(h > 9 ? 1 : -1, 0)}${digit(h % 10, 60)}<g fill="#e4eaf5"><circle cx="123" cy="32" r="5"/><circle cx="123" cy="64" r="5"/></g>${digit(m / 10 | 0, 136)}${digit(m % 10, 196)}<text x="258" y="22" fill="#b9becb" font-size="24">${d.getHours() < 12 ? "AM" : "PM"}</text></svg>`;
    $("#time").setAttribute("aria-label", d.toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"}));
    $("#date").textContent = d.toLocaleDateString("en-US", {weekday: "long", month: "long", day: "numeric"});
    setTimeout(tick, 60000 - Date.now() % 60000 + 20);
  }
  tick();
}

/* Planet X's die */
{
  const die = $("#die");
  die.addEventListener("click", () => {
    const n = 1 + Math.floor(Math.random() * 20);
    die.classList.remove("roll"); void die.offsetWidth; die.classList.add("roll");
    $("#face").textContent = n;
    $("#rolled").textContent = n === 20 ? "You rolled a natural 20!" : n === 1 ? "You rolled a 1. Oh dear." : `You rolled ${/^(8|11|18)$/.test(n) ? "an" : "a"} ${n}.`;
  });
}
