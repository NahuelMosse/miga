const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const OPENS = 8;
const CLOSES = 20;

/** The clock of the shop, wherever the visitor is. */
function shopNow() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
}

function openState(now) {
  const day = now.getDay();
  const hour = now.getHours();
  const works = (d) => d !== 1;
  if (works(day) && hour >= OPENS && hour < CLOSES) return `Ahora está abierto, hasta las ${CLOSES}.`;
  if (works(day) && hour < OPENS) return `Hoy abrimos a las ${OPENS}.`;
  const tomorrow = (day + 1) % 7;
  return works(tomorrow) ? `Ya cerramos. Mañana, desde las ${OPENS}.` : `Volvemos el martes a las ${OPENS}.`;
}

/* ---------- the crumb: it moves in hops and lands on its feet ---------- */

/** Hops `el` through `stops` ([x, y, height of the hop] in pixels, from where it stands). */
function hop(el, stops, { delay = 0, fill = 'none' } = {}) {
  const frames = [];
  const G = 3400;
  let time = 0;
  let [x, y] = stops[0];
  const put = (at, dx, dy, sx = 1, sy = 1) => frames.push({ at, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx}, ${sy})` });
  put(0, x, y);
  for (const [nx, ny, high] of stops.slice(1)) {
    const top = Math.min(y, ny) - high;
    const up = Math.sqrt((2 * (y - top)) / G);
    const all = up + Math.sqrt((2 * (ny - top)) / G);
    put(time += .07, x, y, 1.12, .84);
    for (let i = 1; i <= 12; i++) {
      const t = (all * i) / 12;
      put(time + t, x + ((nx - x) * i) / 12, top + (G * (t - up) ** 2) / 2, i < 12 ? .95 : 1.14, i < 12 ? 1.05 : .8);
    }
    put(time += all + .09, nx, ny);
    [x, y] = [nx, ny];
  }
  return el.animate(frames.map(({ at, transform }) => ({ transform, offset: Math.min(at / time, 1) })), { duration: time * 1000, delay, fill });
}

function crumbDrawing() {
  const el = document.createElement('div');
  el.className = 'fallen';
  el.innerHTML = '<svg aria-hidden="true"><use href="#bug"/></svg>';
  return el;
}

/* ---------- first screen: a crumb dips in the yolk, in three photographs ---------- */
const plate = $('[data-plate]');
const small = matchMedia('(max-width: 600px)');
let dipping = false;

const dot = $('[data-dot]');
dot.style.transformOrigin = '50% 100%';
const startle = () => still.matches || hop(dot, [[0, 0], [0, 0, dot.clientHeight * .7], [0, 0, dot.clientHeight * .25]]);

async function dip(times) {
  if (dipping) return;
  dipping = true;
  const show = (n) => { plate.dataset.frame = n; };
  for (let i = 0; i < times; i++) {
    show(0);
    await wait(i ? 420 : 520);
    if (!small.matches) { show(1); await wait(130); }
    show(2);
    if (i === 0) startle();
    await wait(i === times - 1 ? 0 : 900);
    if (i < times - 1 && !small.matches) { show(1); await wait(110); }
  }
  dipping = false;
}

$('[data-dip]').addEventListener('click', () => dip(still.matches ? 1 : 2));
addEventListener('load', async () => {
  await Promise.all($$('img', plate).map((i) => i.decode().catch(() => {})));
  if (!still.matches) dip(3);
});

/* ---------- order ---------- */
const BREADS = {
  hogaza: { one: 'hogaza de campo', many: 'hogazas de campo', w: 41, y: 22, z: 3, src: 'pan-hogaza', size: [556, 513] },
  baguette: { one: 'baguette', many: 'baguettes', w: 15.4, y: 2, z: 1, src: 'pan-baguette', size: [177, 620] },
  centeno: { one: 'pan de centeno', many: 'panes de centeno', w: 29, y: 17, z: 2, src: 'pan-centeno', size: [362, 580] },
  molde: { one: 'pan de molde', many: 'panes de molde', w: 29, y: 14, z: 2, src: 'pan-molde', size: [349, 517] },
};
const SPOTS = [[33, -7], [70, 11], [51, 3], [20, -13], [82, 15], [42, 7], [61, -5], [27, 5], [76, -9], [50, -3]];
const MAX = 6;
const order = new Map(Object.keys(BREADS).map((k) => [k, 0]));
const spots = SPOTS.map(() => null);
const loaves = $('[data-loaves]');
const bag = $('[data-bag]');
const note = $('[data-note]');
const send = $('[data-send]');
const phone = document.body.dataset.whatsapp.replace(/\D/g, '');

function addLoaf(kind, delay = 0) {
  const at = spots.indexOf(null);
  if (at < 0) return;
  const b = BREADS[kind];
  const [centre, turn] = SPOTS[at];
  const x = Math.min(Math.max(centre - b.w / 2, 7), 93 - b.w);
  const img = new Image(...b.size);
  img.src = `assets/img/${b.src}.webp`;
  img.alt = '';
  img.className = 'loaf in';
  img.dataset.kind = kind;
  const vars = { x: `${x}%`, y: `${b.y + (at % 3) * 1.6}%`, w: `${b.w}%`, z: b.z, r: `${turn}deg`, d: `${delay}ms` };
  if (at % 2) img.style.scale = '-1 1';
  for (const [k, v] of Object.entries(vars)) img.style.setProperty(`--${k}`, v);
  spots[at] = img;
  loaves.append(img);
  if (still.matches) return;
  setTimeout(() => {
    bag.classList.remove('hit');
    void bag.offsetWidth;
    bag.classList.add('hit');
    dropCrumb(centre);
  }, delay + 200);
}

/** A loaf going in shakes a crumb out: over the edge of the bag, down to its foot and away. */
function dropCrumb(from) {
  const el = crumbDrawing();
  bag.append(el);
  const { width, height } = bag.getBoundingClientRect();
  const size = el.offsetWidth;
  const side = from < 50 ? -1 : 1;
  const x = (from / 100) * width - size / 2;
  const floor = height - el.offsetHeight;
  const out = side < 0 ? -size * .2 : width - size * .8;
  const step = side * size * 1.5;
  if (side < 0) el.firstChild.style.transform = 'scaleX(-1)';
  hop(el, [[x, height * .3], [out, floor, height * .2], [out + step, floor, size * .6], [out + step * 2, floor, size * .6]
, [out + step * 3, floor, size * .5]]).finished
    .then(() => el.animate({ opacity: [1, 0] }, 120).finished).catch(() => {}).then(() => el.remove());
}

function removeLoaf(kind) {
  const at = spots.findLastIndex((i) => i?.dataset.kind === kind);
  if (at < 0) return;
  const img = spots[at];
  spots[at] = null;
  img.classList.replace('in', 'out');
  setTimeout(() => img.remove(), 260);
}

const picked = (name) => $(`input[name="${name}"]:checked`).value;

function message() {
  const lines = [...order].filter(([, n]) => n).map(([k, n]) => `${n} ${n > 1 ? BREADS[k].many : BREADS[k].one}`);
  if (!lines.length) return ['Hola, Miga. Todavía no elegí el pan.'];
  return [`Hola, Miga. Para ${picked('dia')}:`, ...lines, `Paso ${picked('hora')}. ¿Cuánto es?`];
}

function wa(text) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function writeNote() {
  const lines = message();
  const before = new Set($$('p', note).map((p) => p.textContent));
  note.replaceChildren(...lines.map((t) => {
    const p = document.createElement('p');
    p.textContent = t;
    if (!before.has(t)) p.className = 'new';
    return p;
  }));
  send.href = wa(lines.join('\n'));
}

function setCount(kind, n) {
  const now = order.get(kind);
  const next = Math.min(Math.max(n, 0), MAX);
  if (next === now) return;
  order.set(kind, next);
  if (next > now) addLoaf(kind); else removeLoaf(kind);
  paintStepper(kind);
  writeNote();
}

function paintStepper(kind) {
  const li = $(`[data-bread="${kind}"]`);
  const n = order.get(kind);
  const out = $('output', li);
  out.textContent = n;
  out.dataset.n = n;
  $('[data-less]', li).setAttribute('aria-disabled', n === 0);
  $('[data-more]', li).setAttribute('aria-disabled', n === MAX);
}

for (const li of $$('[data-bread]')) {
  const kind = li.dataset.bread;
  const { one } = BREADS[kind];
  const box = document.createElement('div');
  box.className = 'stepper';
  box.innerHTML = `<button type="button" data-less aria-label="Sacar ${one}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg></button><output data-n="0">0</output><button type="button" data-more aria-label="Sumar ${one}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg></button>`;
  li.append(box);
  $('[data-less]', box).addEventListener('click', () => setCount(kind, order.get(kind) - 1));
  $('[data-more]', box).addEventListener('click', () => setCount(kind, order.get(kind) + 1));
}

/** Saturday and Sunday to come, the nearest first. */
function nextWeekend(now) {
  return [6, 0].map((d) => {
    const date = new Date(now);
    date.setDate(now.getDate() + (((d - now.getDay() + 7) % 7) || 7));
    return date;
  }).sort((a, b) => a - b);
}

const now = shopNow();
$('[data-state]').textContent = openState(now);
$$('[data-days] .chip').forEach((chip, i) => {
  const date = nextWeekend(now)[i];
  const day = DAYS[date.getDay()];
  $('input', chip).value = `el ${day} ${date.getDate()}`;
  $('span', chip).textContent = `${day[0].toUpperCase()}${day.slice(1)} ${date.getDate()}`;
});
for (const i of $$('input[name="dia"], input[name="hora"]')) i.addEventListener('change', writeNote);

for (const kind of ['hogaza', 'baguette']) order.set(kind, 1);
Object.keys(BREADS).forEach(paintStepper);
writeNote();

let filled = false;
function fillBag() {
  if (filled) return;
  filled = true;
  let i = 0;
  for (const [kind, n] of order) for (let k = 0; k < n; k++) addLoaf(kind, i++ * 260);
}

send.addEventListener('click', (e) => {
  if ([...order.values()].some(Boolean)) return;
  e.preventDefault();
  $('[data-more]').focus();
});

for (const b of $$('[data-add]')) {
  const label = b.textContent;
  let back;
  b.addEventListener('click', () => {
    const kind = b.dataset.add;
    if (filled) setCount(kind, order.get(kind) + 1);
    else {
      order.set(kind, Math.min(order.get(kind) + 1, MAX));
      paintStepper(kind);
      writeNote();
    }
    b.textContent = order.get(kind) > 1 ? `Van ${order.get(kind)}` : 'Va adentro';
    clearTimeout(back);
    back = setTimeout(() => { b.textContent = label; }, 1600);
  });
}

$('[data-where]').href = wa('Hola, Miga. ¿Me pasás la ubicación del local?');

/* ---------- week ---------- */
const week = $('[data-week]');
const today = $(`[data-day="${now.getDay()}"]`);
if (today.parentElement === week) today.classList.add('today');
$$('li', week).forEach((li, i) => li.style.setProperty('--i', i));

/* ---------- what happens on arrival ---------- */
function onSight(el, margin, fn) {
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    fn();
  }, { rootMargin: margin });
  io.observe(el);
}

onSight(bag, '0px 0px -35% 0px', fillBag);
if (!still.matches) {
  if (week.getBoundingClientRect().top > innerHeight) week.classList.add('ready');
  onSight(week, '0px 0px -20% 0px', () => {
    week.classList.add('up');
    void week.offsetWidth;
    week.classList.remove('ready');
    setTimeout(() => week.classList.remove('up'), 1500);
  });
}

const line = $('[data-line]');
if (!still.matches) onSight(line, '0px 0px -12% 0px', () => $$('svg', line).forEach((el, i) => {
  const w = el.clientWidth;
  hop(el, [[-w * 2.4, 0], [-w * 1.6, 0, w * .3], [-w * .8, 0, w * .3], [0, 0, w * .3]], { delay: (2 - i) * 140, fill: 'backwards' });
}));

/* ---------- the dot of the last logo runs away when touched, and comes back ---------- */
const rise = $('[data-rise]');
const runaway = $('[data-runaway]');
const mark = $('.foot-mark');
/** Tops of the letters in the drawing's own units: where a crumb can stand. */
const TOPS = { m1: [420, 240], m2: [1330, 240], i: [2095, 330], g: [2860, 225], a: [3560, 235] };
function standOn([ux, uy]) {
  const k = mark.clientWidth / 4300;
  return [(ux + 10) * k - runaway.clientWidth / 2, rise.clientHeight - mark.clientHeight + (uy + 140) * k - runaway.clientHeight];
}
function seatDot() {
  const [x, y] = standOn(TOPS.i);
  runaway.style.left = `${x}px`;
  runaway.style.top = `${y}px`;
}
new ResizeObserver(seatDot).observe(mark);
let running = false;
runaway.addEventListener('click', async () => {
  if (running || still.matches) return;
  running = true;
  const crumb = runaway.firstElementChild;
  const home = standOn(TOPS.i);
  const high = runaway.clientHeight;
  const to = ([x, y], h) => [x - home[0], y - home[1], high * h];
  const ground = rise.clientHeight - high;
  const away = hop(crumb, [[0, 0], to(standOn(TOPS.g), .4), to(standOn(TOPS.a), .4), to([rise.clientWidth * 1.04, ground], .3)], { fill: 'forwards' });
  await away.finished;
  await wait(700);
  const back = hop(crumb, [to([-high * 1.4, ground * .5], 0), to(standOn(TOPS.m1), .5), to(standOn(TOPS.m2), .4), [0, 0, high * .4]]);
  away.cancel();
  await back.finished;
  running = false;
});

const dock = $('[data-dock]');
const covered = new Set([$('.hero')]);
const watch = new IntersectionObserver((entries) => {
  for (const e of entries) covered[e.isIntersecting ? 'add' : 'delete'](e.target);
  dock.classList.toggle('on', covered.size === 0);
}, { rootMargin: '0px 0px -10% 0px' });
$$('.hero, .sauces, .order, .walk, .foot').forEach((el) => watch.observe(el));
