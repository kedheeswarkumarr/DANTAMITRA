<!--
  "The weightless objects" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* The weightless objects, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install @fontsource-variable/schibsted-grotesk gsap */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import '@fontsource-variable/schibsted-grotesk';

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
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
    const cielo = container.value.querySelector('[data-cielo]');
    const nastro = container.value.querySelector('[data-nastro]');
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
    };
  }, container.value);
});

onBeforeUnmount(() => ctx.revert());
</script>

<template>
  <div ref="container" style="display: contents">
    <div class="pagina">
      <header class="testa">
        <span class="testa__marchio">Paper Moon</span>
        <nav class="testa__voci" aria-label="Main">
          <a href="#">Shop</a>
          <a href="#">Journal</a>
          <a href="#">Contact</a>
        </nav>
      </header>
      <main class="cielo" data-cielo>
        <h1 class="sr">Page not found</h1>
        <div class="nastro" data-nastro aria-hidden="true">
          <ul class="nastro__fila" data-fila>
            <li class="nastro__voce" data-voce>Nothing here yet<svg class="nastro__segno" viewBox="0 0 40 40"><path d="M20 2 25 15 38 20 25 25 20 38 15 25 2 20 15 15Z"/></svg></li>
          </ul>
        </div>
        <div class="oggetto" data-oggetto data-taglia="large" data-materiale="glass" data-livello="davanti"></div>
        <div class="oggetto" data-oggetto data-taglia="medium" data-materiale="dice" data-livello="dietro"></div>
        <div class="oggetto" data-oggetto data-taglia="small" data-materiale="candy" data-livello="davanti"></div>
        <div class="oggetto" data-oggetto data-taglia="medium" data-materiale="sugar" data-livello="davanti"></div>
        <div class="oggetto" data-oggetto data-taglia="small" data-materiale="rubber" data-livello="dietro"></div>
        <div class="oggetto" data-oggetto data-taglia="large" data-materiale="chrome" data-livello="dietro"></div>
        <div class="oggetto" data-oggetto data-taglia="small" data-materiale="glass" data-livello="davanti"></div>
      </main>
      <footer class="piede">
        <a href="#">Back to the shop</a>
        <span>Error 404</span>
      </footer>
    </div>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
/* The weightless objects: a pink page with a ticker of giant words across the middle. The cubes are plain CSS 3D:
   six faces in a box that turns on its own; the script only moves and turns the box that holds each cube, like the
   site moves its pictures. Some cubes sit behind the words and some in front. */
:root {
  --fondo: #ff4f9a;         /* the page */
  --testo: #fff4e8;         /* the words */
  --inchiostro: #24112b;    /* the small print */
  --vetro: rgba(150, 225, 255, 0.34);   /* the glass cubes */
  --gomma: #b6f03a;         /* the rubber cube */
  --caramella: #ffd23f;     /* the candy cube */
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  height: 100%;
  overflow: hidden;
}

body {
  background: var(--fondo);
  color: var(--testo);
  font-family: 'Schibsted Grotesk Variable', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.pagina {
  display: grid;
  grid-template-rows: auto 1fr auto;
  height: 100%;
}

.testa,
.piede {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: clamp(14px, 2vw, 24px) clamp(16px, 2.4vw, 32px);
  font-size: clamp(12px, 1vw, 15px);
  font-weight: 800;
  text-transform: uppercase;
  position: relative;
  z-index: 3;
}

.testa__voci {
  display: flex;
  gap: clamp(14px, 2vw, 28px);
}

.testa a,
.piede a {
  color: inherit;
  text-decoration: none;
}

.testa a:focus-visible,
.piede a:focus-visible {
  outline: 2px solid var(--testo);
  outline-offset: 4px;
}

/* ---------------------------------------------------------------- the sky the cubes float in */
.cielo {
  position: relative;
  overflow: hidden;
  display: grid;
  align-items: center;
}

.nastro {
  position: relative;
  z-index: 1;
  display: flex;
  overflow: hidden;
  pointer-events: none;
  -webkit-user-select: none;
  user-select: none;
}

.nastro__fila {
  display: flex;
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  will-change: transform;
}

.nastro__voce {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  font-size: clamp(64px, 9.2vw, 132px);
  font-weight: 850;
  line-height: 0.91;
  letter-spacing: -0.027em;
  text-transform: uppercase;
  white-space: nowrap;
}

.nastro__segno {
  width: 0.6em;
  height: 0.6em;
  margin: 0 0.3em;
  fill: var(--testo);
  flex-shrink: 0;
}

.nastro__voce:nth-child(2n) .nastro__segno {
  transform: rotate(45deg);
}

/* ---------------------------------------------------------------- a cube */
.oggetto {
  --lato: 75px;
  position: absolute;
  top: 0;
  left: 0;
  width: var(--lato);
  height: var(--lato);
  z-index: 0;
  pointer-events: none;
  will-change: transform;
}

.oggetto[data-livello='davanti'] {
  z-index: 2;
}

.oggetto[data-taglia='medium'] {
  --lato: 125px;
}

.oggetto[data-taglia='large'] {
  --lato: 175px;
}

@media (min-width: 900px) {
  .oggetto {
    --lato: 120px;
  }

  .oggetto[data-taglia='medium'] {
    --lato: 190px;
  }

  .oggetto[data-taglia='large'] {
    --lato: 260px;
  }
}

/* the cube shows up with a little pop once it has its place */
.oggetto__scena {
  position: absolute;
  inset: 18%;
  perspective: 900px;
  transform: scale(0);
  transition: transform 0.5s cubic-bezier(0.26, 1, 0.48, 1);
}

.oggetto[data-pronto='true'] .oggetto__scena {
  transform: scale(1);
}

.cubo {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  animation: gira var(--giro, 12s) linear infinite;
  animation-delay: var(--ritardo, 0s);
}

@keyframes gira {
  from {
    transform: rotate3d(1, 0.85, 0.3, 0deg);
  }

  to {
    transform: rotate3d(1, 0.85, 0.3, 360deg);
  }
}

.faccia {
  position: absolute;
  inset: 0;
  backface-visibility: visible;
  -webkit-backface-visibility: visible;
}

.faccia:nth-child(1) { transform: translateZ(calc(var(--lato) * 0.32)); }
.faccia:nth-child(2) { transform: rotateY(180deg) translateZ(calc(var(--lato) * 0.32)); }
.faccia:nth-child(3) { transform: rotateY(90deg) translateZ(calc(var(--lato) * 0.32)); }
.faccia:nth-child(4) { transform: rotateY(-90deg) translateZ(calc(var(--lato) * 0.32)); }
.faccia:nth-child(5) { transform: rotateX(90deg) translateZ(calc(var(--lato) * 0.32)); }
.faccia:nth-child(6) { transform: rotateX(-90deg) translateZ(calc(var(--lato) * 0.32)); }

/* a fixed light from the top left: each face a little lighter or darker */
.faccia:nth-child(2),
.faccia:nth-child(4) { filter: brightness(0.82); }
.faccia:nth-child(6) { filter: brightness(0.7); }
.faccia:nth-child(5) { filter: brightness(1.12); }

/* glass: tinted, see-through, with a bright rim and a shine */
[data-materiale='glass'] .faccia {
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 38%),
    var(--vetro);
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.7), inset 0 0 22px rgba(255, 255, 255, 0.35);
  border-radius: 6%;
}

/* a die: cream with dark pips */
[data-materiale='dice'] .faccia {
  border-radius: 16%;
  background-color: #fff6e6;
  box-shadow: inset 0 0 0 3px rgba(36, 17, 43, 0.08);
}

[data-materiale='dice'] .faccia:nth-child(odd) {
  background-image:
    radial-gradient(circle at 28% 28%, #24112b 0 9%, transparent 10%),
    radial-gradient(circle at 50% 50%, #24112b 0 9%, transparent 10%),
    radial-gradient(circle at 72% 72%, #24112b 0 9%, transparent 10%);
}

[data-materiale='dice'] .faccia:nth-child(even) {
  background-image:
    radial-gradient(circle at 30% 30%, #24112b 0 9%, transparent 10%),
    radial-gradient(circle at 70% 30%, #24112b 0 9%, transparent 10%),
    radial-gradient(circle at 30% 70%, #24112b 0 9%, transparent 10%),
    radial-gradient(circle at 70% 70%, #24112b 0 9%, transparent 10%);
}

/* sugar: white and grainy */
[data-materiale='sugar'] .faccia {
  border-radius: 4%;
  background-color: #ffffff;
  background-image:
    radial-gradient(rgba(36, 17, 43, 0.12) 1px, transparent 1.6px),
    radial-gradient(rgba(36, 17, 43, 0.08) 1px, transparent 1.8px);
  background-size: 7px 7px, 11px 11px;
  background-position: 0 0, 3px 5px;
}

/* candy: stripes */
[data-materiale='candy'] .faccia {
  border-radius: 10%;
  background: repeating-linear-gradient(45deg, var(--caramella) 0 12%, #4fa8ff 12% 24%);
}

/* rubber: flat and soft */
[data-materiale='rubber'] .faccia {
  border-radius: 22%;
  background: var(--gomma);
  box-shadow: inset 0 -8px 16px rgba(0, 0, 0, 0.12);
}

/* chrome: a mirror of sky and floor */
[data-materiale='chrome'] .faccia {
  border-radius: 8%;
  background: linear-gradient(180deg, #f6f7fb 0%, #9aa2b8 46%, #2b2f3d 50%, #c9cfdd 100%);
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .cubo {
    animation: none;
    transform: rotate3d(1, 0.85, 0.3, 32deg);
  }

  .oggetto__scena {
    transition: opacity 0.4s ease;
    transform: none;
    opacity: 0;
  }

  .oggetto[data-pronto='true'] .oggetto__scena {
    transform: none;
    opacity: 1;
  }
}
</style>
