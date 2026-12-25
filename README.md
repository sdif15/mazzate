# Mazzate! Il torneo di Succivo

Picchiaduro 3D da browser con i ventisette del gruppo. Gira su telefono, tablet e computer, senza installare niente.

## Metterlo sul telefono

- **iPhone e iPad**: apri la pagina con Safari, Condividi, Aggiungi alla schermata Home.
- **Android**: apri la pagina e scarica l'app (`mazzate.apk`).

Dopo la prima apertura funziona anche senza internet, tranne le sfide online.

Quando cambi un file, aumenta `VERSIONE` in cima a `sw.js`: i telefoni la cercano appena si apre il gioco e si aggiornano da soli (`js/versione.js`). Se cambiano le regole dello scontro (`sim.js`, `mosse.js`) aumenta anche `REGOLE` in `rete.js`: chi ha la versione vecchia non può sfidare online chi ha la nuova. L'app Android va invece ricostruita e riscaricata: quando sul sito c'è una versione più nuova lo dice lei.

## Comandi

| | Schermo | Tastiera |
|---|---|---|
| Movimento | leva | W A S D oppure frecce |
| Pugno rapido / forte | giallo / rosso | U / I |
| Calcio basso / alto | blu / verde | J / K |
| Presa: afferra anche chi para | rapido + basso insieme | U + J, oppure O |
| Colpo stella: la mossa personale. Cambia con la leva avanti o giù | rapido + forte insieme | U + I, oppure L |
| Parry, solo contro la mossa speciale | PARRY, al posto dei tasti appena parte | H, con lo stesso cerchio sullo schermo |
| Furia, la mossa speciale | tasto rosso, appare a barra piena | P o spazio |
| Parata | leva indietro; giù e indietro per i colpi bassi | |
| Parata perfetta | leva indietro proprio mentre arriva il colpo | |
| Liberarsi da una presa | un pugno, subito | U o I |

I due tasti insieme non chiedono precisione: il secondo può arrivare fino a un decimo di secondo dopo. Sullo schermo basta anche un dito solo in mezzo ai due. Funzionano anche i controller.

Il tutorial si presenta da solo alla prima apertura: dieci lezioni brevi, con il tasto giusto che si illumina. Resta in Allenamento.

Ripetere sempre lo stesso tasto non conviene: dal terzo colpo di fila (dal quarto per il pugno rapido, dal secondo per il colpo stella) si diventa "prevedibili", cioè il colpo parte in ritardo e fa meno male, finché non si cambia tasto o si aspetta un secondo e mezzo. I colpi alti passano sopra chi si abbassa. La regola sta in `NOIA`, in `js/sim.js`. In ginocchio si crolla una volta sola per combo, e chi si rialza può già parare: nessuno può restare bloccato.

La mossa speciale passa attraverso la guardia. Si evita in due modi: con il parry a tempo, oppure con la distanza (due colpetti indietro).

Per il parry basta seguire il cerchio: si chiude, tocca il pulsante e diventa verde. Da lì al colpo passano quattro decimi di secondo, e chi preme in quel momento para sempre, anche se era a metà di un calcio. Troppo presto non vale e blocca il pulsante per un terzo di secondo: tartassarlo non serve. In ginocchio, in aria e a terra non si può, e il pulsante non compare. Per allenarsi: Allenamento libero, pausa, manichino «mossa speciale».

La barra sotto la vita carica la Furia: sale colpendo, incassando e parando, più in fretta quando si è messi male, e resta da un round all'altro.

## Storia, monete e negozio

La storia ha tre parti, con tre stelle per capitolo. "La coppa scomparsa" (dodici capitoli) sblocca la statua d'oro; "Il tabellone sbagliato" (cinque) regala la maglia "Sei e sette"; "Il futuro in bacheca" (sei) è di Robi e Francesco e regala il vestito "Ologramma". Quando arriva qualcuno di nuovo, la storia si allunga in fondo.

Le monete si guadagnano giocando: di più vincendo, alzando la difficoltà e parando bene, e ogni stella nuova della storia ne vale 40. Nel negozio si comprano vestiti e accessori che poi possono usare tutti i ventisette; si vedono anche nelle sfide online. Non cambiano la forza di nessuno. Monete, acquisti e stelle restano sul dispositivo.

## Portare i progressi su un altro dispositivo

Opzioni, I tuoi progressi. Il codice breve (otto lettere) si scrive a mano sull'altro dispositivo mentre la finestra è aperta. Quello lungo comincia per MZT, contiene tutto e vale sempre, anche senza internet. Prima di sostituire qualcosa il gioco mostra i due salvataggi a confronto, e per due settimane si può tornare indietro.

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
- `js/posa.js`: scheletro, limiti delle articolazioni e braccia che girano attorno al corpo invece di attraversarlo
- `js/torneo.js`: calendario, classifica e tabellone dei tornei online
- `js/scuola.js`: il tutorial, dieci lezioni
- `js/progressi.js`: i codici per portare i progressi altrove; i suoi elenchi si allungano solo in fondo, altrimenti i codici vecchi non si leggono più
- la guardia, in `js/app.js` (`riapri`, `guardia`): se il telefono chiude la grafica 3D la riapre a metà scontro, e se qualcosa resta fermo lo fa ripartire. Quello che succede si legge in fondo alle Opzioni
- `js/ritmo.js`: quando fare i passi di gioco e quando disegnare, a qualunque frequenza dello schermo
- `js/snello.js`: scolpisce le figure e toglie i triangoli che non si vedono; `js/gente.js` mette in posa il pubblico

## Online

I due telefoni si trovano con un codice di quattro lettere attraverso tre server MQTT pubblici, poi si collegano direttamente (WebRTC). Se il collegamento diretto non riesce, la partita passa dal server.

I codici che cominciano per T sono tornei: da 2 a 16 persone, all'italiana o a eliminazione diretta; se si è dispari entra un bot. Si entra col codice o col link d'invito (`#CODICE`). I dati del torneo stanno su tutti i telefoni (`js/salone.js`): se chi l'ha creato esce o il telefono si blocca, si continua lo stesso. Chi manca per 90 secondi perde a tavolino lo scontro.

## Crediti

three.js 0.180 (licenza MIT). Caratteri Alfa Slab One e Barlow Condensed (SIL Open Font License). Modelli, arene, musica e suoni sono generati dal codice.

Pugni, calci, cadute e rialzate vengono da movimenti registrati su persone vere: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Conversione BVH di Bruce Hahne (cgspeed).
