# La lattina che gira

Una lattina di chinotto fredda, coperta di gocce, fra due parole enormi, «Cin» e «cin». Mentre la sezione arriva la lattina sale dal basso; poi il palco resta fermo e lei fa due giri interi: davanti il marchio in verticale, da un lato gli ingredienti, dietro un sole che tramonta nel mare, dall’altro lato il codice a barre. Lo sguardo parte da sopra, col coperchio e la linguetta ben visibili, e scende fino a guardarla di lato. Più in fretta si scorre, più la lattina si piega; quando ci si ferma si raddrizza oscillando come su una molla. Alla fine salta, fa un giro in aria mentre l’ombra a terra si stringe, e atterra schiacciandosi un poco, mentre le due parole si piegano verso di lei e tornano su: cin cin. Le parole salgono dal basso sotto una tenda color carta che scende e si inclina. Al telefono stanno una sopra e una sotto la lattina.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **L’etichetta piatta.** L’etichetta si disegna una volta sola su un canvas fuori dallo schermo, larga quanto la circonferenza, 2π r, e alta 4,3 r, coi caratteri già caricati: il marchio ruotato in verticale, gli ingredienti, un sole a cavallo della giunta, disegnato ai due capi, e onde che tornano uguali dopo un giro. In fondo c’è ripetuto il suo inizio, così le colonne a cavallo della giunta si prendono in un colpo solo. Sopra, per ultime, le gocce di condensa: centocinquanta, con un seme fisso perché siano sempre le stesse, ognuna con l’ombra, il corpo trasparente e un riflesso; le più grandi hanno una scia, e quelle sulla giunta sono disegnate ai due capi.
- **Una colonna alla volta.** La colonna x della lattina, da −1 a 1, guarda la superficie con l’angolo asin(x): la striscia di etichetta che le tocca parte da 0,5 + (asin(x) + giro) / 2π ed è larga quanto la differenza d’angolo con la colonna dopo, quindi al centro è larga e ai bordi sempre più schiacciata. Ogni colonna si copia con un drawImage e scende di 0,16 r × cos(angolo), perché il bordo di sopra e quello di sotto, visti un po’ dall’alto, sono ellissi.
- **La luce ferma.** Sopra al corpo, con source-atop, un gradiente orizzontale scurisce i bordi, mette un riflesso netto dentro uno più largo a un quarto della larghezza e, verso destra, il riverbero arancio della lattina; un secondo gradiente, verticale, scurisce le pieghe in alto e in basso. Resta fermo mentre l’etichetta scorre, ed è quello che fa sembrare la lattina rotonda. Collo, coperchio con gli anelli, linguetta col suo buco e fondo sono ellissi e curve in un grigio metallo a strisce, con un filo di luce sugli orli.
- **Lo sguardo, il salto e la tenda.** La sezione è alta quattro schermi col palco sticky: il giro va da 0 a due giri interi mentre il palco è fermo, e prima e dopo continua; quello disegnato raggiunge quello voluto con un inseguimento a tempo, 7 al secondo. Una timeline con ScrollTrigger e scrub muove un oggetto, la scena: l’inclinazione dello sguardo va da 0,38 a 0,1 e risale a 0,22, le misure si ricalcolano dal basso così il fondo tocca sempre terra; alla fine il salto (su con power2.out, giù con power2.in), un giro in più in aria e lo schiacciamento all’atterraggio con back.out. Le parole sono nella stessa timeline: scorrono in versi opposti e si piegano verso la lattina. La tenda è un velo color carta all’82% che scende del 190% e ruota di −8 gradi.
- **La piega e la molla.** A ogni fotogramma la velocità del giro, in radianti al secondo, diventa la piega voluta, fino a 13 gradi. Una molla, rigida 150 e frenata 4,5, la insegue con piccoli passi da un centoventesimo di secondo: mentre si scorre la lattina resta piegata, quando ci si ferma torna dritta passando oltre, e oscilla un paio di volte. Si piega intorno al punto in cui tocca terra, e l’ombra si sposta un poco dall’altra parte.

## Valori da cambiare

- `GIRI` (script.js, di partenza 2): Quanti giri fa la lattina mentre il palco è fermo.
- `SEGUE` (script.js, di partenza 7): Quanto in fretta la lattina raggiunge lo scorrimento, al secondo.
- `ALTEZZA` (script.js, di partenza 0.64): Quanto è alta la lattina, in parte dell’altezza dello schermo.
- `INCLINA` (script.js, di partenza 0.38, 0.1, 0.22): Quanto si vede il coperchio all’inizio, a metà e alla fine: 0 di lato, 1 da sopra.
- `PIEGA` (script.js, di partenza 13): Di quanti gradi al massimo si piega la lattina quando gira in fretta.
- `MOLLA` (script.js, di partenza 150, 4.5): La molla che la raddrizza: più rigida oscilla più in fretta, più frena si ferma prima.
- `SALTO` (script.js, di partenza 0.2): Quanto salta alla fine, in parte della sua altezza.
- `GOCCE` (script.js, di partenza 150): Le gocce di condensa sull’etichetta.
- `TENDA` (script.js, di partenza 190, −8): Dove arriva la tenda: in percento della sua altezza, e in gradi.
- `COLORI` (script.js, di partenza #FF6B2C…): I colori dell’etichetta, che si disegna tutta nella funzione scriviEtichetta.

## Trappole

- Se la striscia di ogni colonna è larga sempre uguale, l’etichetta sembra dipinta su un cartone piatto: la larghezza giusta è la differenza d’angolo fra una colonna e la successiva, che ai bordi cresce molto.
- La luce non deve girare con l’etichetta: se fosse disegnata dentro l’etichetta, la lattina sembrerebbe ferma e l’etichetta un nastro che le scorre sopra.
- Un disegno che si avvolge ha una giunta: quello che la attraversa, qui il sole, va disegnato ai due capi, e le onde devono essere un numero intero in un giro.
- Se l’etichetta si scrive prima che i caratteri siano caricati, resta col carattere di riserva, perché non si ridisegna più: si aspetta document.fonts.load.
- Se le misure partono dal coperchio, cambiando lo sguardo la lattina sale e scende: vanno calcolate dal fondo, che resta sempre a terra, e la tela deve avere posto sopra per il coperchio visto da sopra e per il salto.

---

# The spinning can

A cold chinotto can, beaded with drops, between two huge words, “Cin” and “cin” (cheers). As the section arrives the can rises from below; then the stage holds still and it makes two full turns: at the front the vertical brand, on one side the ingredients, at the back a sun setting into the sea, on the other side the barcode. The view starts from above, with the lid and the tab in sight, and comes down until it looks at the can from the side. The faster you scroll, the more the can leans; when you stop it straightens up, wobbling as if on a spring. At the end it jumps, turns once in the air while its shadow on the ground shrinks, and lands with a little squash, as the two words bend towards it and spring back: cheers. The words rise from below under a paper-coloured curtain that falls and tilts. On a phone they sit one above and one below the can.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **The flat label.** The label is drawn once on an off-screen canvas, as wide as the circumference, 2π r, and 4.3 r tall, with the fonts already loaded: the brand rotated upright, the ingredients, a sun straddling the seam, drawn at both ends, and waves that match up after a full turn. Its beginning is repeated at the end, so the columns straddling the seam are taken in one go. On top, last of all, the condensation: a hundred and fifty drops from a fixed seed so they are always the same, each with its shadow, its transparent body and a highlight; the larger ones leave a trail, and those on the seam are drawn at both ends.
- **One column at a time.** Column x of the can, from −1 to 1, looks at the surface at the angle asin(x): its strip of label starts at 0.5 + (asin(x) + turn) / 2π and is as wide as the angle difference with the next column, so it is wide in the middle and more and more squeezed at the edges. Every column is copied with a drawImage and moves down by 0.16 r × cos(angle), because the top and bottom edges, seen slightly from above, are ellipses.
- **The still light.** On top of the body, with source-atop, a horizontal gradient darkens the edges, puts a sharp highlight inside a broader one a quarter of the way across and, towards the right, the orange glow of the can itself; a second, vertical gradient darkens the folds at the top and bottom. It stays still while the label moves, and it is what makes the can look round. Neck, lid with its rings, tab with its hole and base are ellipses and curves in a striped metal grey, with a thread of light on the rims.
- **The view, the jump and the curtain.** The section is four screens tall with a sticky stage: the turn goes from 0 to two full turns while the stage holds still, and carries on before and after; the drawn angle catches up with the target through a timed chase, 7 per second. A timeline with ScrollTrigger and scrub moves an object, the scene: the view tilt goes from 0.38 down to 0.1 and back up to 0.22, the measurements are worked out from the bottom so the base always touches the ground; at the end the jump (up with power2.out, down with power2.in), one extra turn in the air and the squash on landing with back.out. The words are in the same timeline: they drift in opposite directions and bend towards the can. The curtain is an 82% paper-coloured veil that falls by 190% and rotates by −8 degrees.
- **The lean and the spring.** On every frame the turning speed, in radians per second, becomes the target lean, up to 13 degrees. A spring, stiffness 150 and damping 4.5, chases it in small steps of a hundred-and-twentieth of a second: while you scroll the can stays leaned, when you stop it straightens up, overshoots and wobbles a couple of times. It leans around the point where it touches the ground, and the shadow moves a little the other way.

## Values to change

- `GIRI` (script.js, default 2): How many turns the can makes while the stage holds still.
- `SEGUE` (script.js, default 7): How fast the can catches up with the scroll, per second.
- `ALTEZZA` (script.js, default 0.64): How tall the can is, as a share of the screen height.
- `INCLINA` (script.js, default 0.38, 0.1, 0.22): How much of the lid shows at the start, halfway and at the end: 0 from the side, 1 from above.
- `PIEGA` (script.js, default 13): How many degrees the can leans at most when it turns fast.
- `MOLLA` (script.js, default 150, 4.5): The spring that straightens it: stiffer wobbles faster, more damping stops it sooner.
- `SALTO` (script.js, default 0.2): How high it jumps at the end, as a share of its height.
- `GOCCE` (script.js, default 150): The condensation drops on the label.
- `TENDA` (script.js, default 190, −8): Where the curtain ends up: in percent of its height, and in degrees.
- `COLORI` (script.js, default #FF6B2C…): The label colours; the whole label is drawn in the scriviEtichetta function.

## Pitfalls

- If every column’s strip has the same width, the label looks painted on flat cardboard: the right width is the angle difference between one column and the next, which grows a lot at the edges.
- The light must not turn with the label: if it were drawn into the label, the can would look still and the label like a ribbon sliding over it.
- A wrapped drawing has a seam: whatever crosses it, here the sun, has to be drawn at both ends, and the waves must be a whole number around the turn.
- If the label is written before the fonts have loaded, it keeps the fallback font, because it is never redrawn: wait for document.fonts.load.
- If the measurements start from the lid, the can moves up and down as the view changes: they must be worked out from the base, which always stays on the ground, and the canvas needs room above for the lid seen from above and for the jump.

Animorio, 2026