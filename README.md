# Babbo Natale entro mezzanotte

Un gioco natalizio per browser: pilota la slitta sopra i tetti di otto città, centra i camini con la stella e consegna tutti i regali prima di mezzanotte.

**Gioca:** https://notael-lab.github.io/babbo-natale-entro-mezzanotte/

## Comandi

| | Computer | Telefono |
|---|---|---|
| Volare | Mouse, frecce o WASD | Trascina il dito |
| Lasciare un regalo | Clic o Spazio | Tocca ovunque, anche con un secondo dito |
| Pausa | Esc o P | Pulsante in alto |

In modalità **Facile** i regali partono da soli quando voli basso sopra un camino, ne servono un quarto in meno e gli urti costano la metà.

## Regole

- Ogni livello parte alle 23:00. A mezzanotte il tempo scade: la luna fa da orologio.
- Un urto costa 4 minuti, un regalo sprecato 1.
- Il biscotto restituisce 3 minuti, la campana dà uno scudo, 4 consegne di fila valgono 2 minuti.
- Con almeno 10 minuti di anticipo prendi 2 stelle, con 20 ne prendi 3.

## Livelli

Sydney (gabbiani), Tokyo (lanterne), Il Cairo (vento), Roma (antenne), Parigi (fuochi d'artificio), Londra (temporali), New York (aerei), Polo Nord (pupazzi di neve).

## Sviluppo

HTML, CSS e JavaScript senza dipendenze né build: basta aprire `index.html`.

- `js/game.js`: livelli e difficoltà (tabella `LEVELS`), fisica, schermate
- `js/art.js`: tutti i disegni, su canvas
- `js/audio.js`: musica ed effetti
