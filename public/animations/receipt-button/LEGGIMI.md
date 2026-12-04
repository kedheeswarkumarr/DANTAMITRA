# Il pulsante dello scontrino

Su un fondo nero un pulsante grafite con una fessura in alto, il disegno di una stampante e Print receipt. Premendo, il pulsante si stringe appena, la scritta diventa Printing e il pulsante vibra di lato mentre dalla fessura sale uno scontrino bianco, un tratto alla volta con una piccola pausa fra l'uno e l'altro: prima Corner Café, poi Table 4, order #0042, le righe Flat white, Croissant e Sparkling water coi prezzi, il totale €7.40, Paid by card, un codice a barre e Thank you, see you soon. Alla fine lo scontrino dà uno strappo verso il basso, il suo bordo inferiore diventa a denti, e salta su inclinandosi un poco, con un'ombra sotto; la scritta diventa Print again. Premendo ancora, lo scontrino vola via in alto a sinistra girando e svanendo, e ne esce uno nuovo con l'ordine #0043.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Tre scatole per un foglio.** Lo scontrino è fatto di tre scatole: quella esterna si sposta, si inclina e porta l'ombra; dentro, il foglio cresce in altezza dal basso, sopra la fessura, e ha il suo clip-path per il bordo a denti; dentro ancora, quello che è stampato è attaccato alla cima del foglio, così la prima riga esce per prima.
- **Una riga alla volta.** L'altezza da raggiungere è quella di ciò che è stampato più 14 pixel. La timeline ha un tween per ogni tratto di 18 pixel, di LINE secondi con power1.inOut, seguito da una pausa vuota di 0,04 secondi: il foglio avanza e si ferma, come in una stampante termica. Intanto un tween infinito avanti e indietro sposta il pulsante di SHAKE pixel ogni 0,045 secondi: il ronzio.
- **Lo strappo.** Alla fine il ronzio si ferma, lo scontrino scende di 5 pixel in 0,07 secondi, il foglio prende un clip-path a poligono con un dente ogni 8 pixel, profondo 5, e salta su di 14 pixel inclinandosi di TILT gradi con back.out(2.4), mentre arriva un'ombra (drop-shadow).
- **Il prossimo.** Premuto di nuovo, lo scontrino vola via (in su di 150 pixel, a sinistra di 50, girando di 16 gradi e svanendo in 0,45 secondi con power2.in), il numero d'ordine sale di uno, scritto sempre a quattro cifre, e il nuovo si stampa da capo: altezza zero, nessun taglio, nessuna inclinazione.
- **Parole, tasti e anteprima.** La scritta del pulsante rotola (esce in alto ed entra dal basso); le pressioni durante la stampa e mentre lo scontrino vola via si ignorano. È un vero button, quindi Invio e Spazio stampano, e una regione aria-live dice Printing the receipt e poi Receipt printed, order #0042. Un clic da script (l'anteprima della libreria) stampa, e a scontrino stampato stampa il successivo.

## Valori da cambiare

- `LINE` (script.js, di partenza 0.12): I secondi che la stampante impiega a far avanzare un tratto di carta.
- `SHAKE` (script.js, di partenza 0.6): Quanto vibra la stampante mentre stampa, in pixel.
- `TILT` (script.js, di partenza -2.5): Quanto si inclina lo scontrino strappato, in gradi.

## Trappole

- Il foglio cresce in altezza, non con una scala: con scaleY le lettere si schiaccerebbero. E cresce verso l'alto perché la scatola è attaccata in basso, sopra la fessura.
- Il bordo a denti è un clip-path calcolato sulla misura vera del foglio alla fine della stampa: messo prima, taglierebbe le righe ancora da stampare.
- Il ronzio è un tween infinito (repeat -1): va fermato a mano con kill() e il pulsante rimesso a x 0, o resterebbe spostato di mezzo pixel.
- Lo spazio sopra la stampante è fisso (300 pixel) e lascia passare il puntatore: lo scontrino che esce non spinge giù la pagina e non copre il pulsante.
- Le pressioni durante la stampa e mentre lo scontrino vola via si ignorano: due stampe insieme metterebbero due timeline sullo stesso foglio.

---

# The receipt button

On a black background a graphite button with a slot at the top, a printer drawing and Print receipt. Pressed, the button gives a little, the words become Printing and the button buzzes sideways while a white receipt rises out of the slot, a stretch at a time with a short pause in between: first Corner Café, then Table 4, order #0042, the lines Flat white, Croissant and Sparkling water with their prices, the total €7.40, Paid by card, a barcode and Thank you, see you soon. At the end the receipt is jerked down, its bottom edge turns jagged, and it jumps up leaning a little, with a shadow under it; the words become Print again. Pressed again, the receipt flies away up to the left, turning and fading, and a new one comes out with order #0043.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **Three boxes for one sheet.** The receipt is made of three boxes: the outer one moves, leans and carries the shadow; inside it, the sheet grows in height from the bottom, over the slot, and has its own clip-path for the jagged edge; inside that, what is printed is pinned to the top of the sheet, so the first line comes out first.
- **A line at a time.** The height to reach is that of what is printed plus 14 pixels. The timeline has a tween for each 18 pixel stretch, of LINE seconds with power1.inOut, followed by an empty 0.04 second pause: the paper feeds and stops, as in a thermal printer. Meanwhile an endless back and forth tween moves the button by SHAKE pixels every 0.045 seconds: the hum.
- **The tear.** At the end the hum stops, the receipt drops 5 pixels in 0.07 seconds, the sheet takes a polygon clip-path with a tooth every 8 pixels, 5 deep, and it jumps up 14 pixels leaning TILT degrees with back.out(2.4), while a shadow comes in (drop-shadow).
- **The next one.** Pressed again, the receipt flies away (up 150 pixels, left 50, turning 16 degrees and fading in 0.45 seconds with power2.in), the order number goes up by one, always written with four digits, and the new one prints from scratch: no height, no cut, no lean.
- **Words, keys and the preview.** The button's words roll (out at the top, in from the bottom); presses while printing and while the receipt flies away are ignored. It is a real button, so Enter and Space print, and an aria-live region says Printing the receipt and then Receipt printed, order #0042. A click from a script (the library's preview) prints, and once printed prints the next one.

## Values to change

- `LINE` (script.js, default 0.12): The seconds the printer takes to feed a stretch of paper.
- `SHAKE` (script.js, default 0.6): How much the printer shakes while it prints, in pixels.
- `TILT` (script.js, default -2.5): How the receipt leans once it is torn off, in degrees.

## Pitfalls

- The sheet grows in height, not with a scale: with scaleY the letters would be squashed. And it grows upwards because the box is pinned at the bottom, over the slot.
- The jagged edge is a clip-path worked out on the sheet's real size at the end of printing: set earlier, it would cut the lines still to print.
- The hum is an endless tween (repeat -1): it must be stopped by hand with kill() and the button put back at x 0, or it would stay half a pixel off.
- The room above the printer is fixed (300 pixels) and lets the pointer through: the receipt coming out does not push the page down or cover the button.
- Presses while printing and while the receipt flies away are ignored: two prints at once would put two timelines on the same sheet.

Animorio, 2026