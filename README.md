# Mazzate! Il torneo di Succivo

Picchiaduro 3D da browser con i diciotto del gruppo. Gira su telefono, tablet e computer, senza installare niente.

## Metterlo sul telefono

- **iPhone e iPad**: apri la pagina con Safari, Condividi, Aggiungi alla schermata Home.
- **Android**: apri la pagina e scarica l'app (`mazzate.apk`).

Dopo la prima apertura funziona anche senza internet, tranne le sfide online.

Quando cambi un file, aumenta `VERSIONE` in cima a `sw.js`: i telefoni si aggiornano da soli. L'app Android va invece ricostruita e riscaricata.

## Comandi

| | Schermo | Giocatore 1 | Giocatore 2 |
|---|---|---|---|
| Movimento | leva | W A S D | frecce |
| Pugno rapido / forte | giallo / rosso | U / I | 4 / 5 |
| Calcio rapido / forte | blu / verde | J / K | 1 / 2 |
| Mossa firmata | stella | L | 3 |
| Presa | Presa | O | 6 |
| Furia | Furia | P o spazio | 0 |

I numeri del giocatore 2 sono quelli del tastierino. Funzionano anche i controller.

## Dove si cambiano le cose

- `js/personaggi.js`: aspetto, altezza, fisico, viso, capelli e abiti
- `js/testa.js`: teste, capelli, barba e occhiali in stile cartone
- `js/mosse.js`: mosse, stili, furie, battute; `POT` regola la potenza di ognuno
- `js/arene.js`: le sei arene
- `js/testi.js`: rivali e finali del torneo
- `js/anim.js`: guardie e animazioni

## Online

I due telefoni si trovano con un codice di quattro lettere attraverso due server MQTT pubblici, poi si collegano direttamente (WebRTC). Se il collegamento diretto non riesce, la partita passa dal server.

## Crediti

three.js 0.180 (licenza MIT). Caratteri Alfa Slab One e Barlow Condensed (SIL Open Font License). Modelli, animazioni, arene, musica e suoni sono generati dal codice.
