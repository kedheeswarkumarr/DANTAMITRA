<!--
  "The add to cart button" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* The add to cart button, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap @fontsource-variable/outfit */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import '@fontsource-variable/outfit';

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const cleanups = [];
    const watched = (Observer) => class extends Observer { constructor(...args) { super(...args); cleanups.push(() => this.disconnect()); } };
    const ResizeObserver = watched(window.ResizeObserver);

    /* The add to cart button
       A light pill with a bag and "Add to cart". Pressed, the bag hops and flies off with the words, and the pill closes
       up into a counter: a minus, the number and a plus pop in one after the other with a springy overshoot, and a +1
       rises out of the counter. The plus adds one more (the number rolls up, another +1 rises), up to MAX, where it
       shakes instead; the minus takes one away. At one the minus turns into a bin, and the bin opens the counter back
       into the button.
       The pill's width is moved by GSAP between the width of the button and the width of the counter, both measured
       from their content (and measured again when the typeface arrives), while the pill squashes a little like jelly;
       the two lie one over the other inside the pill, which cuts what overflows. With the keyboard the focus follows: from the button to the plus, and from the bin back
       to the button. */

    /* ---- values to change ---- */
    const MAX = 9;                  /* the most you can put in the cart */
    const MORPH = 0.55;             /* the seconds of the pill closing up into the counter, and opening back */
    const ROLL = 0.4;               /* the seconds a figure of the number takes to roll */
    const SPRING = 2;               /* how far the minus, the number and the plus overshoot as they pop in */

    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cart = container.value.querySelector('[data-cart]');
    const pill = cart.querySelector('[data-pill]');
    const add = cart.querySelector('[data-add]');
    const addLabel = cart.querySelector('[data-add-label]');
    const bag = cart.querySelector('[data-bag]');
    const stepper = cart.querySelector('[data-stepper]');
    const minus = cart.querySelector('[data-minus]');
    const plus = cart.querySelector('[data-plus]');
    const dash = cart.querySelector('[data-dash]');
    const bin = cart.querySelector('[data-bin]');
    const countEl = cart.querySelector('[data-count]');
    const pop = cart.querySelector('[data-pop]');
    const said = cart.querySelector('[data-said]');

    let state = 'add';
    let n = 0;
    let shown = '1';
    let busy = null;
    let keys = false;
    let pilotUp = true;

    /* ---------------------------------------------------------------- the width of the pill */
    function fit() {
      if (busy) return;
      pill.style.width = `${state === 'add' ? add.offsetWidth : stepper.offsetWidth}px`;
    }
    new ResizeObserver(fit).observe(add);
    new ResizeObserver(fit).observe(stepper);

    /* ---------------------------------------------------------------- the number, figure by figure */
    function slots(s) {
      countEl.replaceChildren(...[...s].map((ch) => {
        const slot = document.createElement('span');
        slot.className = 'slot';
        const f = document.createElement('span');
        f.textContent = ch;
        slot.appendChild(f);
        return slot;
      }));
      shown = s;
    }
    function roll(dir) {
      const s = String(n);
      if (REDUCED) {
        slots(s);
        return;
      }
      if (s.length !== shown.length) {
        gsap.timeline()
          .to(countEl, { yPercent: -70 * dir, opacity: 0, duration: ROLL * 0.35, ease: 'power2.in', onComplete: () => slots(s) })
          .fromTo(countEl, { yPercent: 70 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: ROLL * 0.65, ease: 'power3.out', immediateRender: false });
        return;
      }
      [...s].forEach((ch, i) => {
        if (ch === shown[i]) return;
        const slot = countEl.children[i];
        [...slot.children].slice(0, -1).forEach((e) => { gsap.killTweensOf(e); e.remove(); });
        const old = slot.lastElementChild;
        gsap.killTweensOf(old);
        const fresh = document.createElement('span');
        fresh.textContent = ch;
        slot.appendChild(fresh);
        gsap.fromTo(old, { yPercent: 0, y: 0 }, { yPercent: -100 * dir, y: -6 * dir, duration: ROLL, ease: 'back.out(1.6)', onComplete: () => old.remove() });
        gsap.fromTo(fresh, { yPercent: 100 * dir, y: 6 * dir }, { yPercent: 0, y: 0, duration: ROLL, ease: 'back.out(1.6)' });
      });
      shown = s;
    }

    /* ---------------------------------------------------------------- little gestures */
    function rise(text) {
      if (REDUCED) return;
      pop.textContent = text;
      gsap.timeline()
        .fromTo(pop, { y: 8, opacity: 0 }, { y: -18, opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: true })
        .to(pop, { y: -38, opacity: 0, duration: 0.45, ease: 'power1.in' });
    }
    const knock = (el) => !REDUCED && gsap.fromTo(el, { scale: 0.84 }, { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    const shake = (el) => !REDUCED && gsap.fromTo(el, { x: 0 }, { keyframes: { x: [-5, 5, -3, 3, 0] }, duration: 0.35, ease: 'none', overwrite: 'auto' });

    /* the minus and the bin share one button */
    function setBin(on, animate = true) {
      minus.setAttribute('aria-label', on ? 'Remove from cart' : 'Remove one');
      const show = on ? bin : dash;
      const hide = on ? dash : bin;
      if (!animate || REDUCED) {
        gsap.set(show, { opacity: 1, scale: 1, rotation: 0, transformOrigin: '50% 50%' });
        gsap.set(hide, { opacity: 0 });
        return;
      }
      gsap.to(hide, { opacity: 0, scale: 0.5, rotation: on ? 90 : -90, duration: 0.2, ease: 'power2.in', transformOrigin: '50% 50%', overwrite: true });
      gsap.fromTo(show, { opacity: 0, scale: 0.5, rotation: on ? -90 : 90 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.5)', delay: 0.12, transformOrigin: '50% 50%', overwrite: true });
    }

    /* for the library's automatic preview: the button, then the plus up to three, then the minus back down to the bin */
    function mark() {
      [add, plus, minus].forEach((b) => b.removeAttribute('data-autoclic'));
      if (state === 'add') {
        pilotUp = true;
        add.setAttribute('data-autoclic', '');
        return;
      }
      if (n >= Math.min(3, MAX)) pilotUp = false;
      (pilotUp ? plus : minus).setAttribute('data-autoclic', '');
    }

    /* ---------------------------------------------------------------- the button closes up into the counter, and back */
    function toCounter() {
      if (state !== 'add' || busy) return;
      state = 'qty';
      n = 1;
      slots('1');
      setBin(true, false);
      if (n >= MAX) plus.setAttribute('aria-disabled', 'true');
      else plus.removeAttribute('aria-disabled');
      stepper.style.visibility = 'visible';
      said.textContent = 'Added to cart, 1.';
      mark();
      const a = add.offsetWidth;
      const s = stepper.offsetWidth;
      const end = () => {
        busy = null;
        add.style.visibility = 'hidden';
        if (keys) plus.focus();
      };
      if (REDUCED) {
        pill.style.width = `${s}px`;
        end();
        return;
      }
      gsap.set([minus, countEl, plus], { opacity: 0 });
      busy = gsap.timeline({ onComplete: end })
        .to(bag, { y: -9, rotation: -14, duration: 0.14, ease: 'power2.out' }, 0)
        .to(bag, { y: -46, rotation: 10, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.14)
        .to(addLabel, { yPercent: -150, opacity: 0, duration: 0.28, ease: 'power2.in' }, 0.1)
        .fromTo(pill, { width: a }, { width: s, duration: MORPH, ease: 'back.out(1.4)' }, 0.18)
        .to(pill, { keyframes: { scaleY: [0.9, 1.04, 1] }, duration: 0.6, ease: 'power2.out' }, 0.18)
        .fromTo(minus, { scale: 0.3, opacity: 0, x: 18 }, { scale: 1, opacity: 1, x: 0, duration: 0.5, ease: `back.out(${SPRING})` }, 0.32)
        .fromTo(plus, { scale: 0.3, opacity: 0, x: -18 }, { scale: 1, opacity: 1, x: 0, duration: 0.5, ease: `back.out(${SPRING})` }, 0.37)
        .fromTo(countEl, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: `back.out(${SPRING + 0.5})` }, 0.42)
        .add(() => rise('+1'), 0.42);
    }
    function toButton() {
      if (state !== 'qty' || busy) return;
      state = 'add';
      n = 0;
      said.textContent = 'Removed from cart.';
      add.style.visibility = 'visible';
      mark();
      const a = add.offsetWidth;
      const s = stepper.offsetWidth;
      const end = () => {
        busy = null;
        stepper.style.visibility = 'hidden';
        if (keys) add.focus();
      };
      if (REDUCED) {
        pill.style.width = `${a}px`;
        end();
        return;
      }
      busy = gsap.timeline({ onComplete: end })
        .to([minus, countEl, plus], { scale: 0.3, opacity: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 }, 0)
        .fromTo(pill, { width: s }, { width: a, duration: MORPH, ease: 'back.out(1.4)' }, 0.1)
        .to(pill, { keyframes: { scaleY: [0.92, 1.03, 1] }, duration: 0.6, ease: 'power2.out' }, 0.1)
        .fromTo(bag, { y: -30, rotation: 0, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 0.24)
        .fromTo(addLabel, { yPercent: -150, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' }, 0.3);
    }

    /* ---------------------------------------------------------------- one more, one less */
    function more() {
      if (state !== 'qty' || busy) return;
      if (n >= MAX) {
        shake(plus);
        return;
      }
      n += 1;
      roll(1);
      rise('+1');
      knock(plus);
      if (n === 2) setBin(false);
      if (n >= MAX) plus.setAttribute('aria-disabled', 'true');
      said.textContent = String(n);
      mark();
    }
    function less() {
      if (state !== 'qty' || busy) return;
      if (n <= 1) {
        knock(minus);
        toButton();
        return;
      }
      n -= 1;
      roll(-1);
      knock(minus);
      if (n === 1) setBin(true);
      plus.removeAttribute('aria-disabled');
      said.textContent = String(n);
      mark();
    }
    add.addEventListener('click', toCounter);
    plus.addEventListener('click', more);
    minus.addEventListener('click', less);

    /* the focus follows the buttons only for the keyboard: after a tap Safari on iPhone would draw its ring */
    cart.addEventListener('pointerdown', () => { keys = false; });
    cart.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') keys = true; });

    /* ---------------------------------------------------------------- the pill arrives, and the bag hops */
    slots('1');
    fit();
    document.fonts?.ready.then(fit);
    if (!REDUCED) {
      gsap.from(pill, { y: 14, autoAlpha: 0, duration: 0.7, ease: 'power3.out' });
      gsap.to(bag, { keyframes: { y: [-7, 0], rotation: [-10, 0] }, duration: 0.5, ease: 'power2.out', delay: 0.8 });
    }

    return () => {
      cleanups.forEach((undo) => undo());
    };
  }, container.value);
});

onBeforeUnmount(() => ctx.revert());
</script>

<template>
  <div ref="container" style="display: contents">
    <main class="stage">
      <div class="cart" data-cart>
        <div class="cart__pill" data-pill>
          <button class="cart__add" type="button" data-add data-autoclic>
            <svg class="cart__bag" viewBox="0 0 24 24" aria-hidden="true" data-bag><path d="M5.5 8.5h13l-1 11.5h-11zM9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>
            <span data-add-label>Add to cart</span>
          </button>
          <div class="cart__stepper" role="group" aria-label="Quantity" data-stepper>
            <button class="cart__minus" type="button" data-minus>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path class="cart__dash" data-dash d="M6.5 12h11"/><path class="cart__bin" data-bin d="M6 8h12M10 8V6.5h4V8M7.5 8l.8 10.5h7.4L16.5 8M10.5 11.5v4M13.5 11.5v4"/></svg>
            </button>
            <span class="cart__count" data-count></span>
            <button class="cart__plus" type="button" aria-label="Add one more" data-plus>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>
            </button>
          </div>
        </div>
        <span class="cart__pop" aria-hidden="true" data-pop>+1</span>
        <p class="sr" role="status" aria-live="polite" data-said></p>
      </div>
    </main>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
/* The add to cart button: a light pill on a black page that closes up into a counter, minus, number and plus. At
   one the minus is a bin. */
:root {
  --page: #000000;          /* the page */
  --pill: #f5f2ec;          /* the pill */
  --ink: #101010;           /* the text, and the plus */
  --soft: #e4dfd6;          /* the minus */
  --bin: #d8402f;           /* the bin */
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
  min-height: 100svh;
  background: var(--page);
  color: var(--pill);
  font-family: 'Outfit Variable', system-ui, sans-serif;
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
  padding: 40px 16px;
}

.cart {
  position: relative;
}

/* ---------------------------------------------------------------- the pill: its width is set by the script */
.cart__pill {
  position: relative;
  height: 64px;
  border-radius: 999px;
  background: var(--pill);
  color: var(--ink);
  box-shadow: 0 18px 40px -22px rgba(255, 255, 255, 0.22);
  overflow: hidden;
}

.cart button {
  border: 0;
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  touch-action: manipulation;
}

.cart button:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: -5px;
}

.cart__add {
  position: absolute;
  inset: 0 auto 0 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: max-content;
  height: 100%;
  padding: 0 36px 0 30px;
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  font-size: 18px;
  font-weight: 620;
  letter-spacing: -0.005em;
  white-space: nowrap;
}

.cart__add:focus-visible {
  outline-offset: -6px;
}

.cart__bag {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  overflow: visible;
}

/* the counter: minus, number, plus */
.cart__stepper {
  position: absolute;
  inset: 0 auto 0 0;
  display: flex;
  align-items: center;
  gap: 4px;
  width: max-content;
  height: 100%;
  padding: 0 10px;
  visibility: hidden;
}

.cart__minus,
.cart__plus {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
}

.cart__minus {
  background: var(--soft);
  color: var(--ink);
}

.cart__plus {
  background: var(--ink);
  color: var(--pill);
}

.cart__plus[aria-disabled='true'] {
  opacity: 0.35;
  cursor: default;
}

.cart__minus svg,
.cart__plus svg {
  width: 20px;
  height: 20px;
  overflow: visible;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.cart__bin {
  stroke: var(--bin);
  stroke-width: 1.9;
  opacity: 0;
}

.cart__count {
  display: inline-flex;
  justify-content: center;
  min-width: 36px;
  font-size: 22px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.slot {
  position: relative;
  display: inline-block;
  overflow: hidden;
  padding: 4px 0;
  margin: -4px 0;
}

.slot > span {
  display: inline-block;
}

.slot > span + span {
  position: absolute;
  left: 0;
  top: 4px;
}

/* the +1 that rises out of the counter */
.cart__pop {
  position: absolute;
  left: 50%;
  top: -6px;
  font-size: 15px;
  font-weight: 700;
  color: var(--pill);
  opacity: 0;
  pointer-events: none;
  translate: -50% 0;
}
</style>
