# Lookbook da sfogliare

Il palco resta fermo e al centro, su un tavolo color sabbia, c'è aperto il lookbook «Autumn 2026» di Atelier Oska, una piccola casa inventata di ceramiche e mobili; in alto il marchio, in basso l'indice delle quattro sezioni (Ceramics, Seating, Tables, Textiles) e la scritta «Scroll to turn the page». All'arrivo il libro sale dal tavolo, le scritte della prima pagina salgono una dopo l'altra e l'angolo della pagina di destra si alza appena, come provato da un pollice, e ricade. Scendendo, la pagina di destra si alza piano, gira sul dorso in prospettiva e cade a sinistra più svelta, dove tocca la carta e rimbalza un poco prima di posarsi. Mentre gira si scurisce verso il dorso e una fascia di luce la attraversa; sulla pagina sotto corre l'ombra del suo bordo, che si allarga e si schiarisce; il retro arriva in ombra e si schiarisce posandosi. Ogni doppia pagina ha a sinistra una foto vera stampata sulla carta, che si assesta da un leggero ingrandimento, e a destra il pezzo: la sezione in terracotta, il nome in un carattere con le grazie, una frase, materiale, misura e prezzo su righe sottili, «View the piece» con la freccia, e in fondo «Page» col nome della sezione. Le scritte salgono una per una mentre la pagina che gira le scopre. Sotto il libro il taglio delle pagine si alza a sinistra e si abbassa a destra man mano che si sfoglia, e il nastro segnalibro che pende dal dorso oscilla con la velocità delle pagine. Le foto sono vere: gli scaffali di ciotole, tazze e vasi bianchi e color terracotta, una sedia di legno accanto a un tavolo rotondo, un tavolo da pranzo di legno con un runner di lino nella luce del mattino, le coperte di lino lavato appese nei toni naturali. Nell'indice una pillola chiara segue il libro su una molla tutta sua, con un piccolo superamento; toccando una sezione il libro si sfoglia fino a lì. In fondo «The whole collection is in the shop.» e il pulsante «Shop the collection». Tutto segue lo scorrimento, anche all'indietro.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Il libro fatto dalle doppie pagine.** Nell'HTML le doppie pagine sono scritte in ordine, ognuna con la sua pagina sinistra e destra. Lo script le mette nel libro: la prima pagina sinistra e l'ultima destra restano piatte, ogni altra pagina va su un foglio, con la destra di una doppia sul davanti e la sinistra della doppia dopo sul retro (backface-visibility hidden, il retro girato di 180 gradi). Il libro ha la perspective, ogni foglio transform-style preserve-3d e gira intorno al suo bordo sinistro, il dorso.
- **Lo scroll dà l'obiettivo, la molla gira la pagina.** Una timeline GSAP con ScrollTrigger (scrub SCRUB) muove un numero solo, T, da 0 al numero delle doppie meno uno, con una pausa dopo ogni pagina; Lenis rende morbido lo scorrimento. Per ogni foglio l'obiettivo è la sua parte di T passata nella curva TURN, e una molla (STIFF, DAMP) la insegue a ogni fotogramma: quando supera il piano della carta viene rimandata indietro con BOUNCE, e la pagina rimbalza posandosi.
- **La luce e l'ombra della piega.** Ogni pagina ha due veli scritti dallo script: un'ombra e un lucido in soft-light. Il foglio che gira scurisce la pagina sotto con una fascia che segue il suo bordo (al coseno dell'angolo) e si allarga col seno, mentre il suo davanti si scurisce verso il dorso e una fascia di luce lo attraversa (SHEEN); il retro arriva in ombra e si schiarisce posandosi. Lo z-index del foglio cambia a metà giro, quando passa dall'altra parte.
- **I dettagli che si muovono da soli.** Le scritte della pagina destra salgono una per una mentre il foglio sopra le scopre, la foto della sinistra si assesta da un ingrandimento dell'8%, il taglio delle pagine sotto il libro cresce a sinistra e cala a destra con le pagine girate, e il nastro segnalibro oscilla su una molla spinta dalla velocità dei fogli.
- **L'indice a molla.** Sotto il libro la pillola dell'indice ha la sua molla per posizione e larghezza, più morbida di quella delle pagine, così arriva un attimo dopo e supera di poco la voce prima di fermarsi. Un tocco su una sezione calcola dove riposa quella doppia sulla timeline e ci porta lo scorrimento con Lenis.

## Valori da cambiare

- `TURN` (script.js, di partenza 'power1.in'): La curva della pagina che gira: lenta ad alzarsi, più svelta a cadere.
- `STIFF` (script.js, di partenza 150): Quanto le pagine seguono strette lo scorrimento (rigidità della molla).
- `DAMP` (script.js, di partenza 17): Quanto presto una pagina smette di oscillare (smorzamento).
- `BOUNCE` (script.js, di partenza 0.3): Quanto rimbalza la pagina quando si posa dall'altra parte.
- `SHADOW` (script.js, di partenza 0.34): Quanto è scura l'ombra della pagina che gira sulla carta sotto.
- `SHEEN` (script.js, di partenza 0.55): Quanta luce prende la carta mentre si alza.
- `SCRUB` (script.js, di partenza 0.6): Quanti secondi impiega il libro a raggiungere lo scorrimento.
- `SMOOTH` (script.js, di partenza 1.1): Lo scorrimento morbido di Lenis, in secondi (0 = spento).

## Trappole

- Un'opacità o un filtro sul foglio lo appiattirebbe e il retro non si vedrebbe più: le dissolvenze vanno sulle singole pagine, mai sul foglio che ha preserve-3d.
- La perspective vale solo per i figli diretti: i fogli stanno direttamente nel libro, senza un contenitore in mezzo.
- Una molla che supera 180 gradi farebbe passare la pagina sotto quella di sinistra: il valore oltre il piano viene riflesso e la velocità invertita, ed è proprio questo il rimbalzo.
- I fogli girati devono stare sopra a sinistra e quelli da girare sopra a destra: lo z-index cambia a metà giro, quando il foglio è verticale e il cambio non si vede.
- Con le misure in cqw il contenitore è il libro (container-type inline-size): le pagine spostate dentro dallo script ne prendono le misure anche al resize.

---

# Flip-book lookbook

The stage stays still and in the middle, on a sand-coloured table, lies the open “Autumn 2026” lookbook of Atelier Oska, a small made-up house of ceramics and furniture; the brand at the top, at the bottom the index of the four sections (Ceramics, Seating, Tables, Textiles) and the words “Scroll to turn the page”. On arrival the book rises from the table, the words of the first page rise one after the other and the corner of the right-hand page lifts a hair, as if tried by a thumb, and falls back. As you scroll, the right-hand page lifts slowly, turns on the spine in perspective and falls to the left more quickly, where it touches the paper and bounces a little before it settles. As it turns it darkens towards the spine and a band of light crosses it; on the page below runs the shadow of its edge, widening and fading; the back arrives in shade and clears as it lands. Each spread has a real photo printed on the paper on the left, settling from a slight zoom, and the piece on the right: the section in terracotta, the name in a serif, a sentence, material, size and price on thin rules, “View the piece” with its arrow, and at the foot “Page” with the name of the section. The words rise one by one as the turning page uncovers them. Under the book the page edges grow on the left and thin on the right as you leaf through, and the ribbon bookmark hanging from the spine swings with the speed of the pages. The photos are real: shelves of white and terracotta bowls, cups and vases, a wooden chair beside a round table, a wooden dining table with a linen runner in the morning light, washed linen throws hanging in natural tones. In the index a light pill follows the book on a spring of its own, with a small overshoot; tapping a section turns the book to it. At the end “The whole collection is in the shop.” and the “Shop the collection” button. Everything follows the scroll, backwards too.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **The book built from the spreads.** In the HTML the spreads are written in order, each with its left and right page. The script lays them in the book: the first left page and the last right page stay flat, every other page goes on a leaf, the right page of a spread on the front and the left page of the next spread on the back (backface-visibility hidden, the back turned by 180 degrees). The book holds the perspective, each leaf is transform-style preserve-3d and turns around its left edge, the spine.
- **The scroll sets the goal, a spring turns the page.** A GSAP timeline with ScrollTrigger (scrub SCRUB) moves a single number, T, from 0 to the number of spreads minus one, with a pause after every page; Lenis smooths the scroll. For each leaf the goal is its share of T passed through the TURN curve, and a spring (STIFF, DAMP) chases it every frame: when it goes past the plane of the paper it is sent back with BOUNCE, so the page bounces as it lands.
- **The light and the shadow of the fold.** Every page has two veils written by the script: a shadow and a soft-light sheen. The turning leaf darkens the page below with a band that follows its edge (at the cosine of the angle) and widens with the sine, while its front darkens towards the spine and a band of light crosses it (SHEEN); the back arrives in shade and clears as it lands. The leaf's z-index changes halfway, when it crosses to the other side.
- **The details that move on their own.** The words of the right page rise one by one as the leaf above uncovers them, the photo on the left settles from an 8% zoom, the page edges under the book grow on the left and thin on the right with the turned pages, and the ribbon bookmark swings on a spring pushed by the speed of the leaves.
- **The index on a spring.** Under the book the index pill has its own spring for position and width, softer than the pages', so it arrives a moment later and slightly overshoots the item before it stops. A tap on a section works out where that spread rests on the timeline and takes the scroll there with Lenis.

## Values to change

- `TURN` (script.js, default 'power1.in'): The curve of the turning page: slow to lift, quicker to fall.
- `STIFF` (script.js, default 150): How tightly the pages follow the scroll (spring stiffness).
- `DAMP` (script.js, default 17): How soon a page stops swinging (damping).
- `BOUNCE` (script.js, default 0.3): How much the page bounces when it lands on the other side.
- `SHADOW` (script.js, default 0.34): How dark the shadow of the turning page is on the paper below.
- `SHEEN` (script.js, default 0.55): How much light the paper catches as it rises.
- `SCRUB` (script.js, default 0.6): How many seconds the book takes to catch up with the scroll.
- `SMOOTH` (script.js, default 1.1): Lenis smooth scrolling, in seconds (0 = off).

## Pitfalls

- An opacity or a filter on the leaf would flatten it and the back would no longer show: fades go on the single pages, never on the leaf with preserve-3d.
- Perspective only applies to direct children: the leaves sit directly in the book, with no wrapper in between.
- A spring that goes past 180 degrees would slide the page under the left one: the value past the plane is mirrored and the speed reversed, and that is the bounce.
- Turned leaves must sit on top on the left and leaves still to turn on top on the right: the z-index changes halfway, when the leaf stands upright and the swap cannot be seen.
- With cqw sizes the container is the book (container-type inline-size): the pages the script moves into it take its sizes, on resize too.

Animorio, 2026