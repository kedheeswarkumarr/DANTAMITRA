# Il pulsante del carrello

Su un fondo nero una pillola chiara con una borsa e la scritta Add to cart. Premuta, la borsa fa un saltello e vola via in alto insieme alla scritta, la pillola si stringe con un piccolo rimbalzo e si schiaccia un attimo come una gelatina, e dentro compaiono uno dopo l’altro un cestino rosso su un tondo chiaro, un più bianco su un tondo nero e in mezzo il numero 1, tutti con uno scatto che va oltre e torna; sopra la pillola sale un +1 che svanisce. Il più aggiunge uno (il numero rotola in su e sale un altro +1), fino a 9, dove invece trema; il meno toglie uno e il numero rotola in giù. A due il cestino diventa un meno girando, e a uno torna cestino. Il cestino riapre il contatore nel pulsante: i tre pezzi si rimpiccioliscono, la pillola si allarga e la borsa e la scritta tornano dall’alto. All’apertura la pillola sale e la borsa fa un saltello.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Due cose nella stessa pillola.** Dentro la pillola ci sono il pulsante e il contatore, uno sopra l’altro, larghi quanto il loro contenuto; la pillola taglia quello che sporge e ha la larghezza di quello che si vede. Le due larghezze si misurano dal contenuto, e di nuovo quando arriva il carattere (con un ResizeObserver), così non si scrivono a mano.
- **Il passaggio.** GSAP porta la larghezza della pillola da quella del pulsante a quella del contatore in MORPH secondi con back.out, mentre scaleY fa 0,9, 1,04 e 1. La borsa sale e ruota, poi vola via con la scritta; il meno, il più e il numero entrano con scale da 0,3 e back.out(SPRING), a qualche centesimo di secondo l’uno dall’altro. Il ritorno è lo stesso al contrario.
- **Il numero e il +1.** Il numero rotola come in un contatore: la cifra nuova entra sotto la vecchia e salgono insieme in ROLL secondi (scendono togliendo). Il +1 è una scritta sopra la pillola che sale di 46 pixel e svanisce.
- **Il meno e il cestino.** Sono due tracciati nello stesso pulsante: passando dall’uno all’altro, quello che se ne va gira di 90 gradi rimpicciolendo e quello che arriva entra girando dall’altra parte con back.out. Cambia anche il nome per gli screen reader: Remove one, o Remove from cart.
- **Tastiera.** Il contatore è un gruppo con il suo nome (Quantity) e una riga di stato dice ogni numero. Con la tastiera il focus segue: dal pulsante al più quando il contatore compare, e dal cestino al pulsante quando torna. Col dito no, perché Safari su iPhone ci disegnerebbe il bordo del focus.

## Valori da cambiare

- `MAX` (script.js, di partenza 9): Il massimo che si può mettere nel carrello.
- `MORPH` (script.js, di partenza 0.55): I secondi della pillola che si stringe nel contatore, e che si riapre.
- `ROLL` (script.js, di partenza 0.4): I secondi in cui rotola una cifra del numero.
- `SPRING` (script.js, di partenza 2): Quanto vanno oltre il meno, il numero e il più mentre compaiono.

## Trappole

- Il pulsante e il contatore stanno uno sopra l’altro con visibility: hidden su quello che non si vede: con display: none non si potrebbero misurare, e senza nasconderli il tasto Tab passerebbe anche su quello invisibile.
- La pillola va centrata dal suo contenitore (qui una griglia), così stringendosi resta in mezzo: allargandosi da un lato solo, il suo centro si sposterebbe.
- Un tocco veloce sul più non deve aspettare: i pulsanti hanno touch-action: manipulation, o su iPhone ogni tocco aspetterebbe un possibile doppio tocco.
- Il +1 si centra con la proprietà translate e si muove con GSAP: il transform in linea di GSAP cancellerebbe un translate(-50%) scritto dentro transform nel CSS.

---

# The add to cart button

On a black background a light pill with a bag and the words Add to cart. Pressed, the bag hops and flies off upwards together with the words, the pill closes up with a little bounce and squashes for a moment like jelly, and inside, one after the other, come a red bin on a light disc, a white plus on a black disc and the number 1 between them, all with a pop that overshoots and comes back; above the pill a +1 rises and fades. The plus adds one (the number rolls up and another +1 rises), up to 9, where it shakes instead; the minus takes one away and the number rolls down. At two the bin turns into a minus, spinning, and at one it is a bin again. The bin opens the counter back into the button: the three pieces shrink away, the pill widens and the bag and the words come back from above. When the page opens the pill rises and the bag hops.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **Two things in one pill.** Inside the pill are the button and the counter, one over the other, as wide as their content; the pill cuts what sticks out and is as wide as what shows. Both widths are measured from the content, and again when the typeface arrives (with a ResizeObserver), so they are never written by hand.
- **The change.** GSAP takes the pill’s width from the button’s to the counter’s in MORPH seconds with back.out, while scaleY goes 0.9, 1.04 and 1. The bag rises and turns, then flies off with the words; the minus, the plus and the number come in with scale from 0.3 and back.out(SPRING), a few hundredths of a second apart. Going back is the same in reverse.
- **The number and the +1.** The number rolls as in a counter: the new figure comes in below the old one and they go up together in ROLL seconds (down when taking away). The +1 is a word above the pill that rises 46 pixels and fades.
- **The minus and the bin.** They are two paths in the same button: going from one to the other, the one leaving turns 90 degrees as it shrinks and the one arriving comes in turning the other way with back.out. The name for screen readers changes too: Remove one, or Remove from cart.
- **Keyboard.** The counter is a group with its own name (Quantity) and a status line says every number. With the keyboard the focus follows: from the button to the plus when the counter appears, and from the bin to the button when it goes back. Not with a finger, because Safari on iPhone would draw the focus ring on it.

## Values to change

- `MAX` (script.js, default 9): The most you can put in the cart.
- `MORPH` (script.js, default 0.55): The seconds of the pill closing up into the counter, and opening back.
- `ROLL` (script.js, default 0.4): The seconds a figure of the number takes to roll.
- `SPRING` (script.js, default 2): How far the minus, the number and the plus overshoot as they pop in.

## Pitfalls

- The button and the counter sit one over the other with visibility: hidden on the one that does not show: with display: none they could not be measured, and without hiding them the Tab key would also land on the invisible one.
- The pill must be centred by its container (here a grid), so it stays in the middle as it closes up: growing from one side only, its centre would move.
- A quick tap on the plus must not wait: the buttons have touch-action: manipulation, or on iPhone every tap would wait for a possible double tap.
- The +1 is centred with the translate property and moved with GSAP: GSAP’s inline transform would wipe out a translate(-50%) written inside transform in the CSS.

Animorio, 2026