/* Il QR che diventa una città
   A riposo è un QR code vero, piatto e leggibile. Toccandolo la camera gira in isometrico e il codice diventa una città
   su una zolla di terra: i moduli scuri si alzano uno dopo l'altro in palazzi, i tre quadrati di posizione diventano tre
   grattacieli dentro un fossato, il quadratino di allineamento un giardino con l'obelisco, la riga di temporizzazione
   una fila di casette col tetto a capanna; i moduli chiari diventano strade, piazze, parchi con gli alberi e acqua.
   L'ora del giorno cambia luce, ombre e finestre; cambiando indirizzo la città si ricompone nel QR nuovo; toccando la
   città torna il codice piatto da inquadrare. Tutto è disegnato a mano su un canvas 2D. */

/* ---- valori da cambiare ---- */
const START_TEXT = 'https://animorio.com'; /* l'indirizzo con cui parte il codice */
const MIN_VERSION = 4;      /* la versione più piccola del QR: 4 vuol dire 33 moduli per lato */
const TILT = 33;            /* l'inclinazione della camera in città, in gradi sopra l'orizzonte */
const MAX_FLOORS = 12;      /* i piani dei palazzi più alti, quelli del centro */
const TOWER_FLOORS = 19;    /* i piani dei tre grattacieli nati dai quadrati di posizione */
const RISE_STAGGER = 0.022; /* secondi di ritardo per ogni modulo di distanza dal punto toccato */
const SPRING = 150;         /* la rigidità della molla che alza i palazzi */
const BOUNCE = 0.4;         /* quanto rimbalzano arrivando (0 = niente, 0.8 = tanto) */
const TREES = 0.55;         /* quanti alberi crescono nei parchi (da 0 a 1) */
const WATER = 0.3;          /* quanta acqua negli spazi aperti (da 0 a 1) */
const CITY_SEED = 7;        /* cambia il numero e la città cambia altezze, colori e parchi */

const QUIET = 4;            /* la zona di rispetto intorno al codice, in moduli (lo standard vuole 4) */
const FLOOR = 0.42;         /* l'altezza di un piano, in moduli */
const SLAB = 1.05;          /* lo spessore della zolla sotto la città, in moduli */
const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
const mouseFine = matchMedia('(hover: hover) and (pointer: fine)');

const tavola = document.querySelector('[data-tavola]');
const tela = document.querySelector('[data-tela]');
const ctx = tela.getContext('2d');
const ombraTela = document.createElement('canvas');
const octx = ombraTela.getContext('2d');
const fotoTela = document.createElement('canvas');
const fctx = fotoTela.getContext('2d');
const cennoEl = document.querySelector('[data-cenno]');
const studio = document.querySelector('[data-studio]');
const oreEl = document.querySelector('[data-ore]');
const cursoreEl = document.querySelector('[data-cursore]');
const tinteEl = document.querySelector('[data-tinte]');
const formEl = document.querySelector('[data-form]');
const campoEl = document.querySelector('[data-campo]');
const giraBtn = document.querySelector('[data-gira]');
const giraTesto = document.querySelector('[data-gira-testo]');
const scaricaBtn = document.querySelector('[data-scarica]');
const animaBtn = document.querySelector('[data-scarica-animazione]');

/* ---------------------------------------------------------------- piccoli attrezzi */
const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const liscio = (t) => t * t * (3 - 2 * t);
const fuori = (t) => 1 - Math.pow(1 - t, 3);
const dietro = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rad = (d) => (d * Math.PI) / 180;
function hash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + CITY_SEED * 7919, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function rumore(x, y, sc, s) {
  const X = x / sc, Y = y / sc;
  const xi = Math.floor(X), yi = Math.floor(Y);
  const fx = liscio(X - xi), fy = liscio(Y - yi);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
}
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixa = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => 'rgb(' + Math.round(clamp(0, 255, c[0])) + ',' + Math.round(clamp(0, 255, c[1])) + ',' + Math.round(clamp(0, 255, c[2])) + ')';

/* ---------------------------------------------------------------- i colori: la città e l'ora del giorno */
/* ogni tinta: l'inchiostro del codice piatto, i muri, i tetti, i tre grattacieli, il verde delle siepi */
const TINTE = {
  terracotta: { ink: '#221410', walls: ['#f4e7d6', '#eed5b8', '#e4b894', '#d99474'], roofs: ['#c4573f', '#ece0d0', '#d77a5c'], towers: ['#efe3d2', '#d8a080', '#f6ece0'], glass: '#a9bfcb', hedge: '#7f9e57', stone: '#efe4d4' },
  mint: { ink: '#0d231f', walls: ['#eef6f0', '#d3ece0', '#b2dccb', '#8cc8b2'], roofs: ['#2f8f7b', '#f1efe6', '#5fae98'], towers: ['#e8f3ec', '#9fd0bf', '#f4f7f1'], glass: '#a7c9d6', hedge: '#6f9a58', stone: '#e9efe6' },
  cobalt: { ink: '#0c1631', walls: ['#f1f3f8', '#d9e1f0', '#b8c7e6', '#8ea5d6'], roofs: ['#3557b7', '#eceff5', '#6c86cc'], towers: ['#eef1f8', '#a9bbe2', '#f7f8fb'], glass: '#9fb3d8', hedge: '#6f9763', stone: '#eceff4' },
  sorbet: { ink: '#2a101c', walls: ['#fdf0ea', '#fbd9d3', '#f8c4cb', '#f6d89c'], roofs: ['#e2577a', '#fbf1e6', '#f0a24e'], towers: ['#fdeee6', '#f4b7c2', '#fff6ea'], glass: '#b9c6dc', hedge: '#83a35c', stone: '#fbefe4' },
  graphite: { ink: '#111111', walls: ['#f3f3f1', '#e0e0dd', '#c6c6c2', '#a8a8a4'], roofs: ['#2c2c2c', '#ecece8', '#e05a36'], towers: ['#f0f0ee', '#bdbdb9', '#2f2f2f'], glass: '#a9b4bd', hedge: '#77915c', stone: '#ededea' }
};
/* il terreno è uguale per tutte le tinte; la luce lo colora */
const SUOLO = { paving: '#ebe5da', road: '#dcd3c5', grass: '#a9ca7c', park: '#9cc46f', water: '#68acd9', plaza: '#f4ede1', rim: '#dccfbd', edge: '#8fb062', earth: '#c49a7c', deep: '#94705c', trunk: '#8a6a52', leaf: '#7cae55', leafDark: '#5c8c45', pine: '#4f8250' };
/* l'ora del giorno: dove sta il sole (az = dove cadono le ombre, el = altezza), il colore della luce e dell'ambiente,
   l'ombra, l'esposizione, le finestre accese, la notte della pagina */
const ORE = {
  dawn: { az: -28, el: 15, sun: '#ffc79e', sunI: 0.7, amb: '#e3d8d6', ambI: 0.72, shade: '#4b3b86', shA: 0.34, exp: 1.08, lit: 0.08, n: 0 },
  noon: { az: -105, el: 58, sun: '#fff4e2', sunI: 0.56, amb: '#dfe7f2', ambI: 0.6, shade: '#33476b', shA: 0.26, exp: 0.98, lit: 0, n: 0 },
  dusk: { az: 192, el: 17, sun: '#ff9460', sunI: 0.74, amb: '#c9b0cf', ambI: 0.8, shade: '#3e2358', shA: 0.36, exp: 1.1, lit: 0.34, n: 0 },
  night: { az: 235, el: 40, sun: '#8aa2ff', sunI: 0.22, amb: '#4a58a0', ambI: 0.6, shade: '#04060f', shA: 0.4, exp: 0.95, lit: 0.62, n: 1 }
};
const PAPER = [255, 255, 255];

/* ---------------------------------------------------------------- il QR */
function utf8(s) { return Array.from(new TextEncoder().encode(s)); }
function creaQR(text) {
  qrcode.stringToBytes = utf8;
  for (let v = MIN_VERSION; v <= 40; v++) {
    try {
      const q = qrcode(v, 'M');
      q.addData(text, 'Byte');
      q.make();
      return q;
    } catch (e) { /* troppo lungo per questa versione: si prova la successiva */ }
  }
  return null;
}
const ALLINEA = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

/* ---------------------------------------------------------------- le celle della città */
let celle = new Map();      /* chiave = coordinate centrate */
let elenco = [];            /* le stesse celle in un array */
let G = 41;                 /* lato della griglia, zona di rispetto compresa */
let N = 33;                 /* lato del simbolo */
let testoAttuale = START_TEXT;
let qrAttuale = null;
const chiave = (x, y) => (x + 512) * 1024 + (y + 512);

function progetta(q) {
  const n = q.getModuleCount();
  const g = n + QUIET * 2;
  const mezzo = (g - 1) / 2;
  const ver = (n - 17) / 4;
  const finder = [[0, 0], [0, n - 7], [n - 7, 0]];
  const allinea = [];
  const pos = ALLINEA[ver] || [];
  for (const r of pos) for (const c of pos) {
    if ((r < 9 && c < 9) || (r < 9 && c > n - 10) || (r > n - 10 && c < 9)) continue;
    allinea.push([r, c]);
  }
  const scuro = (r, c) => r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c);
  const fuoriSimbolo = (r, c) => r < 0 || c < 0 || r >= n || c >= n;
  const mappa = new Map();
  for (let gr = 0; gr < g; gr++) for (let gc = 0; gc < g; gc++) {
    const r = gr - QUIET, c = gc - QUIET;
    const x = gc - mezzo, y = gr - mezzo;
    const cel = { x, y, r, c, dark: scuro(r, c), kind: 'road', vk: null, vh: 0, tree: false, tw: -1, part: false, ht: 0, wall: 0, roof: 0, ridge: 0, cap: 0, rnd: hash(gc * 3 + 1, gr * 5 + 2, 3) };
    const d = Math.hypot(x, y) / (n / 2);
    if (fuoriSimbolo(r, c)) {
      const q1 = Math.max(-r, -c, r - n + 1, c - n + 1);
      if (q1 === 1) cel.kind = 'road';
      else {
        cel.kind = 'grass';
        cel.tree = hash(gc, gr, 11) < TREES * (q1 === 4 ? 0.5 : 0.85);
      }
    } else {
      let fatto = false;
      finder.forEach(([fr, fc], fi) => {
        if (fatto) return;
        const lr = r - fr, lc = c - fc;
        if (lr >= -1 && lr <= 7 && lc >= -1 && lc <= 7) {
          fatto = true;
          if (lr < 0 || lr > 6 || lc < 0 || lc > 6) cel.kind = 'road';
          else if (lr === 0 || lr === 6 || lc === 0 || lc === 6) { cel.kind = 'wall'; cel.ht = 0.62; }
          else if (lr === 1 || lr === 5 || lc === 1 || lc === 5) cel.kind = 'moat';
          else {
            cel.kind = 'tower';
            cel.tw = fi;
            cel.part = !(lr === 3 && lc === 3);
            cel.ht = TOWER_FLOORS * FLOOR * (fi === 1 ? 0.9 : fi === 2 ? 1.04 : 1) + 0.25;
          }
        }
      });
      if (!fatto) for (const [ar, ac] of allinea) {
        const lr = r - ar, lc = c - ac;
        if (Math.abs(lr) <= 2 && Math.abs(lc) <= 2) {
          fatto = true;
          const m = Math.max(Math.abs(lr), Math.abs(lc));
          if (m === 2) { cel.kind = 'hedge'; cel.ht = 0.34; }
          else if (m === 1) cel.kind = 'plaza';
          else { cel.kind = 'obelisk'; cel.ht = 2.5; }
        }
      }
      if (!fatto && ((r === 6 && c > 7 && c < n - 8) || (c === 6 && r > 7 && r < n - 8))) {
        fatto = true;
        cel.vk = 'house';
        cel.vh = 0.86;
        cel.ridge = r === 6 ? 0 : 1;
        if (cel.dark) { cel.kind = 'house'; cel.ht = 0.86; } else cel.kind = 'road';
      }
      if (!fatto) {
        /* l'aspetto del palazzo dipende solo dal posto: cambiando indirizzo, un palazzo che resta è lo stesso */
        const nz = rumore(gc, gr, 4.2, 21);
        const core = Math.pow(clamp(0, 1, 1 - d / 1.08), 1.35);
        const lv = Math.round(1 + (MAX_FLOORS - 1) * clamp(0, 1, 0.72 * core * core + 0.5 * nz * nz * (0.4 + core) + 0.12 * hash(gc, gr, 5) - 0.1));
        if (lv <= 1 && hash(gc, gr, 9) < 0.5) { cel.vk = 'house'; cel.ridge = hash(gc, gr, 10) < 0.5 ? 0 : 1; cel.vh = 0.86; }
        else { cel.vk = 'bld'; cel.vh = lv * FLOOR + 0.14; }
        cel.cap = hash(gc, gr, 12);
        if (cel.dark) {
          cel.kind = cel.vk;
          cel.ht = cel.vh;
        } else {
          let aperti = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!scuro(r + dy, c + dx)) aperti++;
          if (aperti >= 8) {
            if (rumore(gc, gr, 5, 31) < WATER * 1.15) cel.kind = 'water';
            else { cel.kind = 'park'; cel.tree = hash(gc, gr, 13) < TREES; }
          } else if (aperti >= 6) {
            cel.kind = 'plaza';
            cel.tree = hash(gc, gr, 14) < TREES * 0.3;
          } else cel.kind = 'road';
        }
      }
    }
    if (cel.dark && !cel.vk) { cel.vk = cel.kind; cel.vh = cel.ht; }
    cel.wall = Math.floor(rumore(gc, gr, 2.6, 41) * 3.999);
    cel.roof = hash(gc, gr, 15) < 0.72 ? 1 : (hash(gc, gr, 16) < 0.5 ? 0 : 2);
    cel.tj = [(hash(gc, gr, 17) - 0.5) * 0.3, (hash(gc, gr, 18) - 0.5) * 0.3, 0.3 + hash(gc, gr, 19) * 0.12, hash(gc, gr, 20) < 0.3 ? 1 : 0];
    mappa.set(chiave(x, y), cel);
  }
  return { mappa, g, n };
}

function nuovaCella(c) {
  return Object.assign(c, {
    h: 0, hv: 0, hgo: 0, hp: 0, hAt: -1, hk: SPRING, hz: 0.5,
    m: 0, mFrom: 0, mTo: 0, mAt: -1, mDur: 0.4,
    ink: c.dark ? 1 : 0, iFrom: 0, iTo: 0, iAt: -1,
    s: 0, sv: 0, sgo: 0, sp: 0, sAt: -1,
    gPrev: null, gAt: -1
  });
}

/* ---------------------------------------------------------------- stato */
let citta = false;
const cam = { t: 0, y: 0 };
const sbircia = { v: 0 };
const par = { x: 0, y: 0, tx: 0, ty: 0 };
const luci = { k: 0 };
const ora = { a: 'dawn', b: 'dawn', k: 1 };
const tinta = { a: 'terracotta', b: 'terracotta', k: 1 };
const dissolvi = { k: 0 };
const zolla = { g: 41 };
let ora0 = 0;
let sporco = true;
let W = 0, H = 0, DPR = 1;
const fit = { s: 10, ox: 0, oy: 0, pronto: false };

/* ---------------------------------------------------------------- la camera */
let CX = 1, SX = 0, SP = 1, CP = 0, S = 10, OX = 0, OY = 0;
function camera(tiltP, yawDeg, elDeg) {
  CX = Math.cos(rad(yawDeg)); SX = Math.sin(rad(yawDeg));
  SP = Math.sin(rad(elDeg)); CP = Math.cos(rad(elDeg));
}
const PX = (x, y) => OX + (x * CX - y * SX) * S;
const PY = (x, y, z) => OY + (x * SX + y * CX) * SP * S - z * CP * S;

/* la cornice: piatto il codice sta al centro coi moduli su pixel interi; in città la zolla e i palazzi stanno tutti
   dentro la tela. Fra le due si passa insieme all'inclinazione. */
function inquadra(tiltP) {
  const lato = Math.min(W, H) * 0.86;
  const sF = Math.max(1, Math.floor((lato / zolla.g) * DPR)) / DPR;
  const sx = Math.round(((W - zolla.g * sF) / 2) * DPR) / DPR + (zolla.g * sF) / 2;
  const sy = Math.round(((H - zolla.g * sF) / 2) * DPR) / DPR + (zolla.g * sF) / 2;
  if (tiltP <= 0) return { s: sF, ox: sx, oy: sy };
  const hs = zolla.g / 2;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const metti = (x, y, z) => {
    const u = x * CX - y * SX, v = (x * SX + y * CX) * SP - z * CP;
    if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v;
  };
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { metti(a * hs, b * hs, 0); metti(a * hs, b * hs, -SLAB); }
  for (const c of alti) metti(c.x, c.y, c.ht * tiltP + (c.kind === 'tower' ? 1.1 : 0));
  const s = Math.min((W * 0.94) / (x1 - x0), (H * 0.9) / (y1 - y0));
  const iso = { s, ox: W / 2 - (s * (x0 + x1)) / 2, oy: H / 2 - (s * (y0 + y1)) / 2 + H * 0.012 };
  const k = liscio(clamp(0, 1, tiltP));
  return { s: lerp(sF, iso.s, k), ox: lerp(sx, iso.ox, k), oy: lerp(sy, iso.oy, k) };
}
let alti = [];

/* ---------------------------------------------------------------- la luce */
let T = null;   /* l'ora risolta di questo fotogramma */
let TN = null;  /* la tinta risolta */
const K = {};
function risolvi() {
  const A = ORE[ora.a], B = ORE[ora.b], k = ora.k;
  T = {
    az: lerp(A.az, B.az, k), el: lerp(A.el, B.el, k),
    sun: mixa(rgb(A.sun), rgb(B.sun), k), sunI: lerp(A.sunI, B.sunI, k),
    amb: mixa(rgb(A.amb), rgb(B.amb), k), ambI: lerp(A.ambI, B.ambI, k),
    shade: mixa(rgb(A.shade), rgb(B.shade), k), shA: lerp(A.shA, B.shA, k), exp: lerp(A.exp, B.exp, k)
  };
  TN = risolviTinta(tinta.k);
  TNs = null;
  if (tinta.k < 1) { TNs = []; for (let i = 0; i <= 8; i++) TNs.push(risolviTinta(i / 8)); }
  const el = rad(T.el), az = rad(T.az);
  T.L = [-Math.cos(az) * Math.cos(el), -Math.sin(az) * Math.cos(el), Math.sin(el)];
  T.len = 1 / Math.tan(el);
  T.dx = Math.cos(az) * T.len; T.dy = Math.sin(az) * T.len;
  K.top = luce(0, 0, 1);
  K.px = luce(1, 0, 0); K.nx = luce(-1, 0, 0); K.py = luce(0, 1, 0); K.ny = luce(0, -1, 0);
}
let TNs = null;
function risolviTinta(kt) {
  const ta = TINTE[tinta.a], tb = TINTE[tinta.b];
  const mx = (p, q) => mixa(rgb(p), rgb(q), kt);
  return {
    ink: mx(ta.ink, tb.ink), walls: ta.walls.map((w, i) => mx(w, tb.walls[i])), roofs: ta.roofs.map((w, i) => mx(w, tb.roofs[i])),
    towers: ta.towers.map((w, i) => mx(w, tb.towers[i])), glass: mx(ta.glass, tb.glass), hedge: mx(ta.hedge, tb.hedge), stone: mx(ta.stone, tb.stone)
  };
}
/* la tinta nuova passa da un palazzo all'altro come un'onda dal centro, e ogni palazzo fa un piccolo salto */
function tintaDi(c) {
  if (!TNs) { c.tb = 0; return; }
  const dn = Math.hypot(c.x, c.y) / (zolla.g * 0.7);
  const kc = clamp(0, 1, tinta.k * 1.9 - dn * 0.9);
  TN = TNs[Math.round(kc * 8)];
  c.tb = Math.sin(Math.PI * kc);
}
function luce(nx, ny, nz) {
  const l = Math.max(0, nx * T.L[0] + ny * T.L[1] + nz * T.L[2]);
  const e = T.exp;
  return [
    ((T.amb[0] / 255) * T.ambI + (T.sun[0] / 255) * T.sunI * l) * e,
    ((T.amb[1] / 255) * T.ambI + (T.sun[1] / 255) * T.sunI * l) * e,
    ((T.amb[2] / 255) * T.ambI + (T.sun[2] / 255) * T.sunI * l) * e
  ];
}
const accendi = (c, k) => [c[0] * k[0], c[1] * k[1], c[2] * k[2]];
/* il colore di una faccia mentre il modulo passa dall'inchiostro alla città */
function faccia(albedo, k, m, inkLift) {
  const city = accendi(albedo, k);
  if (m >= 1) return css(city);
  const ink = mixa(TN.ink, PAPER, inkLift);
  return css(mixa(ink, city, m));
}

/* ---------------------------------------------------------------- disegno: forme */
function poli(pts, col, tratto) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  if (tratto !== false) { ctx.strokeStyle = col; ctx.stroke(); }
}
function quad(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, col) {
  poli([PX(x0, y0), PY(x0, y0, z0), PX(x1, y1), PY(x1, y1, z1), PX(x2, y2), PY(x2, y2, z2), PX(x3, y3), PY(x3, y3, z3)], col);
}
/* le facce visibili di una scatola: quella verso chi guarda in y, quella in x, il tetto */
function scatola(x0, y0, x1, y1, z0, z1, cTop, cX, cY) {
  const yf = CX >= 0 ? y1 : y0, xf = SX >= 0 ? x1 : x0;
  if (z1 - z0 > 0.002) {
    quad(x0, yf, z0, x1, yf, z0, x1, yf, z1, x0, yf, z1, cY);
    if (Math.abs(SX) > 0.002) quad(xf, y0, z0, xf, y1, z0, xf, y1, z1, xf, y0, z1, cX);
  }
  if (cTop) quad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, cTop);
}
/* le finestre di una faccia, a piani e colonne: di giorno vetro, di notte qualcuna accesa */
function finestre(c, x0, y0, x1, y1, z0, z1, glass, dark, warm, semi) {
  const piani = Math.floor((z1 - z0 - 0.12) / FLOOR);
  if (piani < 1 || S * FLOOR * CP < 2.2) return;
  const yf = CX >= 0 ? y1 : y0, xf = SX >= 0 ? x1 : x0;
  const facce = [[0, yf, x0, x1]];
  if (Math.abs(SX) > 0.05) facce.push([1, xf, y0, y1]);
  const accese = luci.k * T.litMax;
  const pathV = new Path2D(), pathA = new Path2D();
  let nv = 0, na = 0;
  for (const [asse, fisso, a0, a1] of facce) {
    const largo = a1 - a0;
    const col = Math.max(1, Math.round(largo / 0.5));
    for (let p = 0; p < piani; p++) {
      const za = z0 + 0.12 + p * FLOOR + FLOOR * 0.3, zb = za + FLOOR * 0.46;
      for (let i = 0; i < col; i++) {
        const ua = a0 + ((i + 0.22) / col) * largo, ub = a0 + ((i + 0.78) / col) * largo;
        const acc = hash(c.x * 31 + i + asse * 7, c.y * 17 + p * 3, 77 + (semi | 0)) < accese;
        const P = acc ? pathA : pathV;
        acc ? na++ : nv++;
        let ax, ay, bx, by;
        if (asse === 0) { ax = ua; ay = fisso; bx = ub; by = fisso; } else { ax = fisso; ay = ua; bx = fisso; by = ub; }
        P.moveTo(PX(ax, ay), PY(ax, ay, za));
        P.lineTo(PX(bx, by), PY(bx, by, za));
        P.lineTo(PX(bx, by), PY(bx, by, zb));
        P.lineTo(PX(ax, ay), PY(ax, ay, zb));
        P.closePath();
      }
    }
  }
  if (nv) { ctx.fillStyle = dark; ctx.fill(pathV); }
  if (na) { ctx.fillStyle = warm; ctx.fill(pathA); }
}

/* ---------------------------------------------------------------- disegno: i pezzi della città */
function hEff(c) { return (c.h + (c.dark && !c.part ? c.ht : 0) * peekH) * (1 + 0.09 * (c.tb || 0)); }
let peekH = 0;

function disegnaPalazzo(c) {
  const h = hEff(c);
  const x0 = c.x - 0.5, x1 = c.x + 0.5, y0 = c.y - 0.5, y1 = c.y + 0.5;
  const m = c.m;
  const wall = TN.walls[c.wall];
  const roof = c.roof === 1 ? mixa(TN.walls[c.wall], [255, 255, 255], 0.35) : TN.roofs[c.roof];
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  const cTop = faccia(roof, K.top, m, 0);
  scatola(x0, y0, x1, y1, 0, h, cTop, faccia(wall, kx, m, 0.34), faccia(wall, ky, m, 0.22));
  if (m > 0.5 && h > FLOOR * 1.4) {
    const glass = TN.glass;
    finestre(c, x0, y0, x1, y1, 0, h, null, css(mixa(accendi(wall, ky), accendi(glass, K.top), 0.5 + T.night * 0.2).map((v) => v * (0.82 - T.night * 0.25))), css(T.warm), 0);
    /* il parapetto e, sui palazzi alti, una cassetta sul tetto */
    if (h > FLOOR * 2.5) {
      const ins = 0.11;
      quad(x0 + ins, y0 + ins, h, x1 - ins, y0 + ins, h, x1 - ins, y1 - ins, h, x0 + ins, y1 - ins, h, css(accendi(roof, K.top).map((v) => v * 0.93)));
      if (c.cap < 0.45 && c.hgo > FLOOR * 4) {
        const a = 0.2 + c.cap * 0.5, b = 0.24 + (1 - c.cap) * 0.3;
        scatola(x0 + a, y0 + b, x0 + a + 0.3, y0 + b + 0.26, h, h + 0.2, css(accendi(TN.stone, K.top)), css(accendi(TN.stone, kx)), css(accendi(TN.stone, ky)));
      }
    }
  }
}

function disegnaCasa(c) {
  const h = hEff(c);
  const x0 = c.x - 0.5, x1 = c.x + 0.5, y0 = c.y - 0.5, y1 = c.y + 0.5;
  const m = c.m;
  const wall = TN.walls[c.wall % 2];
  const roof = TN.roofs[hash(c.x + 99, c.y, 3) < 0.25 ? 2 : 0];
  const rh = Math.min(0.34, h * 0.42);
  const hb = h - rh;
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  scatola(x0, y0, x1, y1, 0, hb, null, faccia(wall, kx, m, 0.34), faccia(wall, ky, m, 0.22));
  if (hb > FLOOR * 0.9 && m > 0.6 && luci.k > 0.02) {
    finestre(c, x0, y0, x1, y1, -0.12, hb, null, css(accendi(wall, ky).map((v) => v * 0.7)), css(T.warm), 3);
  }
  const al = Math.atan2(rh, 0.5) || 0.0001;
  const sa = Math.sin(al), ca = Math.cos(al);
  const o = 0.04;
  if (c.ridge === 0) {
    const ym = c.y;
    const dietroY = CX >= 0 ? y0 - o : y1 + o, davantiY = CX >= 0 ? y1 + o : y0 - o;
    const kb = luce(0, CX >= 0 ? -sa : sa, ca), kf = luce(0, CX >= 0 ? sa : -sa, ca);
    quad(x0 - o, dietroY, hb, x1 + o, dietroY, hb, x1 + o, ym, h, x0 - o, ym, h, faccia(roof, kb, m, 0));
    const xf = SX >= 0 ? x1 : x0;
    poli([PX(xf, y0), PY(xf, y0, hb), PX(xf, y1), PY(xf, y1, hb), PX(xf, ym), PY(xf, ym, h)], faccia(wall, kx, m, 0.34));
    quad(x0 - o, davantiY, hb, x1 + o, davantiY, hb, x1 + o, ym, h, x0 - o, ym, h, faccia(roof, kf, m, 0));
  } else {
    const xm = c.x;
    const dietroX = SX >= 0 ? x0 - o : x1 + o, davantiX = SX >= 0 ? x1 + o : x0 - o;
    const kb = luce(SX >= 0 ? -sa : sa, 0, ca), kf = luce(SX >= 0 ? sa : -sa, 0, ca);
    quad(dietroX, y0 - o, hb, dietroX, y1 + o, hb, xm, y1 + o, h, xm, y0 - o, h, faccia(roof, kb, m, 0));
    const yf = CX >= 0 ? y1 : y0;
    poli([PX(x0, yf), PY(x0, yf, hb), PX(x1, yf), PY(x1, yf, hb), PX(xm, yf), PY(xm, yf, h)], faccia(wall, ky, m, 0.22));
    quad(davantiX, y0 - o, hb, davantiX, y1 + o, hb, xm, y1 + o, h, xm, y0 - o, h, faccia(roof, kf, m, 0));
  }
}

function disegnaMuro(c) {
  const h = hEff(c);
  const x0 = c.x - 0.5, x1 = c.x + 0.5, y0 = c.y - 0.5, y1 = c.y + 0.5;
  const m = c.m;
  const wall = TN.stone, roof = TN.roofs[0];
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  scatola(x0, y0, x1, y1, 0, h, faccia(mixa(roof, wall, 0.15), K.top, m, 0), faccia(wall, kx, m, 0.34), faccia(wall, ky, m, 0.22));
}

function disegnaSiepe(c) {
  const h = hEff(c);
  const m = c.m;
  const g = TN.hedge;
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  scatola(c.x - 0.5, c.y - 0.5, c.x + 0.5, c.y + 0.5, 0, h, faccia(mixa(g, [255, 255, 200], 0.12), K.top, m, 0), faccia(g, kx, m, 0.34), faccia(g, ky, m, 0.22));
}

function disegnaObelisco(c) {
  const h = hEff(c);
  const m = c.m;
  const st = TN.stone;
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  const pl = Math.min(h, 0.16);
  scatola(c.x - 0.5, c.y - 0.5, c.x + 0.5, c.y + 0.5, 0, pl, faccia(st, K.top, m, 0), faccia(st, kx, m, 0.34), faccia(st, ky, m, 0.22));
  if (h <= pl + 0.01) return;
  const r = 0.17, zs = pl + (h - pl) * 0.86;
  const col = mixa(st, [255, 250, 240], 0.3);
  scatola(c.x - r, c.y - r, c.x + r, c.y + r, pl, zs, null, faccia(col, kx, m, 0.34), faccia(col, ky, m, 0.22));
  piramide(c.x - r, c.y - r, c.x + r, c.y + r, zs, h, col, m);
}

function piramide(x0, y0, x1, y1, z0, z1, col, m) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const hw = (x1 - x0) / 2;
  const al = Math.atan2(z1 - z0, hw);
  const sa = Math.sin(al), ca = Math.cos(al);
  const facce = [
    [x0, y0, x1, y0, 0, -1], [x1, y0, x1, y1, 1, 0], [x1, y1, x0, y1, 0, 1], [x0, y1, x0, y0, -1, 0]
  ].map((f) => ({ f, d: f[4] * SX + f[5] * CX }));
  facce.sort((a, b) => a.d - b.d);
  for (const { f } of facce) {
    if (cam.t < 0.02 && f[4] + f[5] !== 0) { /* piatta: tutte e quattro coprono il quadrato */ }
    const k = luce(f[4] * sa, f[5] * sa, ca);
    poli([PX(f[0], f[1]), PY(f[0], f[1], z0), PX(f[2], f[3]), PY(f[2], f[3], z0), PX(cx, cy), PY(cx, cy, z1)], faccia(col, k, m, 0));
  }
}

/* i tre grattacieli, ognuno con la sua forma: a gradoni, un cilindro di vetro, una lama con la cuspide */
function disegnaTorre(c) {
  const h = hEff(c);
  const m = c.m;
  const x0 = c.x - 1.5, x1 = c.x + 1.5, y0 = c.y - 1.5, y1 = c.y + 1.5;
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  const col = TN.towers[c.tw];
  const pl = Math.min(h, 0.32);
  const plinto = mixa(TN.stone, col, 0.3);
  scatola(x0, y0, x1, y1, 0, pl, faccia(plinto, K.top, m, 0), faccia(plinto, kx, m, 0.34), faccia(plinto, ky, m, 0.22));
  if (h <= pl + 0.01) return;
  const vetroD = css(mixa(accendi(col, ky), accendi(TN.glass, K.top), 0.55).map((v) => v * (0.8 - T.night * 0.3)));
  const warm = css(T.warm);
  if (c.tw === 0) {
    const g = [[0.18, 0.58], [0.5, 0.82], [0.82, 0.96]];
    let zb = pl;
    for (const [ins, f] of g) {
      const zt = pl + (h - pl) * f;
      scatola(x0 + ins, y0 + ins, x1 - ins, y1 - ins, zb, zt, faccia(mixa(col, [255, 255, 255], 0.25), K.top, m, 0), faccia(col, kx, m, 0.34), faccia(col, ky, m, 0.22));
      if (m > 0.5) finestre(c, x0 + ins, y0 + ins, x1 - ins, y1 - ins, zb, zt, null, vetroD, warm, 5 + ins * 10);
      zb = zt;
    }
    antenna(c.x, c.y, zb, zb + 1.1 * (h / c.ht), m);
  } else if (c.tw === 1) {
    const r = 1.32, zt = pl + (h - pl) * 0.9;
    cilindro(c.x, c.y, r, pl, zt, col, m, true);
    cilindro(c.x, c.y, r * 0.66, zt, h, mixa(col, [255, 255, 255], 0.2), m, false);
  } else {
    const ins = 0.3, zt = pl + (h - pl) * 0.84;
    scatola(x0 + ins, y0 + ins, x1 - ins, y1 - ins, pl, zt, null, faccia(col, kx, m, 0.34), faccia(col, ky, m, 0.22));
    if (m > 0.5) finestre(c, x0 + ins, y0 + ins, x1 - ins, y1 - ins, pl, zt, null, vetroD, warm, 9);
    piramide(x0 + ins, y0 + ins, x1 - ins, y1 - ins, zt, h, mixa(col, TN.roofs[0], 0.18), m);
    antenna(c.x, c.y, h, h + 0.9 * (h / c.ht), m);
  }
}
function antenna(x, y, z0, z1, m) {
  if (m < 0.3) return;
  ctx.beginPath();
  ctx.moveTo(PX(x, y), PY(x, y, z0));
  ctx.lineTo(PX(x, y), PY(x, y, z1));
  ctx.strokeStyle = css(accendi(mixa(TN.ink, [128, 128, 128], 0.4), K.top).map((v) => v * 0.9 + 40 * T.night));
  ctx.lineWidth = Math.max(0.8, S * 0.07);
  ctx.globalAlpha = clamp(0, 1, (m - 0.3) * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 0.6;
}
function cilindro(x, y, r, z0, z1, col, m, finestrato) {
  const X = PX(x, y), Y0 = PY(x, y, z0), Y1 = PY(x, y, z1);
  const rx = r * S, ry = r * S * SP;
  const g = ctx.createLinearGradient(X - rx, 0, X + rx, 0);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const b = Math.PI * (1 - t);
    const nx = CX * Math.cos(b) + SX * Math.sin(b), ny = -SX * Math.cos(b) + CX * Math.sin(b);
    g.addColorStop(t, faccia(col, luce(nx, ny, 0), m, 0.3));
  }
  ctx.beginPath();
  ctx.moveTo(X - rx, Y1);
  ctx.lineTo(X - rx, Y0);
  ctx.ellipse(X, Y0, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(X + rx, Y1);
  ctx.ellipse(X, Y1, rx, ry, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  if (finestrato && m > 0.5 && S * FLOOR * CP > 2.2) {
    const piani = Math.floor((z1 - z0 - 0.1) / FLOOR);
    ctx.lineWidth = Math.max(0.7, S * FLOOR * CP * 0.42);
    const vetro = css(mixa(accendi(col, K.py), accendi(TN.glass, K.top), 0.6).map((v) => v * (0.82 - T.night * 0.32)));
    const warm = css(T.warm);
    const accese = luci.k * T.litMax;
    for (let p = 0; p < piani; p++) {
      const yy = PY(x, y, z0 + 0.1 + p * FLOOR + FLOOR * 0.5);
      ctx.beginPath();
      ctx.ellipse(X, yy, rx * 0.995, ry, 0, Math.PI * 0.97, Math.PI * 0.03, true);
      ctx.strokeStyle = vetro;
      ctx.setLineDash([]);
      ctx.stroke();
      if (accese > 0.01) {
        const seg = Math.max(2, rx * 0.22);
        ctx.setLineDash([seg, seg * (0.6 + (1 - accese) * 4)]);
        ctx.lineDashOffset = hash(p, 5, 3) * seg * 6;
        ctx.strokeStyle = warm;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.lineWidth = 0.6;
  }
  ctx.beginPath();
  ctx.ellipse(X, Y1, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = faccia(mixa(col, [255, 255, 255], 0.3), K.top, m, 0);
  ctx.fill();
}

function disegnaAlbero(c) {
  const sc = c.s;
  if (sc < 0.02) return;
  const x = c.x + c.tj[0], y = c.y + c.tj[1], r = c.tj[2] * sc;
  const X = PX(x, y);
  const zt = 0.24 * sc;
  ctx.beginPath();
  ctx.moveTo(X, PY(x, y, 0));
  ctx.lineTo(X, PY(x, y, zt + r * 0.5));
  ctx.strokeStyle = css(accendi(rgb(SUOLO.trunk), K.py));
  ctx.lineWidth = Math.max(0.8, S * 0.08);
  ctx.stroke();
  ctx.lineWidth = 0.6;
  const kd = [(K.px[0] + K.py[0]) / 2, (K.px[1] + K.py[1]) / 2, (K.px[2] + K.py[2]) / 2];
  if (c.tj[3]) {
    const base = PY(x, y, zt * 0.6), apice = PY(x, y, zt + r * 3.1);
    const w = r * S * 1.05;
    const verde = rgb(SUOLO.pine);
    poli([X - w, base, X + w, base, X, apice], css(accendi(verde, kd)), false);
    const lx = -T.L[0] * CX + T.L[1] * SX;
    poli([X, base, X + w * Math.sign(lx || 1), base, X, apice], css(accendi(verde, K.top)), false);
  } else {
    const cy = PY(x, y, zt + r);
    ctx.beginPath();
    ctx.arc(X, cy, r * S, 0, Math.PI * 2);
    ctx.fillStyle = css(accendi(rgb(SUOLO.leafDark), kd));
    ctx.fill();
    /* la parte della chioma verso il sole, più chiara */
    const lu = -(T.L[0] * CX - T.L[1] * SX), lv = -(T.L[0] * SX + T.L[1] * CX) * SP + T.L[2] * CP;
    const lm = Math.hypot(lu, lv) || 1;
    ctx.beginPath();
    ctx.arc(X - (lu / lm) * r * S * 0.28, cy - (lv / lm) * r * S * 0.28 - r * S * 0.08, r * S * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = css(accendi(rgb(SUOLO.leaf), K.top));
    ctx.fill();
  }
}

/* ---------------------------------------------------------------- disegno: suolo, ombre, zolla */
function coloreSuolo(kind) {
  switch (kind) {
    case 'grass': return SUOLO.grass;
    case 'park': return SUOLO.park;
    case 'water': case 'moat': return SUOLO.water;
    case 'plaza': return SUOLO.plaza;
    case 'road': return SUOLO.road;
    default: return SUOLO.paving;
  }
}
const suoloCache = new Map();
function suoloLit(kind) {
  let v = suoloCache.get(kind);
  if (!v) { v = accendi(rgb(coloreSuolo(kind)), K.top); suoloCache.set(kind, v); }
  return v;
}

function disegnaZolla(th) {
  const hs = zolla.g / 2;
  /* l'ombra morbida sulla pagina, sotto la zolla */
  ctx.save();
  ctx.shadowColor = 'rgba(40, 28, 18, ' + (0.16 * (1 - T.night)).toFixed(3) + ')';
  ctx.shadowBlur = (10 + 26 * cam.t) * DPR;
  ctx.shadowOffsetY = (4 + 14 * cam.t) * DPR;
  const z = -th;
  poli([PX(-hs, -hs), PY(-hs, -hs, z), PX(hs, -hs), PY(hs, -hs, z), PX(hs, hs), PY(hs, hs, z), PX(-hs, hs), PY(-hs, hs, z)], T.night > 0.5 ? '#000' : '#fff', false);
  ctx.restore();
  if (th < 0.002) return;
  const yf = CX >= 0 ? hs : -hs, xf = SX >= 0 ? hs : -hs;
  const kx = SX >= 0 ? K.px : K.nx, ky = CX >= 0 ? K.py : K.ny;
  const bande = [[0, 0.16, SUOLO.edge], [0.16, 0.7, SUOLO.earth], [0.7, 1, SUOLO.deep]];
  for (const [a, b, colore] of bande) {
    const za = -th * a, zb = -th * b;
    const c = rgb(colore);
    quad(-hs, yf, za, hs, yf, za, hs, yf, zb, -hs, yf, zb, css(accendi(c, ky)));
    if (Math.abs(SX) > 0.002) quad(xf, -hs, za, xf, hs, za, xf, hs, zb, xf, -hs, zb, css(accendi(c, kx)));
  }
}

function disegnaSuolo() {
  const e = 0.6 / S;
  const gruppi = new Map();
  const aggiungi = (col, x0, y0, x1, y1) => {
    let p = gruppi.get(col);
    if (!p) { p = new Path2D(); gruppi.set(col, p); }
    p.moveTo(PX(x0, y0), PY(x0, y0, 0));
    p.lineTo(PX(x1, y0), PY(x1, y0, 0));
    p.lineTo(PX(x1, y1), PY(x1, y1, 0));
    p.lineTo(PX(x0, y1), PY(x0, y1, 0));
    p.closePath();
  };
  const acque = [];
  for (const c of elenco) {
    let city = suoloLit(c.dark ? 'paving' : c.kind);
    if (c.gAt >= 0 && c.gPrev) {
      const u = clamp(0, 1, (ora0 - c.gAt) / 0.45);
      city = mixa(suoloLit(c.gPrev), city, liscio(u));
    }
    const col = c.m >= 1 ? city : mixa(PAPER, city, c.m);
    aggiungi(css(col), c.x - 0.5 - e, c.y - 0.5 - e, c.x + 0.5 + e, c.y + 0.5 + e);
    if (!c.dark && (c.kind === 'water' || c.kind === 'moat') && c.m > 0.02) acque.push(c);
  }
  gruppi.forEach((p, col) => { ctx.fillStyle = col; ctx.fill(p); });
  /* l'acqua: il bordo di pietra resta dove l'acqua tocca la terra, e un riflesso */
  if (acque.length) {
    const bordo = new Path2D(), luce1 = new Path2D();
    const rim = css(mixa(PAPER, suoloLit('rim'), 1));
    for (const c of acque) {
      const vicino = (dx, dy) => { const v = celle.get(chiave(c.x + dx, c.y + dy)); return v && !v.dark && (v.kind === 'water' || v.kind === 'moat'); };
      const i = 0.11;
      const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (const [dx, dy] of sides) {
        if (vicino(dx, dy)) continue;
        let x0, y0, x1, y1;
        if (dy === -1) { x0 = c.x - 0.5; x1 = c.x + 0.5; y0 = c.y - 0.5; y1 = y0 + i; }
        else if (dy === 1) { x0 = c.x - 0.5; x1 = c.x + 0.5; y1 = c.y + 0.5; y0 = y1 - i; }
        else if (dx === -1) { y0 = c.y - 0.5; y1 = c.y + 0.5; x0 = c.x - 0.5; x1 = x0 + i; }
        else { y0 = c.y - 0.5; y1 = c.y + 0.5; x1 = c.x + 0.5; x0 = x1 - i; }
        bordo.moveTo(PX(x0, y0), PY(x0, y0, 0)); bordo.lineTo(PX(x1, y0), PY(x1, y0, 0)); bordo.lineTo(PX(x1, y1), PY(x1, y1, 0)); bordo.lineTo(PX(x0, y1), PY(x0, y1, 0)); bordo.closePath();
      }
      if (c.rnd < 0.55) {
        const ax = c.x - 0.28 + c.rnd * 0.3, ay = c.y - 0.1 + c.rnd * 0.25;
        luce1.moveTo(PX(ax, ay), PY(ax, ay, 0));
        luce1.lineTo(PX(ax + 0.32, ay), PY(ax + 0.32, ay, 0));
      }
    }
    ctx.globalAlpha = clamp(0, 1, cam.t * 1.4);
    ctx.fillStyle = rim;
    ctx.fill(bordo);
    ctx.strokeStyle = css(mixa(suoloLit('water'), [255, 255, 255], 0.45 - T.night * 0.25));
    ctx.lineWidth = Math.max(0.7, S * 0.06);
    ctx.lineCap = 'round';
    ctx.stroke(luce1);
    ctx.lineCap = 'butt';
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = 1;
  }
}

function inviluppo(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  hi.pop(); lo.pop();
  return lo.concat(hi);
}
function disegnaOmbre(oggetti, forza) {
  if (forza < 0.01) return;
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, ombraTela.width, ombraTela.height);
  octx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const hs = zolla.g / 2;
  octx.save();
  octx.beginPath();
  octx.moveTo(PX(-hs, -hs), PY(-hs, -hs, 0)); octx.lineTo(PX(hs, -hs), PY(hs, -hs, 0)); octx.lineTo(PX(hs, hs), PY(hs, hs, 0)); octx.lineTo(PX(-hs, hs), PY(-hs, hs, 0)); octx.closePath();
  octx.clip();
  octx.beginPath();
  const prova = new Path2D();
  for (const o of oggetti) {
    const c = o.c;
    if (o.t === 'tree') continue;
    const h = hEff(c);
    if (h < 0.01) continue;
    const half = c.kind === 'tower' ? 1.5 : c.kind === 'obelisk' ? 0.2 : 0.5;
    const hh = c.kind === 'obelisk' ? h : c.kind === 'tower' ? h * 0.97 : h;
    const dx = T.dx * hh, dy = T.dy * hh;
    const pts = [];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pts.push([c.x + a * half, c.y + b * half]);
      pts.push([c.x + a * half * (c.kind === 'tower' && c.tw === 1 ? 0.7 : 1) + dx, c.y + b * half * (c.kind === 'tower' && c.tw === 1 ? 0.7 : 1) + dy]);
    }
    const hull = inviluppo(pts);
    prova.moveTo(PX(hull[0][0], hull[0][1]), PY(hull[0][0], hull[0][1], 0));
    for (let i = 1; i < hull.length; i++) prova.lineTo(PX(hull[i][0], hull[i][1]), PY(hull[i][0], hull[i][1], 0));
    prova.closePath();
  }
  octx.fillStyle = css(T.shade);
  octx.fill(prova);
  const alberi = new Path2D();
  for (const o of oggetti) {
    if (o.t !== 'tree') continue;
    const c = o.c;
    const r = c.tj[2] * c.s;
    const zc = (0.24 + r) * c.s;
    const x = c.x + c.tj[0] + T.dx * zc, y = c.y + c.tj[1] + T.dy * zc;
    alberi.moveTo(PX(x, y) + r * S, PY(x, y, 0));
    alberi.ellipse(PX(x, y), PY(x, y, 0), r * S, r * S * SP, 0, 0, Math.PI * 2);
  }
  octx.fill(alberi);
  octx.restore();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = T.shA * forza;
  ctx.drawImage(ombraTela, 0, 0);
  ctx.restore();
}

/* ---------------------------------------------------------------- il codice piatto, nitido */
function disegnaPiatto() {
  const hs = zolla.g / 2;
  const x0 = OX - hs * S, y0 = OY - hs * S;
  ctx.save();
  ctx.shadowColor = 'rgba(40, 28, 18, ' + (0.14 * (1 - T.night)).toFixed(3) + ')';
  ctx.shadowBlur = 10 * DPR;
  ctx.shadowOffsetY = 4 * DPR;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x0, y0, zolla.g * S, zolla.g * S);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,' + (0.07 * (1 - T.night)).toFixed(3) + ')';
  ctx.lineWidth = 1 / DPR;
  ctx.strokeRect(x0 + 0.5 / DPR, y0 + 0.5 / DPR, zolla.g * S - 1 / DPR, zolla.g * S - 1 / DPR);
  ctx.lineWidth = 0.6;
  const p = new Path2D();
  for (const c of elenco) {
    if (c.ink <= 0.001) continue;
    const X = OX + (c.x - 0.5) * S, Y = OY + (c.y - 0.5) * S;
    if (c.ink >= 0.999) p.rect(X, Y, S, S);
    else {
      const k = c.ink * S;
      p.rect(X + (S - k) / 2, Y + (S - k) / 2, k, k);
    }
  }
  ctx.fillStyle = css(TN.ink);
  ctx.fill(p);
}

/* ---------------------------------------------------------------- il fotogramma */
let fermo = false;
function disegna() {
  risolvi();
  suoloCache.clear();
  const B = ORE[ora.b], A = ORE[ora.a];
  T.night = lerp(A.n, B.n, ora.k);
  T.litMax = lerp(A.lit, B.lit, ora.k);
  T.warm = mixa([255, 214, 140], [255, 190, 110], T.night);
  const tiltP = Math.max(cam.t, sbircia.v * (1 - cam.t) * 0.12);
  const yaw = 45 * cam.y + sbircia.v * (1 - cam.t) * 5 + par.x * 4 * cam.t;
  const el = 90 - (90 - TILT) * tiltP + par.y * 3 * cam.t;
  peekH = sbircia.v * (1 - cam.t) * 0.2;
  camera(tiltP, yaw, el);
  const f = inquadra(tiltP);
  S = f.s; OX = f.ox; OY = f.oy;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, tela.width, tela.height);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.lineWidth = 0.6;
  ctx.lineJoin = 'round';

  let piatto = tiltP === 0 && yaw === 0;
  if (piatto) for (const c of elenco) if (c.h > 0 || c.m > 0) { piatto = false; break; }
  if (piatto) {
    disegnaPiatto();
  } else {
    disegnaZolla(SLAB * liscio(clamp(0, 1, tiltP)));
    disegnaSuolo();
    const oggetti = [];
    for (const c of elenco) {
      const vis = c.dark ? c.kind : c.vk;
      if ((c.dark || c.h > 0.0005) && !c.part && vis) oggetti.push({ c, t: vis, d: c.x * SX + c.y * CX });
      if (c.s > 0.02) oggetti.push({ c, t: 'tree', d: (c.x + c.tj[0]) * SX + (c.y + c.tj[1]) * CX + 0.01 });
    }
    oggetti.sort((a, b) => a.d - b.d);
    disegnaOmbre(oggetti, clamp(0, 1, cam.t * 1.3));
    const tutta = TN;
    for (const o of oggetti) {
      if (o.t !== 'tree') tintaDi(o.c);
      switch (o.t) {
        case 'bld': disegnaPalazzo(o.c); break;
        case 'house': disegnaCasa(o.c); break;
        case 'wall': disegnaMuro(o.c); break;
        case 'hedge': disegnaSiepe(o.c); break;
        case 'obelisk': disegnaObelisco(o.c); break;
        case 'tower': disegnaTorre(o.c); break;
        case 'tree': disegnaAlbero(o.c); break;
        default: break;
      }
    }
    TN = tutta;
  }
  if (dissolvi.k > 0.001) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = dissolvi.k;
    ctx.drawImage(fotoTela, 0, 0);
    ctx.restore();
  }
}

/* ---------------------------------------------------------------- il moto di ogni cella */
function passo(dt) {
  let attivo = false;
  const sub = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / sub;
  for (const c of elenco) {
    if (c.hAt >= 0 && ora0 >= c.hAt) { c.hgo = c.hp; c.hAt = -1; }
    if (c.hAt >= 0) attivo = true;
    if (Math.abs(c.h - c.hgo) > 0.0008 || Math.abs(c.hv) > 0.003) {
      attivo = true;
      const k = c.hk, z = c.hz;
      for (let i = 0; i < sub; i++) {
        const a = -k * (c.h - c.hgo) - 2 * z * Math.sqrt(k) * c.hv;
        c.hv += a * h;
        c.h += c.hv * h;
        if (c.h < 0) { c.h = 0; if (c.hv < 0) c.hv = 0; }
      }
      if (Math.abs(c.h - c.hgo) <= 0.0008 && Math.abs(c.hv) <= 0.003) { c.h = c.hgo; c.hv = 0; }
    }
    if (c.mAt >= 0) {
      attivo = true;
      const u = (ora0 - c.mAt) / c.mDur;
      if (u >= 1) { c.m = c.mTo; c.mAt = -1; }
      else if (u > 0) c.m = lerp(c.mFrom, c.mTo, liscio(u));
    }
    if (c.iAt >= 0) {
      attivo = true;
      const u = (ora0 - c.iAt) / 0.34;
      if (u >= 1) { c.ink = c.iTo; c.iAt = -1; }
      else if (u > 0) c.ink = c.iTo > c.iFrom ? Math.min(1.12, dietro(u)) : 1 - fuori(u);
    }
    if (c.gAt >= 0) {
      attivo = true;
      if (ora0 - c.gAt > 0.45) { c.gAt = -1; c.gPrev = null; }
    }
    if (c.sAt >= 0 && ora0 >= c.sAt) { c.sgo = c.sp; c.sAt = -1; }
    if (c.sAt >= 0) attivo = true;
    if (Math.abs(c.s - c.sgo) > 0.002 || Math.abs(c.sv) > 0.004) {
      attivo = true;
      const k = 220, z = c.sgo > 0 ? 0.36 : 0.9;
      for (let i = 0; i < sub; i++) {
        const a = -k * (c.s - c.sgo) - 2 * z * Math.sqrt(k) * c.sv;
        c.sv += a * h;
        c.s += c.sv * h;
        if (c.s < 0) { c.s = 0; if (c.sv < 0) c.sv = 0; }
      }
      if (Math.abs(c.s - c.sgo) <= 0.002 && Math.abs(c.sv) <= 0.004) { c.s = c.sgo; c.sv = 0; }
    }
  }
  return attivo;
}

let ultimo = -1;
function giro() {
  const t = gsap.ticker.time;
  const dt = ultimo < 0 ? 1 / 60 : clamp(0, 1 / 30, t - ultimo);
  ultimo = t;
  ora0 = t;
  if (mouseFine.matches && !ridotto.matches) {
    const kk = 1 - Math.exp(-dt * 7);
    const vx = par.x, vy = par.y;
    par.x += (par.tx - par.x) * kk;
    par.y += (par.ty - par.y) * kk;
    if (Math.abs(par.x - vx) > 0.0005 || Math.abs(par.y - vy) > 0.0005) sporco = true;
  }
  const mosso = passo(dt);
  calmo = !mosso;
  if (mosso || sporco) {
    sporco = false;
    disegna();
  }
}
let calmo = false;
const ridisegna = () => { sporco = true; };

/* ---------------------------------------------------------------- le coreografie */
function distanza(c, f) { return Math.hypot(c.x - f[0], c.y - f[1]); }
function molla(c, salita) {
  if (salita) {
    const alto = clamp(0, 1, c.hp / 5);
    c.hk = SPRING * (1.2 - 0.55 * alto) * (c.kind === 'tower' ? 0.8 : 1);
    c.hz = clamp(0.2, 1, 0.86 - BOUNCE * 0.9 + (c.kind === 'tower' ? -0.06 : 0));
  } else {
    c.hk = SPRING * 1.3;
    c.hz = 1;
  }
}

function alza(fonte) {
  citta = true;
  const ora1 = gsap.ticker.time;
  const torri = elenco.filter((c) => c.kind === 'tower' && !c.part);
  for (const c of elenco) {
    const d = distanza(c, fonte);
    c.mFrom = c.m; c.mTo = 1; c.mAt = ora1 + 0.3 + d * 0.02; c.mDur = 0.5;
    if (c.dark && !c.part) {
      c.hp = c.ht;
      if (c.kind === 'tower') c.hAt = ora1 + 0.95 + torri.indexOf(c) * 0.17;
      else if (c.kind === 'obelisk') c.hAt = ora1 + 1.15;
      else c.hAt = ora1 + 0.28 + d * RISE_STAGGER + c.rnd * 0.12;
      molla(c, true);
      /* il modulo prende i colori della città mentre si alza */
      c.mAt = c.hAt + 0.06; c.mDur = 0.55;
    } else if (c.part) { c.mAt = ora1 + 0.95 + 0.06; c.mDur = 0.55; }
    if (c.tree) { c.sp = 1; c.sAt = ora1 + 0.85 + d * 0.012 + c.rnd * 0.3; }
  }
  gsap.killTweensOf(cam);
  gsap.to(cam, { t: 1, duration: 1.35, ease: 'power3.inOut', onUpdate: ridisegna });
  gsap.to(cam, { y: 1, duration: 1.7, ease: 'back.inOut(1.15)', onUpdate: ridisegna });
  gsap.killTweensOf(luci);
  gsap.to(luci, { k: 1, duration: 1.6, delay: 1.3, ease: 'none', onUpdate: ridisegna });
  aggiornaUI();
}

function abbassa(fonte) {
  citta = false;
  const ora1 = gsap.ticker.time;
  for (const c of elenco) {
    const d = distanza(c, fonte);
    if (c.s > 0 || c.sgo > 0) { c.sp = 0; c.sAt = ora1 + c.rnd * 0.18; }
    if (c.hgo > 0 || c.h > 0 || c.hAt >= 0) {
      c.hp = 0;
      c.hAt = ora1 + 0.08 + d * 0.011 + c.rnd * 0.05;
      molla(c, false);
    }
    c.mFrom = c.m; c.mTo = 0; c.mAt = ora1 + 0.5 + d * 0.011; c.mDur = 0.36;
  }
  gsap.killTweensOf(cam);
  gsap.to(cam, { t: 0, duration: 1.2, delay: 0.2, ease: 'power3.inOut', onUpdate: ridisegna });
  gsap.to(cam, { y: 0, duration: 1.3, delay: 0.15, ease: 'power2.inOut', onUpdate: ridisegna });
  gsap.killTweensOf(luci);
  gsap.to(luci, { k: 0, duration: 0.4, ease: 'none', onUpdate: ridisegna });
  aggiornaUI();
}

/* tutto subito al suo posto (movimento ridotto): la foto di prima sfuma sopra la nuova */
function scatta() {
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, fotoTela.width, fotoTela.height);
  fctx.drawImage(tela, 0, 0);
  dissolvi.k = 1;
  gsap.killTweensOf(dissolvi);
  gsap.to(dissolvi, { k: 0, duration: 0.5, ease: 'power1.out', onUpdate: ridisegna });
}
function assesta() {
  for (const c of elenco) {
    c.hAt = -1; c.mAt = -1; c.iAt = -1; c.sAt = -1; c.gAt = -1; c.gPrev = null;
    c.hgo = citta && c.dark && !c.part ? c.ht : 0; c.h = c.hgo; c.hv = 0;
    c.m = citta ? 1 : 0;
    c.ink = c.dark ? 1 : 0;
    c.sgo = citta && c.tree ? 1 : 0; c.s = c.sgo; c.sv = 0;
  }
  gsap.killTweensOf(cam);
  cam.t = citta ? 1 : 0; cam.y = citta ? 1 : 0;
  luci.k = citta ? 1 : 0;
  sporco = true;
}

function gira(fonte) {
  const f = fonte || [0, 0];
  if (ridotto.matches) {
    scatta();
    citta = !citta;
    assesta();
    aggiornaUI();
    return;
  }
  if (citta) abbassa(f); else alza(f);
}

/* un indirizzo nuovo: le celle che restano tengono il loro stato, le altre salgono o scendono */
function ricostruisci(text, primo) {
  const q = creaQR(text);
  if (!q) return false;
  qrAttuale = q;
  testoAttuale = text;
  const { mappa, g, n } = progetta(q);
  const vecchie = celle;
  const ora1 = gsap.ticker.time;
  for (const c of mappa.values()) {
    nuovaCella(c);
    const v = vecchie.get(chiave(c.x, c.y));
    const d = Math.hypot(c.x, c.y);
    if (primo) {
      c.ink = 0; c.iFrom = 0; c.iTo = c.dark ? 1 : 0;
      c.iAt = c.dark ? ora1 + 0.15 + d * 0.022 + c.rnd * 0.08 : -1;
      if (ridotto.matches) { c.ink = c.iTo; c.iAt = -1; }
      continue;
    }
    if (v) {
      c.h = v.h; c.hv = v.hv; c.m = v.m; c.ink = v.ink; c.s = v.s; c.sv = v.sv;
      c.hgo = v.hgo; c.sgo = v.sgo;
      if (v.kind !== c.kind || v.dark !== c.dark) { c.gPrev = v.dark ? 'paving' : v.kind; c.gAt = ora1 + d * 0.014; }
    } else if (citta) { c.mFrom = 0; c.mTo = 1; c.mAt = ora1 + 0.1 + d * 0.01; }
    if (citta) {
      const meta = c.dark && !c.part ? c.ht : 0;
      if (Math.abs(meta - c.hgo) > 0.001) {
        c.hp = meta;
        c.hAt = ora1 + 0.08 + d * 0.016 + c.rnd * 0.1;
        molla(c, meta > c.hgo);
      }
      const albero = c.tree ? 1 : 0;
      if (albero !== c.sgo) { c.sp = albero; c.sAt = ora1 + 0.3 + d * 0.012 + c.rnd * 0.2; }
      c.m = v ? v.m : 0;
      /* in città l'inchiostro non si vede: è già quello del codice nuovo, pronto per quando si torna piatti */
      c.ink = c.dark ? 1 : 0; c.iAt = -1;
    } else {
      const meta = c.dark ? 1 : 0;
      if (Math.abs(meta - c.ink) > 0.001) {
        c.iFrom = c.ink; c.iTo = meta;
        c.iAt = ora1 + d * 0.016 + c.rnd * 0.06;
      }
      c.h = 0; c.hgo = 0; c.m = 0;
    }
  }
  celle = mappa;
  elenco = Array.from(mappa.values());
  G = g; N = n;
  alti = elenco.filter((c) => c.ht > 1.2 && !c.part);
  if (primo || ridotto.matches) zolla.g = g;
  else gsap.to(zolla, { g, duration: 0.7, ease: 'power3.inOut', onUpdate: ridisegna });
  if (ridotto.matches && !primo) assesta();
  sporco = true;
  return true;
}

/* ---------------------------------------------------------------- l'interfaccia */
/* le due lingue: inglese di base, italiano con ?lingua=it (la pagina del sito in italiano lo chiede così) o con
   data-lingua="it" su <html> (l'animazione scaricata) */
const DIZIONARIO = {
  en: {
    titolo: 'The QR that becomes a city', flat: 'Tap the code to raise the city', city: 'Tap the city to scan',
    alza: 'Raise the city', posa: 'Lay the city flat into a scannable code', vedi: 'See the city', mostra: 'Show the code',
    crea: 'Build', scarica: 'Download PNG', anima: 'Download animation', indirizzo: 'Address for the code', ore: 'Time of day', tinte: 'City colours',
    dawn: 'Dawn', noon: 'Noon', dusk: 'Dusk', night: 'Night',
    terracotta: 'Terracotta', mint: 'Mint', cobalt: 'Cobalt', sorbet: 'Sorbet', graphite: 'Graphite'
  },
  it: {
    titolo: 'Il QR che diventa una città', flat: 'Tocca il codice e la città si alza', city: 'Tocca la città per inquadrarla',
    alza: 'Alza la città', posa: 'Rimetti la città piatta, pronta da inquadrare', vedi: 'Guarda la città', mostra: 'Mostra il codice',
    crea: 'Crea', scarica: 'Scarica il PNG', anima: "Scarica l'animazione", indirizzo: 'Indirizzo del codice', ore: 'Ora del giorno', tinte: 'Colori della città',
    dawn: 'Alba', noon: 'Giorno', dusk: 'Tramonto', night: 'Notte',
    terracotta: 'Terracotta', mint: 'Menta', cobalt: 'Cobalto', sorbet: 'Sorbetto', graphite: 'Grafite'
  }
};
const parametri = new URLSearchParams(location.search);
const LINGUA = parametri.get('lingua') === 'it' || document.documentElement.dataset.lingua === 'it' ? 'it' : 'en';
const D = DIZIONARIO[LINGUA];
const ANTEPRIMA = parametri.get('anteprima') === '1';
if (ANTEPRIMA) document.documentElement.classList.add('anteprima');
const TESTI = {
  flat: D.flat,
  city: D.city
};
/* i testi fissi al loro posto (anche quelli che la pillola ripete nel suo data-testo) */
function metti(el, testo) {
  if (!el) return;
  el.textContent = testo;
  if (el.dataset.testo !== undefined) el.dataset.testo = testo;
}
document.documentElement.lang = LINGUA;
document.title = D.titolo;
oreEl.setAttribute('aria-label', D.ore);
tinteEl.setAttribute('aria-label', D.tinte);
oreEl.querySelectorAll('[data-ora]').forEach((b) => metti(b.querySelector('span'), D[b.dataset.ora]));
tinteEl.querySelectorAll('[data-tinta]').forEach((b) => b.setAttribute('aria-label', D[b.dataset.tinta]));
metti(document.querySelector('label[for="indirizzo"]'), D.indirizzo);
metti(document.querySelector('[data-costruisci] .pillola__testo'), D.crea);
metti(scaricaBtn.querySelector('.pillola__testo'), D.scarica);
metti(animaBtn.querySelector('.pillola__testo'), D.anima);
/* il tasto che gira tiene lo spazio della scritta più lunga fra le due */
giraTesto.textContent = D.vedi;
giraTesto.dataset.testo = D.mostra.length > D.vedi.length ? D.mostra : D.vedi;
cennoEl.textContent = D.flat;
let cennoAttuale = '';
function aggiornaUI() {
  const testo = citta ? TESTI.city : TESTI.flat;
  tavola.setAttribute('aria-label', citta ? D.posa : D.alza);
  giraTesto.textContent = citta ? D.mostra : D.vedi;
  if (testo === cennoAttuale) return;
  cennoAttuale = testo;
  if (ridotto.matches) {
    gsap.to(cennoEl, { opacity: 0, duration: 0.15, onComplete: () => { cennoEl.textContent = testo; gsap.to(cennoEl, { opacity: 1, duration: 0.25 }); } });
    return;
  }
  gsap.killTweensOf(cennoEl);
  gsap.to(cennoEl, {
    yPercent: -110, opacity: 0, duration: 0.25, ease: 'power2.in',
    onComplete: () => {
      cennoEl.textContent = testo;
      gsap.fromTo(cennoEl, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'back.out(2.2)' });
    }
  });
}

function puntoMondo(ev) {
  const r = tela.getBoundingClientRect();
  const X = ev.clientX - r.left, Y = ev.clientY - r.top;
  if (!(X >= 0 && Y >= 0 && X <= r.width && Y <= r.height) || ev.detail === 0) return [0, 0];
  const u = (X - OX) / S, w = (Y - OY) / (S * SP);
  return [u * CX + w * SX, -u * SX + w * CX];
}

tavola.addEventListener('click', (ev) => {
  gsap.fromTo(tela, { scale: 0.985 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: true });
  gira(citta ? [0, 0] : puntoMondo(ev));
});
giraBtn.addEventListener('click', () => gira([0, 0]));

tavola.addEventListener('pointerenter', (ev) => {
  if (ev.pointerType !== 'mouse' || ridotto.matches || citta) return;
  gsap.to(sbircia, { v: 1, duration: 0.7, ease: 'power3.out', onUpdate: ridisegna, overwrite: true });
});
tavola.addEventListener('pointerleave', (ev) => {
  if (ev.pointerType !== 'mouse') return;
  gsap.to(sbircia, { v: 0, duration: 0.5, ease: 'power2.out', onUpdate: ridisegna, overwrite: true });
  par.tx = 0; par.ty = 0;
});
tavola.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse') return;
  const r = tela.getBoundingClientRect();
  par.tx = clamp(-1, 1, ((ev.clientX - r.left) / r.width - 0.5) * 2);
  par.ty = clamp(-1, 1, ((ev.clientY - r.top) / r.height - 0.5) * 2);
});
/* dopo il tocco la città prende il posto dello sbirciare */
tavola.addEventListener('click', () => { gsap.to(sbircia, { v: 0, duration: 0.6, ease: 'power2.out', onUpdate: ridisegna, overwrite: true }); });

/* due gruppi di scelte con le frecce, come radio veri */
function radiogruppo(el, attr, scegli) {
  const voci = Array.from(el.querySelectorAll('[role="radio"]'));
  const segna = (b) => {
    voci.forEach((v) => { const on = v === b; v.setAttribute('aria-checked', String(on)); v.tabIndex = on ? 0 : -1; });
  };
  voci.forEach((b, i) => {
    b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
    b.addEventListener('click', () => { if (b.getAttribute('aria-checked') === 'true') return; segna(b); scegli(b.dataset[attr], b); });
    b.addEventListener('keydown', (ev) => {
      const passi = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(ev.key in passi)) return;
      ev.preventDefault();
      const nb = voci[(i + passi[ev.key] + voci.length) % voci.length];
      nb.focus();
      nb.click();
    });
  });
}

function muoviCursore(b, subito) {
  const x = b.offsetLeft, w = b.offsetWidth;
  if (subito || ridotto.matches) gsap.set(cursoreEl, { x, width: w });
  else gsap.to(cursoreEl, { x, width: w, duration: 0.75, ease: 'elastic.out(1, 0.7)' });
}
function scegliOra(nome, b) {
  if (b) muoviCursore(b);
  if (ridotto.matches) {
    scatta();
    ora.a = nome; ora.b = nome; ora.k = 1;
    gsap.set(document.body, { '--n': ORE[nome].n });
    sporco = true;
    return;
  }
  /* si riparte dal colore di adesso, anche a metà di un passaggio */
  ORE._ora = fotoOra();
  ora.a = '_ora'; ora.b = nome; ora.k = 0;
  gsap.killTweensOf(ora);
  gsap.to(ora, { k: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: ridisegna });
  gsap.to(document.body, { '--n': ORE[nome].n, duration: 0.9, ease: 'power2.inOut' });
}
const esa = (c) => '#' + c.map((v) => Math.round(clamp(0, 255, v)).toString(16).padStart(2, '0')).join('');
function fotoOra() {
  const A = ORE[ora.a], B = ORE[ora.b], k = ora.k, o = {};
  for (const key of Object.keys(B)) o[key] = typeof B[key] === 'number' ? lerp(A[key], B[key], k) : esa(mixa(rgb(A[key]), rgb(B[key]), k));
  return o;
}
function fotoTinta() {
  const A = TINTE[tinta.a], B = TINTE[tinta.b], k = tinta.k, o = {};
  for (const key of Object.keys(B)) o[key] = Array.isArray(B[key]) ? B[key].map((v, i) => esa(mixa(rgb(A[key][i]), rgb(v), k))) : esa(mixa(rgb(A[key]), rgb(B[key]), k));
  return o;
}
function scegliTinta(nome, b) {
  if (b) gsap.fromTo(b, { scale: 0.82 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)', clearProps: 'scale' });
  if (ridotto.matches) {
    scatta();
    tinta.a = nome; tinta.b = nome; tinta.k = 1;
    sporco = true;
    return;
  }
  TINTE._ora = fotoTinta();
  tinta.a = '_ora'; tinta.b = nome; tinta.k = 0;
  gsap.killTweensOf(tinta);
  gsap.to(tinta, { k: 1, duration: 1.3, ease: 'power1.inOut', onUpdate: ridisegna });
}
/* le scelte di adesso, coi nomi dei gruppi come negli attributi data (data-ora, data-tinta): vanno nello zip */
function scelteAttuali() {
  return { ora: ora.b, tinta: tinta.b };
}
/* l'animazione scaricata porta le scelte di chi l'ha fatta (data-scelte su <html>): al loro posto subito, senza
   animazione, prima del primo disegno; valgono solo i nomi che hanno un tasto */
(function scelteDate() {
  let s = null;
  try { s = JSON.parse(document.documentElement.dataset.scelte || 'null'); } catch (e) { s = null; }
  if (!s || typeof s !== 'object') return;
  const prendi = (el, attr, nome) => Array.from(el.querySelectorAll('[role="radio"]')).find((b) => b.dataset[attr] === nome);
  const segna = (el, b) => el.querySelectorAll('[role="radio"]').forEach((v) => v.setAttribute('aria-checked', String(v === b)));
  const bo = prendi(oreEl, 'ora', s.ora);
  if (bo) {
    segna(oreEl, bo);
    ora.a = ora.b = s.ora; ora.k = 1;
    document.body.style.setProperty('--n', String(ORE[s.ora].n));
  }
  const bt = prendi(tinteEl, 'tinta', s.tinta);
  if (bt) {
    segna(tinteEl, bt);
    tinta.a = tinta.b = s.tinta; tinta.k = 1;
  }
  sporco = true;
})();
radiogruppo(oreEl, 'ora', scegliOra);
radiogruppo(tinteEl, 'tinta', scegliTinta);

formEl.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const text = campoEl.value.trim();
  if (!text || text === testoAttuale) {
    if (!text && !ridotto.matches) gsap.fromTo(formEl, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
    return;
  }
  if (ridotto.matches) scatta();
  if (!ricostruisci(text, false)) gsap.fromTo(formEl, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
});

/* il PNG: solo il codice piatto, grande, coi moduli su pixel interi (lo usano il tasto e lo zip dell'animazione) */
function pngDelCodice() {
  return new Promise((ok, no) => {
    if (!qrAttuale) { no(new Error('nessun codice')); return; }
    const n = qrAttuale.getModuleCount();
    const lato = n + QUIET * 2;
    const mod = Math.max(8, Math.floor(2048 / lato));
    const c = document.createElement('canvas');
    c.width = c.height = lato * mod;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = css(rgb(TINTE[tinta.b].ink));
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qrAttuale.isDark(r, k)) x.fillRect((k + QUIET) * mod, (r + QUIET) * mod, mod, mod);
    c.toBlob((blob) => (blob ? ok(blob) : no(new Error('PNG vuoto'))), 'image/png');
  });
}
scaricaBtn.addEventListener('click', () => {
  if (!qrAttuale) return;
  pngDelCodice().then((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    let base = 'qr-code';
    try { base = 'qr-' + new URL(testoAttuale).hostname.replace(/[^a-z0-9.-]/gi, ''); } catch (e) { /* non è un indirizzo: resta qr-code */ }
    a.download = base + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    gsap.delayedCall(4, () => URL.revokeObjectURL(a.href));
  }).catch(() => { /* niente codice, niente PNG */ });
  if (!ridotto.matches) gsap.fromTo(scaricaBtn.querySelector('.pillola__segno'), { y: -3 }, { y: 0, duration: 0.6, ease: 'bounce.out' });
});

/* l'animazione intera, col codice dentro e le scelte di adesso, in uno zip (comune/scarica.js: solo dentro il sito,
   che chiede l'account; altrove il tasto non c'è) */
if (window.QrScarica) QrScarica.prepara({ bottone: animaBtn, testo: () => testoAttuale, scelte: scelteAttuali, png: pngDelCodice, lingua: LINGUA });
else animaBtn.hidden = true;
animaBtn.addEventListener('click', () => {
  if (!ridotto.matches) gsap.fromTo(animaBtn.querySelector('.pillola__segno'), { scale: 0.78 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
});

/* ---------------------------------------------------------------- misure */
function misura() {
  const r = tela.getBoundingClientRect();
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = r.width; H = r.height;
  for (const c of [tela, ombraTela, fotoTela]) {
    c.width = Math.max(1, Math.round(W * DPR));
    c.height = Math.max(1, Math.round(H * DPR));
  }
  sporco = true;
}
new ResizeObserver(() => { misura(); const b = oreEl.querySelector('[aria-checked="true"]'); if (b) muoviCursore(b, true); }).observe(tavola);
misura();

ricostruisci(START_TEXT, true);
campoEl.value = START_TEXT;
cennoAttuale = TESTI.flat;
muoviCursore(oreEl.querySelector('[aria-checked="true"]'), true);
if (document.fonts) document.fonts.ready.then(() => muoviCursore(oreEl.querySelector('[aria-checked="true"]'), true));
gsap.ticker.add(giro);

/* l'anteprima della sezione (?anteprima=1): il giro da solo, in una timeline che finisce com'è cominciata (il video
   gira in loop): il codice piatto, la città che si alza, mezzogiorno, il cobalto, la notte, di nuovo il codice, e
   mentre è piatto tornano l'alba e la terracotta */
const GIRO = 13.6;
if (ANTEPRIMA) {
  const premi = (sel) => () => { const b = document.querySelector(sel); if (b) b.click(); };
  const giro = gsap.timeline({ repeat: -1, delay: 0.2 });
  giro
    .call(premi('[data-tavola]'), null, 1.4)
    .call(premi('[data-ora="noon"]'), null, 4.8)
    .call(premi('[data-tinta="cobalt"]'), null, 6.2)
    .call(premi('[data-ora="night"]'), null, 7.6)
    .call(premi('[data-tavola]'), null, 9.6)
    .call(premi('[data-ora="dawn"]'), null, 12.0)
    .call(premi('[data-tinta="terracotta"]'), null, 12.0)
    .to({}, { duration: GIRO - 12.0 });
}

/* per le prove: lo stato della città e se tutto è fermo */
window.__qr = window.__citta = { giro: GIRO, poster: 6.6, calmo: () => calmo && !sporco && gsap.globalTimeline.getChildren(true, true, false).filter((x) => x.isActive()).length === 0, testo: () => testoAttuale, citta: () => citta, moduli: () => (qrAttuale ? qrAttuale.getModuleCount() : 0) };
