# Mazzate! Il torneo di Succivo

Picchiaduro 3D da browser con i diciotto del gruppo. Gira su telefono, tablet e computer, senza installare niente.

## Metterlo sul telefono

- **iPhone e iPad**: apri la pagina con Safari, Condividi, Aggiungi alla schermata Home.
- **Android**: apri la pagina e scarica l'app (`mazzate.apk`).

Dopo la prima apertura funziona anche senza internet, tranne le sfide online.

Quando cambi un file, aumenta `VERSIONE` in cima a `sw.js`: i telefoni si aggiornano da soli. Se cambiano le regole dello scontro (`sim.js`, `mosse.js`) aumenta anche `REGOLE` in `rete.js`: chi ha la versione vecchia non può sfidare online chi ha la nuova. L'app Android va invece ricostruita e riscaricata.

## Comandi

| | Schermo | Giocatore 1 | Giocatore 2 |
|---|---|---|---|
| Movimento | leva | W A S D | frecce |
| Pugno rapido / forte | giallo / rosso | U / I | 4 / 5 |
| Calcio rapido / forte | blu / verde | J / K | 1 / 2 |
| Mossa firmata | i due pugni insieme (un dito in mezzo) | U + I, oppure L | 4 + 5, oppure 3 |
| Presa | pugno e calcio insieme (un dito in mezzo) | U + J, oppure O | 4 + 1, oppure 6 |
| Furia | tasto rosso, appare a barra piena | P o spazio | 0 |
| Parata | tieni indietro; giù e indietro per i colpi bassi | | |
| Parata perfetta | premi indietro mentre arriva il colpo | | |

I numeri del giocatore 2 sono quelli del tastierino. Funzionano anche i controller.

La barra sotto la vita carica la Furia: sale colpendo, incassando e parando, più in fretta quando si è messi male, e resta da un round all'altro.

## Dove si cambiano le cose

- `js/personaggi.js`: aspetto, altezza, fisico, viso, capelli e abiti
- `js/testa.js`: teste, capelli, barba e occhiali in stile cartone
- `js/mosse.js`: mosse, stili, furie, battute; `POT` regola la potenza di ognuno
- `js/arene.js`: le sei arene
- `js/testi.js`: rivali e finali del torneo
- `js/anim.js`: guardie e animazioni scritte a mano
- `js/clip.js`: colpi, cadute e rialzate presi da persone vere; si rigenera con gli script in `attrezzi/`
- `js/posa.js`: scheletro e limiti delle articolazioni
- `js/torneo.js`: calendario, classifica e tabellone dei tornei online

## Online

I due telefoni si trovano con un codice di quattro lettere attraverso due server MQTT pubblici, poi si collegano direttamente (WebRTC). Se il collegamento diretto non riesce, la partita passa dal server.

I codici che cominciano per T sono tornei: da 3 a 16 persone, all'italiana (3 punti a vittoria, poi differenza round, scontri diretti e round vinti; spareggio se i primi sono pari in tutto) o a eliminazione diretta. Tiene i conti il telefono di chi organizza; se esce, prosegue un altro. Chi manca per un minuto perde a tavolino. Chi aspetta può guardare gli incontri in corso.

## Crediti

three.js 0.180 (licenza MIT). Caratteri Alfa Slab One e Barlow Condensed (SIL Open Font License). Modelli, arene, musica e suoni sono generati dal codice.

Pugni, calci, cadute e rialzate vengono da movimenti registrati su persone vere: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Conversione BVH di Bruce Hahne (cgspeed).
