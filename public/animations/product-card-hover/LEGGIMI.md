# Card prodotto al passaggio

In alto il nome del negozio, Aldern Goods, e a destra la pillola Bag con l’icona della borsa. Al centro la card bianca con la foto della cartella in cuoio color cuoio chiaro, l’etichetta New in vetro, e sotto Mercer Satchel, $248, Full-grain leather e tre tondini dei colori, col tan cerchiato. Al passaggio la card si alza di sei pixel con l’ombra che si allunga, la prima foto si avvicina e scivola un poco, e la seconda foto, la stessa cartella portata a mano, entra da destra con una tendina; dal fondo della foto sale un vassoio di vetro smerigliato con le misure del portatile, 13″, 14″ e 16″, e il pulsante nero Add to cart, uno dopo l’altro. Premendo Add to cart senza misura il vassoio scuote la testa e il pulsante dice Pick a size; scelta la misura, la pastiglia nera ci scivola sotto a molla e il pulsante torna Add to cart. Premuto, il pulsante affonda, si chiude in un tondo con l’anello che gira al centro, una miniatura della cartella esce dalla foto e vola in arco fino alla borsa in alto, che sobbalza, mentre il tondo arancio col numero salta fuori e il numero rotola; poi il pulsante si riapre con la spunta che si disegna e Added, e torna Add to cart. Uscendo, la seconda foto se ne va verso sinistra e il vassoio scende.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Due foto una sopra l’altra.** Le due foto stanno nello stesso riquadro 4:5, una sopra l’altra. La seconda ha clip-path: inset(0 0 0 100%) ed entra portando il lato sinistro a 0, mentre la prima si avvicina di 1,05 e scivola del 3%; uscendo la tendina si chiude verso sinistra e poi si rimette a destra senza farsi vedere.
- **Il vassoio che sale.** Il vassoio di vetro (backdrop-filter) è dentro la foto, in basso, spostato fuori con yPercent 100; sale con un back.out leggero e le sue due righe arrivano sfalsate di 0,07 secondi.
- **La misura.** Una pastiglia nera assoluta dietro le tre misure prende posizione e larghezza dal pulsante scelto (offsetLeft e offsetWidth) e ci scivola con una molla; si rimisura al resize.
- **Il pulsante che si chiude.** Le quattro facce del pulsante (Add to cart, Pick a size, Added, l’anello) sono assolute con inset 0 e centrate: quando il pulsante si stringe fino a diventare tondo nessuna scritta lo allarga e l’anello resta al centro. L’anello è un svg che gira con transformOrigin 50% 50%.
- **Il volo.** Una copia della foto in un quadrato di 46 pixel parte dal centro della foto e segue una curva di Bézier quadratica fino all’icona della borsa, col punto di controllo sopra le due di ARC pixel; si rimpicciolisce e si inclina un poco a metà. All’arrivo la borsa sobbalza con dei keyframes e il numero rotola: è una colonna di dieci cifre spostata di −10% per ogni pezzo.

## Valori da cambiare

- `SPEED` (script.js, di partenza 1): La velocità di tutto.
- `WIPE` (script.js, di partenza 0.85): I secondi della tendina fra le due foto.
- `LIFT` (script.js, di partenza 6): Di quanti pixel si alza la card al passaggio.
- `ZOOM` (script.js, di partenza 1.05): Quanto si avvicina la prima foto mentre passa la seconda.
- `FLY` (script.js, di partenza 0.95): I secondi del volo della miniatura fino alla borsa.
- `ARC` (script.js, di partenza 90): Di quanti pixel sale l’arco del volo.
- `SPIN` (script.js, di partenza 0.75): I secondi dell’anello nel pulsante prima di Added.
- `PRODUCT` (script.js, di partenza "Mercer Satchel"): Il nome del prodotto.
- `PRICE` (script.js, di partenza "$248"): Il prezzo.

## Trappole

- Le facce del pulsante devono essere assolute: una scritta nascosta e nowrap nel flusso tiene il pulsante largo e l’anello finisce fuori dal tondo.
- La larghezza del pulsante si misura prima di stringerlo e si toglie (clearProps) alla fine, se no al resize resta quella vecchia.
- Il vassoio sta dentro la foto, che ha overflow hidden: spostato con yPercent 100 più 30 pixel non si vede nemmeno l’ombra.
- Il :hover delle misure sta dentro @media (hover: hover), se no sul telefono resta acceso dopo il tocco.

---

# Product card hover

At the top the shop name, Aldern Goods, and on the right the Bag pill with the bag icon. In the middle the white card with the photo of the tan leather satchel, the glass New tag, and below Mercer Satchel, $248, Full-grain leather and three colour dots, with tan ringed. On hover the card lifts by six pixels with the shadow stretching, the first photo moves closer and slides a little, and the second photo, the same satchel carried by hand, wipes in from the right; from the bottom of the photo a frosted glass tray rises with the laptop sizes, 13″, 14″ and 16″, and the black Add to cart button, one after the other. Pressing Add to cart with no size makes the tray shake its head and the button says Pick a size; once a size is picked, the black pill slides under it on a spring and the button goes back to Add to cart. Pressed, the button sinks, closes into a circle with the ring spinning in the middle, a thumbnail of the satchel leaves the photo and flies in an arc to the bag at the top, which bounces, while the orange count pops out and the number rolls; then the button opens again with the checkmark drawing itself and Added, and goes back to Add to cart. On leaving, the second photo exits to the left and the tray drops.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **Two photos stacked.** The two photos share the same 4:5 frame, one on top of the other. The second has clip-path: inset(0 0 0 100%) and comes in by taking the left side to 0, while the first moves closer by 1.05 and slides by 3%; on leaving the wipe closes to the left and then resets to the right unseen.
- **The rising tray.** The glass tray (backdrop-filter) sits inside the photo, at the bottom, pushed out with yPercent 100; it rises with a light back.out and its two rows arrive 0.07 seconds apart.
- **The size.** An absolute black pill behind the three sizes takes its position and width from the picked button (offsetLeft and offsetWidth) and slides there on a spring; it is measured again on resize.
- **The closing button.** The four faces of the button (Add to cart, Pick a size, Added, the ring) are absolute with inset 0 and centred: as the button narrows into a circle no label can widen it and the ring stays in the middle. The ring is an svg turning with transformOrigin 50% 50%.
- **The flight.** A copy of the photo in a 46-pixel square leaves the centre of the photo and follows a quadratic Bézier curve to the bag icon, with the control point ARC pixels above both; it shrinks and tilts a little halfway. On arrival the bag bounces with keyframes and the number rolls: it is a column of ten digits moved by −10% per item.

## Values to change

- `SPEED` (script.js, default 1): The speed of everything.
- `WIPE` (script.js, default 0.85): Seconds of the wipe between the two photos.
- `LIFT` (script.js, default 6): How many pixels the card lifts on hover.
- `ZOOM` (script.js, default 1.05): How much the first photo moves closer while the second passes.
- `FLY` (script.js, default 0.95): Seconds of the thumbnail’s flight to the bag.
- `ARC` (script.js, default 90): How many pixels the flight’s arc rises.
- `SPIN` (script.js, default 0.75): Seconds of the ring in the button before Added.
- `PRODUCT` (script.js, default "Mercer Satchel"): The product name.
- `PRICE` (script.js, default "$248"): The price.

## Pitfalls

- The button faces must be absolute: a hidden nowrap label in the flow keeps the button wide and the ring ends up outside the circle.
- The button width is measured before narrowing it and cleared (clearProps) at the end, otherwise on resize it keeps the old one.
- The tray lives inside the photo, which has overflow hidden: pushed by yPercent 100 plus 30 pixels not even its shadow shows.
- The size :hover sits inside @media (hover: hover), otherwise on phones it stays on after a tap.

Animorio, 2026