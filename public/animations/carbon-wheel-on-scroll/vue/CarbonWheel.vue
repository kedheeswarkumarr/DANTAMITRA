<!--
  "Carbon wheel" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* Carbon wheel, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap lenis three @fontsource-variable/hanken-grotesk
   Call dispose() on the Three.js renderer when the component goes away.
   Call destroy() on the Lenis instance when the component goes away. */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import '@fontsource-variable/hanken-grotesk';

gsap.registerPlugin(ScrollTrigger);

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const pageFontsLoad = (...args) => new Promise((resolve, reject) => document.fonts.load(...args).then((v) => mounted && resolve(v), (e) => mounted && reject(e)));
    const addTicker = (callback, ...args) => { gsap.ticker.add(callback, ...args); cleanups.push(() => gsap.ticker.remove(callback)); };

    /* The carbon wheel on scroll
       A made-up maker of handmade carbon wheels, RAGGIO. One bicycle wheel drawn in 3D with Three.js: a deep carbon rim
       with a 2x2 twill weave under a clear coat, the brand on its flank, twenty-four bladed spokes with their heads and
       nipples, a black anodised hub with flanges, a polished axle and a bearing seal that turns a little faster than the
       wheel, and a valve. The stage sticks while you scroll: the wheel passes through five poses, the camera moves in to
       the hub and to the rim, the studio around it turns so the reflections slide over the clear coat, and at a fifth of
       the way the background turns from black to silver. The wheel always floats a hair up and down. */


    /* ---- valori da cambiare ---- */
    const BRAND = 'RAGGIO';       /* the brand on the rim and in the last words */
    const SPOKES = 24;            /* how many spokes the wheel has */
    const SPIN = 1;               /* how far the wheel rolls while you scroll (1 = three quarters of a turn) */
    const FLOAT = 1;              /* how much the wheel floats up and down (1 = as on the original, a hair) */
    const REFLECTIONS = 1;        /* how far the studio turns around the wheel, so the reflections slide */
    const GLOSS = 1;              /* how glossy the clear coat on the carbon is */
    const SILVER_AT = 0.19;       /* where the background turns from black to silver (0 to 1 of the scroll) */

    const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAU = Math.PI * 2;
    const palco = container.value.querySelector('[data-palco]');
    const vista = container.value.querySelector('[data-vista]');
    const tela = container.value.querySelector('[data-tela]');
    const mirino = container.value.querySelector('[data-mirino]');
    const indice = container.value.querySelector('[data-indice]');
    const pieno = container.value.querySelector('[data-pieno]');
    const voci = [...indice.querySelectorAll('li')];
    const capitoli = [...container.value.querySelectorAll('[data-capitolo]')];
    const nota = container.value.querySelector('[data-nota]');
    container.value.querySelector('[data-marchio]').textContent = BRAND;

    /* the flat wheel for browsers without WebGL */
    {
      const NS = 'http://www.w3.org/2000/svg';
      const g = container.value.querySelector('[data-ripiego-raggi]');
      for (let i = 0; i < SPOKES; i++) {
        const a = (i / SPOKES) * TAU;
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', (Math.cos(a) * 8).toFixed(2));
        l.setAttribute('y1', (Math.sin(a) * 8).toFixed(2));
        l.setAttribute('x2', (Math.cos(a) * 86).toFixed(2));
        l.setAttribute('y2', (Math.sin(a) * 86).toFixed(2));
        g.append(l);
      }
    }

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
    } catch (e) {
      renderer = null;
    }

    /* the colours come from :root */
    const css = (nome, ripiego) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || ripiego;

    /* ---------------------------------------------------------------- the story, the index and the background */
    const stato = { p: 0, l: 0 };
    let capitoloOra = -1;
    function capitolo(i) {
      if (i === capitoloOra) return;
      const prima = capitoli[capitoloOra];
      capitoloOra = i;
      voci.forEach((v, k) => v.classList.toggle('ora', k === i));
      if (prima) gsap.to(prima, { opacity: 0, y: RIDOTTO ? 0 : -10, duration: 0.35, ease: 'power2.in', overwrite: true });
      gsap.fromTo(capitoli[i], { opacity: 0, y: RIDOTTO ? 0 : 14 },
        { opacity: 1, y: 0, duration: 0.8, delay: prima ? 0.3 : 0.9, ease: 'power3.out', overwrite: true });
    }

    let argento = false;
    function tema(acceso) {
      if (acceso === argento) return;
      argento = acceso;
      gsap.to(stato, { l: acceso ? 1 : 0, duration: 1.1, ease: 'power2.inOut', overwrite: true,
        onUpdate: () => palco.style.setProperty('--l', stato.l.toFixed(4)) });
    }

    gsap.registerPlugin(ScrollTrigger);
    if (!RIDOTTO && typeof Lenis !== 'undefined') {
      const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
      lenis.on('scroll', ScrollTrigger.update);
      addTicker((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    /* the five stops share the scroll: a short pause on each, then a move to the next */
    const SOSTA = 0.35;
    const PASSO = 1;
    const LUNGO = 5 * SOSTA + 4 * PASSO;
    const inizioPasso = (i) => (SOSTA * (i + 1) + PASSO * i) / LUNGO;
    function capitoloDi(p) {
      for (let i = 0; i < 4; i++) if (p < inizioPasso(i) + (PASSO * 0.5) / LUNGO) return i;
      return 4;
    }

    ScrollTrigger.create({
      trigger: vista,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (st) => {
        const p = st.progress;
        capitolo(capitoloDi(p));
        tema(p >= SILVER_AT);
        pieno.style.transform = `scaleY(${p.toFixed(4)})`;
        nota.style.visibility = p > 0.04 ? 'hidden' : 'visible';
      },
    });
    capitolo(0);
    gsap.to(indice, { opacity: 1, duration: 1.2, delay: 1.2, ease: 'power1.out' });
    gsap.to(nota, { opacity: 0.55, duration: 0.8, delay: 1.8 });

    if (!renderer) {
      document.documentElement.classList.add('senza-webgl');
    } else {
      ruota();
    }

    function ruota() {
      /* as on the original: at most 1.5 pixels per point, and down to 1 if the frames get slow */
      let densita = Math.min(devicePixelRatio, 1.5);
      renderer.setPixelRatio(densita);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;

      const scena = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
      scena.environmentIntensity = 1;

      /* the lens of the original: a long, narrow field of view, so the wheel looks flat and precise */
      const camera = new THREE.PerspectiveCamera(22.895, 1, 0.05, 50);
      const chiave = new THREE.DirectionalLight(0xffffff, 1.2);
      chiave.position.set(-3, 4, 5);
      scena.add(chiave);
      const taglio = new THREE.DirectionalLight(0xdfe6ff, 0.9);
      taglio.position.set(4, -1, -2);
      scena.add(taglio);

      /* ---------------------------------------------------------------- textures painted in a canvas */
      function tela2d(w, h, disegna) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        disegna(c.getContext('2d'), w, h);
        return c;
      }
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      /* the 2x2 twill: tows of carbon going over two and under two, each one with a soft sheen across its fibres */
      const CELLE = 8;
      const twill = (colore) => tela2d(512, 512, (g, w) => {
        const s = w / CELLE;
        for (let i = 0; i < CELLE; i++) {
          for (let j = 0; j < CELLE; j++) {
            const orizz = (i + j) % 4 < 2;
            const x = i * s;
            const y = j * s;
            const gr = orizz ? g.createLinearGradient(x, y, x, y + s) : g.createLinearGradient(x, y, x + s, y);
            const [a, b, c2] = colore ? (orizz ? ['#060607', '#1a1a1d', '#070708'] : ['#050505', '#121214', '#050506'])
              : (orizz ? ['#9a9a9a', '#5a5a5a', '#9a9a9a'] : ['#b0b0b0', '#707070', '#b0b0b0']);
            gr.addColorStop(0, a);
            gr.addColorStop(0.5, b);
            gr.addColorStop(1, c2);
            g.fillStyle = gr;
            g.fillRect(x, y, s, s);
            /* the fibres: fine lines along the tow */
            g.strokeStyle = colore ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.12)';
            g.lineWidth = 1;
            for (let k = 3; k < s; k += 4) {
              g.beginPath();
              if (orizz) { g.moveTo(x, y + k); g.lineTo(x + s, y + k); } else { g.moveTo(x + k, y); g.lineTo(x + k, y + s); }
              g.stroke();
            }
            /* the gap between two tows */
            g.fillStyle = colore ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.5)';
            if (orizz) g.fillRect(x, y, s, 1.5); else g.fillRect(x, y, 1.5, s);
          }
        }
      });
      const trama = new THREE.CanvasTexture(twill(true));
      trama.colorSpace = THREE.SRGBColorSpace;
      const ruvido = new THREE.CanvasTexture(twill(false));
      [trama, ruvido].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(52, 3);
        t.anisotropy = maxAniso;
      });

      /* the brand on the flank: twice around the rim, with the small print after it */
      const scritta = new THREE.CanvasTexture(tela2d(4096, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const metti = (x0) => {
          g.fillStyle = 'rgba(232,232,234,0.92)';
          g.font = '600 74px "Hanken Grotesk Variable", system-ui, sans-serif';
          g.textBaseline = 'middle';
          const marchio = BRAND.toUpperCase().split('').join(String.fromCharCode(8202));
          g.fillText(marchio, x0, h * 0.54);
          const lm = g.measureText(marchio).width;
          g.fillStyle = 'rgba(232,232,234,0.55)';
          g.font = '500 24px "Hanken Grotesk Variable", system-ui, sans-serif';
          g.fillText('C50  CARBON CLINCHER  HANDMADE', x0 + lm + 40, h * 0.56);
          g.fillRect(x0 + lm + 14, h * 0.3, 2, h * 0.5);
        };
        metti(w * 0.08);
        metti(w * 0.58);
      }));
      scritta.colorSpace = THREE.SRGBColorSpace;
      scritta.anisotropy = maxAniso;
      /* the lathe runs the profile from the nose outwards: the canvas is turned over so the letters stand on the nose */
      scritta.wrapT = THREE.RepeatWrapping;
      scritta.repeat.y = -1;
      scritta.offset.y = 1;

      /* the knurled ring of the bearing seal: fine marks that make its turning visible */
      const zigrino = new THREE.CanvasTexture(tela2d(512, 16, (g, w, h) => {
        g.fillStyle = '#2b2b2e';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#6d6d72';
        for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, h);
        g.fillStyle = '#b8b8bd';
        g.fillRect(0, 0, 40, h);
      }));
      zigrino.colorSpace = THREE.SRGBColorSpace;
      zigrino.wrapS = THREE.RepeatWrapping;

      /* ---------------------------------------------------------------- materials */
      const carbonio = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, map: trama, roughnessMap: ruvido, roughness: 0.55, metalness: 0,
        clearcoat: 1, clearcoatRoughness: 0.05 + (1 - GLOSS) * 0.4, envMapIntensity: 0.75,
        bumpMap: ruvido, bumpScale: 0.6,
      });
      const carbonioOpaco = new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.34, metalness: 0.1 });
      const anodizzato = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, metalness: 1, roughness: 0.3 });
      const lucido = new THREE.MeshStandardMaterial({ color: 0x9a9ca2, metalness: 1, roughness: 0.22 });
      const spazzolato = new THREE.MeshStandardMaterial({ color: 0x5c5e63, metalness: 1, roughness: 0.38 });
      const anello = new THREE.MeshStandardMaterial({ map: zigrino, metalness: 0.9, roughness: 0.3 });
      const decalco = new THREE.MeshPhysicalMaterial({
        map: scritta, transparent: true, roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
        depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });

      /* ---------------------------------------------------------------- the wheel: radius 1, axis along z */
      const supporto = new THREE.Group(); /* the floating */
      const assetto = new THREE.Group();  /* the pose */
      const gira = new THREE.Group();     /* what turns with the wheel */
      assetto.rotation.order = 'YXZ';
      scena.add(supporto);
      supporto.add(assetto);
      assetto.add(gira);

      /* a profile turned around the axis: points are [radius, distance along the axis] */
      const torni = (punti, seg = 256) => {
        const g = new THREE.LatheGeometry(punti.map(([r, z]) => new THREE.Vector2(r, z)), seg);
        g.rotateX(Math.PI / 2);
        return g;
      };

      /* the rim: a tyre bed with its hooks, a wide shoulder, then the flanks tapering to a round nose */
      const R_NASO = 0.842;
      const fianco = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const r = 0.952 - t * (0.952 - R_NASO - 0.012);
        const z = 0.05 * Math.pow(1 - t, 0.62) + 0.016 * t;
        fianco.push([r, z]);
      }
      const naso = [];
      for (let k = 1; k < 12; k++) {
        const a = (k / 12) * Math.PI;
        naso.push([R_NASO + 0.012 - Math.sin(a) * 0.012, Math.cos(a) * 0.016]);
      }
      const profilo = [
        [0.968, -0.034], [0.99, -0.036], [0.996, -0.041], [0.985, -0.047], [0.968, -0.0505],
        ...fianco.map(([r, z]) => [r, -z]).slice(1),
        ...naso.reverse().map(([r, z]) => [r, z]),
        ...fianco.slice().reverse().slice(0, -1).map(([r, z]) => [r, z]),
        [0.968, 0.0505], [0.985, 0.047], [0.996, 0.041], [0.99, 0.036], [0.968, 0.034],
        [0.962, 0.0], [0.968, -0.034],
      ];
      /* the lathe wants the profile one way round: from the front flank to the back one */
      const cerchio = new THREE.Mesh(torni(profilo.slice().reverse()), carbonio);
      gira.add(cerchio);

      /* the brand: a thin skin on the front flank */
      const pelle = torni(fianco.map(([r, z]) => [r, z + 0.0015]).reverse(), 256);
      const marchio = new THREE.Mesh(pelle, decalco);
      marchio.renderOrder = 2;
      gira.add(marchio);
      const marchioDietro = new THREE.Mesh(torni(fianco.map(([r, z]) => [r, -z - 0.0015]), 256), decalco);
      marchioDietro.renderOrder = 2;
      gira.add(marchioDietro);

      /* the hub shell with its two flanges */
      const mozzoProfilo = [
        [0.03, 0.118], [0.035, 0.112], [0.036, 0.086], [0.088, 0.082], [0.094, 0.076], [0.092, 0.068],
        [0.05, 0.063], [0.04, 0.045], [0.036, 0.0], [0.04, -0.045], [0.05, -0.063], [0.092, -0.068],
        [0.094, -0.076], [0.088, -0.082], [0.036, -0.086], [0.035, -0.112], [0.03, -0.118],
      ];
      gira.add(new THREE.Mesh(torni(mozzoProfilo, 96), anodizzato));

      /* the bearing seals: they turn a little faster than the wheel */
      const tenute = new THREE.Group();
      [1, -1].forEach((s) => {
        const m = new THREE.Mesh(torni([[0.022, s * 0.12], [0.03, s * 0.12], [0.03, s * 0.124], [0.022, s * 0.124]], 64), anello);
        tenute.add(m);
      });
      assetto.add(tenute);

      /* the axle and its end caps: they stand still while the wheel turns */
      const fermo = new THREE.Group();
      fermo.add(new THREE.Mesh(torni([[0.0, 0.14], [0.014, 0.14], [0.018, 0.137], [0.019, 0.126], [0.024, 0.124],
        [0.024, -0.124], [0.019, -0.126], [0.018, -0.137], [0.014, -0.14], [0.0, -0.14]].reverse(), 48), anodizzato));
      /* a thin polished ring where the end cap meets the seal, and the bore of the axle */
      [1, -1].forEach((s) => {
        fermo.add(new THREE.Mesh(torni([[0.0195, s * 0.1255], [0.0245, s * 0.1255], [0.0245, s * 0.1275], [0.0195, s * 0.1275]], 48), lucido));
        const foro = new THREE.Mesh(new THREE.CircleGeometry(0.0075, 32), new THREE.MeshBasicMaterial({ color: 0x050505 }));
        foro.position.z = s * 0.1404;
        if (s < 0) foro.rotation.y = Math.PI;
        fermo.add(foro);
      });
      assetto.add(fermo);

      /* the spokes: flat blades from the flanges to the rim, alternating sides, with heads and nipples */
      const lama = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
      const raggi = new THREE.InstancedMesh(lama, carbonioOpaco, SPOKES);
      const teste = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.008, 12), anodizzato, SPOKES);
      const nippli = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0048, 0.0058, 0.026, 12), anodizzato, SPOKES);
      const M = new THREE.Matrix4();
      const asseX = new THREE.Vector3();
      const asseY = new THREE.Vector3();
      const asseZ = new THREE.Vector3();
      for (let i = 0; i < SPOKES; i++) {
        const a = (i / SPOKES) * TAU;
        const lato = i % 2 ? 1 : -1;
        const ah = a + lato * 0.06;
        const mozzo = new THREE.Vector3(Math.cos(ah) * 0.084, Math.sin(ah) * 0.084, lato * 0.075);
        const rim = new THREE.Vector3(Math.cos(a) * (R_NASO + 0.004), Math.sin(a) * (R_NASO + 0.004), lato * 0.004);
        const d = rim.clone().sub(mozzo);
        const L = d.length();
        asseY.copy(d).normalize();
        asseX.set(-Math.sin(a), Math.cos(a), 0);
        asseX.sub(asseY.clone().multiplyScalar(asseX.dot(asseY))).normalize();
        asseZ.crossVectors(asseX, asseY);
        const centro = mozzo.clone().add(rim).multiplyScalar(0.5);
        M.makeBasis(asseX.clone().multiplyScalar(0.0092), asseY.clone().multiplyScalar(L), asseZ.clone().multiplyScalar(0.0034));
        M.setPosition(centro);
        raggi.setMatrixAt(i, M);
        M.makeBasis(asseX, asseY, asseZ);
        M.setPosition(mozzo.clone().addScaledVector(asseY, -0.002));
        teste.setMatrixAt(i, M);
        M.setPosition(rim.clone().addScaledVector(asseY, -0.01));
        nippli.setMatrixAt(i, M);
      }
      gira.add(raggi, teste, nippli);

      /* the valve, between two spokes, with its lock nut */
      const valvola = new THREE.Group();
      const av = (0.5 / SPOKES) * TAU;
      valvola.rotation.z = av - Math.PI / 2;
      const stelo = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.07, 16), spazzolato);
      stelo.position.y = R_NASO - 0.03;
      const dado = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 6), spazzolato);
      dado.position.y = R_NASO - 0.002;
      const punta = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.02, 12), lucido);
      punta.position.y = R_NASO - 0.073;
      valvola.add(stelo, dado, punta);
      gira.add(valvola);

      /* ---------------------------------------------------------------- the five poses (and the one before the entrance) */
      const gradi = (g) => (g / 360) * TAU;
      /* rx, ry: the wheel; k: how near the camera is (1 = the whole wheel in the frame); ty: what the camera looks at,
         in the wheel's height; ex, ey, ei: the studio turning around and its strength (the original's values) */
      const POSE = [
        { rx: 0.16, ry: -0.58, k: 1.12, tx: 0, ty: 0, ex: 49, ey: 6.5, ei: 1 },
        { rx: -0.1, ry: -1.12, k: 0.98, tx: 0, ty: 0.12, ex: -100, ey: -148, ei: 1 },
        { rx: 0.12, ry: -0.5, k: 0.7, tx: 0.02, ty: 0.02, ex: -74, ey: -154, ei: 1 },
        { rx: 0.06, ry: -1.4, k: 0.68, tx: 0, ty: 0.7, ex: -80, ey: -141, ei: 1.5 },
        { rx: 0.1, ry: -0.04, k: 1.16, tx: 0, ty: 0, ex: -100, ey: -168, ei: 1.5 },
      ];
      const PRIMA = { rx: 0.5, ry: -1.75, k: 1.6, tx: 0, ty: -0.1, ex: 20, ey: 40, ei: 0.6 };
      const posa = { ...(RIDOTTO ? POSE[0] : PRIMA), rot: RIDOTTO ? 0 : -0.9 };

      if (RIDOTTO) {
        gsap.set(tela, { opacity: 1 });
      } else {
        /* the entrance: the wheel appears after half a second and reaches its first pose in three seconds */
        const entrata = gsap.to(posa, { ...POSE[0], rot: 0, duration: 3, delay: 0.5, ease: 'power1.out', paused: true });
        stato.entra = () => {
          gsap.to(tela, { opacity: 1, duration: 0.25, delay: 0.5, ease: 'none' });
          entrata.restart(true);
        };
        /* the scroll drives the poses with a short lag, as on the original (scrub 0.5) */
        const tl = gsap.timeline({ paused: true });
        for (let i = 0; i < 4; i++) {
          tl.fromTo(posa, { ...POSE[i] }, { ...POSE[i + 1], duration: PASSO, ease: i === 0 ? 'power1.out' : 'power1.inOut', immediateRender: false },
            SOSTA * (i + 1) + PASSO * i);
        }
        tl.to({}, { duration: SOSTA }, LUNGO - SOSTA);
        const avanti = { t: 0 };
        ScrollTrigger.create({
          trigger: vista, start: 'top top', end: 'bottom bottom',
          onUpdate: (st) => {
            if (entrata.isActive() && st.progress > 0.01) entrata.progress(1);
            gsap.to(avanti, { t: st.progress, duration: 0.5, ease: 'power1.out', overwrite: true,
              onUpdate: () => { if (!entrata.isActive()) tl.progress(avanti.t); } });
          },
        });
        stato.avanti = avanti;
      }

      /* ---------------------------------------------------------------- layout: the camera keeps the wheel inside the stage */
      let W = 1;
      let H = 1;
      let stretto = false;
      function misura() {
        W = palco.clientWidth;
        H = palco.clientHeight;
        stretto = W <= 720;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        /* on wide screens the wheel sits on the right of the words, on the phone above them */
        if (stretto) camera.setViewOffset(W, H, 0, H * 0.12, W, H);
        else camera.setViewOffset(W, H, -W * 0.12, H * 0.02, W, H);
        camera.updateProjectionMatrix();
      }
      misura();
      addPageListener(window, 'resize', misura);
      function distanza() {
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const alto = stretto ? 0.64 : 0.78;
        const largo = stretto ? 0.9 : 0.56;
        return 1 / Math.min(t * alto, t * camera.aspect * largo);
      }

      /* ---------------------------------------------------------------- every frame */
      const guarda = new THREE.Vector3();
      const centroMozzo = new THREE.Vector3();
      let giro = 0;
      const mira = { v: 0 };
      const lento = { t: 0, n: 0, cattivi: 0 };
      let tPrima = 0;
      function fotogramma() {
        const t = gsap.ticker.time;
        const dt = Math.min(0.05, Math.max(0, t - tPrima));
        tPrima = t;
        const p = stato.avanti ? stato.avanti.t : 0;

        /* the float of the original: a slow sine, a hair up and down */
        supporto.position.y = RIDOTTO ? 0 : Math.sin((t / 4) * 3.38) * 0.014 * FLOAT;
        supporto.rotation.z = RIDOTTO ? 0 : Math.sin((t / 4) * 3.38 * 0.7 + 1) * 0.004 * FLOAT;

        assetto.rotation.set(posa.rx, posa.ry, 0);
        /* the wheel rolls forward with the scroll, and drifts on its own very slowly */
        if (!RIDOTTO) giro += dt * 0.05;
        const angolo = -(p * 0.75 * TAU * SPIN) - giro + posa.rot;
        gira.rotation.z = angolo;
        tenute.rotation.z = angolo * 1.18;

        /* the studio turns around the wheel: the reflections slide over the clear coat */
        scena.environmentRotation.set(gradi(posa.ex) * REFLECTIONS, gradi(posa.ey) * REFLECTIONS, 0);
        scena.environmentIntensity = posa.ei;

        /* the camera looks at a point of the wheel (the hub, the top of the rim) from the distance of the pose */
        guarda.set(posa.tx, stretto ? posa.ty * 0.3 : posa.ty, 0);
        assetto.updateMatrixWorld();
        assetto.localToWorld(guarda);
        /* on the phone the near poses stay a little farther, so the wheel never runs under the words */
        const k = stretto ? Math.max(posa.k, 1.04) : posa.k;
        camera.position.set(guarda.x, guarda.y, guarda.z + distanza() * k);
        camera.lookAt(guarda);

        renderer.render(scena, camera);

        /* a small performance watch: four slow seconds in a row and the wheel is drawn with fewer pixels */
        if (densita > 1 && dt > 0) {
          lento.t += dt;
          lento.n += 1;
          if (lento.t > 1) {
            lento.cattivi = lento.n / lento.t < 40 ? lento.cattivi + 1 : 0;
            lento.t = 0;
            lento.n = 0;
            if (lento.cattivi >= 4) {
              densita = 1;
              renderer.setPixelRatio(1);
              misura();
            }
          }
        }

        /* the crosshair on the front of the hub, visible when the whole wheel or the hub is in view */
        centroMozzo.set(0, 0, 0.155);
        assetto.localToWorld(centroMozzo);
        centroMozzo.project(camera);
        const x = (centroMozzo.x * 0.5 + 0.5) * W;
        const y = (-centroMozzo.y * 0.5 + 0.5) * H;
        /* it shows on the poses that look at the hub, and fades away on the rim */
        const vis = Math.min(1, Math.max(0, (0.4 - Math.abs(posa.ty)) / 0.2)) * (t > 3.2 ? 1 : 0);
        mirino.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        mira.v += (vis - mira.v) * Math.min(1, dt * 4);
        mirino.style.opacity = mira.v.toFixed(3);
      }
      /* the shaders are compiled first, without blocking the page; then the wheel appears and starts its entrance */
      const parti = () => {
        addTicker(fotogramma);
        if (stato.entra) stato.entra();
      };
      if (renderer.compileAsync) renderer.compileAsync(scena, camera).then(parti, parti);
      else parti();

      /* the brand on the rim is painted again once the font is ready */
      pageFontsLoad('600 74px "Hanken Grotesk Variable"').then(() => {
        const c = scritta.image;
        const g = c.getContext('2d');
        g.clearRect(0, 0, c.width, c.height);
        const metti = (x0) => {
          g.fillStyle = 'rgba(232,232,234,0.92)';
          g.font = '600 74px "Hanken Grotesk Variable", system-ui, sans-serif';
          g.textBaseline = 'middle';
          const marchio = BRAND.toUpperCase().split('').join(String.fromCharCode(8202));
          g.fillText(marchio, x0, c.height * 0.54);
          const lm = g.measureText(marchio).width;
          g.fillStyle = 'rgba(232,232,234,0.55)';
          g.font = '500 24px "Hanken Grotesk Variable", system-ui, sans-serif';
          g.fillText('C50  CARBON CLINCHER  HANDMADE', x0 + lm + 40, c.height * 0.56);
          g.fillRect(x0 + lm + 14, c.height * 0.3, 2, c.height * 0.5);
        };
        metti(c.width * 0.08);
        metti(c.width * 0.58);
        scritta.needsUpdate = true;
      }).catch(() => {});
    }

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
    <main>
      <section class="vista" data-vista>
        <div class="palco" data-palco>
          <canvas class="tela" data-tela role="img" aria-label="A carbon bicycle wheel turning in 3D as you scroll"></canvas>

          <svg class="ripiego" data-ripiego viewBox="-110 -110 220 220" aria-hidden="true">
            <circle r="100" class="ripiego-cerchio"/>
            <circle r="86" class="ripiego-interno"/>
            <g class="ripiego-raggi" data-ripiego-raggi></g>
            <circle r="9" class="ripiego-mozzo"/>
          </svg>

          <svg class="mirino" data-mirino viewBox="0 0 56 56" aria-hidden="true">
            <path d="M28 0v18M28 38v18M0 28h18M38 28h18"/>
          </svg>

          <nav class="indice" data-indice aria-hidden="true">
            <span class="indice-linea"><span class="indice-pieno" data-pieno></span></span>
            <ol>
              <li>Philosophy</li>
              <li>Craft</li>
              <li>Hub</li>
              <li>Rim</li>
              <li>Ride</li>
            </ol>
          </nav>

          <div class="racconto">
            <div class="capitolo" data-capitolo>
              <p class="occhiello">Philosophy</p>
              <h1 class="titolo">Lighter is a decision.</h1>
              <p class="riga">Every gram we leave out is one you never carry uphill.</p>
            </div>
            <div class="capitolo" data-capitolo>
              <p class="occhiello">Craft</p>
              <h2 class="titolo">Laid up one ply at a time.</h2>
              <p class="riga">Each rim is wrapped by hand, then cured in a single piece.</p>
            </div>
            <div class="capitolo" data-capitolo>
              <p class="occhiello">Hub</p>
              <h2 class="titolo">Quiet until you push.</h2>
              <p class="riga">Ceramic bearings in a black anodised shell, twenty-four spokes in tension.</p>
            </div>
            <div class="capitolo" data-capitolo>
              <p class="occhiello">Rim</p>
              <h2 class="titolo">Fifty millimetres of air.</h2>
              <p class="riga">A deep carbon section that cuts the wind and keeps its shape.</p>
            </div>
            <div class="capitolo" data-capitolo>
              <p class="occhiello">Ride</p>
              <h2 class="titolo"><span data-marchio>RAGGIO</span> C50</h2>
              <p class="riga">Handmade carbon wheels. Built to be forgotten under you.</p>
            </div>
          </div>

          <p class="nota" data-nota>Scroll</p>
        </div>
      </section>
    </main>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
:root {
  --notte: #000000;          /* the background at the start */
  --notte-luce: #191919;     /* the soft light behind the wheel on black */
  --argento: #c6c7cf;        /* the silver the background turns into */
  --argento-luce: #e5e5e5;   /* the light in the middle of the silver */
  --testo-notte: #ffffff;    /* the words on black */
  --testo-argento: #191919;  /* the words on silver */
}

* { box-sizing: border-box; }

html, body { margin: 0; }

body {
  background: var(--notte);
  color: var(--testo-notte);
  font-family: 'Hanken Grotesk Variable', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

p, h1, h2, ol { margin: 0; padding: 0; }

/* ---------------------------------------------------------------- the stage */
.vista {
  position: relative;
  height: 500vh;
  height: 500lvh;
}

.palco {
  --l: 0;                     /* 0 = black, 1 = silver: moved by the script */
  --testo: color-mix(in srgb, var(--testo-argento) calc(var(--l) * 100%), var(--testo-notte));
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100lvh;
  overflow: hidden;
  color: var(--testo);
  background:
    radial-gradient(70% 62% at 50% 46%,
      color-mix(in srgb, var(--argento-luce) calc(var(--l) * 100%), var(--notte-luce)),
      color-mix(in srgb, var(--argento) calc(var(--l) * 100%), var(--notte)) 78%);
}

.tela {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0;
}

/* ---------------------------------------------------------------- the flat wheel, only without WebGL */
.ripiego {
  display: none;
  position: absolute;
  left: 50%;
  top: 44%;
  width: min(62vw, 56vh);
  height: auto;
  transform: translate(-50%, -50%);
  fill: none;
}
.senza-webgl .ripiego { display: block; }
.senza-webgl .tela, .senza-webgl .mirino { display: none; }
.ripiego-cerchio { stroke: #0d0d0e; stroke-width: 14; }
.ripiego-interno { stroke: #2a2a2c; stroke-width: 1; }
.ripiego-raggi line { stroke: #0d0d0e; stroke-width: 1.4; }
.ripiego-mozzo { fill: #1a1a1c; stroke: #3a3a3d; }
.senza-webgl .palco { --l: 1; }

/* ---------------------------------------------------------------- the crosshair on the hub */
.mirino {
  position: absolute;
  left: 0;
  top: 0;
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  pointer-events: none;
  opacity: 0;
  will-change: transform;
}
.mirino path {
  stroke: var(--testo);
  stroke-width: 1;
  fill: none;
  opacity: .55;
  vector-effect: non-scaling-stroke;
}

/* ---------------------------------------------------------------- the index of the five stops */
.indice {
  position: absolute;
  left: clamp(18px, 3vw, 40px);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 14px;
  align-items: stretch;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  opacity: 0;
}
.indice-linea {
  position: relative;
  width: 1px;
  background: color-mix(in srgb, var(--testo) 18%, transparent);
}
.indice-pieno {
  position: absolute;
  inset: 0;
  background: var(--testo);
  transform-origin: top;
  transform: scaleY(0);
}
.indice ol {
  list-style: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(18px, 6vh, 56px);
}
.indice li {
  opacity: .35;
  transition: opacity .5s ease, transform .5s cubic-bezier(.33, 0, 0, 1);
}
.indice li.ora {
  opacity: 1;
  transform: translateX(3px);
}

/* ---------------------------------------------------------------- the words of each stop */
.racconto {
  position: absolute;
  left: clamp(16px, 11vw, 170px);
  right: clamp(16px, 4vw, 60px);
  bottom: clamp(18px, 8vh, 80px);
  pointer-events: none;
}
.capitolo {
  position: absolute;
  left: 0;
  bottom: 0;
  max-width: min(17em, 34vw);
  opacity: 0;
}
.occhiello {
  font-size: 11px;
  letter-spacing: .12em;
  text-transform: uppercase;
  opacity: .6;
  margin-bottom: .9em;
}
.titolo {
  font-weight: 450;
  font-size: clamp(20px, min(2.6vw, 4.8vh), 36px);
  line-height: 1.04;
  letter-spacing: -.02em;
  text-transform: uppercase;
}
.riga {
  margin-top: .8em;
  font-size: clamp(12px, min(1.1vw, 2vh), 15px);
  line-height: 1.45;
  opacity: .72;
  max-width: 26em;
}

.nota {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  font-size: 11px;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: 0;
}

/* ---------------------------------------------------------------- narrow screens: the words at the bottom, no index */
@media (max-width: 720px) {
  .indice { display: none; }
  .racconto { left: 16px; right: 16px; bottom: 16px; }
  .capitolo { max-width: 22em; }
  .titolo { font-size: clamp(19px, min(6vw, 5.4vh), 30px); }
  .riga { font-size: 12px; }
  .nota { display: none; }
}
</style>
