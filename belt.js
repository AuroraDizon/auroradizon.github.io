/* The asteroid belt: dust and tumbling rocks along an orbit. The rocks (tools/rocks.py) are lit from the upper
   left, so each is turned until its bright side faces the sun in the middle. Everything keeps its place in the
   belt by an angle and a distance from the orbit; draw() is given the turn, so the belt stops when the planets do. */
const makeBelt = (() => {
  const TAU = Math.PI * 2, LIT = Math.atan2(-.46, -.8), CELL = 128, ACROSS = 8, KINDS = 16;
  return (canvas, src, onready) => {
    const g = canvas.getContext("2d"), sheet = new Image();
    let seed = 2, W, H, d, o, laid, haze, dust = [], rocks = [], ready = false;
    const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, bell = () => (R() + R() + R() + R() - 2) / 2;
    sheet.onload = () => { ready = true; onready(); };
    sheet.src = src;
    // when the graphics card starts anew, the browser hands the canvas back empty and with its scale forgotten
    canvas.addEventListener("contextrestored", () => { if (o) { belt.lay(...laid); onready(); } });
    // out: how far from the orbit, -1 to 1; pace: rocks nearer the sun are a little faster
    const thing = out => ({a: R() * TAU, out, pace: 1 - out * .12});
    const at = (q, turn) => {
      const a = q.a + turn * q.pace, x = o.rx + q.out * o.wide, y = o.ry + q.out * o.high;
      return [W / 2 + Math.cos(a) * x, H / 2 + Math.sin(a) * y];
    };
    const belt = {
      // an orbit's half width and height, and how far the belt reaches from it to each side and up and down; many: how crowded it is
      lay(w, h, rx, ry, wide, high, k, many = 1){
        laid = [w, h, rx, ry, wide, high, k, many]; W = w; H = h; o = {rx, ry, wide, high}; seed = 2;
        d = Math.min(2, devicePixelRatio || 1); const size = (rx + ry) * Math.max(wide, 34 * k) * many;
        for (const c of [canvas, haze = document.createElement("canvas")]) { c.width = W * d; c.height = H * d; }
        canvas.style.width = W + "px"; canvas.style.height = H + "px";
        const c = haze.getContext("2d"); c.scale(d, d); // sunlight scattered by the finest dust
        for (let i = 14; i > 0; i--) {
          const f = i / 14, x = wide * f, y = high * f;
          c.beginPath(); c.ellipse(W / 2, H / 2, rx + x, ry + y, 0, 0, TAU); c.ellipse(W / 2, H / 2, Math.max(1, rx - x), Math.max(1, ry - y), 0, 0, TAU, true);
          c.fillStyle = "rgba(140,152,170,.013)"; c.fill();
        }
        dust = Array.from({length: Math.min(4500, size / 13)}, () => ({...thing(bell() * 1.25), s: .4 + .8 * R() ** 3, alpha: .12 + .5 * R() ** 2, c: R() < .5 ? "#b9c6d6" : "#cbbfae"}));
        rocks = Array.from({length: Math.min(420, size / 125)}, () => { const big = R() ** 6; return {...thing(bell() * (1 - .3 * big)), s: (2.4 + 24 * big) * k, i: R() * KINDS | 0, tilt: (R() - .5) * 1.1, alpha: .6 + .4 * R()}; });
        rocks.sort((a, b) => a.s - b.s);
      },
      draw(turn){
        if (!o || !ready) return;
        g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = "high";
        g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(haze, 0, 0, W, H);
        for (const q of dust) { const [x, y] = at(q, turn); g.globalAlpha = q.alpha; g.fillStyle = q.c; g.fillRect(x, y, q.s, q.s); }
        for (const q of rocks) {
          const [x, y] = at(q, turn);
          g.globalAlpha = q.alpha; g.save(); g.translate(x, y); g.rotate(Math.atan2(H / 2 - y, W / 2 - x) - LIT + q.tilt);
          g.drawImage(sheet, q.i % ACROSS * CELL, (q.i / ACROSS | 0) * CELL, CELL, CELL, -q.s / 2, -q.s / 2, q.s, q.s); g.restore();
        }
      },
      clear(){ o = null; g.clearRect(0, 0, canvas.width, canvas.height); },
    };
    return belt;
  };
})();
