# Pagina 404 col refuso

Su un fondo bianco caldo la pagina 404 di Halden Outerwear, un negozio di cappotti inventato. In alto una barra dell’indirizzo chiara a pillola, col lucchetto, il dominio halden.co in grigio e il percorso sbagliato /colections/winter-coats; sotto «colections» una linea ondulata rossa sottile, come quella del correttore, che si disegna da sinistra. Al centro un grande 404 in Fraunces: le tre cifre salgono storte e leggere e si raddrizzano su una molla, prendendo peso mentre si posano; dove passa il puntatore le cifre vicine diventano più nere. Sotto la frase «This page took a wrong turn.», l’etichetta Did you mean con tre pillole (/collections/winter-coats, /collections e /journal) e il campo Search the shop col suo cursore che lampeggia e il tasto / per arrivarci. Passando su una pillola, il fondo scuro la riempie da sinistra e la freccia avanza di tre pixel; nella barra compare un cursore rosso, il pezzo sbagliato si cancella e quello giusto si scrive lettera per lettera, e la linea ondulata si distende in una linea dritta e svanisce, mentre il 404 si ammorbidisce un poco. Lasciando la pillola l’indirizzo torna a quello sbagliato e la linea si ridisegna. Al clic il 404 si alza e si sfoca, da sotto sale l’anteprima della pagina giusta (i cappotti con tre tessuti e i prezzi, l’elenco delle collezioni o gli articoli del giornale) col tasto Back; dopo poco la pagina torna da sola, le cifre rimbalzano e l’indirizzo si sbaglia di nuovo. Lasciata sola, la pagina fa il giro da sé e alla fine scrive «wool coat» nella ricerca.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **L’indirizzo che si riscrive.** Il percorso è un solo nodo di testo. Per andare da quello sbagliato a quello giusto si cerca la parte uguale all’inizio e alla fine; quello che resta in mezzo si cancella da destra un carattere alla volta (ERASE secondi l’uno) e poi si scrivono le lettere nuove (TYPE secondi, con un ritmo un po’ irregolare). Ogni passo è una call di una timeline GSAP, così si può interrompere a metà e ripartire verso un altro indirizzo. Il cursore rosso si mette dove si scrive misurando con un Range il carattere accanto.
- **La linea ondulata.** Un piccolo svg sotto la barra, rifatto a ogni fotogramma dal ticker di GSAP: si misura con un Range il primo pezzo del percorso (dalla prima barra alla seconda) e si disegna un tracciato di curve quadratiche alte WAVE pixel. Per distenderla si porta l’altezza a zero, poi la si sfuma; per ridisegnarla si anima strokeDashoffset su pathLength 1, con autoRound spento. Le misure si dividono per la scala della barra, così restano giuste anche quando il visore rimpicciolisce la demo.
- **Il 404 a molla.** Le cifre usano font-variation-settings con tre variabili CSS: --w per il peso, --p per il peso in più vicino al puntatore e --s per l’asse SOFT di Fraunces. GSAP anima --w da 200 a WEIGHT mentre le cifre salgono con elastic.out; quickTo porta --p verso un valore che dipende dalla distanza del puntatore da ogni cifra.

## Valori da cambiare

- `TYPE` (script.js, di partenza 0.065): Secondi per lettera quando l’indirizzo scrive il percorso giusto.
- `ERASE` (script.js, di partenza 0.034): Secondi per lettera quando l’indirizzo cancella il pezzo sbagliato.
- `WAVE` (script.js, di partenza 1.6): Altezza della linea ondulata sotto il pezzo sbagliato, in pixel.
- `SPRING` (script.js, di partenza 0.55): Rimbalzo delle cifre del 404 quando si posano (più basso = più rimbalzo).
- `WEIGHT` (script.js, di partenza 560): Peso del 404 a riposo (Fraunces va da 100 a 900).
- `NEAR` (script.js, di partenza 220): Peso in più che prendono le cifre vicino al puntatore.
- `SWAP` (script.js, di partenza 0.6): Secondi del passaggio all’anteprima e del ritorno.
- `HOLD` (script.js, di partenza 2.4): Secondi in cui l’anteprima resta prima che la pagina torni da sola.
- `BLINK` (script.js, di partenza 0.53): Secondi in cui il cursore resta acceso, poi spento.
- `AUTO` (script.js, di partenza 1.6): Secondi prima che la pagina faccia il giro da sola, se nessuno la tocca.

## Trappole

- Le misure della linea ondulata e del cursore si prendono con getBoundingClientRect, che è già scalato quando il visore rimpicciolisce la demo: vanno divise per la scala della barra (larghezza misurata diviso offsetWidth), altrimenti la linea scivola fuori dal pezzo sbagliato.
- Cambiando pillola a metà della riscrittura la timeline vecchia va fermata e la nuova parte dal testo che c’è in quel momento, non da quello sbagliato: altrimenti le lettere saltano.
- Il tracciato della linea va da 0 a 1 con pathLength: senza autoRound spento GSAP arrotonda strokeDashoffset e la linea compare di colpo invece di disegnarsi.

---

# Typo 404 page

On a warm white ground, the 404 page of Halden Outerwear, a made-up coat shop. At the top a light pill-shaped address bar, with the padlock, the domain halden.co in grey and the wrong path /colections/winter-coats; under «colections» a thin red wavy line, like the spell checker’s, drawing itself from the left. In the middle a big 404 in Fraunces: the three digits rise tilted and light and straighten on a spring, gaining weight as they land; wherever the pointer passes the nearest digits grow darker. Below, the line «This page took a wrong turn.», the label Did you mean with three pills (/collections/winter-coats, /collections and /journal) and the Search the shop field with its blinking caret and the / key to reach it. Over a pill, a dark ground fills it from the left and the arrow steps three pixels on; a red caret appears in the bar, the wrong part is deleted and the right one typed letter by letter, and the wavy line straightens into a line and fades, while the 404 softens a little. Leaving the pill the address goes back to the wrong one and the line draws itself again. On click the 404 lifts and blurs, the preview of the right page rises from below (the coats with three fabrics and their prices, the list of collections or the journal’s articles) with a Back button; soon the page comes back by itself, the digits bounce and the address goes wrong again. Left alone, the page runs through by itself and at the end types «wool coat» into the search.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **The address that rewrites itself.** The path is a single text node. To go from the wrong one to the right one the common part at the start and at the end is found; what is left in the middle is deleted from the right one character at a time (ERASE seconds each), then the new letters are typed (TYPE seconds, in a slightly uneven rhythm). Each step is a call in a GSAP timeline, so it can be stopped halfway and set off towards another address. The red caret is placed where the typing happens by measuring the next character with a Range.
- **The wavy line.** A small svg under the bar, redrawn on every frame by GSAP’s ticker: a Range measures the first segment of the path (from the first slash to the second) and a path of quadratic curves WAVE pixels tall is drawn. To straighten it its height goes to zero, then it fades; to draw it again strokeDashoffset is animated on pathLength 1, with autoRound off. Measures are divided by the bar’s scale, so they stay right when the viewer shrinks the demo.
- **The spring 404.** The digits use font-variation-settings with three CSS variables: --w for the weight, --p for the extra weight near the pointer and --s for Fraunces’s SOFT axis. GSAP animates --w from 200 to WEIGHT while the digits rise with elastic.out; quickTo moves --p towards a value that depends on how far the pointer is from each digit.

## Values to change

- `TYPE` (script.js, default 0.065): Seconds per letter when the address types the right path.
- `ERASE` (script.js, default 0.034): Seconds per letter when the address deletes the wrong part.
- `WAVE` (script.js, default 1.6): Height of the wavy line under the wrong segment, in pixels.
- `SPRING` (script.js, default 0.55): Bounce of the 404 digits when they settle (lower = more bounce).
- `WEIGHT` (script.js, default 560): Weight of the 404 at rest (Fraunces goes from 100 to 900).
- `NEAR` (script.js, default 220): Extra weight the digits take when the pointer is close.
- `SWAP` (script.js, default 0.6): Seconds the page takes to pass to the preview and back.
- `HOLD` (script.js, default 2.4): Seconds the preview stays before the page comes back by itself.
- `BLINK` (script.js, default 0.53): Seconds the caret stays on, then off.
- `AUTO` (script.js, default 1.6): Seconds before the page runs through by itself, when nobody touches it.

## Pitfalls

- The wavy line and the caret are measured with getBoundingClientRect, which is already scaled when the viewer shrinks the demo: divide by the bar’s scale (measured width over offsetWidth), or the line slides off the misspelt part.
- Switching pill halfway through the rewrite, the old timeline is stopped and the new one starts from the text that is there at that moment, not from the wrong one: otherwise letters jump.
- The line’s path goes from 0 to 1 with pathLength: without autoRound off GSAP rounds strokeDashoffset and the line pops in instead of drawing itself.

Animorio, 2026