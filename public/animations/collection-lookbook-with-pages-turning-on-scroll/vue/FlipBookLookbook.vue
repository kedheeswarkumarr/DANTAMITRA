<!--
  "Flip-book lookbook" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* Flip-book lookbook, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap lenis @fontsource-variable/mona-sans @fontsource-variable/fraunces
   Call destroy() on the Lenis instance when the component goes away. */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/fraunces/full.css';

gsap.registerPlugin(ScrollTrigger);

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const pageFontsReady = new Promise((resolve) => document.fonts.ready.then(() => mounted && resolve()));
    const addTicker = (callback, ...args) => { gsap.ticker.add(callback, ...args); cleanups.push(() => gsap.ticker.remove(callback)); };

    /* The collection lookbook, its pages turning as you scroll
       The Autumn lookbook of a made-up house of ceramics and furniture lies open in the middle of a still stage. Every
       stretch of scroll lifts the right-hand page, turns it over on the spine with a CSS perspective and lays it on the
       left, where it lands with a small bounce. As it turns the paper catches the light, the shadow of the fold runs
       across the page underneath, the stack of page edges grows on one side and thins on the other, and the ribbon
       swings under the spine. Each spread is a real photo (CC0) on the left and the piece on the right: the name, the
       material, the size and the price rise into place as the page uncovers them. Under the book the index of the
       sections follows on its own spring, and a tap on a section turns the book to it. Lenis smooths the scroll. */

    /* ---- values to change ---- */
    const TURN = 'power1.in';             /* the curve of the page as the scroll turns it: slow to lift, quicker to fall */
    const STIFF = 150;                    /* how firmly each page follows the scroll (spring stiffness) */
    const DAMP = 17;                      /* how quickly a page stops swinging (spring damping) */
    const BOUNCE = 0.3;                   /* how much the page bounces when it lands on the other side */
    const SHADOW = 0.34;                  /* how dark the shadow of the turning page is on the paper below */
    const SHEEN = 0.55;                   /* how much light the paper catches as it rises */
    const SCRUB = 0.6;                    /* how many seconds the book takes to catch up with the scroll */
    const SMOOTH = 1.1;                   /* Lenis smooth scrolling, in seconds (0 = off) */

    gsap.registerPlugin(ScrollTrigger);

    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
    const esci = gsap.parseEase('power3.out');
    const giro = gsap.parseEase(TURN);

    const lookbook = $('[data-lookbook]');
    const libro = $('[data-libro]');
    const scena = $('[data-scena]');
    const testata = $('[data-testata]');
    const indice = $('[data-indice]');
    const molla = $('[data-molla]');
    const voci = $$('[data-voce]');
    const suggerimento = $('[data-suggerimento]');
    const nastro = $('[data-nastro]');
    const pile = { s: $('[data-pila="s"]'), d: $('[data-pila="d"]') };
    const doppie = $$('[data-doppia]').map((el) => ({ s: $('[data-sinistra]', el), d: $('[data-destra]', el) }));
    const N = doppie.length;

    /* ================================================================ the book, built from the spreads */
    /* the first left page and the last right page lie flat; every other page is printed on a leaf: the right page of a
       spread on its front, the left page of the next spread on its back */
    const ombreggia = (faccia) => {
      const getto = document.createElement('i');
      getto.className = 'getto';
      getto.setAttribute('aria-hidden', 'true');
      const lucido = document.createElement('i');
      lucido.className = 'lucido';
      lucido.setAttribute('aria-hidden', 'true');
      faccia.append(getto, lucido);
      return { el: faccia, getto, lucido, img: $('img', faccia), righe: $$('[data-riga]', faccia), g: '', l: '' };
    };

    const baseS = ombreggia(doppie[0].s);
    const baseD = ombreggia(doppie[N - 1].d);
    baseS.el.style.zIndex = 2;
    baseD.el.style.zIndex = 2;
    libro.append(baseS.el, baseD.el);

    const fogli = [];
    for (let i = 0; i < N - 1; i++) {
      const el = document.createElement('div');
      el.className = 'foglio';
      const fronte = ombreggia(doppie[i].d);
      const retro = ombreggia(doppie[i + 1].s);
      el.append(fronte.el, retro.el);
      libro.appendChild(el);
      fogli.push({ el, fronte, retro, x: 0, v: 0, z: -1, mostra: -1 });
    }

    /* the page each spread shows on the left and on the right */
    const sinistra = (k) => (k === 0 ? baseS : fogli[k - 1].retro);
    const destra = (k) => (k === N - 1 ? baseD : fogli[k].fronte);
    const superfici = [baseS, baseD, ...fogli.flatMap((f) => [f.fronte, f.retro])];

    /* ================================================================ the state */
    const s = { T: 0, entra: 0, sbircia: 0 };     /* T: the spreads turned by the scroll, as a number from 0 to N-1 */
    const pill = { x: 0, w: 0, vx: 0, vw: 0 };
    const nastroMolla = { r: 0, v: 0 };
    const posti = [];
    let attiva = -1;

    function misura() {
      posti.length = 0;
      voci.forEach((b) => posti.push({ x: b.offsetLeft, w: b.offsetWidth }));
    }

    const scrivi = (sup, chiave, valore, dove) => {
      if (sup[chiave] === valore) return;
      sup[chiave] = valore;
      dove.style.background = valore;
    };

    function disegna() {
      /* every page starts clean, then each moving leaf shades the pages next to it */
      const g = new Map();
      const l = new Map();
      let girate = 0;

      fogli.forEach((f, i) => {
        const x = clamp(0, 1, f.x);
        girate += x;
        const th = x * Math.PI;
        const sn = Math.sin(th);
        const cs = Math.cos(th);
        f.el.style.transform = `rotateY(${(-180 * x).toFixed(3)}deg)`;
        const z = x < 0.5 ? 10 + (N - i) : 10 + N + i;
        if (z !== f.z) { f.z = z; f.el.style.zIndex = z; }

        if (x > 0.0005 && x < 0.9995) {
          /* the page below on the right: a dark band where the edge of the leaf hangs over it, softening outwards */
          if (x < 0.5) {
            const p = cs * 100;
            const w = 6 + 34 * sn;
            const a = SHADOW * (0.45 + 0.55 * sn);
            g.set(destra(i + 1), `linear-gradient(to right, rgba(var(--ombra), ${(a * 0.7).toFixed(3)}) 0%, rgba(var(--ombra), ${a.toFixed(3)}) ${Math.max(0, p - 2).toFixed(2)}%, rgba(var(--ombra), 0) ${(p + w).toFixed(2)}%)`);
            g.set(sinistra(i), `linear-gradient(to left, rgba(var(--ombra), ${(SHADOW * 0.7 * x * x * 4).toFixed(3)}) 0%, rgba(var(--ombra), 0) ${(10 + 24 * sn).toFixed(2)}%)`);
            /* the front of the leaf turns away from the window: darker at the spine, and a band of light runs over it */
            const d = 0.2 * sn;
            g.set(f.fronte, `linear-gradient(to right, rgba(var(--ombra), ${(d * 1.3).toFixed(3)}) 0%, rgba(var(--ombra), ${(d * 0.35).toFixed(3)}) 100%)`);
            const c = 100 - 75 * (x * 2);
            l.set(f.fronte, `linear-gradient(to right, rgba(255,255,255,0) ${(c - 22).toFixed(2)}%, rgba(255,255,255,${(SHEEN * sn).toFixed(3)}) ${c.toFixed(2)}%, rgba(255,255,255,0) ${(c + 22).toFixed(2)}%)`);
          } else {
            const p = -cs * 100;
            const w = 6 + 34 * sn;
            const a = SHADOW * (0.45 + 0.55 * sn);
            g.set(sinistra(i), `linear-gradient(to left, rgba(var(--ombra), ${(a * 0.7).toFixed(3)}) 0%, rgba(var(--ombra), ${a.toFixed(3)}) ${Math.max(0, p - 2).toFixed(2)}%, rgba(var(--ombra), 0) ${(p + w).toFixed(2)}%)`);
            const r = (1 - x) * 2;
            g.set(destra(i + 1), `linear-gradient(to right, rgba(var(--ombra), ${(SHADOW * 0.7 * r * r).toFixed(3)}) 0%, rgba(var(--ombra), 0) ${(10 + 24 * sn).toFixed(2)}%)`);
            /* the back of the leaf comes down into the light: it starts in shade and clears as it lands */
            const d = 0.22 * sn;
            g.set(f.retro, `linear-gradient(to left, rgba(var(--ombra), ${(d * 1.3).toFixed(3)}) 0%, rgba(var(--ombra), ${(d * 0.35).toFixed(3)}) 100%)`);
            const c = 25 + 75 * ((x - 0.5) * 2);
            l.set(f.retro, `linear-gradient(to left, rgba(255,255,255,0) ${(c - 22).toFixed(2)}%, rgba(255,255,255,${(SHEEN * 0.8 * sn).toFixed(3)}) ${c.toFixed(2)}%, rgba(255,255,255,0) ${(c + 22).toFixed(2)}%)`);
          }
        }
      });

      superfici.forEach((sup) => {
        const gg = g.get(sup) || '';
        const ll = l.get(sup) || '';
        scrivi(sup, 'g', gg, sup.getto);
        scrivi(sup, 'l', ll, sup.lucido);
        sup.getto.style.opacity = gg ? 1 : 0;
        sup.lucido.style.opacity = ll ? 1 : 0;
      });

      /* each spread: the photo settles from a little zoom and the words rise as the page uncovers them */
      for (let k = 0; k < N; k++) {
        const c = k === 0 ? s.entra : clamp(0, 1, fogli[k - 1].x);
        const sx = sinistra(k);
        const dx = destra(k);
        if (sx.img) sx.img.style.transform = `scale(${(1 + 0.08 * (1 - esci(c))).toFixed(4)})`;
        const r = k === 0 ? s.entra : clamp(0, 1, (fogli[k - 1].x - 0.05) / 0.6);
        dx.righe.forEach((el, j) => {
          const e = REDUCED ? 1 : esci(clamp(0, 1, r * 1.6 - j * 0.12));
          el.style.transform = e < 1 ? `translateY(${((1 - e) * 10).toFixed(2)}px)` : '';
          el.style.opacity = REDUCED ? '' : e.toFixed(3);
        });
      }

      /* the page edges under the book: the turned pages pile up on the left */
      pile.s.style.setProperty('--spessore', `${(2 + girate * 1.6).toFixed(2)}px`);
      pile.d.style.setProperty('--spessore', `${(2 + (N - 1 - girate) * 1.6).toFixed(2)}px`);

      /* the index: the pill sits under the spread being shown, written by its own spring */
      molla.style.transform = `translateX(${pill.x.toFixed(2)}px)`;
      molla.style.width = `${Math.max(0, pill.w).toFixed(2)}px`;
      const ora = clamp(0, N - 1, Math.round(girate));
      if (ora !== attiva) {
        attiva = ora;
        voci.forEach((b, i) => {
          b.classList.toggle('ora', i === ora);
          if (i === ora) b.setAttribute('aria-current', 'true');
          else b.removeAttribute('aria-current');
        });
      }
      nastro.style.transform = `rotate(${nastroMolla.r.toFixed(3)}deg)`;
      suggerimento.style.opacity = (1 - clamp(0, 1, s.T * 3)).toFixed(3);
      return girate;
    }

    /* ================================================================ the springs, every frame */
    function obiettivo(i) {
      const f = clamp(0, 1, s.T - i);
      return giro(f) + (i === 0 ? s.sbircia : 0);
    }

    addTicker(() => {
      const dt = Math.min(1 / 30, gsap.ticker.deltaRatio(60) / 60);
      let spinta = 0;
      if (REDUCED) {
        fogli.forEach((f, i) => { f.x = s.T >= i + 0.5 ? 1 : 0; });
      } else {
        const h = dt / 2;
        fogli.forEach((f, i) => {
          const t = obiettivo(i);
          for (let k = 0; k < 2; k++) {
            f.v += (STIFF * (t - f.x) - DAMP * f.v) * h;
            f.x += f.v * h;
            /* the page lands on the paper and bounces back up a little, on both sides */
            if (f.x > 1) { f.x = 2 - f.x; f.v = -Math.abs(f.v) * BOUNCE; }
            if (f.x < 0) { f.x = -f.x; f.v = Math.abs(f.v) * BOUNCE; }
          }
          spinta += f.v;
        });
      }
      const girate = fogli.reduce((a, f) => a + clamp(0, 1, f.x), 0);

      /* the index pill: a softer spring, so it trails the page and settles with a small overshoot */
      if (posti.length) {
        const a = Math.floor(clamp(0, N - 1, girate));
        const b = Math.min(N - 1, a + 1);
        const u = clamp(0, 1, girate - a);
        const tx = posti[a].x + (posti[b].x - posti[a].x) * u;
        const tw = posti[a].w + (posti[b].w - posti[a].w) * u;
        if (REDUCED || !pill.w) { pill.x = tx; pill.w = tw; pill.vx = 0; pill.vw = 0; } else {
          pill.vx += (220 * (tx - pill.x) - 22 * pill.vx) * dt;
          pill.x += pill.vx * dt;
          pill.vw += (220 * (tw - pill.w) - 22 * pill.vw) * dt;
          pill.w += pill.vw * dt;
        }
      }

      /* the ribbon swings with the speed of the pages and comes back to hang straight */
      if (!REDUCED) {
        nastroMolla.v += (60 * (-spinta * 3 - nastroMolla.r) - 5 * nastroMolla.v) * dt;
        nastroMolla.r = clamp(-14, 14, nastroMolla.r + nastroMolla.v * dt);
      }
      disegna();
    });

    /* ================================================================ the scroll */
    misura();
    addPageListener(window, 'resize', () => { misura(); });
    document.fonts && pageFontsReady.then(misura);

    /* where each spread rests on the timeline: a little pause before the first turn, a pause after every turn */
    const SOSTA = 0.7;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: lookbook, start: 'top top', end: 'bottom bottom', scrub: REDUCED ? true : SCRUB },
    });
    const riposi = [0.15];
    tl.to({}, { duration: 0.3 });
    for (let i = 1; i < N; i++) {
      tl.to(s, { T: i, duration: 1 });
      riposi.push(tl.duration() + SOSTA / 2);
      tl.to({}, { duration: SOSTA });
    }

    let lenis = null;
    if (!REDUCED && SMOOTH > 0 && window.Lenis) {
      lenis = new Lenis({ duration: SMOOTH });
      lenis.on('scroll', ScrollTrigger.update);
      addTicker((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    /* a tap on a section turns the book to it */
    voci.forEach((b, k) => {
      b.addEventListener('click', () => {
        const st = tl.scrollTrigger;
        const y = st.start + (riposi[k] / tl.duration()) * (st.end - st.start);
        if (lenis) lenis.scrollTo(y, { duration: 1.4 });
        else scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
      });
    });

    /* in reduced motion the pages do not turn: the new spread fades in where the old one was */
    if (REDUCED) {
      let ultima = -1;
      addTicker(() => {
        const k = fogli.reduce((a, f) => a + f.x, 0);
        if (k === ultima) return;
        if (ultima >= 0) gsap.fromTo([sinistra(k).el, destra(k).el], { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.out', overwrite: true });
        ultima = k;
      });
    }

    /* ================================================================ the arrival */
    addPageListener(window, 'load', () => {
      misura();
      if (REDUCED) {
        s.entra = 1;
        gsap.from([testata, scena, indice], { opacity: 0, duration: 0.8, ease: 'power1.out' });
        return;
      }
      const a = gsap.timeline();
      a.from(testata, { y: -8, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0);
      a.from(scena, { y: 26, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.1);
      a.from(indice, { y: 10, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' }, 0.45);
      a.to(s, { entra: 1, duration: 1.4, ease: 'none' }, 0.35);
      /* the corner of the first page lifts a hair, as if a thumb tried it, then falls back: an invitation to turn */
      if (s.T < 0.02) {
        a.to(s, { sbircia: 0.07, duration: 0.55, ease: 'power2.out' }, 1.5);
        a.to(s, { sbircia: 0, duration: 0.4, ease: 'power2.in' }, 2.05);
      }
    });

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
    <section class="lookbook" data-lookbook>
      <div class="palco">
        <header class="testata" data-testata>
          <p class="marchio">
            <svg class="marchio__segno" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M7.5 15.5c2.6-1.4 6.4-1.4 9 0" /></svg>
            Atelier Oska
          </p>
          <p class="stagione"><span>Autumn 2026</span> <em>Lookbook</em></p>
        </header>

        <div class="tavolo">
          <div class="scena" data-scena>
            <div class="libro" data-libro>
              <i class="pila pila--s" data-pila="s" aria-hidden="true"></i>
              <i class="pila pila--d" data-pila="d" aria-hidden="true"></i>
              <i class="nastro" data-nastro aria-hidden="true"><i></i></i>
            </div>
            <i class="appoggio" aria-hidden="true"></i>
          </div>
        </div>

        <nav class="indice" data-indice aria-label="Sections of the lookbook">
          <i class="indice__molla" data-molla aria-hidden="true"></i>
          <button type="button" data-voce>Ceramics</button>
          <button type="button" data-voce>Seating</button>
          <button type="button" data-voce>Tables</button>
          <button type="button" data-voce>Textiles</button>
        </nav>
        <p class="suggerimento" data-suggerimento>
          Scroll to turn the page
          <svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" /></svg>
        </p>
      </div>

      <div class="doppie" data-doppie>
        <article class="doppia" data-doppia>
          <div class="faccia faccia--s" data-sinistra>
            <figure class="foto"><img src="ceramiche.webp" alt="Shelves of hand-thrown bowls, cups and vases in white and terracotta" width="960" height="640" decoding="async"></figure>
            <p class="piede"><span>Page</span> Ceramics</p>
          </div>
          <div class="faccia faccia--d" data-destra>
            <p class="sezione" data-riga>Ceramics</p>
            <h2 class="pezzo" data-riga>Tide bowls</h2>
            <p class="frase" data-riga>Thrown by hand in small batches, glazed chalk white.</p>
            <dl class="dati" data-riga>
              <div><dt>Material</dt><dd>Stoneware, matte glaze</dd></div>
              <div><dt>Size</dt><dd>14 cm across</dd></div>
              <div><dt>Price</dt><dd>€48 each</dd></div>
            </dl>
            <a class="vedi" href="#" data-riga><span>View the piece</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></a>
            <p class="piede piede--d"><span>Page</span> Ceramics</p>
          </div>
        </article>

        <article class="doppia" data-doppia>
          <div class="faccia faccia--s" data-sinistra>
            <figure class="foto"><img src="sedia.webp" alt="A wooden chair beside a round wooden table" width="800" height="1208" decoding="async"></figure>
            <p class="piede"><span>Page</span> Seating</p>
          </div>
          <div class="faccia faccia--d" data-destra>
            <p class="sezione" data-riga>Seating</p>
            <h2 class="pezzo" data-riga>Lune chair</h2>
            <p class="frase" data-riga>Steam-bent oak, with a seat shaped for long dinners.</p>
            <dl class="dati" data-riga>
              <div><dt>Material</dt><dd>Solid oak, oiled</dd></div>
              <div><dt>Size</dt><dd>78 cm tall</dd></div>
              <div><dt>Price</dt><dd>€620</dd></div>
            </dl>
            <a class="vedi" href="#" data-riga><span>View the piece</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></a>
            <p class="piede piede--d"><span>Page</span> Seating</p>
          </div>
        </article>

        <article class="doppia" data-doppia>
          <div class="faccia faccia--s" data-sinistra>
            <figure class="foto"><img src="tavolo.webp" alt="A wooden dining table with a linen runner in the morning light" width="800" height="1182" decoding="async"></figure>
            <p class="piede"><span>Page</span> Tables</p>
          </div>
          <div class="faccia faccia--d" data-destra>
            <p class="sezione" data-riga>Tables</p>
            <h2 class="pezzo" data-riga>Morning table</h2>
            <p class="frase" data-riga>Long enough for eight, quiet enough for one.</p>
            <dl class="dati" data-riga>
              <div><dt>Material</dt><dd>Ash, soap finish</dd></div>
              <div><dt>Size</dt><dd>180 by 90 cm</dd></div>
              <div><dt>Price</dt><dd>€1,480</dd></div>
            </dl>
            <a class="vedi" href="#" data-riga><span>View the piece</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></a>
            <p class="piede piede--d"><span>Page</span> Tables</p>
          </div>
        </article>

        <article class="doppia" data-doppia>
          <div class="faccia faccia--s" data-sinistra>
            <figure class="foto"><img src="tessuto.webp" alt="Washed linen throws hanging in natural tones" width="1024" height="576" decoding="async"></figure>
            <p class="piede"><span>Page</span> Textiles</p>
          </div>
          <div class="faccia faccia--d" data-destra>
            <p class="sezione" data-riga>Textiles</p>
            <h2 class="pezzo" data-riga>Field throw</h2>
            <p class="frase" data-riga>Washed linen that grows softer every year.</p>
            <dl class="dati" data-riga>
              <div><dt>Material</dt><dd>Washed linen</dd></div>
              <div><dt>Size</dt><dd>130 by 180 cm</dd></div>
              <div><dt>Price</dt><dd>€140</dd></div>
            </dl>
            <a class="vedi" href="#" data-riga><span>View the piece</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></a>
            <p class="piede piede--d"><span>Page</span> Textiles</p>
          </div>
        </article>
      </div>
    </section>

    <section class="fine">
      <p class="fine__piccolo">Atelier Oska, Autumn 2026</p>
      <h2 class="fine__titolo">The whole collection <em>is in the shop.</em></h2>
      <a class="pulsante" href="#"><span>Shop the collection</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></a>
    </section>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
/* The collection lookbook, its pages turning as you scroll: the Autumn lookbook of Atelier Oska, a made-up house of
   ceramics and furniture. Warm paper on a warm table, black ink, one terracotta accent (the ribbon and the index).
   The stage stays still in a tall section; the book lies open in the middle and the script turns its leaves with
   the scroll. Every position of a leaf, of a shadow and of the index is written by the script. */
:root {
  --tavolo: #ece5da;       /* the table the book lies on */
  --luce: #f8f3ea;         /* the window light on the table */
  --carta: #fbf8f2;        /* the paper of the pages */
  --carta-ombra: #e9e1d4;  /* the paper near the spine */
  --taglio: #ddd3c3;       /* the edges of the pages under the book */
  --inchiostro: #1b1712;   /* the words */
  --tenue: #8a8173;        /* the small words */
  --sottile: #d9d0c2;      /* the thin rules */
  --accento: #b4532d;      /* terracotta: the ribbon and the index */
  --ombra: 38, 26, 14;     /* the colour of the shadows, as r, g, b */
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  overflow-x: clip;
}

body {
  background:
    radial-gradient(90% 70% at 18% 0%, var(--luce) 0%, rgba(248, 243, 234, 0) 64%),
    radial-gradient(70% 60% at 100% 100%, rgba(180, 83, 45, 0.05), rgba(180, 83, 45, 0) 70%),
    var(--tavolo);
  background-attachment: fixed;
  color: var(--inchiostro);
  font-family: 'Mona Sans Variable', 'Mona Sans', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* a fine grain over everything, so the table and the paper are never flat */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 50;
  pointer-events: none;
  opacity: 0.3;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.4 0 0 0 0 0.33 0 0 0 0.35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ------------------------------------------------------------ the stage */
.lookbook {
  position: relative;
  height: 420vh;
}

.palco {
  position: sticky;
  top: 0;
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  height: 100vh;
  height: 100lvh;
  padding: clamp(10px, 2.6vh, 26px) clamp(14px, 4vw, 52px) clamp(8px, 2.2vh, 22px);
  overflow: hidden;
}

.testata {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}

.marchio {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: clamp(13px, 1.6vw, 16px);
  font-weight: 650;
  font-variation-settings: 'wdth' 110;
  letter-spacing: -0.015em;
}

.marchio__segno {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  transform: translateY(1px);
}

.stagione {
  margin: 0;
  font-size: clamp(11px, 1.3vw, 13px);
  color: var(--tenue);
  font-variation-settings: 'wdth' 96;
}

.stagione em {
  font-family: 'Fraunces Variable', 'Fraunces', Georgia, serif;
  font-style: italic;
  font-size: 1.12em;
  color: var(--inchiostro);
  font-variation-settings: 'opsz' 14, 'SOFT' 50;
}

.tavolo {
  display: grid;
  place-items: center;
  min-height: 0;
}

.scena {
  position: relative;
  --l: min(960px, 92vw, calc((100vh - 150px) * 1.5));
  width: var(--l);
}

/* ------------------------------------------------------------ the book */
.libro {
  position: relative;
  width: var(--l);
  height: calc(var(--l) / 1.5);
  perspective: calc(var(--l) * 3.2);
  perspective-origin: 50% 42%;
  container-type: inline-size;
  z-index: 1;
}

/* the soft shadow of the book on the table, wider than the book and very faint at its edges */
.appoggio {
  position: absolute;
  left: -2%;
  right: -2%;
  top: 4%;
  bottom: -5%;
  z-index: 0;
  border-radius: 8px;
  background: radial-gradient(60% 55% at 50% 58%, rgba(var(--ombra), 0.26), rgba(var(--ombra), 0) 72%);
  filter: blur(14px);
  pointer-events: none;
}

/* the page edges under the book: a stack that grows on the left and thins on the right as pages are turned */
.pila {
  position: absolute;
  top: 1.2%;
  bottom: -1.2%;
  width: 50%;
  border-radius: 2px;
  background: repeating-linear-gradient(to bottom, var(--carta) 0 1px, var(--taglio) 1px 2px);
  box-shadow: 0 1px 2px rgba(var(--ombra), 0.16), 0 10px 26px rgba(var(--ombra), 0.12);
}

.pila--s {
  right: 50%;
  transform: translateX(calc(var(--spessore, 3px) * -1));
  background: repeating-linear-gradient(to right, var(--carta) 0 1px, var(--taglio) 1px 2px);
}

.pila--d {
  left: 50%;
  transform: translateX(var(--spessore, 3px));
  background: repeating-linear-gradient(to left, var(--carta) 0 1px, var(--taglio) 1px 2px);
}

/* a page: the paper, a little darker towards the spine, with a hairline that catches the light on its top edge */
.faccia {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  overflow: hidden;
  background-color: var(--carta);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
}

.faccia--s {
  left: 0;
  padding: 3.3cqw 3.6cqw 2.3cqw;
  border-radius: 3px 1px 1px 3px;
  background-image:
    linear-gradient(to left, rgba(var(--ombra), 0.16) 0%, rgba(var(--ombra), 0.05) 5%, rgba(var(--ombra), 0) 14%),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0) 1.5%);
}

.faccia--d {
  left: 50%;
  padding: 4.4cqw 4.8cqw 2.3cqw;
  border-radius: 1px 3px 3px 1px;
  background-image:
    linear-gradient(to right, rgba(var(--ombra), 0.16) 0%, rgba(var(--ombra), 0.05) 5%, rgba(var(--ombra), 0) 14%),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0) 1.5%);
}

/* a leaf: the right page on its front, the next left page on its back, turning on the spine */
.foglio {
  position: absolute;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  transform-origin: 0 50%;
  transform-style: preserve-3d;
}

.foglio > .faccia {
  left: 0;
  width: 100%;
}

.foglio > .faccia--s {
  transform: rotateY(180deg);
}

/* the light and the shadows written by the script: on every page, the shade of the leaf passing over it */
.getto,
.lucido {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
}

.lucido {
  mix-blend-mode: soft-light;
}

/* ------------------------------------------------------------ what is printed on the pages */
.foto {
  position: relative;
  flex: 1;
  margin: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 1px;
  background: var(--carta-ombra);
}

.foto img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 50% 60%;
}

/* the photo is printed on the paper: a breath of grain and a thin inner line */
.foto::after {
  content: '';
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 0 1px rgba(var(--ombra), 0.08);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
  opacity: 0.35;
}

.piede {
  display: flex;
  gap: 0.5em;
  margin: 0;
  padding-top: 2.1cqw;
  font-size: max(7px, 0.86cqw);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-variation-settings: 'wdth' 112;
  color: var(--inchiostro);
}

.piede span {
  color: var(--tenue);
}

.piede--d {
  justify-content: flex-end;
}

.sezione {
  margin: 0 0 0.9em;
  font-size: max(7.5px, 0.95cqw);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accento);
  font-weight: 560;
  font-variation-settings: 'wdth' 118;
}

.pezzo {
  margin: 0 0 0.32em;
  font-family: 'Fraunces Variable', 'Fraunces', Georgia, serif;
  font-weight: 340;
  font-size: max(16px, 3.9cqw);
  line-height: 1;
  letter-spacing: -0.02em;
  font-variation-settings: 'opsz' 96, 'SOFT' 60, 'WONK' 0;
}

.frase {
  margin: 0;
  max-width: 22em;
  font-size: max(8.5px, 1.3cqw);
  line-height: 1.45;
  color: var(--tenue);
  font-variation-settings: 'wdth' 96;
}

.dati {
  margin: auto 0 0;
  padding-top: 0.6em;
  font-size: max(8px, 1.05cqw);
}

.dati div {
  display: flex;
  justify-content: space-between;
  gap: 1em;
  padding: 0.55em 0;
  border-top: 1px solid var(--sottile);
}

.dati dt {
  color: var(--tenue);
  font-variation-settings: 'wdth' 100;
}

.dati dd {
  margin: 0;
  text-align: right;
  font-weight: 520;
  font-variation-settings: 'wdth' 104;
}

.dati div:last-child dd {
  font-weight: 640;
}

.vedi {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  margin-top: 1.1em;
  align-self: flex-start;
  font-size: max(8px, 1.02cqw);
  font-weight: 600;
  color: var(--inchiostro);
  text-decoration: none;
  font-variation-settings: 'wdth' 100;
  transition: font-variation-settings 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
}

.vedi svg {
  width: 1.1em;
  height: 1.1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.vedi:active svg {
  transform: translateX(1px) scale(0.92);
}

@media (hover: hover) {
  .vedi:hover {
    color: var(--accento);
    font-variation-settings: 'wdth' 116;
  }

  .vedi:hover svg {
    transform: translateX(3px);
  }
}

/* on a small book the sentence and the link step aside, so the name, the material and the price stay large enough */
@container (max-width: 520px) {
  .frase,
  .vedi {
    display: none;
  }

  .sezione {
    margin-bottom: 0.7em;
  }
}

/* ------------------------------------------------------------ the ribbon, hanging from the spine */
.nastro {
  position: absolute;
  left: 50%;
  top: calc(100% - 3px);
  z-index: 5;
  width: max(5px, 1.1cqw);
  height: max(16px, 4.4cqw);
  margin-left: max(-2.5px, -0.55cqw);
  transform-origin: 50% 0;
  pointer-events: none;
}

.nastro i {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(to right, #9a4425, var(--accento) 45%, #c86a43 60%, #9a4425);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
  filter: drop-shadow(0 1px 1px rgba(var(--ombra), 0.25));
}

/* ------------------------------------------------------------ the index of the sections */
.indice {
  position: relative;
  z-index: 3;
  justify-self: center;
  display: flex;
  gap: 2px;
  margin-top: clamp(8px, 2.4vh, 22px);
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.4);
  box-shadow: inset 0 0 0 1px rgba(var(--ombra), 0.08), 0 1px 0 rgba(255, 255, 255, 0.7);
}

.indice button {
  position: relative;
  z-index: 1;
  padding: clamp(5px, 1vh, 8px) clamp(9px, 1.6vw, 16px);
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--tenue);
  font: inherit;
  font-size: clamp(11px, 1.3vw, 13px);
  font-variation-settings: 'wdth' 100;
  cursor: pointer;
  transition: color 0.35s ease, font-variation-settings 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.indice button.ora {
  color: var(--inchiostro);
  font-variation-settings: 'wdth' 112;
}

.indice button:focus-visible {
  outline: 1.5px solid var(--accento);
  outline-offset: 1px;
}

.indice button:active {
  transform: scale(0.96);
}

@media (hover: hover) {
  .indice button:hover {
    color: var(--inchiostro);
  }
}

/* the soft pill that follows the turning pages on a spring, with a thin terracotta line at its foot */
.indice__molla {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  width: 60px;
  border-radius: 999px;
  background: linear-gradient(to bottom, #fffdf9, #f6f0e6);
  box-shadow:
    0 0 0 1px rgba(var(--ombra), 0.08),
    0 1px 2px rgba(var(--ombra), 0.1),
    0 6px 16px -6px rgba(var(--ombra), 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.indice__molla::after {
  content: '';
  position: absolute;
  left: 32%;
  right: 32%;
  bottom: 3px;
  height: 1.5px;
  border-radius: 2px;
  background: var(--accento);
}

.suggerimento {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin: clamp(6px, 1.4vh, 12px) 0 0;
  font-size: 11px;
  color: var(--tenue);
}

.suggerimento svg {
  width: 9px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.doppie {
  display: none;
}

/* ------------------------------------------------------------ the end of the page */
.fine {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: clamp(10px, 2.4vh, 20px);
  height: 70vh;
  padding: 0 20px;
  text-align: center;
}

.fine__piccolo {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tenue);
  font-variation-settings: 'wdth' 112;
}

.fine__titolo {
  margin: 0;
  font-family: 'Fraunces Variable', 'Fraunces', Georgia, serif;
  font-weight: 340;
  font-size: clamp(26px, min(6vw, 8vh), 64px);
  line-height: 1.02;
  letter-spacing: -0.025em;
  font-variation-settings: 'opsz' 120, 'SOFT' 60;
}

.fine__titolo em {
  display: block;
  font-style: italic;
  color: var(--accento);
}

.pulsante {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 13px 22px;
  border-radius: 999px;
  background: var(--inchiostro);
  color: var(--carta);
  font-size: 14px;
  font-weight: 560;
  text-decoration: none;
  font-variation-settings: 'wdth' 100;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.2) inset, 0 8px 22px -10px rgba(var(--ombra), 0.6);
  transition: font-variation-settings 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pulsante svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pulsante:active {
  transform: scale(0.97);
}

@media (hover: hover) {
  .pulsante:hover {
    font-variation-settings: 'wdth' 118;
    transform: scale(1.03);
  }

  .pulsante:hover svg {
    transform: translateX(3px);
  }
}
</style>
