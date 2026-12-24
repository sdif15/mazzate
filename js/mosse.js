// Le mosse. s avvio, a contatto, r recupero (in fotogrammi, 60 al secondo) · d danno · c distanza giusta · f quanto avanza
// lv: a alto, m medio, b basso, s basso speciale (si para in piedi o giù), p presa
// bl / ht: vantaggio su parata / a segno · hk: n normale, s barcolla, l lancia in aria, v vola via, k butta giù, c si piega in due · ch: lo stesso ma in contraccolpo
// om segue chi schiva · ar corazza · sa salta i bassi · gi passa sotto gli alti · av avvita in aria · te colpisce a terra · px onda a distanza · cm contromossa
const T = {
  jab: ['Diretto rapido', { an: 'jab', s: 10, a: 2, r: 15, lv: 'a', d: 6, c: .98, f: .16, bl: 1, ht: 8 }],
  uno2: ['Diretto', { an: 'diretto', s: 11, a: 2, r: 19, lv: 'a', d: 9, c: 1.08, f: .25, bl: -2, ht: 6 }],
  dir: ['Diretto pesante', { an: 'diretto', s: 13, a: 2, r: 20, lv: 'a', d: 15, c: 1.08, f: .35, bl: -5, ht: 6, ch: 's' }],
  gan: ['Gancio', { an: 'gancio', s: 13, a: 3, r: 20, lv: 'a', d: 14, c: .92, f: .25, bl: -4, ht: 7, ch: 's' }],
  ganD: ['Gancio pesante', { an: 'gancioD', s: 16, a: 3, r: 22, lv: 'a', d: 20, c: .95, f: .35, bl: -7, ht: 6, hk: 's', ch: 'v' }],
  mon: ['Montante', { an: 'montante', s: 15, a: 3, r: 27, lv: 'm', d: 18, c: .90, f: .30, bl: -12, hk: 'l' }],
  monS: ['Montantino', { an: 'montanteS', s: 13, a: 2, r: 20, lv: 'm', d: 12, c: .90, f: .25, bl: -4, ht: 5 }],
  monL: ['Montante dal basso', { an: 'montanteS', s: 15, a: 3, r: 26, lv: 'm', d: 17, c: .90, f: .25, bl: -12, hk: 'l' }],
  gom: ['Gomitata', { an: 'gomito', s: 14, a: 3, r: 21, lv: 'm', d: 17, c: .84, f: .55, bl: -6, ht: 5, ch: 'c' }],
  pal: ['Doppio palmo', { an: 'palmi', s: 16, a: 3, r: 24, lv: 'm', d: 22, c: 1.04, f: .55, bl: -9, hk: 'v' }],
  gir: ['Pugno girato', { an: 'girato', s: 18, a: 3, r: 22, lv: 'a', d: 21, c: 1.02, f: .30, bl: -5, ht: 6, hk: 's', ch: 'v', om: 1, av: 1 }],
  mar: ['Martello', { an: 'martello', s: 19, a: 3, r: 24, lv: 'm', d: 22, c: 1.00, f: .55, bl: -4, hk: 'k', te: 1 }],
  cor: ['Colpo al corpo', { an: 'corpo', s: 14, a: 2, r: 20, lv: 'm', d: 14, c: 1.05, f: .40, bl: -4, ht: 5, ch: 'c', gi: 1 }],
  pba: ['Pugno basso', { an: 'pugnoBasso', s: 10, a: 2, r: 16, lv: 's', d: 6, c: 1.00, f: .05, bl: -4, ht: 5, gi: 1, gf: 1 }],
  spa: ['Spallata', { an: 'spallata', s: 18, a: 4, r: 26, lv: 'm', d: 24, c: .82, f: 1.15, bl: -10, hk: 'v' }],
  tes: ['Testata', { an: 'testata', s: 13, a: 3, r: 26, lv: 'm', d: 20, c: .86, f: .40, bl: -11, ht: 5, hk: 's' }],
  ven: ['Rovescio', { an: 'ventaglio', s: 14, a: 3, r: 19, lv: 'a', d: 12, c: 1.02, f: .20, bl: -2, ht: 7, om: 1 }],
  fro: ['Calcio frontale', { an: 'frontale', s: 14, a: 3, r: 21, lv: 'm', d: 11, c: 1.18, f: .20, bl: -9, ht: 4, ch: 's' }],
  froD: ['Calcio a spinta', { an: 'frontaleD', s: 17, a: 3, r: 25, lv: 'm', d: 17, c: 1.22, f: .45, bl: -13, hk: 'v' }],
  med: ['Calcio al fianco', { an: 'medio', s: 16, a: 3, r: 23, lv: 'm', d: 13, c: 1.12, f: .25, bl: -11, ht: 5, ch: 's', om: 1 }],
  alt: ['Calcio alto', { an: 'alto', s: 15, a: 3, r: 22, lv: 'a', d: 15, c: 1.06, f: .20, bl: -10, ht: 8, ch: 's', av: 1 }],
  bas: ['Calcio alla coscia', { an: 'basso', s: 16, a: 3, r: 22, lv: 'b', d: 9, c: 1.06, f: .20, bl: -13, ht: -1 }],
  sti: ['Calcio allo stinco', { an: 'stinco', s: 14, a: 3, r: 21, lv: 'b', d: 7, c: 1.10, f: .15, bl: -12, ht: 1 }],
  spz: ['Spazzata', { an: 'spazzata', s: 21, a: 3, r: 31, lv: 'b', d: 14, c: 1.02, f: .35, bl: -24, hk: 'k', gi: 1, gf: 1, te: 1 }],
  gin: ['Ginocchiata', { an: 'ginocchio', s: 14, a: 3, r: 23, lv: 'm', d: 14, c: .82, f: .50, bl: -11, ht: 5, ch: 'c' }],
  tal: ['Calcio ad ascia', { an: 'tallone', s: 21, a: 4, r: 24, lv: 'm', d: 16, c: 1.02, f: .45, bl: -8, hk: 'k', te: 1 }],
  lat: ['Calcio laterale', { an: 'laterale', s: 17, a: 3, r: 25, lv: 'm', d: 15, c: 1.22, f: .35, bl: -11, ht: 5, hk: 's', ch: 'v' }],
  die: ['Calcio girato', { an: 'dietro', s: 20, a: 3, r: 27, lv: 'm', d: 20, c: 1.26, f: .35, bl: -15, hk: 'v', av: 1 }],
  sal: ['Calcio in salto', { an: 'salto', s: 15, a: 4, r: 31, lv: 'm', d: 14, c: 1.00, f: .35, bl: -16, hk: 'l', sa: 1 }],
  giv: ['Ginocchiata volante', { an: 'ginocchioVolo', s: 20, a: 4, r: 25, lv: 'm', d: 19, c: .86, f: 1.20, bl: -10, hk: 'v', sa: 1 }],
  cap: ['Calcio a capriola', { an: 'capovolta', s: 16, a: 4, r: 33, lv: 'm', d: 14, c: .92, f: .20, bl: -18, hk: 'l', sa: 1, vl: .108 }],
  sch: ['Schiacciata', { an: 'schiaccia', s: 23, a: 4, r: 23, lv: 'm', d: 23, c: 1.02, f: .75, bl: -3, hk: 'k', sa: 1, te: 1 }],
  sci: ['Scivolata', { an: 'scivolata', s: 20, a: 5, r: 31, lv: 'b', d: 13, c: 1.05, f: 1.40, bl: -26, hk: 'k', gi: 1, gf: 1 }],
};
const m = (t, nx, o, n) => ({ t, nx, o: o || {}, n }); // modello, seguiti, ritocchi, nome

/* gli stili danno l'ossatura della lista mosse; ogni amico poi la cambia */
const STILI = { // 1 pugno rapido, 2 pugno forte, 3 calcio basso, 4 calcio alto: il 3 colpisce sempre in basso, il 4 mai
  boxe: { 1: m('jab', { 2: m('uno2', { 1: m('gan', { 2: m('mon', 0, { hk: 'k', d: 16, bl: -13 }) }), 4: m('alt') }), 1: m('jab', { 2: m('ganD') }) }), 2: m('dir', { 1: m('gan') }), 3: m('sti', { 2: m('dir') }), 4: m('alt'), a2: m('gom', { 1: m('gan') }), a3: m('bas'), a4: m('froD'), ga1: m('monS', { 2: m('dir') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g2: m('cor'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i2: m('ganD'), i4: m('med'), ua4: m('sal'), s2: m('pal'), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('fro') },
  karate: { 1: m('jab', { 2: m('uno2', { 3: m('sti'), 4: m('lat') }) }), 2: m('dir', { 4: m('fro') }), 3: m('sti', { 4: m('alt', 0, { ch: 0 }) }), 4: m('alt', { 4: m('die') }), a1: m('ven'), a3: m('bas'), a4: m('froD'), ga1: m('monS', { 4: m('med') }), ga2: m('mon'), ga4: m('lat'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i4: m('die'), ua4: m('sal'), s2: m('cor', 0, { hk: 'v', d: 20 }), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('fro') },
  muay: { 1: m('jab', { 2: m('uno2', { 3: m('bas'), 4: m('med') }), 4: m('alt') }), 2: m('dir', { 4: m('med') }), 3: m('bas', { 4: m('alt') }), 4: m('med'), a2: m('gom', { 1: m('gan') }), a3: m('sti', { 2: m('dir') }), a4: m('gin', { 2: m('gom') }), ga1: m('monS'), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('sti'), gi3: m('spz'), i1: m('gir'), i4: m('alt', 0, { s: 15, hk: 's' }), ua4: m('sal'), s4: m('giv'), s3: m('sci'), s2: m('gom', 0, { f: 1.2, hk: 'v', d: 22 }), r2: m('monL'), r4: m('gin') },
  lotta: { 1: m('jab', { 2: m('uno2', { 1: m('gan') }) }), 2: m('dir'), 3: m('sti'), 4: m('med'), a1: m('gom'), a2: m('spa', 0, { f: .7, s: 16 }), a3: m('bas'), a4: m('gin'), ga1: m('monS', { 2: m('mar') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g2: m('cor'), g3: m('bas'), gi3: m('sci'), i1: m('gir'), i2: m('mar'), i4: m('froD'), ua4: m('sal', 0, { s: 16 }), ua2: m('mar', 0, { sa: 1, s: 21 }), s2: m('spa', 0, { d: 27 }), s3: m('sci', 0, { f: 1.6 }), s4: m('froD'), r2: m('monL'), r4: m('gin') },
  danza: { 1: m('jab', { 1: m('ven', { 4: m('alt') }), 2: m('uno2') }), 2: m('ven', { 4: m('med') }), 3: m('sti', { 4: m('alt', 0, { ch: 0 }) }), 4: m('alt', { 4: m('tal') }), a1: m('ven', 0, { f: .5 }), a3: m('lat', 0, { lv: 'b', d: 9, hk: 'n', ht: 1, bl: -13, an: 'stinco' }), a4: m('fro', { 4: m('alt') }), ga1: m('monS'), ga2: m('mon'), ga4: m('lat'), g1: m('pba'), g3: m('bas'), gi3: m('spz', { 4: m('die') }), i4: m('die'), i1: m('gir'), ua4: m('cap'), s4: m('giv'), s3: m('sci'), r2: m('monL'), r4: m('tal') },
  volley: { 1: m('jab', { 2: m('uno2') }), 2: m('dir', { 2: m('mar') }), 3: m('sti'), 4: m('med'), a1: m('ven'), a2: m('sch', 0, { s: 21 }), a3: m('bas'), a4: m('fro'), ga1: m('monS', { 2: m('sch') }), ga2: m('mon'), ga4: m('lat'), g1: m('pba'), g3: m('bas'), gi3: m('sci'), i2: m('pal'), i4: m('die'), ua4: m('sal'), ua2: m('sch'), s2: m('sch', 0, { f: 1.3, d: 25 }), s3: m('sci', 0, { f: 1.6 }), s4: m('giv'), r2: m('monL'), r4: m('fro') },
  caos: { 1: m('jab', { 1: m('ven', { 2: m('ganD') }), 2: m('uno2', { 3: m('sti') }) }), 2: m('ganD', 0, { s: 15 }), 3: m('sti', { 4: m('med') }, { r: 23 }), 4: m('med'), a1: m('tes'), a3: m('sci', 0, { f: .9, s: 19 }), a4: m('froD'), ga1: m('monS', { 2: m('gir') }), ga2: m('mon'), ga4: m('fro', 0, { r: 23 }), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir', { 1: m('gir', 0, { s: 16 }) }), i2: m('mar'), i4: m('alt'), ua4: m('cap'), s2: m('spa'), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('tal') },
  oratore: { 1: m('jab', { 2: m('uno2', { 2: m('mar') }), 1: m('ven') }), 2: m('dir', { 1: m('ven') }), 3: m('sti', { 2: m('mar') }), 4: m('med'), a1: m('ven', { 2: m('dir') }), a2: m('pal'), a3: m('bas'), a4: m('alt'), ga1: m('monS', { 2: m('dir') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i2: m('mar'), i4: m('tal'), ua4: m('sal'), s2: m('pal', 0, { f: 1.1 }), s3: m('sci'), s4: m('froD', 0, { f: 1.1 }), r2: m('monL'), r4: m('fro') },
  calma: { 1: m('jab', { 2: m('uno2', { 3: m('sti'), 4: m('fro') }) }), 2: m('dir'), 3: m('sti', { 2: m('gan') }), 4: m('alt'), a1: m('gom', { 2: m('monS') }), a2: m('pal'), a3: m('bas'), a4: m('lat'), ga1: m('monS', { 2: m('uno2') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g2: m('cor'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i4: m('die'), ua4: m('sal'), s2: m('cor', 0, { f: 1.1, d: 20, hk: 'v' }), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('fro') },
};

/* chi combatte come: stile, mosse firmate (★), furia, frasi */
const cm = (d, o) => m('jab', 0, { an: 'afferra', s: 3, a: 1, r: 34, cm: [3, 22], d, lv: 'x', c: 0, f: 0, bl: 0, ht: 0, ...o });
export const LOTTATORI = {
  giorgia: { stile: 'caos', motto: 'Imprevedibile anche per lei', vita: [3, 4, 3, 5], ab: 1, vince: 'ops',
    S: m('gir', { S: m('tes') }, { s: 16, d: 20, hk: 'v' }, 'Era già rotto!'), aS: m('sci', 0, { s: 18, f: 1.7 }, 'Scivolata sul bagnato'), gS: m('cap', 0, { s: 14, d: 19 }, 'Ops, scusa!'),
    furia: ['Evvove! La mensola', 178, 1.15, [[74, 6], [82, 6], [90, 6], [98, 7], [126, 30]]],
    dice: { via: ['Tvanquilli, è tutto sotto contvollo!', 'Ho iscvitto tutti io! Ova si balla.'], vince: ['Non sono stata io!', 'Eva già votto pvima!', 'Vedi? Tutto a posto!'], perde: ['Evvove mio. Fovse.'], furia: 'Aspetta, tengo io!' } },
  olga: { stile: 'calma', motto: 'Parla poco, sistema tutto', vita: [3, 3, 4, 3], vince: 'fianchi',
    S: cm(24, {}), aS: m('gom', { S: m('mon', 0, { hk: 'v', d: 20 }) }, { s: 13, f: .8 }, 'Chiave inglese'), gS: m('sti', { S: m('spz', 0, { s: 15, d: 13 }) }, { s: 13, d: 9 }, 'Avvita e stringi'), nS: 'Già visto',
    furia: ['Cassetta degli attrezzi', 176, 1.05, [[58, 5], [70, 5], [82, 6], [94, 6], [128, 32]]],
    dice: { via: ['…'], vince: ['Già fatto.', '(sospiro)'], perde: ['…'], furia: 'Ci penso io. Come sempre.' } },
  luca: { stile: 'lotta', motto: 'Carica, solleva e racconta', vita: [5, 2, 3, 3], vince: 'saluta',
    S: m('spa', 0, { ar: 1, d: 27, s: 20 }, 'Carico sporgente'), aS: m('mon', 0, { s: 17, f: .9, d: 21, vl: .114 }, 'Su le forche'), gS: m('sci', 0, { d: 18 }, 'Pallet in basso'),
    furia: ['Muletto in arrivo', 184, 1.2, [[74, 20], [128, 35]]],
    dice: { via: ['Vi ho mai raccontato di quella volta che…', 'Permesso, carico in arrivo!'], vince: ['E questa la racconto per un anno!', 'Una volta al magazzino, uguale uguale!'], perde: ['Questa però non la racconto.'], furia: 'Occhio dietro!' } },
  roxy: { stile: 'danza', motto: 'Sta sulle sue, poi si accende', vita: [3, 4, 3, 4], vince: 'braccia',
    S: m('alt', { S: m('die') }, { s: 13, d: 18 }, 'Notte romana'), aS: m('spa', 0, { f: 1.9, s: 19, d: 23 }, 'Coincidenza presa'), gS: cm(22, {}), ngS: 'Oggi sto sulle mie',
    furia: ['Treno da Roma', 170, 1.3, [[66, 18], [74, 5], [82, 5], [90, 5], [98, 22]]],
    dice: { via: ['Sono scesa apposta da Roma!', 'Stavo sulle mie. Ora non più.'], vince: ['Un calice e si riparte!', 'Ho il treno tra un’ora, facciamo presto.'], perde: ['Riprendo il treno, va’.'], furia: 'In arrivo al binario uno!' } },
  manu: { stile: 'muay', motto: 'Supera tutto, tranne quell’ostacolo', vita: [4, 4, 3, 3], vince: 'furia',
    S: m('froD', 0, { s: 15, d: 25, f: .7, bl: -8 }, 'Calcio spartano'), aS: m('gin', { S: m('ganD', 0, { hk: 'v' }) }, { s: 13, f: .9 }, 'Ripasso lampo'), gS: m('bas', { S: m('alt') }, { d: 12, s: 15 }, 'Provetta rotta'),
    furia: ['Questa! È! Sparta!', 168, 1.15, [[46, 8], [64, 8], [104, 39]]],
    dice: { via: ['Finisco il capitolo e arrivo. Finito!', 'Riscaldamento? Sei tu il riscaldamento.'], vince: ['Superato! Il prossimo ostacolo?', 'Trenta e lode.'], perde: ['Quell’ostacolo, sempre lui.'], furia: 'Questa! È!' } },
  sdif: { stile: 'boxe', motto: 'Si adatta e risolve', vita: [4, 4, 3, 4], vince: 'braccia',
    S: m('pal', 0, { s: 14, d: 23, bl: -7 }, 'Ci penso io'), aS: m('gom', { S: m('mon') }, { f: 1.0, s: 14 }, 'Piano B'), gS: m('spz', { S: m('cap') }, { s: 18, d: 13, bl: -18 }, 'Punto croce'),
    furia: ['Filo diretto', 180, 1.15, [[62, 7], [76, 7], [90, 7], [132, 34]]],
    dice: { via: ['Ci penso io.', 'Dammi due minuti. Anzi, uno.'], vince: ['Fatto. Il prossimo?', 'Risolto.'], perde: ['Ok, serve un piano C.'], furia: 'Questo lo sistemo io.' } },
  gianni: { stile: 'oratore', motto: 'Una battuta per ogni occasione', vita: [3, 4, 3, 4], vince: 'parla',
    S: m('pal', 0, { px: .17, an: 'palmi', s: 19, a: 18, r: 17, d: 14, lv: 'm', hk: 's', bl: -2, f: 0 }, 'Risata contagiosa'), aS: m('ven', { S: m('ganD') }, { s: 13, f: .85, d: 10 }, 'Doppio senso'), gS: m('sci', 0, { s: 17, d: 14, bl: -20 }, 'Colpo basso'),
    furia: ['Questa la capite tra cinque minuti', 182, 1.5, [[70, 8], [88, 8], [106, 9], [136, 30]]],
    dice: { via: ['Ne so una… però non davanti ai bambini!', 'Lo sai qual è il colmo per te? Io.'], vince: ['Ridiamoci su, che è meglio!', 'E non avete sentito il finale!'], perde: ['Questa non faceva ridere.'], furia: 'Allora, c’è uno che entra in un bar…' } },
  ciro: { stile: 'volley', motto: 'Alzala che schiaccio', vita: [4, 4, 5, 2], vince: 'esulta',
    S: m('sch', 0, { s: 20, d: 24 }, 'Schiacciata'), aS: m('pal', 0, { px: .17, an: 'schiaccia', s: 26, a: 20, r: 22, d: 17, lv: 'm', hk: 'k', bl: -4, f: 0 }, 'Battuta al salto'), gS: cm(20, {}), ngS: 'Muro!',
    furia: ['Ace!', 184, 1.9, [[84, 14], [104, 8], [118, 8], [140, 25]]],
    dice: { via: ['Alzala che schiaccio!', 'Riscaldati bene, poi ti sistemo la schiena.'], vince: ['Punto! E palla ancora in gioco.', 'Dopo passa in studio, ti rimetto a posto.'], perde: ['Fuori di un millimetro.'], furia: 'Palla al centro!' } },
  matteo: { stile: 'karate', motto: 'Basket nel sangue, ritornello stonato', vita: [4, 3, 4, 3], vince: 'balla',
    S: m('pal', 0, { px: .13, an: 'lancia', s: 24, a: 24, r: 18, d: 15, lv: 'a', hk: 's', bl: -2, f: 0, moto: 1 }, 'Tiro da tre'), aS: m('giv', 0, { s: 18, d: 24 }, 'Terzo tempo'), gS: m('spz', { S: m('alt') }, { s: 19 }, 'Palleggio basso'),
    furia: ['Allo scadere', 188, 2.0, [[96, 14], [112, 8], [128, 8], [148, 25]]],
    dice: { via: ['Giovgia, pavte il vitovnello!', 'Da tve punti… e in ve minove!'], vince: ['Un bvindisi e si vicomincia!', 'Canestvo e fallo!'], perde: ['Evo fuovi tempo.'], furia: 'Mancano due secondi…' } },
  mariarita: { stile: 'caos', motto: 'Tempi comici, mani pesanti', vita: [4, 3, 3, 4], vince: 'balla',
    S: m('spz', 0, { s: 18, d: 18, bl: -20, prop: 'scopa' }, 'Passata di straccio'), aS: m('tes', 0, { s: 12, f: .8, d: 21 }, 'Ma che è ’stu burdell’'), gS: m('mar', 0, { s: 17, d: 21, prop: 'scopa' }, 'Aggio pulit’ mo’!'),
    furia: ['Turno di pulizie', 184, 1.1, [[56, 6], [68, 6], [80, 6], [104, 12], [140, 25]]],
    dice: { via: ['Uè, ma che è ’stu burdell’?!', 'Scendo da Milano e trovo questo?!'], vince: ['Aggio appena passat’ ’o straccio!', 'E mo’ chi pulisce? Sempre io!'], perde: ['Suonate la campanella, basta.'], furia: 'Alzate i piedi!' } },
  annarosa: { stile: 'danza', motto: 'Cinque minuti ed è pronta', vita: [3, 4, 4, 4], vince: 'saluta',
    S: m('ven', { S: m('ven', { S: m('die') }) }, { s: 12, d: 11, prop: 'vassoio' }, 'Vassoio volante'), aS: m('lat', 0, { f: .9, s: 15, hk: 'v' }, 'Tavolo per quanti?'), gS: m('spz', 0, { s: 18, d: 15 }, 'Attento allo scalino'),
    furia: ['Tutto esaurito', 180, 1.4, [[60, 6], [70, 6], [80, 6], [90, 6], [132, 31]]],
    dice: { via: ['Cinque minuti e sono pronta!', 'Avevi prenotato?'], vince: ['Tavolo libero, avanti il prossimo!', 'E sono ancora in ordine.'], perde: ['Mi si sono pure rovinati i capelli.'], furia: 'Il conto, prego!' } },
  marika: { stile: 'muay', motto: 'Infermiera, camionista, principessa', vita: [4, 4, 2, 4], vince: 'fianchi',
    S: cm(26, {}), nS: 'Ho ragione io', aS: m('gom', { S: m('tes') }, { s: 13, f: .7 }, 'Largo ai soccorsi'), gS: m('cor', 0, { s: 13, hk: 'c', d: 15, bl: -12 }, 'Dove fa male?'),
    furia: ['Sentirai un pizzico', 182, 1.2, [[60, 8], [96, 15], [140, 32]]],
    dice: { via: ['Ho ragione io. Punto.', 'Largo, che sono infermiera!'], vince: ['L’ho detto io, quindi è giusto.', 'Codice verde. Aspetti lì.'], perde: ['Avevo ragione lo stesso.'], furia: 'Rilassa il braccio.' } },
  kekka: { stile: 'calma', motto: 'Piccola, ma si fa rispettare', vita: [3, 5, 2, 4], vince: 'punta',
    S: m('dir', 0, { px: .16, an: 'jab', s: 20, a: 18, r: 20, d: 12, lv: 'm', hk: 'c', bl: -8, f: 0 }, 'Ferma là!'), aS: m('monS', { S: m('mon', 0, { s: 13 }) }, { s: 11, f: .7 }, 'Non lo ripeto'), gS: m('sci', 0, { s: 17, d: 15 }, 'Sotto il metro e sessanta'),
    furia: ['Sguardo fulminante', 176, 1.3, [[58, 6], [70, 6], [82, 6], [130, 37]]],
    dice: { via: ['Ferma. Là.', 'Chi ha toccato? Lo so già.'], vince: ['Non lo ripeto due volte.', 'Così impari.'], perde: ['Questa me la segno.'], furia: 'Guardami. Negli. Occhi.' } },
  francy: { stile: 'danza', motto: 'Anche i lividi, ma con stile', vita: [3, 4, 4, 4], vince: 'fianchi',
    S: m('tal', 0, { s: 18, d: 22 }, 'Tacco dodici'), aS: m('ven', { S: m('gir') }, { s: 13, f: .6, prop: 'borsa' }, 'Colpo di borsetta'), gS: m('sti', { S: m('lat') }, { s: 13 }, 'Orlo da rifare'),
    furia: ['Fine sfilata', 184, 1.3, [[56, 6], [70, 6], [84, 6], [98, 7], [138, 30]]],
    dice: { via: ['Questo ring fa tanto couture!', 'Con quella tutina? Coraggioso.'], vince: ['Con una cintura sarebbe stato perfetto.', 'Aspetta… ah no, ho vinto!'], perde: ['Almeno ero vestita bene.'], furia: 'Luci, musica… passerella!' } },
  martina: { stile: 'lotta', motto: 'Proverbi storti, abbracci forti', vita: [4, 3, 3, 4], vince: 'bacio',
    S: m('spa', 0, { d: 25, f: 1.0, ar: 1, s: 19 }, 'Ti voglio bene!'), aS: m('mon', { S: m('mar') }, { s: 15, f: .7 }, 'Chi la fa la rifà'), gS: m('spz', 0, { s: 18, d: 16 }, 'Tanto va la gatta'),
    furia: ['Chi dorme non piglia Pasquale', 186, 1.2, [[62, 9], [78, 9], [94, 9], [140, 28]]],
    dice: { via: ['Siamo in un ascensore di ferro!', 'Chi dorme non piglia Pasquale!', 'Meglio un uovo oggi che due piccioni!'], vince: ['Il dito nella piega!', 'Tanto va la gatta al lardo che ingrassa!', 'Dai, vieni qui che ti abbraccio.'], perde: ['Né art né pan…'], furia: 'Come dice il proverbio…' } },
  paolo: { stile: 'oratore', motto: 'Con rispetto, dissente', vita: [3, 3, 4, 4], vince: 'parla',
    S: m('pal', 0, { px: .15, an: 'ventaglio', s: 21, a: 22, r: 21, d: 14, lv: 'm', hk: 's', bl: -6, f: 0 }, 'Chiedo la parola'), aS: m('gom', { S: m('pal') }, { s: 14, f: .8 }, 'Mozione d’ordine'), gS: cm(22, {}), ngS: 'Con rispetto, dissento',
    furia: ['Approvato all’unanimità', 184, 1.5, [[60, 7], [76, 7], [92, 7], [138, 34]]],
    dice: { via: ['Chiedo la parola!', 'Mettiamola ai voti.'], vince: ['Mozione approvata.', 'Il dibattito è chiuso.'], perde: ['Chiedo il riconteggio.'], furia: 'Cittadini di Succivo!' } },
  anna: { stile: 'karate', motto: 'Toledo le ha cambiato la vita', vita: [3, 4, 4, 4], vince: 'inchino',
    S: m('die', 0, { s: 17, d: 25 }, '¡Olé!'), aS: m('dir', { S: m('uno2', { S: m('lat') }) }, { s: 12, f: .8, d: 11, prop: 'libro' }, 'Sessione d’esame'), gS: cm(22, {}), ngS: 'Ci ho pensato troppo',
    furia: ['¡Toro!', 182, 1.3, [[80, 24], [92, 6], [134, 25]]],
    dice: { via: ['¡Tranquilos, chicos!', 'Ci ho pensato tutta la notte.'], vince: ['A Toledo si faceva così.', '¡Olé!'], perde: ['Ho pensato troppo.'], furia: '¡Eh, toro!' } },
  raffaele: { stile: 'boxe', motto: 'Anima della festa', vita: [4, 4, 3, 3], vince: 'balla',
    S: m('ganD', { S: m('gir') }, { s: 14, d: 18 }, 'Sveglia!'), aS: m('spa', 0, { f: 1.5, d: 23 }, 'Pogo'), gS: m('sci', { S: m('cap') }, { s: 18, d: 13 }, 'Limbo'),
    furia: ['Trenino!', 188, 1.2, [[66, 6], [78, 6], [90, 6], [102, 6], [114, 6], [146, 25]]],
    dice: { via: ['Sveglia! Che facce sono?!', 'Marikaaa, guarda qua!'], vince: ['Musica! Si riparte!', 'E adesso tutti in pista!'], perde: ['Abbassate la musica…'], furia: 'Tutti in fila!' } },
};

/* ---------- costruzione dell'elenco ---------- */
export const MOSSE = {}, LISTE = {};
const ALT = { giorgia: 1.65, olga: 1.65, luca: 1.81, roxy: 1.67, manu: 1.79, sdif: 1.77, gianni: 1.75, ciro: 1.92, matteo: 1.88, mariarita: 1.62, annarosa: 1.66, marika: 1.66, kekka: 1.56, francy: 1.71, martina: 1.63, paolo: 1.77, anna: 1.66, raffaele: 1.76 };
MOSSE.presa1 = { id: 'presa1', n: 'Presa', an: 'afferra', s: 12, a: 2, r: 26, lv: 'p', d: 32, c: .92, f: .25, D: 104, dn: [[.60, 32]], gira: 1, chi: 'lancio', sub: 'lanciato' };
MOSSE.presa2 = { id: 'presa2', n: 'Presa e ginocchiate', an: 'afferra', s: 12, a: 2, r: 26, lv: 'p', d: 32, c: .92, f: .25, D: 112, dn: [[.32, 8], [.56, 8], [.80, 16]], chi: 'ginocchiate', sub: 'ginocchiato' };
MOSSE.rialzo = { id: 'rialzo', n: 'Calcio di rialzo', an: 'frontale', s: 21, a: 4, r: 17, lv: 'm', d: 14, c: 1.15, f: 0, bl: -13, hk: 'k', ht: 0 };
/* piccoli ritocchi di potenza trovati facendo combattere il computer contro sé stesso per migliaia di round */
export const POT = { giorgia: 1.347, olga: 0.895, luca: 0.967, roxy: 1.201, manu: 0.865, sdif: 0.817, gianni: 1.021, ciro: 1.109, matteo: 1.044, mariarita: 1.121, annarosa: 1.18, marika: 0.819, kekka: 0.918, francy: 1.214, martina: 0.926, paolo: 0.948, anna: 0.997, raffaele: 0.998 };
for (const id in LOTTATORI) {
  const L = LOTTATORI[id], base = { ...STILI[L.stile], S: L.S, aS: L.aS, gS: L.gS }, el = {}, k = (ALT[id] - 1.72) * .32; LISTE[id] = [];
  const metti = (cmd, x, via) => { const [n, t] = T[x.t], mid = id + '_' + via, o = { ...t, ...x.o }; if (o.ht === undefined) o.ht = 5; o.d = Math.max(3, Math.round(o.d * POT[id])); o.id = mid; o.n = x.n || (cmd === 'S' && via === 'S' && L.nS) || (via === 'gS' && L.ngS) || (o.cm ? 'Contromossa' : n); o.c = o.c ? o.c + k : 0; o.via = via; o.st = /S/.test(via) ? 1 : 0; if (o.nx0) delete o.nx0; o.nx = 0; MOSSE[mid] = o; LISTE[id].push(mid);
    if (x.nx) { o.nx = {}; for (const b in x.nx) o.nx[b] = metti(b, x.nx[b], via + '>' + b); } return mid; };
  for (const c in base) if (base[c]) el[c] = metti(c, base[c], c);
  const [n, D, r, dn] = L.furia; MOSSE['furia_' + id] = { id: 'furia_' + id, n, an: 'palmi', s: 24, a: 5, r: 32, lv: 'm', d: 40, c: 1.02, f: 1.3, bl: -22, ht: 0, hk: 'v', ar: 3, om: 0, la: .45, pb: .5, furia: { D, r, dn }, via: 'FU' };
  L.el = el;
}
export const elenco = id => LOTTATORI[id].el;
