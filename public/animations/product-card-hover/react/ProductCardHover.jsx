/*
  "Product card hover" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
*/
/* Product card hover, as a React component. Made by Animorio from the demo's own code.
   npm install gsap @gsap/react @fontsource-variable/mona-sans
   The CSS is the style.css tab: save it next to this file as ProductCardHover.css.
   A few lookups still use document: with two copies of this component on one page, scope them to the container. */

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/mona-sans/wdth.css';
import './ProductCardHover.css';

gsap.registerPlugin(useGSAP);

export default function ProductCardHover() {
  const container = useRef(null);

  useGSAP(() => {
    const initialMarkup = container.current.innerHTML;
    const cleanups = [];
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };

    /* La card prodotto col passaggio
       La card della cartella in cuoio di Aldern Goods, un negozio inventato. Al passaggio la card si alza di qualche
       pixel, la seconda foto vera scorre sopra la prima con una tendina che arriva da destra, e dal fondo della foto sale
       un vassoio di vetro con le misure del portatile (13″, 14″, 16″) e Add to cart. Scelta la misura, il pulsante si
       chiude in un tondo con l'anello che gira, la miniatura della cartella vola in arco fino alla borsa in alto, la borsa
       sobbalza e il numero rotola; poi il pulsante dice Added con la spunta. Senza misura il vassoio fa no col capo e il
       pulsante dice Pick a size. Da solo fa un giro intero; il puntatore vero prende il comando. */

    /* ---- valori da cambiare ---- */
    const SPEED = 1;            /* velocità di tutto (2 il doppio, 0.5 la metà) */
    const WIPE = 0.85;          /* secondi della tendina fra le due foto */
    const LIFT = 6;             /* di quanti pixel si alza la card al passaggio */
    const ZOOM = 1.05;          /* quanto si avvicina la prima foto mentre passa la seconda */
    const FLY = 0.95;           /* secondi del volo della miniatura fino alla borsa */
    const ARC = 90;             /* di quanti pixel sale l'arco del volo */
    const SPIN = 0.75;          /* secondi dell'anello nel pulsante prima di Added */
    const PRODUCT = "Mercer Satchel";  /* il nome del prodotto */
    const PRICE = "$248";       /* il prezzo */

    if (window.gsap) { gsap.registerPlugin({ name: "autoRound", init() {} }); gsap.defaults({ autoRound: false }); }

    (() => {
      if (!window.gsap) return;
      const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const HOVER = matchMedia("(hover: hover)").matches;
      const sp = Math.max(0.1, SPEED);
      const T = (s) => s / sp;
      const OUT = "back.out(1.6)";

      const $ = (s) => document.querySelector(s);
      const card = $("[data-card]");
      const lift = $("[data-lift]");
      const photoA = $("[data-photo-a]");
      const photoB = $("[data-photo-b]");
      const tray = $("[data-tray]");
      const sizesRow = $("[data-sizes]");
      const pill = $("[data-pill]");
      const sizes = [...container.current.querySelectorAll("[data-size]")];
      const add = $("[data-add]");
      const faceIdle = $("[data-face-idle]");
      const faceHint = $("[data-face-hint]");
      const faceDone = $("[data-face-done]");
      const faceRing = $("[data-face-ring]");
      const ring = $("[data-ring]");
      const check = $("[data-check]");
      const bag = $("[data-bag]");
      const bagIcon = $("[data-bag-icon]");
      const countEl = $("[data-count]");
      const digits = $("[data-digits]");
      const imgB = $("[data-img-b]");

      $("[data-title]").textContent = PRODUCT;
      $("[data-price]").textContent = PRICE;

      let open = false;
      let chosen = -1;
      let busy = false;
      let count = 0;
      let auto = null;
      let idle = null;

      /* lo stato di partenza */
      gsap.set(tray, { yPercent: 100, y: 30 });
      gsap.set(tray.children, { y: 8, opacity: 0 });
      gsap.set(photoB, { clipPath: "inset(0% 0% 0% 100%)", scale: 1.06 });
      gsap.set(check, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(ring, { transformOrigin: "50% 50%" });

      /* ---- aperto e chiuso ---- */
      function openCard() {
        if (open) return;
        open = true;
        gsap.killTweensOf([lift, photoA, photoB, tray, tray.children]);
        if (REDUCED) {
          gsap.to(photoB, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0 });
          gsap.fromTo(photoB, { opacity: 0 }, { opacity: 1, duration: T(0.4) });
          gsap.set(tray, { yPercent: 0, y: 0 });
          gsap.fromTo(tray, { opacity: 0 }, { opacity: 1, duration: T(0.3) });
          gsap.set(tray.children, { y: 0, opacity: 1 });
          return;
        }
        gsap.to(lift, { y: -LIFT, duration: T(0.55), ease: OUT, boxShadow: "0 0 0 1px rgba(29,26,23,.08), 0 30px 44px -28px rgba(29,26,23,.55)" });
        gsap.to(photoB, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: T(WIPE), ease: "power3.inOut" });
        gsap.to(photoA, { scale: ZOOM, xPercent: -3, duration: T(WIPE), ease: "power3.inOut" });
        gsap.to(tray, { yPercent: 0, y: 0, duration: T(0.6), delay: T(0.12), ease: "back.out(1.25)" });
        gsap.to(tray.children, { y: 0, opacity: 1, duration: T(0.45), delay: T(0.22), stagger: T(0.07), ease: "power3.out" });
      }

      function closeCard() {
        if (!open || busy) return;
        open = false;
        gsap.killTweensOf([lift, photoA, photoB, tray, tray.children]);
        if (REDUCED) {
          gsap.to(photoB, { opacity: 0, duration: T(0.3), onComplete: () => gsap.set(photoB, { clipPath: "inset(0% 0% 0% 100%)", opacity: 1 }) });
          gsap.to(tray, { opacity: 0, duration: T(0.25), onComplete: () => gsap.set(tray, { yPercent: 100, y: 30, opacity: 1 }) });
          choose(-1);
          return;
        }
        gsap.to(lift, { y: 0, duration: T(0.5), ease: "power3.out", boxShadow: "0 0 0 1px rgba(29,26,23,.1), 0 18px 34px -26px rgba(29,26,23,.45)" });
        gsap.to(photoB, { clipPath: "inset(0% 100% 0% 0%)", duration: T(WIPE * 0.8), ease: "power3.inOut", onComplete: () => gsap.set(photoB, { clipPath: "inset(0% 0% 0% 100%)", scale: 1.06 }) });
        gsap.to(photoA, { scale: 1, xPercent: 0, duration: T(WIPE * 0.8), ease: "power3.inOut" });
        gsap.to(tray.children, { y: 6, opacity: 0, duration: T(0.2), ease: "power2.in" });
        gsap.to(tray, { yPercent: 100, y: 30, duration: T(0.42), delay: T(0.06), ease: "power3.in", onComplete: () => choose(-1, true) });
      }

      /* ---- la misura ---- */
      function placePill(i, instant) {
        if (i < 0) {
          gsap.to(pill, { opacity: 0, scale: 0.9, duration: instant ? 0 : T(0.2) });
          return;
        }
        const b = sizes[i];
        const to = { x: b.offsetLeft, width: b.offsetWidth, opacity: 1, scale: 1 };
        if (instant || REDUCED) gsap.set(pill, to);
        else if (gsap.getProperty(pill, "opacity") < 0.5) gsap.fromTo(pill, { x: b.offsetLeft, width: b.offsetWidth, opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: T(0.38), ease: OUT });
        else gsap.to(pill, { ...to, duration: T(0.5), ease: "back.out(1.4)" });
      }

      function choose(i, instant) {
        chosen = i;
        sizes.forEach((b, k) => b.setAttribute("aria-checked", String(k === i)));
        placePill(i, instant);
        if (i >= 0 && !REDUCED && !instant) gsap.fromTo(sizes[i], { scale: 0.94 }, { scale: 1, duration: T(0.45), ease: "back.out(2.4)" });
        if (i >= 0 && gsap.getProperty(faceHint, "opacity") > 0) {
          gsap.to(faceHint, { opacity: 0, y: -6, duration: T(0.2) });
          gsap.fromTo(faceIdle, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.3), ease: "power3.out" });
        }
      }

      /* ---- il carrello ---- */
      function nudge() {
        if (REDUCED) {
          gsap.to(faceIdle, { opacity: 0, duration: T(0.2) });
          gsap.to(faceHint, { opacity: 1, y: 0, duration: T(0.2) });
          return;
        }
        gsap.fromTo(sizesRow, { x: 0 }, { keyframes: { x: [0, -5, 4, -3, 2, 0] }, duration: T(0.48), ease: "none" });
        gsap.to(faceIdle, { opacity: 0, y: -6, duration: T(0.2) });
        gsap.fromTo(faceHint, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.3), ease: "power3.out" });
      }

      function setCount(n) {
        const was = count;
        count = n;
        bag.setAttribute("aria-label", "Bag, " + n + (n === 1 ? " item" : " items"));
        if (REDUCED) {
          gsap.set(digits, { yPercent: -10 * Math.min(9, n) });
          gsap.to(countEl, { scale: n > 0 ? 1 : 0, duration: 0 });
          gsap.fromTo(countEl, { opacity: 0 }, { opacity: 1, duration: T(0.3) });
          return;
        }
        if (n > 0 && was === 0) gsap.fromTo(countEl, { scale: 0 }, { scale: 1, duration: T(0.5), ease: "back.out(2.6)" });
        if (n === 0) gsap.to(countEl, { scale: 0, duration: T(0.3), ease: "power2.in" });
        gsap.to(digits, { yPercent: -10 * Math.min(9, n), duration: T(0.55), ease: "back.out(1.5)" });
      }

      function flyToBag(done) {
        if (REDUCED) { done(); return; }
        const from = card.querySelector("[data-media]").getBoundingClientRect();
        const to = bagIcon.getBoundingClientRect();
        const fly = document.createElement("div");
        fly.className = "fly";
        const im = document.createElement("img");
        im.src = imgB.currentSrc || imgB.src;
        im.alt = "";
        fly.appendChild(im);
        document.body.appendChild(fly);
        const size = 46;
        const x0 = from.left + from.width / 2 - size / 2;
        const y0 = from.top + from.height * 0.42 - size / 2;
        const x1 = to.left + to.width / 2 - size / 2;
        const y1 = to.top + to.height / 2 - size / 2;
        const cx = (x0 + x1) / 2;
        const cy = Math.min(y0, y1) - ARC;
        const p = { t: 0 };
        gsap.set(fly, { x: x0, y: y0, scale: 0.6, opacity: 0, rotation: 0 });
        gsap.to(fly, { scale: 1, opacity: 1, duration: T(0.22), ease: "back.out(2)" });
        gsap.to(p, {
          t: 1, duration: T(FLY), delay: T(0.12), ease: "power2.inOut",
          onUpdate() {
            const t = p.t, u = 1 - t;
            const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
            gsap.set(fly, { x, y, scale: 1 - 0.62 * t, rotation: -10 * Math.sin(t * Math.PI) });
          },
          onComplete() {
            gsap.to(fly, { opacity: 0, scale: 0.2, duration: T(0.16), onComplete: () => fly.remove() });
            gsap.fromTo(bagIcon, { scale: 1, y: 0 }, { keyframes: { scale: [1, 1.22, 0.94, 1.03, 1], y: [0, 2, -2, 0.6, 0] }, duration: T(0.6), ease: "none", transformOrigin: "50% 50%" });
            done();
          }
        });
      }

      function addToCart() {
        if (busy || !open) return;
        if (chosen < 0) { nudge(); return; }
        busy = true;
        const w = add.offsetWidth;
        const h = add.offsetHeight;
        const tl = gsap.timeline({ onComplete: () => { busy = false; } });
        if (REDUCED) {
          tl.to(faceIdle, { opacity: 0, duration: T(0.2) })
            .add(() => setCount(count + 1))
            .to(faceDone, { opacity: 1, duration: T(0.25) })
            .set(check, { strokeDashoffset: 0 })
            .to(faceDone, { opacity: 0, duration: T(0.25) }, "+=" + T(1.2))
            .to(faceIdle, { opacity: 1, duration: T(0.25) });
          return;
        }
        const r0 = T(0.28);
        const r1 = r0 + T(SPIN);
        tl.to(add, { scale: 0.95, duration: T(0.1), ease: "power2.out" })
          .addLabel("shrink")
          .to(add, { scale: 1, duration: T(0.4), ease: "back.out(3)" }, "shrink")
          .to(faceIdle, { opacity: 0, y: -6, duration: T(0.16) }, "shrink")
          .to(add, { width: h, duration: T(0.42), ease: "power3.inOut" }, "shrink")
          .fromTo(faceRing, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: T(0.22), ease: "back.out(2)" }, "shrink+=" + r0)
          .fromTo(ring, { rotation: 0 }, { rotation: 360 * Math.max(1, Math.round(SPIN / 0.6)), duration: T(SPIN), ease: "none" }, "shrink+=" + r0)
          .add(() => flyToBag(() => setCount(count + 1)), "shrink+=" + (r0 + T(0.1)))
          .to(faceRing, { opacity: 0, scale: 0.6, duration: T(0.18) }, "shrink+=" + (r1 - T(0.05)))
          .to(add, { width: w, duration: T(0.5), ease: "back.out(1.3)" }, "shrink+=" + (r1 + T(0.08)))
          .fromTo(faceDone, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.3), ease: "power3.out" }, "<" + T(0.12))
          .fromTo(check, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: T(0.35), ease: "power2.out" }, "<" + T(0.08))
          .set(add, { clearProps: "width" }, "+=" + T(1.3))
          .to(faceDone, { opacity: 0, y: -6, duration: T(0.22) })
          .set(faceRing, { scale: 1 })
          .fromTo(faceIdle, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: T(0.3), ease: "power3.out" });
      }

      /* ---- il giro da solo ---- */
      function startAuto() {
        if (auto) auto.kill();
        auto = gsap.timeline({ repeat: -1, repeatDelay: T(0.6) });
        auto.call(() => { if (count > 0) setCount(0); }, null, 0)
          .call(openCard, null, T(0.7))
          .call(() => addToCart(), null, T(2.1))
          .call(() => choose(1), null, T(3.0))
          .call(() => addToCart(), null, T(3.9))
          .call(closeCard, null, T(8.4))
          .to({}, { duration: T(0.9) });
      }

      function stopAuto() {
        if (auto) { auto.kill(); auto = null; }
        if (idle) { idle.kill(); idle = null; }
      }

      function takeOver() {
        stopAuto();
        idle = gsap.delayedCall(6, () => { if (!busy) closeCard(); idle = gsap.delayedCall(1.4, startAuto); });
      }

      /* ---- il puntatore vero ---- */
      if (HOVER) {
        card.addEventListener("pointerenter", (e) => { if (e.isTrusted === false) return; stopAuto(); openCard(); });
        card.addEventListener("pointerleave", (e) => { if (e.isTrusted === false) return; closeCard(); takeOver(); });
      } else {
        card.addEventListener("click", (e) => {
          if (e.target.closest("[data-tray]")) return;
          takeOver();
          open ? closeCard() : openCard();
        });
      }
      card.addEventListener("focusin", () => { stopAuto(); openCard(); });
      card.addEventListener("focusout", (e) => { if (!card.contains(e.relatedTarget)) { closeCard(); takeOver(); } });
      sizes.forEach((b, i) => b.addEventListener("click", (e) => { e.stopPropagation(); takeOver(); choose(i); }));
      add.addEventListener("click", (e) => { e.stopPropagation(); takeOver(); addToCart(); });
      add.addEventListener("pointerdown", () => { if (!busy && !REDUCED) gsap.to(add, { scale: 0.96, duration: T(0.12) }); });
      add.addEventListener("pointerup", () => { if (!busy && !REDUCED) gsap.to(add, { scale: 1, duration: T(0.4), ease: "back.out(3)" }); });

      addPageListener(window, "resize", () => { if (chosen >= 0) placePill(chosen, true); });

      startAuto();
    })();

    return () => {
      cleanups.forEach((undo) => undo());
      container.current.innerHTML = initialMarkup;
    };
  }, { scope: container });

  return (
    <div ref={container} style={{ display: 'contents' }}>
      <main className="stage" data-stage="">
        <header className="shop" data-shop="">
          <p className="shop__name">
            Aldern{' '}
            <span>Goods</span>
          </p>
          <button className="bag" type="button" data-bag="" aria-label="Bag, 0 items">
            <span className="bag__icon" data-bag-icon="">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M5.2 8.5h13.6l-1 11.2a1.6 1.6 0 0 1-1.6 1.5H7.8a1.6 1.6 0 0 1-1.6-1.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            {' '}
            <span className="bag__label">Bag</span>
            {' '}
            <span className="bag__count" data-count="" aria-hidden="true">
              <span className="bag__digits" data-digits="">
                <span>0</span>
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
                <span>6</span>
                <span>7</span>
                <span>8</span>
                <span>9</span>
              </span>
            </span>
          </button>
        </header>
        <article className="card" data-card="" tabIndex="0" aria-label="Mercer Satchel, full-grain leather, 248 dollars">
          <div className="card__lift" data-lift="">
            <div className="card__media" data-media="">
              <div className="photo photo--a" data-photo-a="">
                <img src="indossata.webp" width="960" height="613" alt="The tan leather satchel on a bench beside someone typing on a laptop" data-img-a="" />
              </div>
              <div className="photo photo--b" data-photo-b="">
                <img src="cartella.webp" width="1024" height="654" alt="The same tan satchel carried by its strap" data-img-b="" />
              </div>
              <span className="tag" data-tag="">New</span>
              <div className="tray" data-tray="">
                <div className="sizes" data-sizes="" role="radiogroup" aria-label="Laptop size">
                  <span className="sizes__pill" data-pill="" aria-hidden="true" />
                  {' '}
                  <button className="size" type="button" role="radio" aria-checked="false" data-size="">13″</button>
                  {' '}
                  <button className="size" type="button" role="radio" aria-checked="false" data-size="">14″</button>
                  {' '}
                  <button className="size" type="button" role="radio" aria-checked="false" data-size="">16″</button>
                </div>
                <button className="add" type="button" data-add="">
                  <span className="add__face add__face--idle" data-face-idle="">Add to cart</span>
                  {' '}
                  <span className="add__face add__face--hint" data-face-hint="">Pick a size</span>
                  {' '}
                  <span className="add__face add__face--done" data-face-done="">
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path data-check="" d="M3.2 8.4l3 3 6.6-6.8" pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Added
                  </span>
                  {' '}
                  <span className="add__face add__face--ring" data-face-ring="" aria-hidden="true">
                    <svg className="ring" data-ring="" viewBox="0 0 20 20" width="18" height="18">
                      <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                      <path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
            <div className="card__info">
              <div className="card__row">
                <h1 className="card__title" data-title="">Mercer Satchel</h1>
                <p className="card__price" data-price="">$248</p>
              </div>
              <div className="card__row card__row--sub">
                <p className="card__sub">Full-grain leather</p>
                <p className="swatches" aria-label="3 colours, Tan selected">
                  <span className="swatch swatch--on" style={{ '--c': '#c27a44' }} />
                  {' '}
                  <span className="swatch" style={{ '--c': '#2b2622' }} />
                  {' '}
                  <span className="swatch" style={{ '--c': '#6f6a45' }} />
                </p>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
