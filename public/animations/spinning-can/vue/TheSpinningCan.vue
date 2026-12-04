<!--
  "The spinning can" from Animorio · https://animorio.com
  License: free on your own sites and your clients’ sites, paid work included.
  Not for resale, redistribution, templates or code collections · https://animorio.com/en/license/
-->
<script setup>
/* The spinning can, as a Vue 3 component. Made by Animorio from the demo's own code.
   npm install gsap @fontsource-variable/mona-sans */

import { ref, onMounted, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '@fontsource-variable/mona-sans/standard.css';

gsap.registerPlugin(ScrollTrigger);

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const cleanups = [];
    let mounted = true;
    const addPageListener = (target, ...args) => { target.addEventListener(...args); cleanups.push(() => target.removeEventListener(...args)); };
    const addTimeout = (...args) => { const id = setTimeout(...args); cleanups.push(() => clearTimeout(id)); return id; };
    const pageFontsLoad = (...args) => new Promise((resolve, reject) => document.fonts.load(...args).then((v) => mounted && resolve(v), (e) => mounted && reject(e)));
    const addTicker = (callback, ...args) => { gsap.ticker.add(callback, ...args); cleanups.push(() => gsap.ticker.remove(callback)); };

    /* La lattina che gira
       Una lattina disegnata su un canvas, senza 3D e senza fotogrammi già pronti. L'etichetta è una sola immagine
       piatta, larga quanto la circonferenza; a ogni fotogramma la lattina si ridisegna una colonna di pixel alla
       volta, e per ogni colonna si prende dall'etichetta la striscia che in quel punto sta di fronte: al centro
       larga, verso i bordi sempre più schiacciata. Sopra ci va la luce, che resta ferma mentre l'etichetta scorre,
       ed è quella che fa sembrare la lattina rotonda.
       Scorrendo la lattina sale dal basso, fa due giri mentre il palco resta fermo e lo sguardo scende da sopra a
       di lato; più in fretta gira, più si piega, e quando ci si ferma oscilla come su una molla. Alla fine salta,
       fa un giro in aria e atterra schiacciandosi, mentre le due parole dietro si piegano verso di lei: cin cin. */

    /* ---- valori da cambiare ---- */
    const GIRI = 2;          /* quanti giri fa la lattina mentre il palco è fermo */
    const SEGUE = 7;         /* quanto in fretta la lattina raggiunge lo scorrimento, al secondo */
    const ALTEZZA = 0.64;    /* quanto è alta la lattina, in parte dell'altezza dello schermo */
    const INCLINA = { inizio: 0.38, mezzo: 0.1, fine: 0.22 };   /* quanto si vede il coperchio: 0 di lato, 1 da sopra */
    const PIEGA = 13;        /* di quanti gradi al massimo si piega la lattina quando gira in fretta */
    const MOLLA = { rigida: 150, frena: 4.5 };   /* la molla che la raddrizza: più rigida oscilla più in fretta, più frena si ferma prima */
    const SALTO = 0.2;       /* quanto salta alla fine, in parte della sua altezza */
    const GOCCE = 150;       /* le gocce di condensa sull'etichetta */
    const TENDA = { scende: 190, ruota: -8 };   /* dove arriva la tenda: in % della sua altezza, e in gradi */
    const COLORI = {
      fondo: '#FF6B2C', carta: '#FFF4DC', inchiostro: '#2B1408',
      sole: '#FFE45C', mare: '#2E9FD0', mareFondo: '#1F86BA', bianco: '#FFFFFF',
    };

    const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);
    const giro = container.value.querySelector('[data-giro]');
    const palco = container.value.querySelector('[data-palco]');
    const tela = container.value.querySelector('[data-lattina]');
    const ctx = tela.getContext('2d');
    const tenda = container.value.querySelector('[data-tenda]');
    const [cin1, cin2] = container.value.querySelectorAll('[data-parole] span:not(.tenda)');
    const FONT = (peso, px) => `${peso} expanded ${Math.round(px)}px "Mona Sans Variable", system-ui, sans-serif`;
    const TONDO = Math.PI * 2;
    const limita = (v, a, b) => Math.min(b, Math.max(a, v));

    /* ---------------------------------------------------------------- l'etichetta piatta */
    let etichetta = null;    /* larga quanto la circonferenza più un pezzo ripetuto, per le colonne a cavallo della giunta */
    let EW = 0;
    let EH = 0;

    /* onde che tornano uguali dopo un giro: il numero di onde è intero */
    function onde(g, W, H, dove, alte, quante, fase, colore) {
      g.fillStyle = colore;
      g.beginPath();
      g.moveTo(0, H);
      /* l'ultimo punto cade esattamente sul bordo, altrimenti sulla giunta resta una fessura */
      for (let x = 0; x < W + 4; x += 4) {
        const xx = Math.min(x, W);
        g.lineTo(xx, H * dove + H * alte * Math.sin((xx / W) * TONDO * quante + fase));
      }
      g.lineTo(W, H);
      g.closePath();
      g.fill();
    }

    /* una stellina a quattro punte fra una scritta e l'altra */
    function stella(g, x, y, r) {
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TONDO - Math.PI / 2;
        const d = k % 2 ? r * 0.28 : r;
        g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
      g.fill();
    }

    /* la condensa: gocce sparse, qualcuna che è già colata e ha lasciato la sua scia. Sono disegnate sull'etichetta,
       quindi girano con la lattina; i numeri a caso vengono da un seme, così le gocce sono sempre le stesse */
    function condensa(g, W, H) {
      let s = 11;
      const caso = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < GOCCE; k++) {
        const r = H * (0.0035 + caso() ** 2.2 * 0.011);
        const x = caso() * W;
        const y = H * (0.11 + caso() * 0.84);
        /* le più grandi colano: una scia sottile sopra, più chiara */
        if (r > H * 0.009 && caso() > 0.45) {
          const lunga = H * (0.03 + caso() * 0.08);
          const scia = g.createLinearGradient(0, y - lunga, 0, y);
          scia.addColorStop(0, 'rgb(255 255 255 / 0)');
          scia.addColorStop(1, 'rgb(255 255 255 / 0.2)');
          g.fillStyle = scia;
          g.beginPath();
          g.roundRect(x - r * 0.42, y - lunga, r * 0.84, lunga, r * 0.42);
          g.fill();
        }
        for (const dx of x + r > W ? [0, -W] : x - r < 0 ? [0, W] : [0]) {
          const cx = x + dx;
          /* l'ombra sotto, il corpo trasparente, il riflesso */
          g.fillStyle = 'rgb(43 20 8 / 0.2)';
          g.beginPath();
          g.ellipse(cx + r * 0.12, y + r * 0.3, r, r * 1.12, 0, 0, TONDO);
          g.fill();
          g.fillStyle = 'rgb(255 255 255 / 0.3)';
          g.beginPath();
          g.ellipse(cx, y, r, r * 1.12, 0, 0, TONDO);
          g.fill();
          g.fillStyle = 'rgb(255 255 255 / 0.9)';
          g.beginPath();
          g.ellipse(cx - r * 0.36, y - r * 0.42, r * 0.3, r * 0.22, -0.5, 0, TONDO);
          g.fill();
        }
      }
    }

    function scriviEtichetta(g, W, H) {
      const c = COLORI;
      g.fillStyle = c.fondo;
      g.fillRect(0, 0, W, H);

      /* dietro: un sole che tramonta nel mare, a cavallo della giunta, quindi disegnato ai due capi */
      g.fillStyle = c.sole;
      for (const x of [0, W]) {
        g.beginPath();
        g.arc(x, H * 0.74, H * 0.2, 0, TONDO);
        g.fill();
      }
      onde(g, W, H, 0.81, 0.02, 6, 0, c.mare);
      onde(g, W, H, 0.89, 0.016, 9, 1.3, c.mareFondo);

      /* la fascia in alto, con una scritta che fa tutto il giro */
      const fascia = H * 0.085;
      g.fillStyle = c.carta;
      g.fillRect(0, 0, W, fascia);
      g.fillStyle = c.inchiostro;
      g.fillRect(0, fascia, W, H * 0.006);
      g.font = FONT(760, fascia * 0.36);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const voce = 'bibita agli agrumi amari';
      const quante = Math.max(1, Math.round(W / (g.measureText(voce).width + fascia * 1.4)));
      const passo = W / quante;
      for (let k = 0; k < quante; k++) g.fillText(voce, k * passo + passo / 2, fascia * 0.53);
      for (let k = 0; k <= quante; k++) stella(g, k * passo, fascia * 0.5, fascia * 0.2);

      /* davanti: il marchio in verticale, color carta con un'ombra netta, e sotto il nome della bibita */
      const x0 = W / 2;
      const lungo = H * 0.6;
      g.font = FONT(900, 100);
      const fs = (100 * lungo) / g.measureText('sorso').width;
      g.save();
      g.translate(x0, H * 0.445);
      g.rotate(-Math.PI / 2);
      g.font = FONT(900, fs);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = c.inchiostro;
      g.fillText('sorso', -fs * 0.045, fs * 0.045);
      g.fillStyle = c.carta;
      g.fillText('sorso', 0, 0);
      g.restore();
      g.font = FONT(820, H * 0.042);
      g.fillStyle = c.inchiostro;
      g.textBaseline = 'alphabetic';
      g.fillText('chinotto', x0, H * 0.795);

      /* a destra: gli ingredienti su un cartiglio color carta */
      const ix = W * 0.75;
      const iw = W * 0.15;
      const iy = H * 0.2;
      const ih = H * 0.42;
      g.fillStyle = c.carta;
      g.beginPath();
      g.roundRect(ix - iw / 2, iy, iw, ih, iw * 0.08);
      g.fill();
      g.fillStyle = c.inchiostro;
      g.textAlign = 'left';
      const sx = ix - iw / 2 + iw * 0.1;
      g.font = FONT(820, H * 0.03);
      g.fillText('Ingredienti', sx, iy + H * 0.06);
      g.font = FONT(520, H * 0.022);
      ['acqua gassata,', 'zucchero di canna,', 'succo di chinotto,', 'scorza d’arancia.'].forEach((riga, i) => {
        g.fillText(riga, sx, iy + H * (0.105 + i * 0.037));
      });
      g.font = FONT(900, H * 0.07);
      g.fillText('33 cl', sx, iy + ih - H * 0.035);

      /* a sinistra: una scritta in verticale e il codice a barre */
      const bx = W * 0.25;
      g.save();
      g.translate(bx, H * 0.36);
      g.rotate(-Math.PI / 2);
      g.font = FONT(800, H * 0.034);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = c.carta;
      g.fillText('da bere freddo', 0, 0);
      g.restore();
      const bw = W * 0.075;
      const bh = H * 0.13;
      const by = H * 0.56;
      g.fillStyle = c.bianco;
      g.fillRect(bx - bw / 2, by, bw, bh);
      g.fillStyle = c.inchiostro;
      let s = 7;
      const caso = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let x = bx - bw / 2 + bw * 0.1; x < bx + bw / 2 - bw * 0.12;) {
        const l = bw * (0.012 + caso() * 0.03);
        if (caso() > 0.35) g.fillRect(x, by + bh * 0.1, l, bh * 0.8);
        x += l + bw * 0.018;
      }

      condensa(g, W, H);
    }

    function preparaEtichetta(raggio) {
      EW = Math.round(TONDO * raggio);
      EH = Math.round(4.3 * raggio);
      const piatta = document.createElement('canvas');
      piatta.width = EW;
      piatta.height = EH;
      scriviEtichetta(piatta.getContext('2d'), EW, EH);
      /* un pezzo dell'inizio ripetuto in fondo: le colonne a cavallo della giunta si prendono in un colpo solo */
      etichetta = document.createElement('canvas');
      etichetta.width = EW + Math.ceil(raggio);
      etichetta.height = EH;
      const e = etichetta.getContext('2d');
      e.drawImage(piatta, 0, 0);
      e.drawImage(piatta, EW, 0);
    }

    /* ---------------------------------------------------------------- la lattina */
    let g = null;            /* le misure della lattina, in pixel della tela */
    let alta = 0;            /* l'altezza della lattina, in pixel dello schermo */

    function misura() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const H = palco.clientHeight || innerHeight;
      alta = Math.min(H * ALTEZZA, innerWidth * 1.05);
      const R = alta / 5.1;
      /* la tela: larga quanto serve alla lattina piegata, alta abbastanza per il coperchio visto da sopra e il salto */
      const piede = R * 0.5;
      const w = R * 5.6;
      const h = alta * (1.12 + SALTO) + piede;
      tela.style.width = `${w}px`;
      tela.style.height = `${h}px`;
      tela.style.left = `${(palco.clientWidth - w) / 2}px`;
      /* la base della lattina sta poco sotto il mezzo dello schermo, così il suo centro è al centro */
      tela.style.top = `${H / 2 + alta / 2 + piede - h}px`;
      tela.width = Math.round(w * dpr);
      tela.height = Math.round(h * dpr);
      const r = R * dpr;
      g = { r, rn: r * 0.83, rb: r * 0.9, cx: tela.width / 2, terra: tela.height - piede * dpr, A: alta * dpr };
      /* l'etichetta un po' più fitta della lattina: le colonne la rimpiccioliscono, e così resta nitida */
      preparaEtichetta(Math.min(900, r * 1.4));
      sporco = true;
    }

    function metallo(x0, x1, scuro) {
      const m = ctx.createLinearGradient(x0, 0, x1, 0);
      const k = scuro ? 0.82 : 1;
      const grigio = (v) => `rgb(${Math.round(v * k)} ${Math.round(v * k * 0.99)} ${Math.round(v * k * 0.96)})`;
      m.addColorStop(0, grigio(110));
      m.addColorStop(0.14, grigio(196));
      m.addColorStop(0.24, grigio(255));
      m.addColorStop(0.3, grigio(222));
      m.addColorStop(0.5, grigio(190));
      m.addColorStop(0.8, grigio(150));
      m.addColorStop(0.93, grigio(176));
      m.addColorStop(1, grigio(96));
      return m;
    }

    /* lo stato della scena: lo muovono lo scorrimento (scena) e la molla (piega) */
    const scena = { inclina: INCLINA.inizio, salto: 0, schiaccia: 0, extra: 0 };
    let angolo = 0;          /* il giro della lattina adesso, in radianti */
    let piega = 0;           /* di quanti gradi è piegata adesso */
    let piegaV = 0;
    let sporco = true;

    function disegna() {
      const { r, rn, rb, cx, terra, A } = g;
      const inc = scena.inclina;
      const ry = r * inc;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, tela.width, tela.height);

      /* l'ombra a terra: col salto si stringe e schiarisce, la lattina piegata la sposta un poco */
      const su = scena.salto * SALTO * A;
      const lontano = limita(1 - su / (A * 0.5), 0.35, 1);
      const spostata = Math.sin((piega * Math.PI) / 180) * r * 1.2;
      ctx.save();
      ctx.translate(cx - spostata, terra);
      ctx.scale(1, 0.2);
      const lo = r * 1.45 * (0.7 + lontano * 0.3);
      const ombra = ctx.createRadialGradient(0, 0, 0, 0, 0, lo);
      ombra.addColorStop(0, `rgb(43 20 8 / ${0.34 * lontano})`);
      ombra.addColorStop(0.45, `rgb(43 20 8 / ${0.16 * lontano})`);
      ombra.addColorStop(1, 'rgb(43 20 8 / 0)');
      ctx.fillStyle = ombra;
      ctx.beginPath();
      ctx.arc(0, 0, lo, 0, TONDO);
      ctx.fill();
      ctx.restore();

      /* tutta la lattina: alzata dal salto, piegata intorno al punto in cui tocca terra, schiacciata all'atterraggio */
      const sq = scena.schiaccia;
      ctx.translate(cx, terra - su);
      ctx.rotate((piega * Math.PI) / 180);
      ctx.scale(1 + sq * 0.07, 1 - sq * 0.09);
      ctx.translate(-cx, -terra);

      /* le misure dal basso in su: il fondo tocca terra qualunque sia lo sguardo */
      const yFondo = terra - rb * inc;
      const yPiede = yFondo - r * 0.26;
      const yCima = yPiede - r * 4.3;
      const yCoperchio = yCima - r * 0.38;
      const corpo = yPiede - yCima;

      /* il corpo: una colonna alla volta. La colonna i guarda la lattina con l'angolo asin(x); scendono di
         ry·cos(angolo) perché il bordo di sopra e quello di sotto, visti un po' dall'alto, sono ellissi */
      const n = Math.round(r * 2);
      const giroOra = angolo + scena.extra;
      let prima = Math.asin(-1);
      for (let i = 0; i < n; i++) {
        const x = ((i + 1) / n) * 2 - 1;
        const dopo = Math.asin(Math.min(1, x));
        const mezzo = (prima + dopo) / 2;
        let u = 0.5 + (mezzo + giroOra) / TONDO;
        u -= Math.floor(u);
        const largo = Math.max(0.5, ((dopo - prima) / TONDO) * EW);
        const scende = ry * Math.cos(mezzo);
        ctx.drawImage(etichetta, u * EW, 0, largo, EH, cx - r + i, yCima + scende, 1.5, corpo);
        prima = dopo;
      }

      /* la luce: resta ferma mentre l'etichetta scorre e disegna solo sopra al corpo. Un riflesso netto dentro uno
         più largo, i bordi che scuriscono, e a destra il riverbero arancio della lattina stessa */
      ctx.globalCompositeOperation = 'source-atop';
      const luce = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
      luce.addColorStop(0, 'rgb(30 10 0 / 0.62)');
      luce.addColorStop(0.08, 'rgb(30 10 0 / 0.2)');
      luce.addColorStop(0.17, 'rgb(255 255 255 / 0)');
      luce.addColorStop(0.235, 'rgb(255 255 255 / 0.26)');
      luce.addColorStop(0.255, 'rgb(255 255 255 / 0.62)');
      luce.addColorStop(0.275, 'rgb(255 255 255 / 0.26)');
      luce.addColorStop(0.38, 'rgb(255 255 255 / 0)');
      luce.addColorStop(0.68, 'rgb(30 10 0 / 0.06)');
      luce.addColorStop(0.84, 'rgb(30 10 0 / 0.3)');
      luce.addColorStop(0.92, 'rgb(255 150 70 / 0.14)');
      luce.addColorStop(0.97, 'rgb(30 10 0 / 0.42)');
      luce.addColorStop(1, 'rgb(30 10 0 / 0.66)');
      ctx.fillStyle = luce;
      ctx.fillRect(cx - r - 2, yCima - 2, r * 2 + 4, corpo + ry + 4);
      /* in alto e in basso, dove l'etichetta piega verso il collo e il fondo, un po' d'ombra */
      const piegature = ctx.createLinearGradient(0, yCima, 0, yPiede + ry);
      piegature.addColorStop(0, 'rgb(30 10 0 / 0.28)');
      piegature.addColorStop(0.05, 'rgb(30 10 0 / 0)');
      piegature.addColorStop(0.94, 'rgb(30 10 0 / 0)');
      piegature.addColorStop(1, 'rgb(30 10 0 / 0.3)');
      ctx.fillStyle = piegature;
      ctx.fillRect(cx - r - 2, yCima - 2, r * 2 + 4, corpo + ry + 4);
      ctx.globalCompositeOperation = 'source-over';

      /* il collo: dal bordo di sopra del corpo si stringe fino al coperchio */
      ctx.fillStyle = metallo(cx - r, cx + r, false);
      ctx.beginPath();
      ctx.moveTo(cx - r, yCima);
      ctx.bezierCurveTo(cx - r, yCima - (yCima - yCoperchio) * 0.55, cx - rn, yCoperchio + (yCima - yCoperchio) * 0.25, cx - rn, yCoperchio);
      ctx.ellipse(cx, yCoperchio, rn, rn * inc, 0, Math.PI, 0, true);
      ctx.bezierCurveTo(cx + rn, yCoperchio + (yCima - yCoperchio) * 0.25, cx + r, yCima - (yCima - yCoperchio) * 0.55, cx + r, yCima);
      ctx.ellipse(cx, yCima, r, ry, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      /* l'orlo dove il collo incontra l'etichetta */
      ctx.strokeStyle = 'rgb(255 255 255 / 0.5)';
      ctx.lineWidth = Math.max(1, r * 0.012);
      ctx.beginPath();
      ctx.ellipse(cx, yCima - r * 0.01, r * 0.995, ry, 0, 0, Math.PI, false);
      ctx.stroke();

      /* il coperchio: il bordo arrotolato, l'incavo, gli anelli e la linguetta col suo buco, che gira con la lattina */
      const ryn = rn * inc;
      ctx.fillStyle = metallo(cx - rn, cx + rn, true);
      ctx.beginPath();
      ctx.ellipse(cx, yCoperchio, rn, ryn, 0, 0, TONDO);
      ctx.fill();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.8)';
      ctx.lineWidth = Math.max(1, r * 0.022);
      ctx.stroke();
      ctx.fillStyle = metallo(cx - rn, cx + rn, false);
      ctx.beginPath();
      ctx.ellipse(cx, yCoperchio + ryn * 0.06, rn * 0.86, ryn * 0.86, 0, 0, TONDO);
      ctx.fill();
      ctx.strokeStyle = 'rgb(60 50 40 / 0.4)';
      ctx.lineWidth = Math.max(1, r * 0.014);
      ctx.stroke();
      ctx.strokeStyle = 'rgb(60 50 40 / 0.16)';
      for (const k of [0.62, 0.4]) {
        ctx.beginPath();
        ctx.ellipse(cx, yCoperchio + ryn * 0.08, rn * k, ryn * k, 0, 0, TONDO);
        ctx.stroke();
      }
      if (inc > 0.04) {
        const lx = cx + Math.sin(giroOra) * rn * 0.32;
        const ly = yCoperchio + ryn * 0.06 - Math.cos(giroOra) * ryn * 0.32;
        const lw = rn * (0.2 + 0.12 * Math.abs(Math.cos(giroOra)));
        const lh = ryn * (0.32 + 0.2 * Math.abs(Math.sin(giroOra)));
        ctx.fillStyle = 'rgb(60 50 40 / 0.25)';
        ctx.beginPath();
        ctx.ellipse(lx + rn * 0.02, ly + ryn * 0.06, lw, lh, 0, 0, TONDO);
        ctx.fill();
        ctx.fillStyle = metallo(lx - lw, lx + lw, false);
        ctx.beginPath();
        ctx.ellipse(lx, ly, lw, lh, 0, 0, TONDO);
        ctx.fill();
        ctx.strokeStyle = 'rgb(60 50 40 / 0.5)';
        ctx.lineWidth = Math.max(1, r * 0.012);
        ctx.stroke();
        ctx.fillStyle = 'rgb(70 60 50 / 0.75)';
        ctx.beginPath();
        ctx.ellipse(lx - Math.sin(giroOra) * lw * 0.3, ly + Math.cos(giroOra) * lh * 0.3, lw * 0.42, lh * 0.38, 0, 0, TONDO);
        ctx.fill();
      }

      /* il fondo: sotto al corpo si stringe un poco e finisce con un bordo tondo */
      ctx.fillStyle = metallo(cx - r, cx + r, true);
      ctx.beginPath();
      ctx.moveTo(cx - r, yPiede);
      ctx.bezierCurveTo(cx - r, yPiede + (yFondo - yPiede) * 0.6, cx - rb, yFondo, cx - rb, yFondo);
      ctx.ellipse(cx, yFondo, rb, rb * inc, 0, Math.PI, 0, true);
      ctx.bezierCurveTo(cx + rb, yFondo, cx + r, yPiede + (yFondo - yPiede) * 0.6, cx + r, yPiede);
      ctx.ellipse(cx, yPiede, r, ry, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.4)';
      ctx.lineWidth = Math.max(1, r * 0.01);
      ctx.beginPath();
      ctx.ellipse(cx, yPiede + r * 0.012, r * 0.995, ry, 0, 0, Math.PI, false);
      ctx.stroke();

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      sporco = false;
    }

    /* ---------------------------------------------------------------- il giro con lo scorrimento */
    /* 0 quando il palco si ferma, i giri interi quando riparte; prima e dopo continua a girare */
    function voluto(r = giro.getBoundingClientRect()) {
      const corsa = Math.max(1, r.height - innerHeight);
      return (-r.top / corsa) * TONDO * GIRI;
    }

    /* la scena allo scorrimento: lo sguardo scende da sopra a di lato e risale un poco; alla fine il salto col giro
       in aria e l'atterraggio, e le parole che si piegano verso la lattina */
    function scenaAlloScorrimento() {
      const verso = innerWidth / innerHeight > 0.8 ? 1 : 0;   /* 1 se le parole stanno ai lati, 0 se sopra e sotto */
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => { sporco = true; },
        scrollTrigger: { trigger: giro, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      });
      tl.to(scena, { inclina: INCLINA.mezzo, duration: 0.45, ease: 'sine.inOut' }, 0)
        .to(scena, { inclina: INCLINA.fine, duration: 0.3, ease: 'sine.inOut' }, 0.45)
        /* le parole scorrono piano in versi opposti mentre la lattina gira */
        .fromTo(cin1, { yPercent: 14 }, { yPercent: -10, duration: 0.74 }, 0)
        .fromTo(cin2, { yPercent: -14 }, { yPercent: 10, duration: 0.74 }, 0)
        /* il salto: su in fretta, giù più svelto, e intanto un giro intero in aria */
        .to(scena, { salto: 1, duration: 0.1, ease: 'power2.out' }, 0.76)
        .to(scena, { extra: TONDO, duration: 0.17, ease: 'power1.inOut' }, 0.76)
        .to(scena, { salto: 0, duration: 0.07, ease: 'power2.in' }, 0.86)
        .to(scena, { schiaccia: 1, duration: 0.02, ease: 'power1.out' }, 0.925)
        .to(scena, { schiaccia: 0, duration: 0.06, ease: 'back.out(3)' }, 0.945)
        /* cin cin: le parole si piegano verso la lattina mentre è in aria, e tornano su all'atterraggio */
        .to(cin1, { rotation: verso ? 9 : -6, xPercent: verso ? 7 : 0, yPercent: verso ? -4 : 8, duration: 0.1, ease: 'power2.out' }, 0.78)
        .to(cin2, { rotation: verso ? -9 : -6, xPercent: verso ? -7 : 0, yPercent: verso ? 4 : -8, duration: 0.1, ease: 'power2.out' }, 0.78)
        .to([cin1, cin2], { rotation: 0, xPercent: 0, scale: 1.06, duration: 0.03, ease: 'power2.in' }, 0.925)
        .to([cin1, cin2], { scale: 1, duration: 0.05, ease: 'back.out(3)' }, 0.955);
      return tl;
    }

    function avvia() {
      misura();
      if (RIDOTTO) {
        /* ferma di tre quarti, col marchio ben leggibile */
        angolo = -0.45;
        scena.inclina = (INCLINA.mezzo + INCLINA.fine) / 2;
        disegna();
        let rinvio = null;
        addPageListener(window, 'resize', () => {
          clearTimeout(rinvio);
          rinvio = addTimeout(() => { misura(); disegna(); }, 120);
        });
        return;
      }
      gsap.fromTo(tenda, { yPercent: 0, rotate: 0 }, {
        yPercent: TENDA.scende,
        rotate: TENDA.ruota,
        ease: 'none',
        /* la tenda la muovono le parole stesse: comincia quando spuntano dal basso e finisce quando il palco si ferma */
        scrollTrigger: { trigger: tenda.parentElement, start: 'top 94%', end: 'top 40%', scrub: 0.4 },
      });
      /* l'arrivo: la lattina sale dal basso mentre la sezione entra, e la molla la fa ondeggiare */
      gsap.fromTo(tela, { yPercent: 38 }, {
        yPercent: 0,
        ease: 'power2.out',
        scrollTrigger: { trigger: giro, start: 'top bottom', end: 'top top', scrub: 0.5 },
      });
      scenaAlloScorrimento();
      angolo = voluto();
      let girava = 0;
      addTicker((tempo, dtMs) => {
        const r = giro.getBoundingClientRect();
        if (r.bottom < -innerHeight * 0.2 || r.top > innerHeight * 1.2) return;
        const dt = Math.min(dtMs, 100) / 1000;
        const meta = voluto(r);
        const prima = angolo;
        angolo += (meta - angolo) * (1 - Math.exp(-SEGUE * dt));
        /* più in fretta gira (anche il giro in aria), più si piega; la molla la riporta dritta e la fa oscillare */
        const extra = scena.extra;
        const velocita = dt > 0 ? (angolo - prima + (extra - girava)) / dt : 0;
        girava = extra;
        const voluta = limita(-velocita * 2.4, -PIEGA, PIEGA);
        const prec = piega;
        for (let k = 0, passi = Math.ceil(dt / (1 / 120)); k < passi; k++) {
          const h = dt / passi;
          piegaV += ((voluta - piega) * MOLLA.rigida - piegaV * MOLLA.frena) * h;
          piega += piegaV * h;
        }
        if (Math.abs(angolo - prima) > 0.0002 || Math.abs(piega - prec) > 0.004 || sporco) disegna();
      });
      let rinvio = null;
      addPageListener(window, 'resize', () => {
        clearTimeout(rinvio);
        rinvio = addTimeout(misura, 120);
      });
    }

    /* l'etichetta si scrive coi caratteri caricati, altrimenti resterebbe col carattere di riserva */
    Promise.race([
      Promise.all([pageFontsLoad(FONT(900, 60)), pageFontsLoad(FONT(520, 60))]),
      new Promise((r) => addTimeout(r, 1500)),
    ]).then(avvia);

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
      <section class="intro">
        <p class="nota" data-nota>Scorri: la lattina sale, fa due giri mentre attraversi la sezione e alla fine salta; le due parole dietro si scoprono sotto una tenda che cade.</p>
        <h1 class="intro__titolo">Tutta l’etichetta, un giro alla volta.</h1>
      </section>

      <section class="giro" data-giro>
        <div class="palco" data-palco>
          <p class="parole" data-parole aria-hidden="true"><span>Cin</span> <span>cin</span><span class="tenda" data-tenda></span></p>
          <canvas class="lattina" data-lattina role="img" aria-label="Una lattina di chinotto che gira su sé stessa"></canvas>
        </div>
      </section>

      <section class="fine">
        <p class="fine__testo">Davanti il nome, di lato gli ingredienti, dietro un sole che tramonta nel mare. L’etichetta è una sola immagine, avvolta intorno alla lattina una colonna alla volta.</p>
      </section>
    </main>
  </div>
</template>

<!-- not scoped: the script builds part of the markup itself, and those elements would miss Vue's scoped attribute -->
<style>
/* La lattina che gira */
:root {
  --carta: #FFF4DC;
  --inchiostro: #2B1408;
  --arancio: #FF6B2C;
  --margine: clamp(18px, 4vw, 56px);
  --alto: 100vh;
}
@supports (height: 100svh) {
  :root { --alto: 100svh; }
}

* { box-sizing: border-box; }
html,
body {
  margin: 0;
  background: var(--carta);
}
body {
  color: var(--inchiostro);
  font-family: 'Mona Sans Variable', system-ui, sans-serif;
}

.intro {
  display: grid;
  align-content: space-between;
  gap: 8vh;
  min-height: calc(var(--alto) * 0.72);
  padding: var(--margine);
}
.nota {
  max-width: 38ch;
  margin: 0;
  font-size: clamp(0.92rem, 0.84rem + 0.3vw, 1.08rem);
  font-weight: 480;
  line-height: 1.38;
  opacity: 0.72;
}
.intro__titolo {
  max-width: 14ch;
  margin: 0;
  font-size: clamp(2.3rem, 1rem + 5vw, 6rem);
  font-stretch: 112%;
  font-weight: 860;
  letter-spacing: -0.03em;
  line-height: 0.92;
}

/* ---------------------------------------------------------------- il giro */
.giro {
  position: relative;
  height: calc(var(--alto) * 4);
}
.palco {
  position: sticky;
  top: 0;
  height: var(--alto);
  height: 100lvh;
  overflow: hidden;
}
/* le due parole ai lati: nel mezzo resta il posto per la lattina. Ogni parola si muove da sé (script.js) */
.parole {
  position: absolute;
  left: var(--margine);
  right: var(--margine);
  top: 50%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0;
  translate: 0 -50%;
  font-size: 19.5vw;
  font-stretch: 125%;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 0.84;
  white-space: nowrap;
}
.parole span:not(.tenda) {
  display: inline-block;
  transform-origin: 50% 80%;
  will-change: transform;
}
/* la tenda: un velo color carta, un po' trasparente, che scende e si inclina mentre le parole salgono */
.tenda {
  position: absolute;
  inset: -1.2rem;
  background: rgb(255 244 220 / 0.82);
  transform-origin: 0 0;
  will-change: transform;
}
/* la posizione la calcola lo script (left e top): il transform resta a GSAP, che la fa salire all'arrivo */
.lattina {
  position: absolute;
  left: 50%;
  top: 50%;
  will-change: transform;
}

.fine {
  display: grid;
  place-items: center;
  min-height: calc(var(--alto) * 0.7);
  padding: var(--margine);
}
.fine__testo {
  max-width: 34ch;
  margin: 0;
  font-size: clamp(1.1rem, 0.95rem + 0.7vw, 1.6rem);
  font-weight: 540;
  line-height: 1.3;
  text-align: center;
}

/* in verticale le parole vanno una sopra e una sotto la lattina */
@media (max-aspect-ratio: 4/5) {
  .parole {
    top: calc(var(--margine) * 1.5);
    bottom: calc(var(--margine) * 1.5);
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
    translate: none;
    font-size: 31vw;
  }
  .parole span:first-child { align-self: flex-start; }
  .parole span:nth-child(2) { align-self: flex-end; }
}

@media (prefers-reduced-motion: reduce) {
  .giro { height: var(--alto); }
  .tenda { display: none; }
}
</style>
