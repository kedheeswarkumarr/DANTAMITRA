<!--
  "Typo 404 page" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* Typo 404 page, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap @fontsource-variable/fraunces @fontsource-variable/mona-sans @fontsource-variable/geist-mono
   A few lookups still use document: with two copies of this component on one page, scope them to the container. */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/geist-mono';

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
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
  }, container.value);
});

onBeforeUnmount(() => ctx.revert());
</script>

<template>
  <div ref="container" style="display: contents">
    <main class="pagina" data-pagina>
      <div class="barra" data-barra>
        <svg class="barra__lucchetto" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.6"/><path d="M5.6 7V5.4a2.4 2.4 0 0 1 4.8 0V7"/></svg>
        <p class="barra__indirizzo" aria-live="polite"><span class="barra__dominio">halden.co</span><span class="barra__via" data-via>/colections/winter-coats</span></p>
        <svg class="onda" data-onda aria-hidden="true"><path data-onda-linea pathLength="1"/></svg>
        <span class="barra__caret" data-caret-barra aria-hidden="true"></span>
        <svg class="barra__ricarica" viewBox="0 0 16 16" aria-hidden="true"><path d="M12.6 8a4.6 4.6 0 1 1-1.4-3.3"/><path d="M11.6 2.4v2.6H9"/></svg>
      </div>

      <div class="scena" data-scena>
        <section class="errore" data-errore aria-labelledby="titolo">
          <h1 class="numero" id="titolo" aria-label="404, page not found" data-numero>
            <span class="cifra" data-cifra aria-hidden="true">4</span><span class="cifra" data-cifra aria-hidden="true">0</span><span class="cifra" data-cifra aria-hidden="true">4</span>
          </h1>
          <p class="frase" data-frase>This page took a wrong turn.</p>

          <div class="consigli" data-blocco>
            <p class="etichetta">Did you mean</p>
            <div class="consigli__fila">
              <button class="consiglio" type="button" data-consiglio data-meta="/collections/winter-coats" data-pagina-giusta="cappotti">
                <span class="consiglio__fondo" aria-hidden="true"></span>
                <span class="consiglio__testo">/collections/winter-coats</span>
                <svg class="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h8.6"/><path d="M8.6 4.4 12.2 8l-3.6 3.6"/></svg>
              </button>
              <button class="consiglio" type="button" data-consiglio data-meta="/collections" data-pagina-giusta="collezioni">
                <span class="consiglio__fondo" aria-hidden="true"></span>
                <span class="consiglio__testo">/collections</span>
                <svg class="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h8.6"/><path d="M8.6 4.4 12.2 8l-3.6 3.6"/></svg>
              </button>
              <button class="consiglio" type="button" data-consiglio data-meta="/journal" data-pagina-giusta="giornale">
                <span class="consiglio__fondo" aria-hidden="true"></span>
                <span class="consiglio__testo">/journal</span>
                <svg class="consiglio__freccia" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h8.6"/><path d="M8.6 4.4 12.2 8l-3.6 3.6"/></svg>
              </button>
            </div>
          </div>

          <label class="cerca" data-blocco data-cerca-campo>
            <svg class="cerca__lente" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.4"/><path d="m10.3 10.3 3.2 3.2"/></svg>
            <span class="solo-lettore">Search the shop</span>
            <input class="cerca__input" type="text" autocomplete="off" spellcheck="false" data-cerca>
            <span class="cerca__vista" aria-hidden="true"><span class="cerca__scritto" data-scritto></span><span class="cerca__caret" data-caret></span><span class="cerca__segnaposto" data-segnaposto>Search the shop</span></span>
            <kbd class="cerca__tasto" aria-hidden="true">/</kbd>
          </label>
        </section>

        <section class="anteprima" data-anteprima aria-live="polite" hidden>
          <button class="indietro" type="button" data-indietro>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 8H3.9"/><path d="M7.4 4.4 3.8 8l3.6 3.6"/></svg>
            <span>Back</span>
          </button>

          <div class="vista" data-vista="cappotti">
            <div class="vista__testa" data-pezzo><h2>Winter coats</h2><p>18 styles</p></div>
            <div class="cappotti">
              <article class="capo" data-pezzo><span class="capo__foto capo__foto--a"></span><p>Alder parka</p><p class="capo__prezzo">$420</p></article>
              <article class="capo" data-pezzo><span class="capo__foto capo__foto--b"></span><p>Fell wool coat</p><p class="capo__prezzo">$560</p></article>
              <article class="capo" data-pezzo><span class="capo__foto capo__foto--c"></span><p>Tarn quilted jacket</p><p class="capo__prezzo">$310</p></article>
            </div>
          </div>

          <div class="vista" data-vista="collezioni">
            <div class="vista__testa" data-pezzo><h2>Collections</h2><p>Autumn and winter</p></div>
            <ul class="elenco">
              <li data-pezzo><span>Winter coats</span><span>18</span></li>
              <li data-pezzo><span>Knitwear</span><span>24</span></li>
              <li data-pezzo><span>Rain shells</span><span>9</span></li>
              <li data-pezzo><span>Scarves and gloves</span><span>31</span></li>
            </ul>
          </div>

          <div class="vista" data-vista="giornale">
            <div class="vista__testa" data-pezzo><h2>Journal</h2><p>Notes from the workshop</p></div>
            <ul class="elenco elenco--giornale">
              <li data-pezzo><span>How we wash a waxed jacket</span><span>Nov 14</span></li>
              <li data-pezzo><span>A week on the Fell coast</span><span>Oct 30</span></li>
              <li data-pezzo><span>Why our wool comes from Shetland</span><span>Oct 9</span></li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style>
:root {
  --carta: #f6f3ee;            /* warm white page */
  --carta-alta: #fbfaf7;       /* the address bar and the fields, a touch lighter */
  --inchiostro: #1a1816;       /* type and the lit pill */
  --grigio: #8d877e;           /* small type and the domain */
  --filo: rgba(26, 24, 22, 0.12); /* hairlines and borders */
  --accento: #d1452c;          /* the one accent: the red of a typo */
  --tessuto-a: #d9d1c4;        /* the three coat swatches in the preview */
  --tessuto-b: #b9b3a8;
  --tessuto-c: #cfc6b4;
  --mono: 'Geist Mono Variable', ui-monospace, monospace;
  --serif: 'Fraunces Variable', Georgia, serif;
}

* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--carta);
  color: var(--inchiostro);
  font-family: 'Mona Sans Variable', 'Mona Sans', system-ui, sans-serif;
  overflow: hidden;
}
</style>

<style scoped>
/* Halden Outerwear, the 404 page: the address bar that corrects itself, the big 404 and the pages you meant */
p, h1, h2, ul { margin: 0; padding: 0; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.solo-lettore { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.pagina {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: clamp(12px, 3.4vh, 34px) clamp(12px, 3vw, 40px) clamp(12px, 3vh, 30px);
  gap: clamp(10px, 3vh, 34px);
}

/* ---- the address bar ---- */
.barra {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(560px, 100%);
  height: clamp(32px, 5.6vh, 42px);
  padding: 0 14px;
  border-radius: 999px;
  background: var(--carta-alta);
  border: 1px solid var(--filo);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 1px 2px rgba(26, 24, 22, 0.05), 0 8px 24px -14px rgba(26, 24, 22, 0.25);
}
.barra svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.barra__lucchetto { width: 14px; height: 14px; color: var(--grigio); }
.barra__ricarica { width: 14px; height: 14px; color: var(--grigio); margin-left: auto; }
.barra__indirizzo {
  min-width: 0;
  font-family: var(--mono);
  font-size: clamp(11.5px, 1.1vw + 6px, 14px);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
}
.barra__dominio { color: var(--grigio); }
.barra__via { color: var(--inchiostro); }
.onda {
  position: absolute;
  left: 0;
  top: 0;
  height: 8px;
  overflow: visible;
  pointer-events: none;
}
.onda path { fill: none; stroke: var(--accento); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.barra__caret {
  position: absolute;
  left: 0;
  top: 50%;
  width: 1.5px;
  height: 15px;
  margin-top: -7.5px;
  border-radius: 1px;
  background: var(--accento);
  opacity: 0;
}

/* ---- the scene under the bar ---- */
.scena {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
  display: grid;
  place-items: center;
}
.errore {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: min(560px, 100%);
}

.numero {
  display: flex;
  justify-content: center;
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(80px, min(24vw, 26vh), 230px);
  line-height: 0.8;
  letter-spacing: -0.04em;
  padding-bottom: 0.06em;
}
.cifra {
  display: inline-block;
  --w: 560;
  --p: 0;
  --s: 0;
  font-variation-settings: "wght" calc(var(--w) + var(--p)), "opsz" 144, "SOFT" var(--s), "WONK" 0;
  will-change: transform;
}
.frase {
  margin-top: clamp(8px, 2.2vh, 20px);
  font-size: clamp(14px, 1vw + 9px, 19px);
  font-variation-settings: "wdth" 100;
  letter-spacing: -0.01em;
  font-weight: 450;
}

.consigli { margin-top: clamp(14px, 4.4vh, 44px); display: flex; flex-direction: column; align-items: center; gap: 10px; }
.etichetta { font-size: 11.5px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--grigio); font-weight: 500; }
.consigli__fila { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.consiglio {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: clamp(30px, 4.8vh, 36px);
  padding: 0 12px 0 14px;
  border-radius: 999px;
  border: 1px solid var(--filo);
  background: var(--carta-alta);
  font-family: var(--mono);
  font-size: clamp(11.5px, 0.4vw + 9px, 13px);
  letter-spacing: -0.01em;
  overflow: hidden;
  isolation: isolate;
  box-shadow: 0 1px 2px rgba(26, 24, 22, 0.04);
}
.consiglio__fondo {
  position: absolute;
  inset: -1px;
  z-index: -1;
  border-radius: inherit;
  background: linear-gradient(180deg, #2a2724, var(--inchiostro));
  transform: scaleX(0);
  transform-origin: 0 50%;
}
.consiglio__freccia { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; opacity: 0.55; }
.consiglio:focus-visible { outline: 2px solid var(--accento); outline-offset: 3px; }

.cerca {
  position: relative;
  margin-top: clamp(12px, 3.4vh, 32px);
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(340px, 100%);
  height: clamp(34px, 5.4vh, 42px);
  padding: 0 10px 0 14px;
  border-radius: 12px;
  background: var(--carta-alta);
  border: 1px solid var(--filo);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.9) inset;
  cursor: text;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.cerca:focus-within { border-color: rgba(26, 24, 22, 0.3); box-shadow: 0 0 0 4px rgba(26, 24, 22, 0.05); }
.cerca__lente { flex: none; width: 15px; height: 15px; fill: none; stroke: var(--grigio); stroke-width: 1.4; stroke-linecap: round; }
.cerca__input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  border: 0;
  font-size: 16px;
  cursor: text;
}
.cerca__vista { flex: 1; min-width: 0; display: flex; align-items: center; font-size: 14px; white-space: nowrap; overflow: hidden; pointer-events: none; }
.cerca__segnaposto { color: var(--grigio); margin-left: 1px; }
.cerca__caret { flex: none; width: 1.5px; height: 16px; border-radius: 1px; background: var(--inchiostro); }
.cerca__tasto {
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  border: 1px solid var(--filo);
  font-family: var(--mono);
  font-size: 11px;
  color: var(--grigio);
  pointer-events: none;
}

/* ---- the previews of the right pages ---- */
.anteprima {
  grid-area: 1 / 1;
  align-self: center;
  justify-self: center;
  position: relative;
  width: min(560px, 100%);
  max-height: 100%;
  padding: clamp(14px, 3vh, 28px) clamp(14px, 2.4vw, 28px);
  border-radius: 18px;
  background: var(--carta-alta);
  border: 1px solid var(--filo);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 30px 60px -36px rgba(26, 24, 22, 0.35);
  overflow: hidden;
}
.anteprima[hidden] { display: none; }
.indietro {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px 0 7px;
  border-radius: 999px;
  border: 1px solid var(--filo);
  font-size: 12px;
  color: var(--grigio);
}
.indietro svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.vista { display: none; margin-top: clamp(10px, 2.6vh, 24px); }
.vista.attiva { display: block; }
.vista__testa { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: clamp(8px, 2vh, 16px); border-bottom: 1px solid var(--filo); }
.vista__testa h2 { font-family: var(--serif); font-variation-settings: "opsz" 72, "SOFT" 30; font-weight: 420; font-size: clamp(22px, min(4vw, 5vh), 34px); letter-spacing: -0.02em; line-height: 1; }
.vista__testa p { font-size: 12.5px; color: var(--grigio); white-space: nowrap; }
.cappotti { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(8px, 1.4vw, 14px); margin-top: clamp(10px, 2.4vh, 20px); }
.capo p { font-size: clamp(11px, 0.5vw + 8.5px, 13px); margin-top: 7px; line-height: 1.2; }
.capo .capo__prezzo { margin-top: 2px; color: var(--grigio); }
.capo__foto {
  display: block;
  height: clamp(64px, 20vh, 190px);
  border-radius: 10px;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.6) inset;
}
.capo__foto--a { background: radial-gradient(120% 80% at 30% 20%, #e6dfd3, var(--tessuto-a) 60%, #c9c0b1); }
.capo__foto--b { background: radial-gradient(120% 80% at 30% 20%, #cdc8bf, var(--tessuto-b) 60%, #a59f93); }
.capo__foto--c { background: radial-gradient(120% 80% at 30% 20%, #e0d8c8, var(--tessuto-c) 60%, #bdb39f); }
.elenco { list-style: none; margin-top: clamp(4px, 1vh, 8px); }
.elenco li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: clamp(8px, 1.9vh, 14px) 0;
  border-bottom: 1px solid var(--filo);
  font-size: clamp(13px, 0.6vw + 9px, 15px);
}
.elenco li span:last-child { font-family: var(--mono); font-size: 12px; color: var(--grigio); white-space: nowrap; }

@media (max-height: 470px) {
  .cerca__tasto { display: none; }
}
@media (max-width: 420px) {
  .consiglio { padding: 0 10px 0 12px; gap: 6px; }
}
</style>
