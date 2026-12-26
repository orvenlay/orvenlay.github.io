/* Новогоднее оформление главной: снег, гирлянда на кольце, счётчик, салют.
   Само включается 15 декабря и выключается после 14 января (по часам посетителя).
   Проверка: ?ny=1 — показать всегда, ?ny=0 — скрыть, ?ny=eve — 8 секунд до полуночи, ?ny=after — уже наступил */
(() => {
  const mode = new URLSearchParams(location.search).get('ny');
  const now = new Date(), mon = now.getMonth(), day = now.getDate();
  const season = (mon === 11 && day >= 15) || (mon === 0 && day <= 14);
  const hero = document.querySelector('.hero');
  if (!hero || mode === '0' || (!season && !mode)) return;

  const root = document.documentElement;
  const year = mon === 0 ? now.getFullYear() : now.getFullYear() + 1;
  let target = new Date(year, 0, 1).getTime();
  if (mode === 'eve') target = Date.now() + 8000;
  if (mode === 'after') target = Date.now() - 1000;
  root.classList.add('ny');

  // ---------- кольцо: хвоя, огоньки, снег, звезда ----------
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = (r, deg) => [400 + r * Math.cos(deg * Math.PI / 180), 400 + r * Math.sin(deg * Math.PI / 180)];
  const f = (n) => n.toFixed(1);
  const colors = ['#FFD27A', '#FF6F6F', '#FFF3D6'];
  let fir = '', bulbs = '', n = 0;
  for (let k = 0; k < 7; k++) {
    const a0 = 58 + k * 35;
    const at = (t) => P(300 - 120 * t, a0 + 24 * t + 5 * Math.sin(t * Math.PI * 2));
    let dark = '', light = '';
    for (let i = 0; i <= 34; i++) {
      const t = i / 34, [x, y] = at(t), [x2, y2] = at(t + 0.01);
      const dir = Math.atan2(y2 - y, x2 - x);
      for (const s of [-1, 1]) for (let q = 0; q < 3; q++) {
        const a = dir + s * (0.45 + rnd() * 0.95), l = 14 + rnd() * 14;
        const seg = `M${f(x)} ${f(y)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
        if (q === 1) light += seg; else dark += seg;
      }
    }
    fir += `<path d="${dark}" stroke="#0E3B31"/><path d="${light}" stroke="#2C8566"/>`;
    for (const t of [0.12, 0.5, 0.88]) {
      const [x, y] = at(t), c = colors[n % 3];
      bulbs += `<g class="ny-bulb" style="--d:${(-n * 0.47).toFixed(2)}s"><circle cx="${f(x)}" cy="${f(y)}" r="26" fill="${c}" opacity=".22"/><circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${c}"/></g>`;
      n++;
    }
  }
  const drift = (from, to, r, out, inn, sign) => {
    let d = '';
    for (let i = 0; i <= 40; i++) { const u = i / 40, p = P(r + sign * out * Math.pow(Math.sin(Math.PI * u), 0.6), from + (to - from) * u); d += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }
    for (let i = 40; i >= 0; i--) { const u = i / 40, e = Math.pow(Math.sin(Math.PI * u), 0.6), p = P(r - sign * e * (inn + inn * 0.7 * Math.sin(u * 19)), from + (to - from) * u); d += 'L' + f(p[0]) + ' ' + f(p[1]); }
    return `<path d="${d}Z" fill="#EAF0F8"/>`;
  };
  const star = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + f(cx + q * Math.cos(a)) + ' ' + f(cy + q * Math.sin(a)); } return d + 'Z'; };
  const svg = hero.querySelector('.art svg'), dot = svg && svg.querySelector('.dot');
  if (dot) {
    const mk = (html) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; return g; };
    svg.insertBefore(mk(`<g fill="none" stroke-width="3.4" stroke-linecap="round">${fir}</g>${drift(212, 312, 290, 17, 7, 1)}${drift(58, 122, 190, 13, 4, -1)}${bulbs}`), dot);
    dot.innerHTML = `<defs><linearGradient id="nyt" x1="0" x2="1"><stop offset="0" stop-color="#FFD27A" stop-opacity="0"/><stop offset="1" stop-color="#FFD27A" stop-opacity=".55"/></linearGradient><radialGradient id="nyg"><stop offset="0" stop-color="#FFD27A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient></defs>
<path d="M250 400L470 384V416Z" fill="url(#nyt)"/><circle cx="470" cy="400" r="74" fill="url(#nyg)"/><path class="ny-star" d="${star(470, 400, 40, 18)}" fill="#FFD27A" stroke="#FFD27A" stroke-width="7" stroke-linejoin="round"/>`;
  }

  // ---------- счётчик и кнопка ----------
  const text = {
    ru: { to: `До Нового ${year} года`, done: `С Новым ${year} годом!`, u: [['день', 'дня', 'дней'], ['час', 'часа', 'часов'], ['минута', 'минуты', 'минут'], ['секунда', 'секунды', 'секунд']], hint: 'Нажмите на небо — будет салют', stop: 'Остановить анимацию', go: 'Включить анимацию' },
    en: { to: `Until New Year ${year}`, done: `Happy New Year ${year}!`, u: [['day', 'days'], ['hour', 'hours'], ['minute', 'minutes'], ['second', 'seconds']], hint: 'Tap the sky for fireworks', stop: 'Stop animation', go: 'Start animation' }
  };
  const box = document.createElement('div');
  box.className = 'ny-box';
  box.innerHTML = '<div class="ny-count"><b></b><div class="ny-t" role="timer" aria-live="off">' + '<span><i></i><em style="font-style:normal"></em></span>'.repeat(4) + '</div></div><div class="ny-ctl"><button type="button"></button><span class="ny-hint"></span></div>';
  hero.querySelector('.htext').append(box);
  const count = box.querySelector('.ny-count'), title = count.querySelector('b'), cells = [...box.querySelectorAll('.ny-t span')], btn = box.querySelector('button'), hint = box.querySelector('.ny-hint');
  const plural = (v, w) => w.length === 2 ? w[v === 1 ? 0 : 1] : w[v % 10 === 1 && v % 100 !== 11 ? 0 : v % 10 >= 2 && v % 10 <= 4 && (v % 100 < 12 || v % 100 > 14) ? 1 : 2];
  const L = () => text[root.lang === 'en' ? 'en' : 'ru'];
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { const s = localStorage.getItem('orv-ny'); if (s) paused = s === 'off'; } catch (e) {}
  let finished = Date.now() >= target;
  const tick = () => {
    const l = L(), s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    if (!s && !finished) { finished = true; if (!paused) { finale = 14; auto = 0; } }
    count.classList.toggle('done', !s);
    title.textContent = s ? l.to : l.done;
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => {
      cells[i].firstChild.textContent = i ? String(v).padStart(2, '0') : v;
      cells[i].lastChild.textContent = plural(v, l.u[i]);
    });
    btn.textContent = paused ? l.go : l.stop;
    hint.textContent = l.hint;
  };

  // ---------- снег ----------
  const sky = document.createElement('canvas'); sky.className = 'ny-sky'; sky.setAttribute('aria-hidden', 'true');
  hero.insertBefore(sky, hero.querySelector('.htext'));
  const c = sky.getContext('2d');
  const h1 = hero.querySelector('h1');
  const cap = document.createElement('canvas'); cap.className = 'ny-cap'; cap.setAttribute('aria-hidden', 'true');
  h1.after(cap);
  hero.querySelector('.htext').style.position = 'relative';
  const cc = cap.getContext('2d');
  const PAD = 16, STEP = 2;
  let W = 0, H = 0, dpr = 1, flakes = [], tops = null, snow = null, maxs = null, capX = 0, capY = 0, wind = 0, windTo = 0, finale = 0, auto = 2.5, textY = 1e9, textX = 0;
  const rockets = [], sparks = [];

  const flake = (y) => { const z = Math.random(); return { x: Math.random() * W, y: y === undefined ? Math.random() * H : y, z, r: 0.8 + z * z * 2.8, v: 22 + z * 46, p: Math.random() * 6.3 }; };

  // верхний край букв: сюда ложится снег
  const measure = () => {
    const box = h1.getBoundingClientRect(), hr = hero.getBoundingClientRect(), par = hero.querySelector('.htext').getBoundingClientRect();
    const w = Math.ceil(box.width), h = Math.ceil(box.height) + PAD;
    if (!w) return;
    const o = document.createElement('canvas'); o.width = w; o.height = h;
    const x = o.getContext('2d', { willReadFrequently: true }), cs = getComputedStyle(h1);
    x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const node = h1.firstChild, range = document.createRange(), asc = x.measureText('O').fontBoundingBoxAscent;
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      x.fillText(node.data[i], r.left - box.left, r.top - box.top + PAD + asc);
    }
    const px = x.getImageData(0, 0, w, h).data, cols = Math.floor(w / STEP), old = snow;
    tops = new Float32Array(cols).fill(-1); maxs = new Float32Array(cols); snow = new Float32Array(cols);
    for (let i = 0; i < cols; i++) for (let y = 0; y < h; y++) if (px[(y * w + i * STEP) * 4 + 3] > 120) { tops[i] = y; break; }
    const full = Math.min(11, parseFloat(cs.fontSize) * 0.085);
    for (let i = 0; i < cols; i++) {
      if (tops[i] < 0) continue;
      let edge = 9;
      for (let k = 1; k < 9; k++) { const a = tops[i - k], b = tops[i + k]; if (!(a >= 0) || !(b >= 0) || Math.abs(a - tops[i]) > k * 3.2 || Math.abs(b - tops[i]) > k * 3.2) { edge = k; break; } }
      const slope = Math.abs((tops[i + 2] ?? tops[i]) - (tops[i - 2] ?? tops[i])) / (4 * STEP);
      maxs[i] = full * Math.sqrt(edge / 9) * Math.max(0, 1 - slope * 0.75);
      snow[i] = old && old.length === cols ? Math.min(old[i], maxs[i]) : maxs[i] * (paused ? 0.9 : 0.35);
    }
    const sub = hero.querySelector('.sub').getBoundingClientRect(), lead = hero.querySelector('.lead').getBoundingClientRect();
    textY = sub.top - hr.top; textX = Math.max(sub.right, lead.right) - hr.left;
    capX = box.left - hr.left; capY = box.top - hr.top - PAD;
    cap.width = w * dpr; cap.height = h * dpr;
    Object.assign(cap.style, { width: w + 'px', height: h + 'px', left: box.left - par.left + 'px', top: box.top - par.top - PAD + 'px' });
    drawCap();
  };
  const drawCap = () => {
    if (!tops) return;
    cc.setTransform(dpr, 0, 0, dpr, 0, 0); cc.clearRect(0, 0, cap.width, cap.height); cc.fillStyle = '#fff';
    const S = (i) => { let s = 0, m = 0; for (let k = -3; k <= 3; k++) if (tops[i + k] >= 0) { s += snow[i + k]; m++; } return Math.min(maxs[i], m ? s / m : 0); };
    let run = [];
    const flush = () => {
      if (run.length > 3) {
        cc.beginPath();
        run.forEach((i, k) => cc[k ? 'lineTo' : 'moveTo'](i * STEP, tops[i] - S(i)));
        for (let k = run.length - 1; k >= 0; k--) { const i = run[k]; cc.lineTo(i * STEP, tops[i] + Math.min(4, S(i) * 0.45)); }
        cc.fill();
      }
      run = [];
    };
    for (let i = 0; i < tops.length; i++) { if (tops[i] < 0 || (run.length && Math.abs(tops[i] - tops[i - 1]) > 9)) flush(); if (tops[i] >= 0) run.push(i); }
    flush();
  };
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    flakes = Array.from({ length: Math.round(Math.min(190, 50 + W * H / 7500)) }, () => flake());
    measure(); draw();
  };

  // ---------- салют ----------
  const launch = (x, y) => { if (rockets.length < 8) rockets.push({ x: x + (Math.random() - 0.5) * 60, y: H, tx: x, ty: y, t: 0, d: 0.75 + Math.random() * 0.25 }); };
  const burst = (x, y) => {
    const col = ['#FFD27A', '#FF6F6F', '#7FD4FF', '#FFFFFF'], main = col[Math.random() * 4 | 0], k = W < 600 ? 44 : 70, pow = W < 600 ? 130 : 200;
    for (let i = 0; i < k && sparks.length < 700; i++) {
      const a = i / k * 6.283 + Math.random() * 0.1, v = pow * (i % 3 ? 0.85 + Math.random() * 0.2 : 0.45);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.1 + Math.random() * 0.7, c: i % 3 ? main : '#FFF3D6' });
    }
  };

  const draw = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.fillStyle = '#EAF0F8';
    for (const s of flakes) { const over = Math.min(1, Math.max(0, (s.y - textY + 30) / 60)) * Math.min(1, Math.max(0, (textX + 30 - s.x) / 60)); c.globalAlpha = (0.3 + s.z * 0.6) * (1 - over * 0.72); c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.3); c.fill(); }
    c.lineCap = 'round'; c.lineWidth = 2.4;
    for (const r of rockets) { c.globalAlpha = 0.9; c.strokeStyle = '#FFD27A'; c.beginPath(); c.moveTo(r.cx, r.cy); c.lineTo(r.cx, r.cy + 16); c.stroke(); }
    for (const s of sparks) { c.globalAlpha = Math.max(0, 1 - s.t / s.d); c.strokeStyle = s.c; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05); c.stroke(); }
    c.globalAlpha = 1;
  };
  let last = 0, raf = 0, seen = true, capT = 0;
  const frame = (ts) => {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    wind += (windTo - wind) * dt * 1.5;
    for (const s of flakes) {
      s.p += dt; s.y += s.v * dt; s.x += (Math.sin(s.p) * 9 + wind * (0.4 + s.z)) * dt;
      if (tops) {
        const i = Math.floor((s.x - capX) / STEP);
        if (tops[i] >= 0 && maxs[i] > 0.5) { const y = capY + tops[i] - snow[i]; if (s.y >= y && s.y < y + 5) { for (let k = -4; k <= 4; k++) if (tops[i + k] >= 0) snow[i + k] = Math.min(maxs[i + k], snow[i + k] + s.r * 0.3 * (1 - Math.abs(k) / 5)); Object.assign(s, flake(-6)); } }
      }
      if (s.y > H + 6) Object.assign(s, flake(-6));
      if (s.x < -8) s.x = W + 6; else if (s.x > W + 8) s.x = -6;
    }
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.t += dt; const u = Math.min(1, r.t / r.d), e = 1 - (1 - u) * (1 - u); r.cx = r.x + (r.tx - r.x) * e; r.cy = r.y + (r.ty - r.y) * e; if (u === 1) { rockets.splice(i, 1); burst(r.tx, r.ty); } }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; const k = Math.pow(0.22, dt); s.vx *= k; s.vy = s.vy * k + 60 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > s.d) sparks.splice(i, 1); }
    auto -= dt;
    if (auto <= 0) {
      const phone = W < 600;
      launch(W * (phone ? 0.15 + Math.random() * 0.7 : 0.12 + Math.random() * 0.8), H * (0.08 + Math.random() * (phone ? 0.22 : 0.3)));
      if (finale > 0) { finale--; auto = 0.45; } else auto = 9 + Math.random() * 6;
    }
    capT += dt; if (capT > 0.25) { capT = 0; drawCap(); }
    draw();
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    const on = !paused && seen && !document.hidden;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    root.classList.toggle('ny-paused', paused);
  };

  btn.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('orv-ny', paused ? 'off' : 'on'); } catch (e) {}
    if (paused) { rockets.length = sparks.length = 0; draw(); }
    tick(); run();
  });
  hero.addEventListener('click', (e) => {
    if (paused || e.target.closest('a,button,.ny-count,p,h1')) return;
    const r = hero.getBoundingClientRect();
    launch(e.clientX - r.left, e.clientY - r.top);
  });
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') windTo = (e.clientX / innerWidth - 0.5) * 70; });
  hero.addEventListener('pointerleave', () => { windTo = 0; });
  document.addEventListener('orv-lang', tick);
  document.addEventListener('visibilitychange', run);
  new IntersectionObserver((en) => { seen = en[0].isIntersecting; run(); }).observe(hero);
  tick(); setInterval(tick, 1000);
  new ResizeObserver(() => { if (hero.clientWidth !== W || hero.clientHeight !== H) resize(); }).observe(hero);
  resize(); run();
  if (document.fonts) document.fonts.ready.then(measure);
})();
