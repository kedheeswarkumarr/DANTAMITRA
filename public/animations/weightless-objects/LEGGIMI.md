# Gli oggetti senza peso

La pagina «non trovata» di un negozio inventato, Paper Moon, su un rosa acceso: in alto il nome e tre voci, in basso «Back to the shop» ed «Error 404». In mezzo scorre da destra a sinistra, senza fine, la scritta enorme «Nothing here yet» con una stella a quattro punte fra una copia e l’altra. Sette cubi in tre misure compaiono con un piccolo scatto, uno dopo l’altro: due di vetro azzurrato, un dado, una zolletta di zucchero, una caramella a righe, uno di gomma verde e uno cromato. Ognuno gira su sé stesso in 3D senza fermarsi e intanto va alla deriva sulla pagina in una direzione a caso, ruotando anche nel piano; parte un po’ più veloce e rallenta fino a una velocità tranquilla che poi tiene. Quando tocca un bordo rimbalza, e il colpo lo fa girare più forte o al contrario. Alcuni passano davanti alle lettere, altri dietro. Col puntatore vicino un cubo viene spinto via e si mette a girare.

## Come si usa

Apri index.html in un browser. Le librerie arrivano da jsDelivr: in produzione puoi scaricarle e servirle dal tuo dominio.

## Come funziona

- **Posizioni in frazioni di pagina.** Ogni cubo ha un centro fra 0 e 1 in larghezza e in altezza, una velocità nelle stesse unità al millisecondo, un angolo e una rotazione in gradi al millisecondo. Così gli stessi numeri valgono a ogni misura, e allargando la finestra i cubi restano dove sono. Lo script muove e gira solo la scatola di ogni cubo, con un translate3d e un rotate.
- **La crociera.** Ogni cubo parte in una direzione a caso a una velocità fra 0,00006 e 0,00014, e a ogni sessantesimo di secondo tiene il 99,6% della velocità che supera la crociera di 0,0001: rallenta fino a lì e poi non si ferma più. La rotazione parte fino a 0,02 gradi al millisecondo e si smorza allo stesso modo.
- **I bordi e il rimbalzo.** Il bordo che conta è quello della scatola del cubo girata del suo angolo: la mezza misura vale metà lato per la somma di |cos| e |sin|. Toccando un muro la velocità che va contro il muro si rovescia, e la velocità lungo il muro, moltiplicata per 150, si aggiunge alla rotazione; la rotazione non supera mai 0,15 gradi al millisecondo.
- **La spinta del puntatore.** Se il puntatore è a meno di 0,12 dal centro di un cubo, il cubo riceve una spinta in direzione opposta, forte quanto (1 − distanza / 0,12) × 0,000001 per millisecondo, e una rotazione nel verso della spinta. Le distanze sono in frazioni di pagina, quindi la zona che spinge è un poco più larga che alta, come nel sito.
- **Il nastro e i cubi in 3D.** Il titolo è una fila di copie della stessa scritta: tante quante servono a coprire la pagina e una in più, spostate di 0,15 pixel al millisecondo e riportate indietro della larghezza di una copia; quelle fuori dalla pagina si nascondono. Ogni cubo è fatto di sei facce in CSS 3D che girano con un’animazione su un asse storto, con una luce finta: ogni faccia è più chiara o più scura di un tanto fisso.

## Valori da cambiare

- `SPEED` (script.js, di partenza [0.00006, 0.00014]): La velocità di partenza, a caso fra le due, in pagine al millisecondo.
- `CRUISE` (script.js, di partenza 0.0001): La velocità a cui ogni cubo rallenta e che poi tiene.
- `DRAG` (script.js, di partenza 0.996): Quanta velocità e rotazione in più si tengono a ogni sessantesimo di secondo.
- `SPIN` (script.js, di partenza 0.02): La rotazione di partenza, al massimo, in gradi al millisecondo.
- `SPIN_MAX` (script.js, di partenza 0.15): La rotazione più veloce che un cubo può avere.
- `PUSH` (script.js, di partenza [0.12, 0.000001]): Il puntatore: da quanto vicino spinge, in pagine, e quanto forte.
- `KICK` (script.js, di partenza 150): Quanto un rimbalzo o una spinta diventano rotazione.
- `TICKER` (script.js, di partenza 0.15): Quanto in fretta scorre il titolo, in pixel al millisecondo.

## Trappole

- Nel sito lo smorzamento è di 0,996 a fotogramma, quindi su uno schermo a 120 Hz i cubi rallentano il doppio più in fretta: qui vale 0,996 ogni sessantesimo di secondo, elevato al tempo passato.
- Il bordo di un cubo girato non è quello del suo lato: senza la scatola girata un cubo di traverso esce per metà dalla pagina prima di rimbalzare.
- Il cubo in 3D gira con un’animazione CSS e la sua scatola con lo script: se fossero lo stesso elemento il transform dello script cancellerebbe la rotazione 3D.
- Le copie del titolo si contano dopo che il carattere è caricato: col carattere di ripiego la scritta è più corta e in fondo al nastro resterebbe un buco.
- Le facce di vetro sono semitrasparenti e si vedono una attraverso l’altra: per questo hanno backface-visibility visibile, che per gli altri materiali non cambia niente.

---

# The weightless objects

The «not found» page of a made-up shop, Paper Moon, on a bright pink: at the top the name and three links, at the bottom «Back to the shop» and «Error 404». Across the middle the giant words «Nothing here yet» run from right to left, endlessly, with a four-pointed star between one copy and the next. Seven cubes in three sizes pop in one after the other: two of bluish glass, a die, a sugar cube, a striped candy, one of green rubber and one of chrome. Each turns round in 3D without stopping and meanwhile drifts across the page in a random direction, also turning in the plane; it starts a little faster and slows down to a quiet speed it then keeps. When it touches an edge it bounces, and the knock makes it turn harder or the other way. Some pass in front of the letters, some behind. With the pointer near, a cube is pushed away and starts to spin.

## How to use it

Open index.html in a browser. Libraries load from jsDelivr: in production you can download them and serve them from your own domain.

## How it works

- **Positions in fractions of the page.** Each cube has a centre between 0 and 1 across and down, a speed in the same units per millisecond, an angle and a spin in degrees a millisecond. So the same numbers work at any size, and widening the window keeps the cubes where they are. The script only moves and turns each cube’s box, with a translate3d and a rotate.
- **The cruise.** Each cube sets off in a random direction at a speed between 0.00006 and 0.00014, and every sixtieth of a second keeps 99.6% of the speed above the cruise of 0.0001: it slows down to there and then never stops. The spin starts at up to 0.02 degrees a millisecond and fades the same way.
- **The edges and the bounce.** The edge that counts is that of the cube’s box turned by its angle: the half-size is half the side times the sum of |cos| and |sin|. Touching a wall the speed going into the wall is reversed, and the speed along the wall, times 150, is added to the spin; the spin never goes past 0.15 degrees a millisecond.
- **The push of the pointer.** If the pointer is closer than 0.12 to a cube’s centre, the cube gets a push the other way, as strong as (1 − distance / 0.12) × 0.000001 per millisecond, and a spin in the direction of the push. Distances are in fractions of the page, so the pushing zone is a little wider than it is tall, as on the site.
- **The ticker and the 3D cubes.** The title is a row of copies of the same words: as many as it takes to cover the page plus one, moved 0.15 pixels a millisecond and taken back by the width of one copy; those outside the page are hidden. Each cube is six faces in CSS 3D turning with an animation around a slanted axis, with a fake light: each face is lighter or darker by a fixed amount.

## Values to change

- `SPEED` (script.js, default [0.00006, 0.00014]): The starting speed, at random between the two, in pages a millisecond.
- `CRUISE` (script.js, default 0.0001): The speed every cube slows down to and then keeps.
- `DRAG` (script.js, default 0.996): How much of the extra speed and spin is kept every sixtieth of a second.
- `SPIN` (script.js, default 0.02): The starting spin, at most, in degrees a millisecond.
- `SPIN_MAX` (script.js, default 0.15): The fastest a cube may spin.
- `PUSH` (script.js, default [0.12, 0.000001]): The pointer: how near it pushes, in pages, and how hard.
- `KICK` (script.js, default 150): How much a bounce or a push turns into spin.
- `TICKER` (script.js, default 0.15): How fast the title runs, in pixels a millisecond.

## Pitfalls

- On the site the drag is 0.996 a frame, so on a 120 Hz screen the cubes slow down twice as fast: here it is 0.996 every sixtieth of a second, raised to the time passed.
- The edge of a turned cube is not its side: without the turned box, a cube lying askew goes half off the page before it bounces.
- The 3D cube turns with a CSS animation and its box with the script: were they the same element, the script’s transform would wipe out the 3D turn.
- The copies of the title are counted after the font has loaded: with the fallback font the words are shorter and a gap would be left at the end of the ticker.
- The glass faces are half see-through and show through one another: that is why they keep backface-visibility visible, which changes nothing for the other materials.

Animorio, 2026