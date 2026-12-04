/*
  "Flip-book lookbook" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
*/
/* Flip-book lookbook, as a React component. Made by Animorio from the demo's own code.
   npm install gsap lenis @gsap/react @fontsource-variable/mona-sans @fontsource-variable/fraunces
   The CSS is the style.css tab: save it next to this file as FlipBookLookbook.css.
   Call destroy() on the Lenis instance when the component goes away. */

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/fraunces/full.css';
import './FlipBookLookbook.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function FlipBookLookbook() {
  const container = useRef(null);

  useGSAP(() => {
    const initialMarkup = container.current.innerHTML;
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
      container.current.innerHTML = initialMarkup;
    };
  }, { scope: container });

  return (
    <div ref={container} style={{ display: 'contents' }}>
      <section className="lookbook" data-lookbook="">
        <div className="palco">
          <header className="testata" data-testata="">
            <p className="marchio">
              <svg className="marchio__segno" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M7.5 15.5c2.6-1.4 6.4-1.4 9 0" />
              </svg>
              Atelier Oska
            </p>
            <p className="stagione">
              <span>Autumn 2026</span>
              {' '}
              <em>Lookbook</em>
            </p>
          </header>
          <div className="tavolo">
            <div className="scena" data-scena="">
              <div className="libro" data-libro="">
                <i className="pila pila--s" data-pila="s" aria-hidden="true" />
                {' '}
                <i className="pila pila--d" data-pila="d" aria-hidden="true" />
                {' '}
                <i className="nastro" data-nastro="" aria-hidden="true">
                  <i />
                </i>
              </div>
              <i className="appoggio" aria-hidden="true" />
            </div>
          </div>
          <nav className="indice" data-indice="" aria-label="Sections of the lookbook">
            <i className="indice__molla" data-molla="" aria-hidden="true" />
            {' '}
            <button type="button" data-voce="">Ceramics</button>
            {' '}
            <button type="button" data-voce="">Seating</button>
            {' '}
            <button type="button" data-voce="">Tables</button>
            {' '}
            <button type="button" data-voce="">Textiles</button>
          </nav>
          <p className="suggerimento" data-suggerimento="">
            Scroll to turn the page
            <svg viewBox="0 0 12 16" aria-hidden="true">
              <path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" />
            </svg>
          </p>
        </div>
        <div className="doppie" data-doppie="">
          <article className="doppia" data-doppia="">
            <div className="faccia faccia--s" data-sinistra="">
              <figure className="foto">
                <img src="ceramiche.webp" alt="Shelves of hand-thrown bowls, cups and vases in white and terracotta" width="960" height="640" decoding="async" />
              </figure>
              <p className="piede">
                <span>Page</span>
                {' '}Ceramics
              </p>
            </div>
            <div className="faccia faccia--d" data-destra="">
              <p className="sezione" data-riga="">Ceramics</p>
              <h2 className="pezzo" data-riga="">Tide bowls</h2>
              <p className="frase" data-riga="">Thrown by hand in small batches, glazed chalk white.</p>
              <dl className="dati" data-riga="">
                <div>
                  <dt>Material</dt>
                  <dd>Stoneware, matte glaze</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>14 cm across</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>€48 each</dd>
                </div>
              </dl>
              <a className="vedi" href="#" data-riga="">
                <span>View the piece</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>
              <p className="piede piede--d">
                <span>Page</span>
                {' '}Ceramics
              </p>
            </div>
          </article>
          <article className="doppia" data-doppia="">
            <div className="faccia faccia--s" data-sinistra="">
              <figure className="foto">
                <img src="sedia.webp" alt="A wooden chair beside a round wooden table" width="800" height="1208" decoding="async" />
              </figure>
              <p className="piede">
                <span>Page</span>
                {' '}Seating
              </p>
            </div>
            <div className="faccia faccia--d" data-destra="">
              <p className="sezione" data-riga="">Seating</p>
              <h2 className="pezzo" data-riga="">Lune chair</h2>
              <p className="frase" data-riga="">Steam-bent oak, with a seat shaped for long dinners.</p>
              <dl className="dati" data-riga="">
                <div>
                  <dt>Material</dt>
                  <dd>Solid oak, oiled</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>78 cm tall</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>€620</dd>
                </div>
              </dl>
              <a className="vedi" href="#" data-riga="">
                <span>View the piece</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>
              <p className="piede piede--d">
                <span>Page</span>
                {' '}Seating
              </p>
            </div>
          </article>
          <article className="doppia" data-doppia="">
            <div className="faccia faccia--s" data-sinistra="">
              <figure className="foto">
                <img src="tavolo.webp" alt="A wooden dining table with a linen runner in the morning light" width="800" height="1182" decoding="async" />
              </figure>
              <p className="piede">
                <span>Page</span>
                {' '}Tables
              </p>
            </div>
            <div className="faccia faccia--d" data-destra="">
              <p className="sezione" data-riga="">Tables</p>
              <h2 className="pezzo" data-riga="">Morning table</h2>
              <p className="frase" data-riga="">Long enough for eight, quiet enough for one.</p>
              <dl className="dati" data-riga="">
                <div>
                  <dt>Material</dt>
                  <dd>Ash, soap finish</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>180 by 90 cm</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>€1,480</dd>
                </div>
              </dl>
              <a className="vedi" href="#" data-riga="">
                <span>View the piece</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>
              <p className="piede piede--d">
                <span>Page</span>
                {' '}Tables
              </p>
            </div>
          </article>
          <article className="doppia" data-doppia="">
            <div className="faccia faccia--s" data-sinistra="">
              <figure className="foto">
                <img src="tessuto.webp" alt="Washed linen throws hanging in natural tones" width="1024" height="576" decoding="async" />
              </figure>
              <p className="piede">
                <span>Page</span>
                {' '}Textiles
              </p>
            </div>
            <div className="faccia faccia--d" data-destra="">
              <p className="sezione" data-riga="">Textiles</p>
              <h2 className="pezzo" data-riga="">Field throw</h2>
              <p className="frase" data-riga="">Washed linen that grows softer every year.</p>
              <dl className="dati" data-riga="">
                <div>
                  <dt>Material</dt>
                  <dd>Washed linen</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>130 by 180 cm</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>€140</dd>
                </div>
              </dl>
              <a className="vedi" href="#" data-riga="">
                <span>View the piece</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>
              <p className="piede piede--d">
                <span>Page</span>
                {' '}Textiles
              </p>
            </div>
          </article>
        </div>
      </section>
      <section className="fine">
        <p className="fine__piccolo">Atelier Oska, Autumn 2026</p>
        <h2 className="fine__titolo">
          The whole collection{' '}
          <em>is in the shop.</em>
        </h2>
        <a className="pulsante" href="#">
          <span>Shop the collection</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
      </section>
    </div>
  );
}
