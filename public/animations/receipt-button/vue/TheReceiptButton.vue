<!--
  "The receipt button" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* The receipt button, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap @fontsource-variable/wix-madefor-display @fontsource-variable/victor-mono */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import '@fontsource-variable/wix-madefor-display';
import '@fontsource-variable/victor-mono';

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const pageFontsReady = new Promise((resolve) => document.fonts.ready.then(() => mounted && resolve()));

    /* The receipt button
       The button is a little printer. Pressed, it hums and the receipt feeds out of its slot a line at a time, the top of
       the receipt first; at the end the paper is torn off with a jagged edge, jumps a little and stays there, leaning.
       Pressed again, the old receipt is taken away and a new one is printed, with the next order number. */

    /* ---- values to change ---- */
    const LINE = 0.12;              /* the seconds the printer takes to feed one line of paper */
    const SHAKE = 0.6;              /* how much the printer shakes while it prints, in pixels */
    const TILT = -2.5;              /* how the receipt leans once it is torn off, in degrees */

    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = container.value.querySelector('[data-printer]');
    const btn = root.querySelector('[data-btn]');
    const paper = root.querySelector('[data-paper]');
    const sheet = root.querySelector('[data-sheet]');
    const body = root.querySelector('[data-body]');
    const orderEl = root.querySelector('[data-order]');
    const labelEl = root.querySelector('[data-label]');
    const live = root.querySelector('[data-live]');
    const LABEL = labelEl.textContent.trim();
    const STEP = 18;                /* the paper fed for each line */

    let state = 'idle';             /* idle, printing, done, clearing */
    let order = parseInt(orderEl.textContent.replace(/\D/g, ''), 10) || 42;
    let tl = null;
    let hum = null;
    let wordTl = null;

    /* the barcode at the bottom of the receipt */
    root.querySelector('[data-code]').innerHTML = Array.from({ length: 34 }, (_, k) => {
      const w = [1, 2, 1, 3, 1, 1, 2][k % 7] * 1.2;
      return `<rect x="${(k * 3.5).toFixed(1)}" y="0" width="${w}" height="26" fill="#2b2a28"/>`;
    }).join('');

    function say(text) {
      if (wordTl) wordTl.kill();
      if (labelEl.textContent === text && !gsap.getProperty(labelEl, 'yPercent')) return;
      if (REDUCED) {
        labelEl.textContent = text;
        return;
      }
      wordTl = gsap.timeline()
        .to(labelEl, { yPercent: -110, duration: 0.16, ease: 'power2.in' })
        .add(() => (labelEl.textContent = text))
        .fromTo(labelEl, { yPercent: 110 }, { yPercent: 0, duration: 0.34, ease: 'power3.out' });
    }

    /* the jagged edge of the tear, along the bottom of the sheet: a tooth every 8 pixels, 5 deep */
    function jagged(w, h) {
      const pts = ['0px 0px', `${w}px 0px`, `${w}px ${h - 5}px`];
      for (let x = w - 4, k = 0; x > 0; x -= 4, k++) pts.push(`${x}px ${k % 2 ? h - 5 : h}px`);
      pts.push(`0px ${h - 5}px`);
      return `polygon(${pts.join(',')})`;
    }

    /* ---------------------------------------------------------------- printing */
    function print() {
      if (state === 'printing' || state === 'clearing') return;
      if (state === 'done') {
        clear();
        return;
      }
      run();
    }

    function run() {
      state = 'printing';
      orderEl.textContent = `#${String(order).padStart(4, '0')}`;
      const total = body.offsetHeight + 14;
      gsap.set(paper, { y: 0, x: 0, rotation: 0, opacity: 1, filter: 'none' });
      gsap.set(sheet, { height: 0 });
      sheet.style.clipPath = 'none';
      say('Printing');
      live.textContent = 'Printing the receipt';
      if (REDUCED) {
        gsap.set(sheet, { height: total });
        tear();
        return;
      }
      /* it feeds a line, stops a moment, feeds the next one, while the printer hums */
      tl = gsap.timeline({ onComplete: tear });
      const lines = Math.ceil(total / STEP);
      for (let k = 1; k <= lines; k++) {
        tl.to(sheet, { height: Math.min(total, k * STEP), duration: LINE, ease: 'power1.inOut' }).to({}, { duration: 0.04 });
      }
      hum = gsap.to(btn, { x: SHAKE, duration: 0.045, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }

    /* the tear: a jerk upwards, the jagged edge, then the receipt jumps free and leans */
    function tear() {
      if (hum) hum.kill();
      hum = null;
      gsap.set(btn, { x: 0 });
      const edge = jagged(sheet.offsetWidth, sheet.offsetHeight);
      if (REDUCED) {
        sheet.style.clipPath = edge;
        gsap.set(paper, { y: -12, rotation: TILT });
        finish();
        return;
      }
      tl = gsap.timeline({ onComplete: finish })
        .to(paper, { y: 5, duration: 0.07, ease: 'power2.in' })
        .add(() => (sheet.style.clipPath = edge))
        .to(paper, { y: -14, rotation: TILT, duration: 0.7, ease: 'back.out(2.4)' })
        .to(paper, { filter: 'drop-shadow(0 10px 12px rgba(0, 0, 0, 0.45))', duration: 0.4 }, '<');
    }

    function finish() {
      state = 'done';
      say('Print again');
      live.textContent = `Receipt printed, order ${orderEl.textContent}`;
    }

    /* the old receipt is taken away, up and off, and the next one is printed */
    function clear() {
      state = 'clearing';
      order += 1;
      if (REDUCED) {
        gsap.set(paper, { opacity: 0 });
        run();
        return;
      }
      tl = gsap.to(paper, { y: -150, x: -50, rotation: -16, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: run });
    }

    /* ---------------------------------------------------------------- hands and keys */
    btn.addEventListener('click', print);
    btn.addEventListener('pointerdown', () => {
      if (!REDUCED && state !== 'printing') gsap.to(btn, { scale: 0.97, duration: 0.1, ease: 'power2.out', overwrite: 'auto' });
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => btn.addEventListener(t, () => {
      if (!REDUCED) gsap.to(btn, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    }));

    /* how the page is being used: the ring of the focus shows for the keys, not after a finger or the mouse */
    addPageListener(window, 'keydown', () => (document.documentElement.dataset.using = 'keys'), true);
    addPageListener(window, 'pointerdown', () => (document.documentElement.dataset.using = 'pointer'), true);

    /* ---------------------------------------------------------------- the library's preview */
    /* a click from a script (detail 0) prints, and once printed prints the next one */
    root.addEventListener('click', (e) => {
      if (e.detail !== 0 || e.target !== root) return;
      print();
    });

    /* ---------------------------------------------------------------- it comes in */
    pageFontsReady.then(() => {
      if (REDUCED) return;
      gsap.from(btn, { y: 18, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'opacity' });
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
    <main class="stage">
      <div class="printer" data-printer data-autoclic>
        <div class="printer__out">
          <div class="paper" data-paper>
            <div class="paper__sheet" data-sheet>
            <div class="paper__body" data-body>
              <p class="r__shop">Corner Café</p>
              <p class="r__meta">Table 4, order <span data-order>#0042</span></p>
              <div class="r__rule"></div>
              <p class="r__row"><span>1 Flat white</span><span>3.40</span></p>
              <p class="r__row"><span>1 Croissant</span><span>2.20</span></p>
              <p class="r__row"><span>1 Sparkling water</span><span>1.80</span></p>
              <div class="r__rule"></div>
              <p class="r__row r__total"><span>Total</span><span>€7.40</span></p>
              <p class="r__meta">Paid by card</p>
              <svg class="r__code" viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true" data-code></svg>
              <p class="r__thanks">Thank you, see you soon</p>
            </div>
            </div>
          </div>
        </div>
        <button class="printer__btn" type="button" data-btn>
          <span class="printer__slot" aria-hidden="true"></span>
          <span class="printer__face">
            <svg class="printer__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg>
            <span class="printer__label"><span data-label>Print receipt</span></span>
          </span>
        </button>
        <p class="sr" aria-live="polite" data-live></p>
      </div>
    </main>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
/* The receipt button: a small dark printer on a black page, and the white receipt that comes out of its slot. */
:root {
  --page: #000000;          /* the page */
  --body: #1c1e24;          /* the printer */
  --body-dark: #121318;
  --ink: #eef0f4;           /* the words on the printer */
  --muted: #8a8d96;
  --paper: #fbfaf6;         /* the receipt */
  --print: #2b2a28;         /* what is printed on it */
  --w: 212px;               /* the receipt's width */
}

* {
  box-sizing: border-box;
}

/* a tap is a click at once: no wait for a double tap */
html {
  touch-action: manipulation;
}

html,
body {
  margin: 0;
  overflow-x: clip;
}

body {
  min-height: 100svh;
  background: var(--page);
  color: var(--ink);
  font-family: 'Wix Madefor Display Variable', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.stage {
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
}

.printer {
  position: relative;
  display: grid;
  justify-items: center;
}

/* the room above the printer where the receipt comes out */
.printer__out {
  position: relative;
  z-index: 2;
  width: min(280px, calc(100vw - 48px));
  height: 300px;
  margin-bottom: -16px;
  pointer-events: none;
}

/* the receipt: the outer box leans and carries the shadow; the sheet inside grows upwards out of the slot, and what is
   printed is pinned to its top, so the first line comes out first */
.paper {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: var(--w);
  margin-left: calc(var(--w) / -2);
  transform-origin: 50% 100%;
}

.paper__sheet {
  position: relative;
  height: 0;
  overflow: hidden;
  background: var(--paper);
}

.paper__body {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  padding: 16px 16px 20px;
  color: var(--print);
  font-family: 'Victor Mono Variable', ui-monospace, monospace;
  font-size: 12px;
  line-height: 1.55;
}

.paper__body p {
  margin: 0;
}

.r__shop {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-align: center;
  text-transform: uppercase;
}

.r__meta {
  color: #77736b;
  text-align: center;
}

.r__rule {
  height: 0;
  margin: 8px 0;
  border-top: 1.5px dashed #c9c3b7;
}

.r__row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.r__total {
  margin-top: 2px;
  font-size: 14px;
  font-weight: 700;
}

.r__code {
  display: block;
  width: 120px;
  height: 26px;
  margin: 10px auto 6px;
}

.r__thanks {
  font-style: italic;
  text-align: center;
}

/* ---------------------------------------------------------------- the printer: it is the button */
.printer__btn {
  position: relative;
  z-index: 1;
  display: block;
  width: min(280px, calc(100vw - 48px));
  height: 92px;
  padding: 0;
  border: 0;
  border-radius: 22px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--body) 80%, #fff 6%), var(--body) 30%, var(--body-dark));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), inset 0 0 0 1px rgba(255, 255, 255, 0.05), 0 18px 34px -18px rgba(255, 255, 255, 0.08);
  color: var(--ink);
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* the slot the paper comes out of */
.printer__slot {
  position: absolute;
  left: 50%;
  top: 13px;
  width: calc(var(--w) + 24px);
  height: 6px;
  margin-left: calc((var(--w) + 24px) / -2);
  border-radius: 3px;
  background: #050506;
  box-shadow: inset 0 2px 2px rgba(0, 0, 0, 0.9), 0 1px 0 rgba(255, 255, 255, 0.09);
}

.printer__face {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.printer__icon {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.printer__label {
  display: block;
  height: 1.3em;
  overflow: hidden;
  font-size: 17px;
  font-weight: 650;
  line-height: 1.3;
}

.printer__label span {
  display: block;
}

.printer__btn:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

html[data-using='pointer'] .printer__btn:focus-visible {
  outline: none;
}
</style>
