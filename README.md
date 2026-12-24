# Mazzate! Il torneo di Succivo

Picchiaduro 3D da browser con i venticinque del gruppo. Gira su telefono, tablet e computer, senza installare niente.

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
| Calcio basso / alto | blu / verde | J / K | 1 / 2 |
| Mossa firmata | i due pugni insieme (un dito in mezzo) | U + I, oppure L | 4 + 5, oppure 3 |
| Parry (solo contro la mossa speciale) | tasto PARRY al posto della Furia, appena parte | H | 7 |
| Presa | pugno e calcio insieme (un dito in mezzo) | U + J, oppure O | 4 + 1, oppure 6 |
| Furia | tasto rosso, appare a barra piena | P o spazio | 0 |
| Parata | tieni indietro; giù e indietro per i colpi bassi | | |
| Parata perfetta | premi indietro mentre arriva il colpo | | |

I numeri del giocatore 2 sono quelli del tastierino. Funzionano anche i controller.

La barra sotto la vita carica la Furia: sale colpendo, incassando e parando, più in fretta quando si è messi male, e resta da un round all'altro.

## Storia, monete e negozio

La storia, "La coppa scomparsa", ha dodici capitoli con tre stelle l'uno. Finirla sblocca la statua d'oro.

Le monete si guadagnano giocando: di più vincendo, alzando la difficoltà e parando bene, e ogni stella nuova della storia ne vale 40. Nel negozio si comprano vestiti e accessori che poi possono usare tutti i venticinque; si vedono anche nelle sfide online. Non cambiano la forza di nessuno. Monete, acquisti e stelle restano sul dispositivo.

## Dove si cambiano le cose

- `js/personaggi.js`: aspetto, altezza, fisico, viso, capelli e abiti
- `js/testa.js`: teste, capelli, barba e occhiali in stile cartone
- `js/mosse.js`: mosse, stili, combo (`COMBO`), tempi e danni delle mosse speciali, battute; `POT` regola la potenza di ognuno
- `js/scene.js`: le mosse speciali di ognuno, scena per scena; `js/furie.js` è il motore che le fa girare
- `js/arene.js`: le sei arene
- `js/storia.js`: i capitoli, le battute e le stelle
- `js/accessori.js`: vestiti e accessori con i prezzi; `js/negozio.js` è la schermata
- `js/testi.js`: rivali e finali del torneo
- `js/anim.js`: guardie e animazioni scritte a mano
- `js/clip.js`: colpi, cadute e rialzate presi da persone vere; si rigenera con gli script in `attrezzi/`
- `js/posa.js`: scheletro e limiti delle articolazioni
- `js/torneo.js`: calendario, classifica e tabellone dei tornei online

## Online

I due telefoni si trovano con un codice di quattro lettere attraverso due server MQTT pubblici, poi si collegano direttamente (WebRTC). Se il collegamento diretto non riesce, la partita passa dal server.

I codici che cominciano per T sono tornei: da 2 a 16 persone, all'italiana o a eliminazione diretta; se si è dispari entra un bot. Si entra col codice o col link d'invito (`#CODICE`). I dati del torneo stanno su tutti i telefoni (`js/salone.js`): se chi l'ha creato esce o il telefono si blocca, si continua lo stesso. Chi manca per 90 secondi perde a tavolino lo scontro.

## Crediti

three.js 0.180 (licenza MIT). Caratteri Alfa Slab One e Barlow Condensed (SIL Open Font License). Modelli, arene, musica e suoni sono generati dal codice.

Pugni, calci, cadute e rialzate vengono da movimenti registrati su persone vere: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Conversione BVH di Bruce Hahne (cgspeed).
