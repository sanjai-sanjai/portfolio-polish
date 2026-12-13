/* The page is one film. Scroll position sets the film time; on a "hold" the film pauses while a section is read. */
{
const FILM = window.FILM, cfg = window.CONFIG, root = document.documentElement;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Words from config.js ---------- */
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const row = r => { const d = el('div', 'row'); d.append(el('h4', '', r.title), el('p', 'when', r.when), el('p', '', r.place)); if (r.note) d.append(el('p', 'note', r.note)); return d; };
$$('[data-t]').forEach(e => { e.textContent = cfg[e.dataset.t]; });
$('#stats').append(...cfg.stats.map(s => { const d = el('div'); const dd = el('dd'), n = el('span', 'num', s.value); n.setAttribute('aria-hidden', 'true'); dd.append(n, el('span', 'sr', s.value)); d.append(el('dt', '', s.label), dd); return d; }));
$('#cards').append(...cfg.projects.map(p => { const c = el('article', 'card'); c.append(el('h3', '', p.title), el('p', 'result', p.result), el('p', '', p.text), el('p', 'tech', p.tech)); return c; }));
$('#groups').append(...cfg.skills.map(g => { const d = el('div', 'group'), u = el('ul'); u.append(...g.items.map(i => el('li', '', i))); d.append(el('h3', '', g.name), u); return d; }));
$('#jobs').append(...cfg.experience.map(row)); $('#edu').append(...cfg.education.map(row));
const ICONS = { // 24 x 24 outlines
  mail: 'M2 4h20a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 3.6V18h18V7.6l-9 6.6-9-6.6ZM4.3 6l7.7 5.7L19.7 6H4.3Z',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
};
const icon = name => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.append(p); return s; };
// Opens a new Gmail message with the To address already filled in
const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(cfg.email);
const out = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
$('#links').append(...[{ label: 'Mail', url: gmail }, ...cfg.links].map((l, i) => { const a = out(el('a', i ? 'btn ghost' : 'btn'), l.url), k = l.label.toLowerCase(); if (ICONS[k]) a.append(icon(k)); a.append(l.label); return a; }));
out($('#mail'), gmail).textContent = cfg.email;
const pdf = $('#pdf'); pdf.href = cfg.resume;
if (location.protocol !== 'file:') fetch(cfg.resume, { method: 'HEAD' }).then(r => { pdf.hidden = !r.ok; }, () => { pdf.hidden = true; });

/* Numbers count up from zero each time the About section appears. */
const nums = $$('#stats .num').map((e, i) => ({ e, text: cfg.stats[i].value, i }));
let counting = 0, counted = null;
function count(on) {
  if (on === counted) return;
  counted = on; cancelAnimationFrame(counting);
  if (calm) return;
  const put = (n, k) => { n.e.textContent = k >= 1 ? n.text : n.text.replace(/\d+(\.\d+)?/, v => (v * k).toFixed((v.split('.')[1] || '').length)); };
  nums.forEach(n => put(n, 0)); if (!on) return;
  const t0 = performance.now();
  const step = now => {
    let busy = false;
    nums.forEach(n => { const k = clamp((now - t0 - n.i * 150) / 1500); if (k < 1) busy = true; put(n, 1 - (1 - k) ** 2.4); });
    if (busy) counting = requestAnimationFrame(step);
  };
  counting = requestAnimationFrame(step);
}

/* ---------- Film ---------- */
const video = $('#film'), SEG = FILM.segments, WIN = FILM.windows, TOTAL = SEG.reduce((a, s) => a + s.h, 0);
const phone = () => innerWidth < 820 || innerWidth / innerHeight < 1;

/* Download the whole film first so every scroll position is instant. */
async function load() {
  const src = phone() ? FILM.phone : FILM.desktop, bar = $('#loader i'), num = $('#loader b');
  const show = k => { bar.style.transform = `scaleX(${k})`; num.textContent = Math.round(k * 100) + '%'; };
  const ready = () => new Promise((ok, no) => { if (video.readyState >= 2) return ok(); video.addEventListener('loadeddata', ok, { once: true }); video.addEventListener('error', no, { once: true }); setTimeout(ok, 15000); });
  try {
    const r = await fetch(src.url); if (!r.ok) throw new Error('Film not found');
    const size = +r.headers.get('content-length') || src.bytes, reader = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; show(clamp(got / size, 0, .99)); }
    video.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); video.load(); await ready();
  } catch { video.src = src.url; video.load(); await ready(); }
  show(1);
}

/* keys: [time, number] */
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], span(t, keys[i - 1][0], keys[i][0]));
  return keys[keys.length - 1][1];
}

function start() {
  root.classList.add('film');
  const rail = $('#track'), frame = $('#frame'), rect = $('#frame rect'), shade = $('#shade'), bar = $('#bar'), hint = $('#hint'), sheet = $('.sheet');
  const panels = Object.keys(WIN).map(id => [id, $('#' + id)]), cards = $$('.card'), items = $$('#groups li'), navs = $$('nav a');
  let W, H, FW, small, reach, cur = null, last = 0;
  rail.style.height = TOTAL + 100 + 'lvh';

  function size() {
    W = innerWidth; H = $('#stage').clientHeight; small = phone(); root.classList.toggle('small', small);
    FW = H * 16 / 9; video.style.width = FW + 'px'; video.style.height = H + 'px'; reach = rail.offsetHeight - innerHeight;
    cards.forEach(e => { const old = e.style.transform; e.style.transform = 'none'; const b = e.getBoundingClientRect(); e._x = b.x + b.width / 2; e._y = b.y + b.height / 2; e.style.transform = old; });
  }
  size(); addEventListener('resize', size); document.fonts.ready.then(size);

  const filmAt = y => { let k = clamp(y / reach) * TOTAL; for (const s of SEG) { if (k <= s.h) return lerp(s.t[0], s.t[1], k / s.h); k -= s.h; } return SEG[SEG.length - 1].t[1]; };
  const topOf = id => { let k = 0; for (const s of SEG) { if (s.id === id) return id === 'home' ? 0 : (k + s.h * .45) / TOTAL * reach; k += s.h; } return 0; };
  const go = (id, how) => scrollTo({ top: topOf(id), behavior: how || (calm ? 'auto' : 'smooth') });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.hash.slice(1); if (WIN[id]) { e.preventDefault(); go(id); try { history.replaceState(null, '', a.hash); } catch { /* not allowed in some frames */ } } }));
  const jump = () => { if (WIN[location.hash.slice(1)]) go(location.hash.slice(1), 'auto'); };
  jump(); addEventListener('hashchange', jump);

  // iPhones only allow seeking after the film has been played once from a touch
  addEventListener('touchstart', () => { const p = video.play(); if (p) p.then(() => video.pause(), () => {}); }, { once: true, passive: true });

  let left = 0; const px = x => left + x * FW, py = y => y * H;

  function draw(ms) {
    const now = ms / 1000, dt = Math.min(now - last, .25), want = filmAt(scrollY); last = now;
    cur = cur == null || calm || Math.abs(want - cur) < .002 ? want : cur + (want - cur) * (1 - Math.exp(-dt * 10));
    const t = cur;
    if (!video.seeking && Math.abs(video.currentTime - t) > .02) video.currentTime = t;

    // slide the film so there is room for the words; the edges are black, so nothing shows
    left = W / 2 - FW * track(FILM.subject, t) + (small ? 0 : W * track(FILM.shift, t));
    video.style.transform = `translate3d(${left}px,0,0)`;

    shade.style.transform = `translate3d(${left + FILM.desk.x * FW}px,0,0)`; shade.style.opacity = span(t, FILM.desk.out[0], FILM.desk.out[1]);

    for (const [id, e] of panels) { const w = WIN[id], o = span(t, w[0], w[1]) * (1 - span(t, w[2], w[3])); e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.classList.toggle('on', o > .6); if (id === 'about') { if (o > .35) count(true); else if (o < .01) count(false); } }
    const c = FILM.cards;
    cards.forEach((e, i) => { // project cards leave the laptop one by one
      const k = span(t, c.from + i * c.gap, c.from + i * c.gap + c.time), q = 1 - k;
      e.style.opacity = clamp(k * 4);
      e.style.transform = q < .001 ? 'none' : small ? `translateY(${q * -70}px) scale(${.6 + .4 * k})` : `translate(${(px(c.x) - e._x) * q}px,${(py(c.y) - e._y) * q}px) rotateY(${-70 * q}deg) scale(${.06 + .94 * k})`;
    });
    items.forEach((e, i) => { const a = FILM.skills.from + i * FILM.skills.gap; e.style.opacity = span(t, a, a + .5); });
    sheet.style.transform = `translateY(${-130 * (1 - span(t, FILM.sheet[0], FILM.sheet[1]))}%)`;
    const f = FILM.frame, k = span(t, f.draw[0], f.draw[1]); frame.style.visibility = k > .01 ? 'visible' : 'hidden';
    if (k > .01) {
      const b = small ? f.phone : f.desktop;
      rect.setAttribute('x', px(b[0])); rect.setAttribute('y', py(b[1])); rect.setAttribute('width', (b[2] - b[0]) * FW); rect.setAttribute('height', (b[3] - b[1]) * H); rect.style.strokeDashoffset = 1 - k;
    }
    bar.style.transform = `scaleX(${clamp(scrollY / reach)})`; const h = 1 - clamp(scrollY / (innerHeight * .3)); hint.style.opacity = h; hint.style.visibility = h > .01 ? 'visible' : 'hidden';
    sheet.classList.toggle('landed', t > FILM.sheet[1] - .1);
    let on = 'home'; for (const id in WIN) if (t >= WIN[id][0]) on = id;
    navs.forEach(a => { if (a.hash === '#' + on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

load().then(start, () => {}).finally(() => root.classList.remove('loading'));
}
