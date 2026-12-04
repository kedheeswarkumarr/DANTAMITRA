/*
  "The weightless objects" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
*/
/* The weightless objects, as a React component. Made by Animorio from the demo's own code.
   npm install @gsap/react @fontsource-variable/schibsted-grotesk gsap
   The CSS is the style.css tab: save it next to this file as TheWeightlessObjects.css. */

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/schibsted-grotesk';
import './TheWeightlessObjects.css';

gsap.registerPlugin(useGSAP);

export default function TheWeightlessObjects() {
  const container = useRef(null);

  useGSAP(() => {
    const initialMarkup = container.current.innerHTML;
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const nextFrame = (callback) => (mounted ? requestAnimationFrame(callback) : 0);
    const pageFontsReady = new Promise((resolve) => document.fonts.ready.then(() => mounted && resolve()));

    /* The weightless objects
       A giant title runs across the page like a ticker, and around it, some in front and some behind, cubes of glass,
       sugar, candy, rubber and chrome float with no weight. Each one sets off in a random direction, turning, and slowly
       loses speed until it keeps a quiet cruise; when it meets an edge it bounces, and the bounce becomes spin. The
       pointer pushes the cubes that come near and sets them turning.
       Positions are fractions of the page (0 to 1 across and down), so the same numbers work at any size. The edges a
       cube bounces on are those of its box turned by its current angle. The script only moves and turns each box; the
       cube inside turns on its own with a CSS animation. The ticker is a row of copies of the title moved by a number
       that grows with time and goes back by the width of one copy, and the copies outside the page are hidden. */

    /* ---- values to change ---- */
    const SPEED = [0.00006, 0.00014];   /* the starting speed, at random between the two, in pages a millisecond */
    const CRUISE = 0.0001;              /* the speed every cube slows down to and then keeps */
    const DRAG = 0.996;                 /* how much of the extra speed and spin is kept every sixtieth of a second */
    const SPIN = 0.02;                  /* the starting spin, at most, in degrees a millisecond */
    const SPIN_MAX = 0.15;              /* the fastest a cube may spin */
    const PUSH = [0.12, 0.000001];      /* the pointer: how near it pushes, in pages, and how hard */
    const KICK = 150;                   /* how much a bounce or a push turns into spin */
    const TICKER = 0.15;                /* how fast the title runs, in pixels a millisecond */

    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cielo = container.current.querySelector('[data-cielo]');
    const nastro = container.current.querySelector('[data-nastro]');
    const fila = nastro.querySelector('[data-fila]');
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (lo, hi, v) => Math.min(hi, Math.max(lo, v));

    /* ---------------------------------------------------------------- the cubes */
    const bodies = Array.from(cielo.querySelectorAll('[data-oggetto]')).map((el) => {
      const scena = document.createElement('div');
      scena.className = 'oggetto__scena';
      const cubo = document.createElement('div');
      cubo.className = 'cubo';
      cubo.style.setProperty('--giro', `${rand(9, 16).toFixed(1)}s`);
      cubo.style.setProperty('--ritardo', `${-rand(0, 16).toFixed(1)}s`);
      for (let i = 0; i < 6; i += 1) {
        const f = document.createElement('div');
        f.className = 'faccia';
        cubo.appendChild(f);
      }
      scena.appendChild(cubo);
      el.appendChild(scena);
      return { el, x: 0.5, y: 0.5, vx: 0, vy: 0, rot: 0, spin: 0 };
    });

    let W = 1;
    let H = 1;
    function measure() {
      const r = cielo.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
    }

    /* the half-size of a cube's box turned by its angle, as a fraction of the page across and down */
    function reach(b) {
      const s = b.el.offsetWidth;
      const a = (b.rot * Math.PI) / 180;
      const c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a));
      const half = (s / 2) * (c + n);
      return [half / W, half / H];
    }

    function place(b) {
      const [rx, ry] = reach(b);
      b.x = rand(rx, Math.max(rx, 1 - rx));
      b.y = rand(ry, Math.max(ry, 1 - ry));
      const a = Math.random() * Math.PI * 2;
      const v = rand(SPEED[0], SPEED[1]);
      b.vx = Math.cos(a) * v;
      b.vy = Math.sin(a) * v;
      b.rot = rand(0, 360);
      b.spin = rand(-SPIN, SPIN);
    }

    function draw(b) {
      b.el.style.transform = `translate3d(${(b.x * W).toFixed(2)}px, ${(b.y * H).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${b.rot.toFixed(2)}deg)`;
    }

    /* ---------------------------------------------------------------- the pointer */
    let pointer = null;
    cielo.addEventListener('pointermove', (e) => {
      const r = cielo.getBoundingClientRect();
      pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    });
    cielo.addEventListener('pointerleave', () => { pointer = null; });
    cielo.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer = null; });

    /* ---------------------------------------------------------------- one step */
    function step(b, dt) {
      const keep = Math.pow(DRAG, dt / (1000 / 60));
      b.rot += b.spin * dt;
      b.spin *= keep;
      /* the speed falls back towards the cruise, never below it */
      const v = Math.hypot(b.vx, b.vy);
      if (v > CRUISE) {
        const k = (CRUISE + (v - CRUISE) * keep) / v;
        b.vx *= k;
        b.vy *= k;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (pointer) {
        const dx = b.x - pointer.x, dy = b.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < PUSH[0] && d > 0) {
          const f = (1 - d / PUSH[0]) * PUSH[1] * dt;
          const ux = dx / d, uy = dy / d;
          b.vx += ux * f;
          b.vy += uy * f;
          b.spin += (ux - uy) * f * KICK;
        }
      }
      /* the edges: the cube's turned box against the page, and the bounce becomes spin */
      const [rx, ry] = reach(b);
      if (b.x - rx < 0) { b.x = rx; b.vx = Math.abs(b.vx); b.spin += KICK * b.vy; }
      else if (b.x + rx > 1) { b.x = 1 - rx; b.vx = -Math.abs(b.vx); b.spin -= KICK * b.vy; }
      if (b.y - ry < 0) { b.y = ry; b.vy = Math.abs(b.vy); b.spin -= KICK * b.vx; }
      else if (b.y + ry > 1) { b.y = 1 - ry; b.vy = -Math.abs(b.vy); b.spin += KICK * b.vx; }
      b.spin = clamp(-SPIN_MAX, SPIN_MAX, b.spin);
    }

    /* ---------------------------------------------------------------- the ticker */
    let ticker = { items: [], one: 1, offset: 0 };
    function buildTicker() {
      const first = fila.querySelector('[data-voce]');
      Array.from(fila.querySelectorAll('[data-copia]')).forEach((n) => n.remove());
      const one = first.offsetWidth || 1;
      /* enough copies to cover the page and one more, so the row can go back by one copy without a gap */
      const copies = Math.max(1, Math.ceil((nastro.offsetWidth + one) / one));
      for (let i = 0; i < copies; i += 1) {
        const c = first.cloneNode(true);
        c.dataset.copia = 'true';
        fila.appendChild(c);
      }
      ticker = { items: Array.from(fila.children), one, offset: ticker.offset % one };
    }

    function moveTicker(dt) {
      ticker.offset += TICKER * dt;
      if (ticker.offset >= ticker.one) ticker.offset -= ticker.one;
      fila.style.transform = `translate3d(${-ticker.offset.toFixed(2)}px, 0, 0)`;
      const wide = nastro.offsetWidth;
      ticker.items.forEach((item, i) => {
        const left = i * ticker.one - ticker.offset;
        const seen = left + ticker.one > 0 && left < wide;
        item.style.visibility = seen ? '' : 'hidden';
      });
    }

    /* ---------------------------------------------------------------- the loop */
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(now - last, 1000 / 30);
      last = now;
      bodies.forEach((b) => { step(b, dt); draw(b); });
      moveTicker(dt);
      nextFrame(frame);
    }

    /* ---------------------------------------------------------------- start */
    function start() {
      measure();
      buildTicker();
      bodies.forEach((b) => { place(b); draw(b); });
      /* the cubes pop in one after the other once they have their place */
      bodies.forEach((b, i) => {
        nextFrame(() => {
          b.el.style.transitionDelay = `${i * 70}ms`;
          b.el.dataset.pronto = 'true';
          b.el.querySelector('.oggetto__scena').style.transitionDelay = `${i * 70}ms`;
        });
      });
      if (REDUCED) {
        moveTicker(0);
        return;
      }
      last = performance.now();
      nextFrame(frame);
    }

    addPageListener(window, 'resize', () => {
      measure();
      buildTicker();
      bodies.forEach(draw);
    });

    if (document.fonts && pageFontsReady) pageFontsReady.then(start, start);
    else start();

    return () => {
      cleanups.forEach((undo) => undo());
      mounted = false;
      container.current.innerHTML = initialMarkup;
    };
  }, { scope: container });

  return (
    <div ref={container} style={{ display: 'contents' }}>
      <div className="pagina">
        <header className="testa">
          <span className="testa__marchio">Paper Moon</span>
          <nav className="testa__voci" aria-label="Main">
            <a href="#">Shop</a>
            {' '}
            <a href="#">Journal</a>
            {' '}
            <a href="#">Contact</a>
          </nav>
        </header>
        <main className="cielo" data-cielo="">
          <h1 className="sr">Page not found</h1>
          <div className="nastro" data-nastro="" aria-hidden="true">
            <ul className="nastro__fila" data-fila="">
              <li className="nastro__voce" data-voce="">
                Nothing here yet
                <svg className="nastro__segno" viewBox="0 0 40 40">
                  <path d="M20 2 25 15 38 20 25 25 20 38 15 25 2 20 15 15Z" />
                </svg>
              </li>
            </ul>
          </div>
          <div className="oggetto" data-oggetto="" data-taglia="large" data-materiale="glass" data-livello="davanti" />
          <div className="oggetto" data-oggetto="" data-taglia="medium" data-materiale="dice" data-livello="dietro" />
          <div className="oggetto" data-oggetto="" data-taglia="small" data-materiale="candy" data-livello="davanti" />
          <div className="oggetto" data-oggetto="" data-taglia="medium" data-materiale="sugar" data-livello="davanti" />
          <div className="oggetto" data-oggetto="" data-taglia="small" data-materiale="rubber" data-livello="dietro" />
          <div className="oggetto" data-oggetto="" data-taglia="large" data-materiale="chrome" data-livello="dietro" />
          <div className="oggetto" data-oggetto="" data-taglia="small" data-materiale="glass" data-livello="davanti" />
        </main>
        <footer className="piede">
          <a href="#">Back to the shop</a>
          {' '}
          <span>Error 404</span>
        </footer>
      </div>
    </div>
  );
}
