/*
  "Typo 404 page" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
*/
/* Typo 404 page, as a React component. Made by Animorio from the demo's own code.
   npm install gsap @gsap/react @fontsource-variable/fraunces @fontsource-variable/mona-sans @fontsource-variable/geist-mono
   The CSS is the style.css tab: save it next to this file as Typo404Page.css.
   A few lookups still use document: with two copies of this component on one page, scope them to the container. */

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/geist-mono';
import './Typo404Page.css';

gsap.registerPlugin(useGSAP);

export default function Typo404Page() {
  const container = useRef(null);

  useGSAP(() => {
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const pageFontsReady = new Promise((resolve) => document.fonts.ready.then(() => mounted && resolve()));
    const addTicker = (callback, ...args) => { gsap.ticker.add(callback, ...args); cleanups.push(() => gsap.ticker.remove(callback)); };

    /* Halden Outerwear, the 404 page
       The page not found of a made-up coat shop. In the address bar the mistyped path, /colections/winter-coats, with a
       thin wavy line under the wrong segment, like a spelling mistake. The big 404 is set in Fraunces, a variable serif:
       its digits settle on a spring and grow heavier where the pointer comes near. Under it, the pages you probably meant.
       Over one of them the pill lights up and the address rewrites itself letter by letter into the right path, with a
       caret that deletes and types; the wavy line straightens into a line and goes. A click opens a small preview of that
       page, then the page comes back to where it was. The search field waits with its caret blinking. Left alone, the page
       runs through by itself. */

    /* ---- valori da cambiare ---- */
    const TYPE = 0.065;           /* seconds per letter when the address types the right path */
    const ERASE = 0.034;          /* seconds per letter when the address deletes the wrong part */
    const WAVE = 1.6;             /* height of the wavy line under the wrong segment, in pixels */
    const SPRING = 0.55;          /* bounce of the 404 digits when they settle (lower = more bounce) */
    const WEIGHT = 560;           /* weight of the 404 at rest (Fraunces goes from 100 to 900) */
    const NEAR = 220;             /* extra weight the digits take when the pointer is close */
    const SWAP = 0.6;             /* seconds the page takes to pass to the preview and back */
    const HOLD = 2.4;             /* seconds the preview stays before the page comes back by itself */
    const BLINK = 0.53;           /* seconds the caret stays on, then off */
    const AUTO = 1.6;             /* seconds before the page runs through by itself, when nobody touches it */

    if (window.gsap) { gsap.registerPlugin({ name: "autoRound", init() {} }); gsap.defaults({ autoRound: false }); }

    (() => {
      if (!window.gsap) return;
      const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const $ = (s) => document.querySelector(s);
      const $$ = (s) => [...document.querySelectorAll(s)];

      const barra = $('[data-barra]');
      const via = $('[data-via]');
      const onda = $('[data-onda]');
      const linea = $('[data-onda-linea]');
      const caretBarra = $('[data-caret-barra]');
      const cifre = $$('[data-cifra]');
      const numero = $('[data-numero]');
      const errore = $('[data-errore]');
      const frase = $('[data-frase]');
      const blocchi = $$('[data-blocco]');
      const consigli = $$('[data-consiglio]');
      const anteprima = $('[data-anteprima]');
      const viste = $$('[data-vista]');
      const indietro = $('[data-indietro]');
      const campo = $('[data-cerca]');
      const scritto = $('[data-scritto]');
      const caret = $('[data-caret]');
      const segnaposto = $('[data-segnaposto]');

      const WRONG = via.textContent;
      let text = WRONG;
      let editTl = null;
      let hovered = null;
      let open = false;
      let busy = false;

      /* ---- the address: a single text node, measured with a Range ---- */
      const nodo = via.firstChild;
      function setText(s, at) {
        text = s;
        nodo.textContent = s;
        if (at != null) placeCaret(at);
      }
      function scaleOf() { return barra.getBoundingClientRect().width / barra.offsetWidth || 1; }
      function rangeRect(a, b) {
        const r = document.createRange();
        const n = nodo.textContent.length;
        r.setStart(nodo, Math.min(a, n));
        r.setEnd(nodo, Math.min(b, n));
        return r.getBoundingClientRect();
      }
      function placeCaret(at) {
        const k = scaleOf();
        const br = barra.getBoundingClientRect();
        const n = nodo.textContent.length;
        const rr = n === 0 ? via.getBoundingClientRect() : at >= n ? rangeRect(n - 1, n) : rangeRect(at, at + 1);
        const x = (at >= n && n ? rr.right : rr.left) - br.left;
        gsap.set(caretBarra, { x: x / k - 0.5 });
      }

      /* ---- the wavy line under the first segment of the path ---- */
      const wave = { amp: WAVE, draw: 1, alpha: 1 };
      function segmentBounds() {
        const a = text.indexOf('/') + 1;
        let b = text.indexOf('/', a);
        if (b < 0) b = text.length;
        return [a, b];
      }
      function drawWave() {
        const [a, b] = segmentBounds();
        if (b <= a) { gsap.set(onda, { opacity: 0 }); return; }
        const k = scaleOf();
        const br = barra.getBoundingClientRect();
        const rr = rangeRect(a, b);
        const w = Math.max(8, rr.width / k);
        const x = (rr.left - br.left) / k;
        const y = (rr.bottom - br.top) / k - 1;
        onda.setAttribute('width', w);
        onda.setAttribute('viewBox', `0 -4 ${w} 8`);
        gsap.set(onda, { x, y: y - 4, opacity: wave.alpha });
        const step = 3;
        let d = `M0 0`;
        for (let px = 0, s = 1; px < w; px += step, s = -s) {
          const nx = Math.min(w, px + step);
          d += ` Q${(px + nx) / 2} ${-s * wave.amp * 1.6} ${nx} 0`;
        }
        linea.setAttribute('d', d);
        linea.style.strokeDashoffset = String(1 - wave.draw);
      }
      addTicker(drawWave);

      /* the wave straightens and goes; or comes back, drawn from the left */
      function waveAway() {
        gsap.killTweensOf(wave);
        if (REDUCED) { gsap.to(wave, { alpha: 0, duration: 0.25 }); return; }
        gsap.timeline()
          .to(wave, { amp: 0, duration: 0.34, ease: 'power2.out' })
          .to(wave, { alpha: 0, duration: 0.3, ease: 'power1.in' }, '+=0.12');
      }
      function waveBack() {
        gsap.killTweensOf(wave);
        if (REDUCED) { gsap.set(wave, { amp: WAVE, draw: 1 }); gsap.to(wave, { alpha: 1, duration: 0.25 }); return; }
        gsap.set(wave, { amp: WAVE, draw: 0, alpha: 1 });
        gsap.to(wave, { draw: 1, duration: 0.5, ease: 'power2.inOut' });
      }

      /* ---- the caret of the address: on while it edits, off when it is done ---- */
      function caretOn() { gsap.killTweensOf(caretBarra); gsap.set(caretBarra, { opacity: 1 }); }
      function caretOff() { gsap.killTweensOf(caretBarra); gsap.to(caretBarra, { opacity: 0, duration: 0.2, delay: 0.25 }); }

      /* ---- rewriting the address: delete what differs, then type the new letters ---- */
      function editTo(target, then) {
        if (editTl) editTl.kill();
        const from = text;
        if (from === target) { if (then) then(); return; }
        let p = 0;
        while (p < from.length && p < target.length && from[p] === target[p]) p++;
        let s = 0;
        while (s < from.length - p && s < target.length - p && from[from.length - 1 - s] === target[target.length - 1 - s]) s++;
        const del = from.length - p - s;
        const ins = target.slice(p, target.length - s);
        const tail = from.slice(from.length - s);
        if (REDUCED) { setText(target); if (then) then(); return; }
        editTl = gsap.timeline({ onComplete: () => { caretOff(); if (then) then(); } });
        let t = 0;
        editTl.call(() => { caretOn(); placeCaret(p + del); }, null, 0);
        t += 0.12;
        for (let k = 1; k <= del; k++) {
          editTl.call(setText, [from.slice(0, p + del - k) + tail, p + del - k], t);
          t += ERASE;
        }
        if (del) t += 0.08;
        for (let j = 1; j <= ins.length; j++) {
          editTl.call(setText, [from.slice(0, p) + ins.slice(0, j) + tail, p + j], t);
          t += TYPE * (0.75 + 0.5 * ((j * 7) % 5) / 4);
        }
        editTl.to({}, { duration: 0.05 }, t);
      }

      /* ---- the 404: the digits settle on a spring ---- */
      function enter() {
        if (REDUCED) { gsap.set(cifre, { '--w': WEIGHT }); return; }
        gsap.set(cifre, { '--w': 200, yPercent: 46, opacity: 0, rotate: (k) => [-6, 3, 5][k] });
        gsap.to(cifre, { yPercent: 0, rotate: 0, duration: 1.4, ease: `elastic.out(1, ${SPRING})`, stagger: 0.09, delay: 0.15 });
        gsap.to(cifre, { opacity: 1, duration: 0.4, ease: 'power1.out', stagger: 0.09, delay: 0.15 });
        gsap.to(cifre, { '--w': WEIGHT, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.2 });
        gsap.from(frase, { opacity: 0, y: 8, duration: 0.7, ease: 'power3.out', delay: 0.55 });
        gsap.from(blocchi, { opacity: 0, y: 10, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.7 });
        gsap.from(consigli, { opacity: 0, y: 6, duration: 0.6, ease: 'back.out(2)', stagger: 0.06, delay: 0.8 });
        gsap.from(barra, { opacity: 0, y: -8, duration: 0.7, ease: 'power3.out' });
        gsap.set(wave, { draw: 0 });
        gsap.to(wave, { draw: 1, duration: 0.6, ease: 'power2.inOut', delay: 0.9 });
      }

      /* the digits grow heavier where the pointer comes near */
      const near = cifre.map((c) => gsap.quickTo(c, '--p', { duration: 0.5, ease: 'power3.out' }));
      if (!REDUCED) {
        addPageListener(window, 'pointermove', (e) => {
          if (open) return;
          cifre.forEach((c, k) => {
            const r = c.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            near[k](Math.max(0, 1 - d / 260) * NEAR);
          });
        });
        addPageListener(document, 'pointerleave', () => near.forEach((q) => q(0)));
      }

      /* while the address is being put right, the 404 softens a little */
      function relax(on) {
        if (REDUCED) return;
        gsap.to(cifre, { '--s': on ? 100 : 0, '--w': on ? WEIGHT - 140 : WEIGHT, y: on ? 2 : 0, duration: 0.7, ease: 'power3.out', stagger: 0.03, overwrite: 'auto' });
      }

      /* ---- the pills: they light up, and the address follows ---- */
      function light(b, on) {
        const fondo = b.querySelector('.consiglio__fondo');
        const freccia = b.querySelector('.consiglio__freccia');
        if (REDUCED) {
          gsap.set(fondo, { scaleX: on ? 1 : 0 });
          gsap.set(b, { color: on ? '#f6f3ee' : '#1a1816' });
          return;
        }
        gsap.to(fondo, { scaleX: on ? 1 : 0, transformOrigin: on ? '0% 50%' : '100% 50%', duration: on ? 0.42 : 0.32, ease: on ? 'expo.out' : 'power2.in', overwrite: 'auto' });
        gsap.to(b, { color: on ? '#f6f3ee' : '#1a1816', y: on ? -1 : 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(freccia, { x: on ? 3 : 0, opacity: on ? 1 : 0.55, duration: 0.45, ease: 'back.out(2.4)', overwrite: 'auto' });
      }
      function hover(b) {
        if (open || busy || hovered === b) return;
        if (hovered) light(hovered, false);
        hovered = b;
        light(b, true);
        relax(true);
        if (text === WRONG) waveAway();
        editTo(b.dataset.meta);
      }
      function unhover(b) {
        if (open || busy || hovered !== b) return;
        hovered = null;
        light(b, false);
        relax(false);
        editTo(WRONG, () => { if (!hovered && !open) waveBack(); });
      }
      consigli.forEach((b) => {
        b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') hover(b); });
        b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') unhover(b); });
        b.addEventListener('focus', () => hover(b));
        b.addEventListener('blur', () => unhover(b));
        b.addEventListener('pointerdown', () => { if (!REDUCED) gsap.to(b, { scale: 0.96, duration: 0.12, ease: 'power2.out' }); });
        b.addEventListener('click', () => go(b));
      });
      addPageListener(window, 'pointerup', () => { if (!REDUCED) gsap.to(consigli, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' }); });

      /* ---- the click: the page passes to the preview of the right page, then comes back ---- */
      let back = null;
      function go(b) {
        if (open || busy) return;
        busy = true;
        if (hovered !== b) { if (hovered) light(hovered, false); hovered = b; light(b, true); }
        if (text === WRONG) waveAway();
        editTo(b.dataset.meta, () => show(b.dataset.paginaGiusta));
      }
      function show(name) {
        open = true;
        viste.forEach((v) => v.classList.toggle('attiva', v.dataset.vista === name));
        anteprima.hidden = false;
        const pezzi = anteprima.querySelectorAll('.vista.attiva [data-pezzo]');
        near.forEach((q) => q(0));
        if (REDUCED) {
          gsap.to(errore, { opacity: 0, duration: 0.25 });
          gsap.fromTo(anteprima, { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.1 });
          gsap.set(pezzi, { opacity: 1 });
        } else {
          gsap.timeline()
            .to(errore, { opacity: 0, y: -14, scale: 0.985, filter: 'blur(5px)', duration: SWAP * 0.6, ease: 'power2.in' })
            .fromTo(anteprima, { opacity: 1, clipPath: 'inset(100% 0% 0% 0% round 18px)', y: 18 }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', y: 0, duration: SWAP, ease: 'expo.out' }, SWAP * 0.35)
            .fromTo(pezzi, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.05 }, SWAP * 0.55)
            .fromTo(indietro, { opacity: 0, x: 6 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, SWAP * 0.7);
        }
        gsap.to(barra, { scale: REDUCED ? 1 : 0.992, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' });
        busy = false;
        back = gsap.delayedCall(HOLD + SWAP, close);
      }
      function close() {
        if (!open) return;
        if (back) back.kill();
        busy = true;
        const b = hovered;
        hovered = null;
        if (b) light(b, false);
        relax(false);
        const done = () => {
          anteprima.hidden = true;
          open = false;
          busy = false;
          editTo(WRONG, () => { if (!hovered && !open) waveBack(); });
        };
        if (REDUCED) {
          gsap.to(anteprima, { opacity: 0, duration: 0.25 });
          gsap.to(errore, { opacity: 1, duration: 0.25, delay: 0.1, onComplete: done });
          return;
        }
        gsap.timeline({ onComplete: done })
          .to(anteprima, { clipPath: 'inset(0% 0% 100% 0% round 18px)', y: -10, duration: SWAP * 0.75, ease: 'power3.inOut' })
          .fromTo(errore, { opacity: 0, y: 14, scale: 0.985, filter: 'blur(5px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: SWAP, ease: 'power3.out' }, SWAP * 0.4)
          .fromTo(cifre, { yPercent: 18 }, { yPercent: 0, duration: 1.1, ease: `elastic.out(1, ${SPRING})`, stagger: 0.06 }, SWAP * 0.4);
      }
      indietro.addEventListener('click', close);
      addPageListener(window, 'keydown', (e) => { if (e.key === 'Escape') close(); });

      /* ---- the search field: a caret that blinks, the placeholder that steps aside ---- */
      const blink = gsap.timeline({ repeat: -1 })
        .set(caret, { opacity: 1 })
        .set(caret, { opacity: 0 }, BLINK)
        .set(caret, { opacity: 1 }, BLINK * 2);
      function syncSearch() {
        scritto.textContent = campo.value;
        segnaposto.style.display = campo.value ? 'none' : '';
        blink.restart();
      }
      campo.addEventListener('input', syncSearch);
      addPageListener(window, 'keydown', (e) => { if (e.key === '/' && document.activeElement !== campo) { e.preventDefault(); campo.focus(); } });

      function typeSearch(word) {
        const tl = gsap.timeline();
        for (let j = 1; j <= word.length; j++) tl.call(() => { campo.value = word.slice(0, j); syncSearch(); }, null, j * TYPE * 1.3);
        tl.to({}, { duration: 1.2 });
        for (let j = word.length - 1; j >= 0; j--) tl.call(() => { campo.value = word.slice(0, j); syncSearch(); }, null, `+=${ERASE}`);
        return tl;
      }

      /* ---- sizes that depend on the layout ---- */
      addPageListener(window, 'resize', () => { if (editTl && editTl.isActive()) return; gsap.set(caretBarra, { opacity: 0 }); });
      if (document.fonts) pageFontsReady.then(drawWave);

      enter();

      /* ---- left alone, the page runs through by itself ---- */
      let auto = true;
      let call = null;
      const stopAuto = () => { auto = false; if (call) call.kill(); };
      addPageListener(window, 'pointerdown', (e) => { if (e.isTrusted) stopAuto(); }, true);
      addPageListener(window, 'keydown', (e) => { if (e.isTrusted) stopAuto(); }, true);
      const STEPS = [
        [AUTO, () => hover(consigli[0])],
        [2.4, () => go(consigli[0])],
        [HOLD + SWAP + 2.6, () => hover(consigli[1])],
        [1.6, () => unhover(consigli[1])],
        [1.8, () => hover(consigli[2])],
        [1.6, () => go(consigli[2])],
        [HOLD + SWAP + 2.6, () => typeSearch('wool coat')],
        [3.4, () => {}],
      ];
      let step = 0;
      function tour() {
        if (!auto) return;
        STEPS[step][1]();
        step = (step + 1) % STEPS.length;
        call = gsap.delayedCall(STEPS[step][0], tour);
      }
      call = gsap.delayedCall(STEPS[0][0], tour);
    })();

    return () => {
      cleanups.forEach((undo) => undo());
      mounted = false;
    };
  }, { scope: container });

  return (
    <div ref={container} style={{ display: 'contents' }}>
      <main className="pagina" data-pagina="">
        <div className="barra" data-barra="">
          <svg className="barra__lucchetto" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="3.5" y="7" width="9" height="6.5" rx="1.6" />
            <path d="M5.6 7V5.4a2.4 2.4 0 0 1 4.8 0V7" />
          </svg>
          <p className="barra__indirizzo" aria-live="polite">
            <span className="barra__dominio">halden.co</span>
            <span className="barra__via" data-via="">/colections/winter-coats</span>
          </p>
          <svg className="onda" data-onda="" aria-hidden="true">
            <path data-onda-linea="" pathLength="1" />
          </svg>
          <span className="barra__caret" data-caret-barra="" aria-hidden="true" />
          <svg className="barra__ricarica" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M12.6 8a4.6 4.6 0 1 1-1.4-3.3" />
            <path d="M11.6 2.4v2.6H9" />
          </svg>
        </div>
        <div className="scena" data-scena="">
          <section className="errore" data-errore="" aria-labelledby="titolo">
            <h1 className="numero" id="titolo" aria-label="404, page not found" data-numero="">
              <span className="cifra" data-cifra="" aria-hidden="true">4</span>
              <span className="cifra" data-cifra="" aria-hidden="true">0</span>
              <span className="cifra" data-cifra="" aria-hidden="true">4</span>
            </h1>
            <p className="frase" data-frase="">This page took a wrong turn.</p>
            <div className="consigli" data-blocco="">
              <p className="etichetta">Did you mean</p>
              <div className="consigli__fila">
                <button className="consiglio" type="button" data-consiglio="" data-meta="/collections/winter-coats" data-pagina-giusta="cappotti">
                  <span className="consiglio__fondo" aria-hidden="true" />
                  {' '}
                  <span className="consiglio__testo">/collections/winter-coats</span>
                  <svg className="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8h8.6" />
                    <path d="M8.6 4.4 12.2 8l-3.6 3.6" />
                  </svg>
                </button>
                {' '}
                <button className="consiglio" type="button" data-consiglio="" data-meta="/collections" data-pagina-giusta="collezioni">
                  <span className="consiglio__fondo" aria-hidden="true" />
                  {' '}
                  <span className="consiglio__testo">/collections</span>
                  <svg className="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8h8.6" />
                    <path d="M8.6 4.4 12.2 8l-3.6 3.6" />
                  </svg>
                </button>
                {' '}
                <button className="consiglio" type="button" data-consiglio="" data-meta="/journal" data-pagina-giusta="giornale">
                  <span className="consiglio__fondo" aria-hidden="true" />
                  {' '}
                  <span className="consiglio__testo">/journal</span>
                  <svg className="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8h8.6" />
                    <path d="M8.6 4.4 12.2 8l-3.6 3.6" />
                  </svg>
                </button>
              </div>
            </div>
            <label className="cerca" data-blocco="" data-cerca-campo="">
              <svg className="cerca__lente" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.4" />
                <path d="m10.3 10.3 3.2 3.2" />
              </svg>
              <span className="solo-lettore">Search the shop</span>
              {' '}
              <input className="cerca__input" type="text" autoComplete="off" spellCheck="false" data-cerca="" />
              {' '}
              <span className="cerca__vista" aria-hidden="true">
                <span className="cerca__scritto" data-scritto="" />
                <span className="cerca__caret" data-caret="" />
                <span className="cerca__segnaposto" data-segnaposto="">Search the shop</span>
              </span>
              {' '}
              <kbd className="cerca__tasto" aria-hidden="true">/</kbd>
            </label>
          </section>
          <section className="anteprima" data-anteprima="" aria-live="polite" hidden>
            <button className="indietro" type="button" data-indietro="">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M12.5 8H3.9" />
                <path d="M7.4 4.4 3.8 8l3.6 3.6" />
              </svg>
              <span>Back</span>
            </button>
            <div className="vista" data-vista="cappotti">
              <div className="vista__testa" data-pezzo="">
                <h2>Winter coats</h2>
                <p>18 styles</p>
              </div>
              <div className="cappotti">
                <article className="capo" data-pezzo="">
                  <span className="capo__foto capo__foto--a" />
                  <p>Alder parka</p>
                  <p className="capo__prezzo">$420</p>
                </article>
                <article className="capo" data-pezzo="">
                  <span className="capo__foto capo__foto--b" />
                  <p>Fell wool coat</p>
                  <p className="capo__prezzo">$560</p>
                </article>
                <article className="capo" data-pezzo="">
                  <span className="capo__foto capo__foto--c" />
                  <p>Tarn quilted jacket</p>
                  <p className="capo__prezzo">$310</p>
                </article>
              </div>
            </div>
            <div className="vista" data-vista="collezioni">
              <div className="vista__testa" data-pezzo="">
                <h2>Collections</h2>
                <p>Autumn and winter</p>
              </div>
              <ul className="elenco">
                <li data-pezzo="">
                  <span>Winter coats</span>
                  <span>18</span>
                </li>
                <li data-pezzo="">
                  <span>Knitwear</span>
                  <span>24</span>
                </li>
                <li data-pezzo="">
                  <span>Rain shells</span>
                  <span>9</span>
                </li>
                <li data-pezzo="">
                  <span>Scarves and gloves</span>
                  <span>31</span>
                </li>
              </ul>
            </div>
            <div className="vista" data-vista="giornale">
              <div className="vista__testa" data-pezzo="">
                <h2>Journal</h2>
                <p>Notes from the workshop</p>
              </div>
              <ul className="elenco elenco--giornale">
                <li data-pezzo="">
                  <span>How we wash a waxed jacket</span>
                  <span>Nov 14</span>
                </li>
                <li data-pezzo="">
                  <span>A week on the Fell coast</span>
                  <span>Oct 30</span>
                </li>
                <li data-pezzo="">
                  <span>Why our wool comes from Shetland</span>
                  <span>Oct 9</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
