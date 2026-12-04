# Ruota di carbonio

Su un fondo nero c’è una ruota da bici in carbonio, sola al centro: un cerchio alto con la trama a spina del carbonio sotto la vernice trasparente e il marchio RAGGIO chiaro sul fianco, ventiquattro raggi piatti neri con le teste e i nippli, il mozzo nero anodizzato con le flange, il perno lucido e la valvola fra due raggi. All’apertura compare dopo mezzo secondo e in tre secondi gira fino alla sua prima posa. Scendendo la ruota passa per cinque pose, con una breve sosta su ognuna: di tre quarti, poi di taglio, poi la camera si avvicina al mozzo, poi al cerchio visto di profilo, e alla fine la ruota intera, di fronte. Intanto rotola in avanti, la tenuta del cuscinetto gira un po’ più veloce del cerchio, e lo studio intorno ruota, così i riflessi scorrono sulla vernice; a un quinto della pagina il fondo passa dal nero all’argento e le scritte dal bianco al quasi nero. Per ogni posa una parola, un titolo corto e una riga, che entrano in dissolvenza; a sinistra l’indice delle cinque soste con la linea che si riempie, e un mirino sottile sul mozzo. La ruota galleggia sempre di un capello.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Una ruota fatta di profili girati.** Cerchio, mozzo, tenute e perno sono profili 2D girati attorno all’asse (LatheGeometry) e poi voltati perché l’asse vada verso la camera. Il profilo del cerchio ha il letto del copertone coi due ganci, la spalla larga e i fianchi che si stringono fino al naso tondo. I raggi sono un InstancedMesh: ogni lama va dal mozzo al naso del cerchio, girata di piatto nel senso della corsa, a fianchi alterni.
- **Il carbonio sotto la vernice.** La trama a spina 2x2 è dipinta in un canvas: ogni fascio di fibre passa sopra due e sotto due, con un riflesso morbido di traverso e le righe sottili delle fibre. La stessa trama in grigio fa da ruvidità e da rilievo, e sopra c’è un clearcoat quasi liscio: è lui che fa i riflessi lunghi. La luce viene da uno studio finto (RoomEnvironment) passato da PMREMGenerator.
- **Cinque pose sullo scroll.** Ogni posa è un oggetto con l’inclinazione della ruota, quanto è vicina la camera, il punto da guardare e la rotazione dello studio (environmentRotation, coi gradi dell’originale). Una timeline in pausa va da una posa all’altra con power1.inOut, con una sosta fra l’una e l’altra; lo scroll la porta avanti con mezzo secondo di ritardo, come lo scrub 0,5 del sito.
- **La camera che inquadra.** A ogni fotogramma il punto da guardare (il mozzo, la cima del cerchio) si porta nel mondo con localToWorld, e la camera ci si mette davanti alla distanza della posa. La distanza si calcola dall’angolo di campo e dalla forma della finestra, così la ruota intera sta sempre nella casella; un setViewOffset la alza un poco sul telefono, dove le parole stanno sotto.
- **Il fondo che cambia.** Il fondo e le scritte sono due color-mix del CSS fra il nero e l’argento, comandati da una sola variabile, --l. Quando lo scroll passa SILVER_AT, GSAP porta --l da 0 a 1 in 1,1 secondi; tornando su la riporta a 0.

## Valori da cambiare

- `BRAND` (script.js, di partenza 'RAGGIO'): Il marchio sul fianco del cerchio e nelle ultime parole.
- `SPOKES` (script.js, di partenza 24): Quanti raggi ha la ruota.
- `SPIN` (script.js, di partenza 1): Quanto rotola la ruota mentre scendi (1 = tre quarti di giro).
- `FLOAT` (script.js, di partenza 1): Quanto galleggia la ruota su e giù (1 = di un capello, come sull’originale).
- `REFLECTIONS` (script.js, di partenza 1): Quanto gira lo studio attorno alla ruota, cioè quanto scorrono i riflessi.
- `GLOSS` (script.js, di partenza 1): Quanto è lucida la vernice trasparente sul carbonio.
- `SILVER_AT` (script.js, di partenza 0.19): In che punto della pagina il fondo passa dal nero all’argento (da 0 a 1).

## Trappole

- La timeline delle pose usa fromTo e resta in pausa: se registrasse i valori di partenza mentre gira l’entrata, tornando su la ruota andrebbe nella posa sbagliata.
- La scritta sul fianco è una pelle sottile appena davanti al cerchio, trasparente, che non scrive nel depth buffer e ha il polygonOffset: senza, sfarfalla col carbonio sotto.
- Le texture dipinte in canvas vanno segnate sRGB, e la trama ha l’anisotropia al massimo: guardato di taglio, il carbonio senza diventa una macchia grigia.
- scene.environmentRotation c’è da Three r162: con versioni più vecchie i riflessi non girano.

---

# Carbon wheel

On a black background there is a carbon bicycle wheel, alone in the middle: a deep rim with the twill weave of the carbon under a clear coat and the RAGGIO brand light on its flank, twenty-four flat black spokes with their heads and nipples, a black anodised hub with flanges, a polished axle and the valve between two spokes. On opening it appears after half a second and turns into its first pose in three seconds. Scrolling down, the wheel passes through five poses with a short pause on each: three quarters, then edge on, then the camera moves in to the hub, then to the rim seen in profile, and at the end the whole wheel, face on. Meanwhile it rolls forward, the bearing seal turns a little faster than the rim, and the studio around it rotates, so the reflections slide over the clear coat; a fifth of the way down the background turns from black to silver and the words from white to almost black. Each pose has a word, a short headline and a line, fading in; on the left the index of the five stops with its line filling up, and a thin crosshair on the hub. The wheel always floats by a hair.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **A wheel made of turned profiles.** Rim, hub, seals and axle are 2D profiles turned around the axis (LatheGeometry), then rotated so the axis points at the camera. The rim profile has the tyre bed with its two hooks, the wide shoulder and the flanks tapering to the round nose. The spokes are an InstancedMesh: each blade goes from the hub to the rim nose, turned flat in the direction of travel, on alternating sides.
- **Carbon under a clear coat.** The 2x2 twill is painted in a canvas: each tow goes over two and under two, with a soft sheen across it and the fine lines of the fibres. The same weave in grey is the roughness and the bump, and on top sits an almost smooth clearcoat: that is what draws the long reflections. The light comes from a fake studio (RoomEnvironment) passed through PMREMGenerator.
- **Five poses on the scroll.** Each pose is an object with the tilt of the wheel, how near the camera is, the point to look at and the rotation of the studio (environmentRotation, with the original’s degrees). A paused timeline goes from pose to pose with power1.inOut, with a pause in between; the scroll moves it forward with half a second of lag, like the site’s scrub 0.5.
- **The camera that frames it.** Every frame the point to look at (the hub, the top of the rim) is taken into the world with localToWorld, and the camera stands in front of it at the distance of the pose. The distance comes from the field of view and the shape of the window, so the whole wheel always fits in the box; a setViewOffset lifts it a little on the phone, where the words sit below.
- **The background that changes.** Background and words are two CSS color-mix between black and silver, driven by one variable, --l. When the scroll passes SILVER_AT, GSAP takes --l from 0 to 1 in 1.1 seconds; scrolling back up takes it back to 0.

## Values to change

- `BRAND` (script.js, default 'RAGGIO'): The brand on the rim’s flank and in the last words.
- `SPOKES` (script.js, default 24): How many spokes the wheel has.
- `SPIN` (script.js, default 1): How far the wheel rolls while you scroll (1 = three quarters of a turn).
- `FLOAT` (script.js, default 1): How much the wheel floats up and down (1 = by a hair, as on the original).
- `REFLECTIONS` (script.js, default 1): How far the studio turns around the wheel, that is how far the reflections slide.
- `GLOSS` (script.js, default 1): How glossy the clear coat on the carbon is.
- `SILVER_AT` (script.js, default 0.19): Where in the page the background turns from black to silver (0 to 1).

## Pitfalls

- The pose timeline uses fromTo and stays paused: if it recorded its start values while the entrance is running, scrolling back up would put the wheel in the wrong pose.
- The brand on the flank is a thin transparent skin just in front of the rim, which does not write to the depth buffer and has polygonOffset: without it, it flickers against the carbon below.
- Canvas-painted textures must be marked sRGB, and the weave has anisotropy at its maximum: seen edge on, the carbon would otherwise turn into a grey smear.
- scene.environmentRotation exists from Three r162: with older versions the reflections do not turn.

Animorio, 2026