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
  alt: ['Calcio alto', { an: 'alto', s: 15, a: 3, r: 23, lv: 'a', d: 14, c: 1.06, f: .20, bl: -12, ht: 3, ch: 's', av: 1 }],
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
  kata: { 1: m('jab', { 2: m('uno2', { 3: m('sti', 0, 0, 'Ashi-barai'), 4: m('lat', 0, 0, 'Yoko-geri') }, 0, 'Gyaku-zuki') }, 0, 'Kizami-zuki'), 2: m('dir', { 4: m('fro', 0, 0, 'Mae-geri') }, 0, 'Gyaku-zuki pieno'), 3: m('sti', { 2: m('dir', 0, 0, 'Gyaku-zuki'), 4: m('alt', 0, { ch: 0 }, 'Mawashi-geri') }, 0, 'Ashi-barai corto'), 4: m('alt', { 4: m('die', 0, 0, 'Ushiro-geri') }, 0, 'Mawashi-geri'), a1: m('ven', { 2: m('dir', 0, 0, 'Gyaku-zuki') }, 0, 'Uraken'), a2: m('gom', 0, 0, 'Empi'), a3: m('bas'), a4: m('froD', 0, 0, 'Mae-geri lungo'), ga1: m('monS', { 4: m('med', 0, 0, 'Mawashi al fianco') }, 0, 'Age-zuki'), ga2: m('mon', 0, 0, 'Ura-zuki'), ga4: m('lat', 0, 0, 'Yoko-geri'), g1: m('pba'), g2: m('cor', 0, 0, 'Zuki al corpo'), g3: m('bas'), gi3: m('spz', 0, 0, 'Ashi-barai'), i1: m('gir', 0, 0, 'Uraken girato'), i4: m('die', 0, 0, 'Ushiro-geri'), ua4: m('sal', 0, 0, 'Tobi-geri'), s2: m('cor', 0, { hk: 'v', d: 20, f: 1.1 }, 'Oi-zuki'), s3: m('sci'), s4: m('giv', 0, 0, 'Tobi-hiza'), r2: m('monL'), r4: m('fro', 0, 0, 'Mae-geri') },
  muay: { 1: m('jab', { 2: m('uno2', { 3: m('bas'), 4: m('med') }), 4: m('alt') }), 2: m('dir', { 4: m('med') }), 3: m('bas', { 4: m('alt') }), 4: m('med'), a2: m('gom', { 1: m('gan') }), a3: m('sti', { 2: m('dir') }), a4: m('gin', { 2: m('gom') }), ga1: m('monS'), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('sti'), gi3: m('spz'), i1: m('gir'), i4: m('alt', 0, { s: 15, hk: 's' }), ua4: m('sal'), s4: m('giv'), s3: m('sci'), s2: m('gom', 0, { f: 1.2, hk: 'v', d: 22 }), r2: m('monL'), r4: m('gin') },
  lotta: { 1: m('jab', { 2: m('uno2', { 1: m('gan') }) }), 2: m('dir'), 3: m('sti'), 4: m('med'), a1: m('gom'), a2: m('spa', 0, { f: .7, s: 16 }), a3: m('bas'), a4: m('gin'), ga1: m('monS', { 2: m('mar') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g2: m('cor'), g3: m('bas'), gi3: m('sci'), i1: m('gir'), i2: m('mar'), i4: m('froD'), ua4: m('sal', 0, { s: 16 }), ua2: m('mar', 0, { sa: 1, s: 21 }), s2: m('spa', 0, { d: 27 }), s3: m('sci', 0, { f: 1.6 }), s4: m('froD'), r2: m('monL'), r4: m('gin') },
  danza: { 1: m('jab', { 1: m('ven', { 4: m('alt') }), 2: m('uno2') }), 2: m('ven', { 4: m('med') }), 3: m('sti', { 4: m('alt', 0, { ch: 0 }) }), 4: m('alt', { 4: m('tal') }), a1: m('ven', 0, { f: .5 }), a3: m('lat', 0, { lv: 'b', d: 9, hk: 'n', ht: 1, bl: -13, an: 'stinco' }), a4: m('fro', { 4: m('alt') }), ga1: m('monS'), ga2: m('mon'), ga4: m('lat'), g1: m('pba'), g3: m('bas'), gi3: m('spz', { 4: m('die') }), i4: m('die'), i1: m('gir'), ua4: m('cap'), s4: m('giv'), s3: m('sci'), r2: m('monL'), r4: m('tal') },
  volley: { 1: m('jab', { 2: m('uno2') }), 2: m('dir', { 2: m('mar') }), 3: m('sti'), 4: m('med'), a1: m('ven'), a2: m('sch', 0, { s: 21 }), a3: m('bas'), a4: m('fro'), ga1: m('monS', { 2: m('sch') }), ga2: m('mon'), ga4: m('lat'), g1: m('pba'), g3: m('bas'), gi3: m('sci'), i2: m('pal'), i4: m('die'), ua4: m('sal'), ua2: m('sch'), s2: m('sch', 0, { f: 1.3, d: 25 }), s3: m('sci', 0, { f: 1.6 }), s4: m('giv'), r2: m('monL'), r4: m('fro') },
  caos: { 1: m('jab', { 1: m('ven', { 2: m('ganD') }), 2: m('uno2', { 3: m('sti') }) }), 2: m('ganD', 0, { s: 15 }), 3: m('sti', { 4: m('med') }, { r: 23 }), 4: m('med'), a1: m('tes'), a3: m('sci', 0, { f: .9, s: 19 }), a4: m('froD'), ga1: m('monS', { 2: m('gir') }), ga2: m('mon'), ga4: m('fro', 0, { r: 23 }), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir', { 1: m('gir', 0, { s: 16 }) }), i2: m('mar'), i4: m('alt'), ua4: m('cap'), s2: m('spa'), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('tal') },
  oratore: { 1: m('jab', { 2: m('uno2', { 2: m('mar') }), 1: m('ven') }), 2: m('dir', { 1: m('ven') }), 3: m('sti', { 2: m('mar') }), 4: m('med'), a1: m('ven', { 2: m('dir') }), a2: m('pal'), a3: m('bas'), a4: m('alt'), ga1: m('monS', { 2: m('dir') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i2: m('mar'), i4: m('tal'), ua4: m('sal'), s2: m('pal', 0, { f: 1.1 }), s3: m('sci'), s4: m('froD', 0, { f: 1.1 }), r2: m('monL'), r4: m('fro') },
  vortice: { 1: m('jab', { 1: m('ven', { 2: m('gir') }), 2: m('uno2', { 3: m('sti'), 4: m('lat') }) }), 2: m('ven', { 2: m('gir', 0, { s: 16 }) }), 3: m('sti', { 4: m('med') }), 4: m('med'), a1: m('ven', 0, { f: .6 }), a2: m('pal'), a3: m('bas'), a4: m('lat'), ga1: m('monS', { 2: m('gir') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i2: m('pal', 0, { f: .2 }), i4: m('die'), ua4: m('sal'), s2: m('pal', 0, { f: 1.1 }), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('tal') },
  brillo: { 1: m('jab', { 1: m('ven', { 2: m('gan') }), 2: m('ganD', 0, { s: 14 }) }), 2: m('gan', { 2: m('mar') }), 3: m('sti', { 4: m('fro') }), 4: m('fro', 0, { f: .5 }), a1: m('tes'), a2: m('spa', 0, { f: .6, s: 16, d: 20 }), a3: m('bas'), a4: m('froD'), ga1: m('monS', { 2: m('mar') }), ga2: m('mon'), ga4: m('gin'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i2: m('mar'), i4: m('med'), ua4: m('cap'), s2: m('sch', 0, { f: 1.2 }), s3: m('sci'), s4: m('froD', 0, { f: 1.1 }), r2: m('monL'), r4: m('fro') },
  mistico: { 1: m('jab', { 2: m('uno2', { 4: m('alt') }), 1: m('ven', { 4: m('tal') }) }), 2: m('pal', 0, { s: 14, d: 15, f: .3, hk: 'n', ht: 6, bl: -5 }), 3: m('sti', { 4: m('alt', 0, { ch: 0 }) }), 4: m('alt', { 4: m('die') }), a1: m('ven'), a2: m('pal'), a3: m('bas'), a4: m('lat'), ga1: m('monS', { 4: m('med') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i4: m('die'), ua4: m('cap'), s2: m('pal', 0, { f: 1.1 }), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('tal') },
  coreo: { 1: m('jab', { 1: m('ven', { 4: m('alt', 0, 0, 'Piatto') }, 0, 'In levare'), 2: m('uno2', { 4: m('med', 0, 0, 'Rullante') }, 0, 'Battuta in due') }, 0, 'Battuta in uno'), 2: m('dir', { 2: m('gir', 0, { s: 17 }, 'Giravolta') }, 0, 'Mano al pubblico'), 3: m('sti', { 4: m('lat', 0, 0, 'Passo di lato') }, 0, 'Linea di basso'), 4: m('med', { 4: m('tal', 0, 0, 'Cassa') }, 0, 'Rullante'), a1: m('ven', { 2: m('dir') }, { f: .5 }, 'Colpo di frangia'), a2: m('pal', 0, 0, 'Mani al cielo'), a3: m('bas'), a4: m('fro', { 4: m('alt', 0, 0, 'Piatto') }, 0, 'Passo avanti'), ga1: m('monS', { 2: m('gir', 0, 0, 'Giravolta') }), ga2: m('mon', 0, 0, 'Nota alta'), ga4: m('lat', 0, 0, 'Passo di lato'), g1: m('pba'), g3: m('bas', 0, 0, 'Basso continuo'), gi3: m('spz', { 4: m('die') }, 0, 'Giro sul palco'), i1: m('gir', 0, 0, 'Giravolta'), i4: m('die', 0, 0, 'Uscita di scena'), ua4: m('cap', 0, 0, 'Ruota'), s2: m('pal', 0, { f: 1.1 }, 'Tuffo tra il pubblico'), s3: m('sci', 0, 0, 'Scivolata finale'), s4: m('giv'), r2: m('monL'), r4: m('tal', 0, 0, 'Cassa') },
  dati: { 1: m('jab', { 1: m('jab', { 2: m('dir', 0, 0, 'Media') }, 0, 'Altro dato'), 2: m('uno2', { 3: m('sti', 0, 0, 'Valore minimo'), 4: m('med', 0, 0, 'Correlazione') }, 0, 'Conferma') }, 0, 'Dato'), 2: m('dir', { 1: m('gan', 0, 0, 'Deviazione standard') }, 0, 'Valore atteso'), 3: m('sti', { 2: m('dir', 0, 0, 'Media'), 4: m('fro') }, 0, 'Valore minimo'), 4: m('fro', { 4: m('lat', 0, 0, 'Varianza') }, 0, 'Soglia'), a1: m('gom', { 2: m('cor', 0, 0, 'Mediana') }), a2: m('cor', 0, 0, 'Mediana'), a3: m('bas', 0, 0, 'Quartile basso'), a4: m('froD', 0, 0, 'Regressione'), ga1: m('monS', { 2: m('uno2', 0, 0, 'Conferma') }), ga2: m('mon', 0, 0, 'Picco'), ga4: m('lat', 0, 0, 'Varianza'), g1: m('pba'), g2: m('cor', 0, 0, 'Mediana'), g3: m('bas', 0, 0, 'Quartile basso'), gi3: m('spz', 0, 0, 'Pulizia dei dati'), i1: m('gir', 0, 0, 'Valore anomalo'), i2: m('pal', 0, { f: .2 }, 'Rigetto dell’ipotesi'), i4: m('die', 0, 0, 'Retropropagazione'), ua4: m('sal', 0, 0, 'Salto di qualità'), s2: m('pal', 0, { f: 1.1 }, 'Convergenza'), s3: m('sci', 0, { f: 1.5 }), s4: m('giv'), r2: m('monL'), r4: m('fro') },
  calma: { 1: m('jab', { 2: m('uno2', { 3: m('sti'), 4: m('fro') }) }), 2: m('dir'), 3: m('sti', { 2: m('gan') }), 4: m('alt'), a1: m('gom', { 2: m('monS') }), a2: m('pal'), a3: m('bas'), a4: m('lat'), ga1: m('monS', { 2: m('uno2') }), ga2: m('mon'), ga4: m('fro'), g1: m('pba'), g2: m('cor'), g3: m('bas'), gi3: m('spz'), i1: m('gir'), i4: m('die'), ua4: m('sal'), s2: m('cor', 0, { f: 1.1, d: 20, hk: 'v' }), s3: m('sci'), s4: m('giv'), r2: m('monL'), r4: m('fro') },
};

/* chi combatte come: stile, mosse firmate (★), furia, frasi */
const cm = (d, o) => m('jab', 0, { an: 'afferra', s: 3, a: 1, r: 34, cm: [3, 22], d, lv: 'x', c: 0, f: 0, bl: 0, ht: 0, ...o });
export const LOTTATORI = {
  giorgia: { stile: 'caos', motto: 'Imprevedibile anche per lei', vita: [3, 4, 3, 5], ab: 1, vince: 'ops',
    S: m('gir', { S: m('tes') }, { s: 16, d: 20, hk: 'v' }, 'Era già rotto!'), aS: m('sci', 0, { s: 18, f: 1.7 }, 'Scivolata sul bagnato'), gS: m('cap', 0, { s: 14, d: 19 }, 'Ops, scusa!'),
    furia: ['Evvove! La mensola', 210, 1.2, [[42, 6], [58, 6], [76, 7], [112, 8], [146, 28]]],
    dice: { via: ['Tvanquilli, è tutto sotto contvollo!', 'Ho iscvitto tutti io! Ova si balla.'], vince: ['Non sono stata io!', 'Eva già votto pvima!', 'Vedi? Tutto a posto!'], perde: ['Evvove mio. Fovse.'], furia: 'Aspetta, tengo io!' } },
  olga: { stile: 'calma', motto: 'Parla poco, sistema tutto', vita: [3, 3, 4, 3], vince: 'fianchi',
    S: cm(24, {}), aS: m('gom', { S: m('mon', 0, { hk: 'v', d: 20 }) }, { s: 13, f: .8 }, 'Chiave inglese'), gS: m('sti', { S: m('spz', 0, { s: 15, d: 13 }) }, { s: 13, d: 9 }, 'Avvita e stringi'), nS: 'Già visto',
    furia: ['Cassetta degli attrezzi', 210, 1.15, [[42, 6], [58, 6], [74, 7], [92, 8], [146, 28]]],
    dice: { via: ['…'], vince: ['Già fatto.', '(sospiro)'], perde: ['…'], furia: 'Ci penso io. Come sempre.' } },
  luca: { stile: 'lotta', motto: 'Carica, solleva e racconta', vita: [5, 2, 3, 3], vince: 'saluta',
    S: m('spa', 0, { ar: 1, d: 27, s: 20 }, 'Carico sporgente'), aS: m('mon', 0, { s: 17, f: .9, d: 21, vl: .114 }, 'Su le forche'), gS: m('sci', 0, { d: 18 }, 'Pallet in basso'),
    furia: ['Muletto in arrivo', 210, 1.2, [[42, 8], [60, 8], [92, 9], [146, 30]]],
    dice: { via: ['Vi ho mai raccontato di quella volta che…', 'Permesso, carico in arrivo!'], vince: ['E questa la racconto per un anno!', 'Una volta al magazzino, uguale uguale!'], perde: ['Questa però non la racconto.'], furia: 'Occhio dietro!' } },
  roxy: { stile: 'danza', motto: 'Sta sulle sue, poi si accende', vita: [3, 4, 3, 4], vince: 'braccia',
    S: m('alt', { S: m('die') }, { s: 13, d: 18 }, 'Notte romana'), aS: m('spa', 0, { f: 1.9, s: 19, d: 23 }, 'Coincidenza presa'), gS: cm(22, {}), ngS: 'Oggi sto sulle mie',
    furia: ['Treno da Roma', 210, 1.25, [[42, 6], [56, 6], [72, 7], [101, 10], [146, 26]]],
    dice: { via: ['Sono scesa apposta da Roma!', 'Stavo sulle mie. Ora non più.'], vince: ['Un calice e si riparte!', 'Ho il treno tra un’ora, facciamo presto.'], perde: ['Riprendo il treno, va’.'], furia: 'In arrivo al binario uno!' } },
  manu: { stile: 'muay', motto: 'Supera tutto, tranne quell’ostacolo', vita: [4, 4, 3, 3], vince: 'furia',
    S: m('froD', 0, { s: 15, d: 25, f: .7, bl: -8 }, 'Calcio spartano'), aS: m('gin', { S: m('ganD', 0, { hk: 'v' }) }, { s: 13, f: .9 }, 'Ripasso lampo'), gS: m('bas', { S: m('alt') }, { d: 12, s: 15 }, 'Provetta rotta'),
    furia: ['Questa! È! Sparta!', 210, 1.15, [[42, 6], [54, 6], [68, 6], [82, 7], [146, 30]]],
    dice: { via: ['Finisco il capitolo e arrivo. Finito!', 'Riscaldamento? Sei tu il riscaldamento.'], vince: ['Superato! Il prossimo ostacolo?', 'Trenta e lode.'], perde: ['Quell’ostacolo, sempre lui.'], furia: 'Questa! È!' } },
  sdif: { stile: 'boxe', motto: 'Si adatta e risolve', vita: [4, 4, 3, 4], vince: 'braccia',
    S: m('pal', 0, { s: 14, d: 23, bl: -7 }, 'Ci penso io'), aS: m('gom', { S: m('mon') }, { f: 1.0, s: 14 }, 'Piano B'), gS: m('spz', { S: m('cap') }, { s: 18, d: 13, bl: -18 }, 'Riga di comando'),
    furia: ['Premi INVIO', 210, 1.2, [[42, 5], [54, 6], [84, 5], [96, 5], [108, 6], [146, 28]]],
    dice: { via: ['Ci penso io.', 'Dammi due minuti. Anzi, uno.'], vince: ['Fatto. Il prossimo?', 'Risolto.'], perde: ['Ok, serve un piano C.'], furia: 'Un attimo che compilo.' } },
  gianni: { stile: 'oratore', motto: 'Una battuta per ogni occasione', vita: [3, 4, 3, 4], vince: 'parla',
    S: m('pal', 0, { px: .17, an: 'palmi', s: 19, a: 18, r: 17, d: 14, lv: 'm', hk: 's', bl: -2, f: 0 }, 'Risata contagiosa'), aS: m('ven', { S: m('ganD') }, { s: 13, f: .85, d: 10 }, 'Doppio senso'), gS: m('sci', 0, { s: 17, d: 14, bl: -20 }, 'Colpo basso'),
    furia: ['Di tutti i colori', 210, 1.2, [[42, 5], [54, 5], [68, 6], [86, 9], [146, 30]]],
    dice: { via: ['Ne so una… però non davanti ai bambini!', 'Lo sai qual è il colmo per te? Io.'], vince: ['Ridiamoci su, che è meglio!', 'E non avete sentito il finale!'], perde: ['Questa non faceva ridere.'], furia: 'Te ne faccio vedere…' } },
  ciro: { stile: 'volley', motto: 'Alzala che schiaccio', vita: [4, 4, 5, 2], vince: 'esulta',
    S: m('sch', 0, { s: 20, d: 24 }, 'Schiacciata'), aS: m('pal', 0, { px: .17, an: 'schiaccia', s: 26, a: 20, r: 22, d: 17, lv: 'm', hk: 'k', bl: -4, f: 0 }, 'Battuta al salto'), gS: cm(20, {}), ngS: 'Muro!',
    furia: ['La palla sei tu', 210, 1.2, [[42, 6], [62, 8], [90, 9], [146, 32]]],
    dice: { via: ['Alzala che schiaccio!', 'Riscaldati bene, poi ti sistemo la schiena.'], vince: ['Punto! E palla ancora in gioco.', 'Dopo passa in studio, ti rimetto a posto.'], perde: ['Fuori di un millimetro.'], furia: 'Palla al centro!' } },
  matteo: { stile: 'karate', motto: 'Basket nel sangue, ritornello stonato', vita: [4, 3, 4, 3], vince: 'balla',
    S: m('pal', 0, { px: .13, an: 'lancia', s: 24, a: 24, r: 18, d: 15, lv: 'a', hk: 's', bl: -2, f: 0, moto: 1 }, 'Tiro da tre'), aS: m('giv', 0, { s: 18, d: 24 }, 'Terzo tempo'), gS: m('spz', { S: m('alt') }, { s: 19 }, 'Palleggio basso'),
    furia: ['Allo scadere', 210, 1.35, [[42, 6], [60, 6], [78, 7], [98, 8], [146, 28]]],
    dice: { via: ['Giovgia, pavte il vitovnello!', 'Da tve punti… e in ve minove!'], vince: ['Un bvindisi e si vicomincia!', 'Canestvo e fallo!'], perde: ['Evo fuovi tempo.'], furia: 'Mancano due secondi…' } },
  mariarita: { stile: 'caos', motto: 'Tempi comici, mani pesanti', vita: [4, 3, 3, 4], vince: 'balla',
    S: m('spz', 0, { s: 18, d: 18, bl: -20, prop: 'scopa' }, 'Passata di straccio'), aS: m('tes', 0, { s: 12, f: .8, d: 21 }, 'Ma che è ’stu burdell’'), gS: m('mar', 0, { s: 17, d: 21, prop: 'scopa' }, 'Aggio pulit’ mo’!'),
    furia: ['Turno di pulizie', 210, 1.2, [[42, 6], [58, 6], [78, 7], [98, 8], [146, 28]]],
    dice: { via: ['Uè, ma che è ’stu burdell’?!', 'Scendo da Milano e trovo questo?!'], vince: ['Aggio appena passat’ ’o straccio!', 'E mo’ chi pulisce? Sempre io!'], perde: ['Suonate la campanella, basta.'], furia: 'Alzate i piedi!' } },
  annarosa: { stile: 'danza', motto: 'Cinque minuti ed è pronta', vita: [3, 4, 4, 4], vince: 'saluta',
    S: m('ven', { S: m('ven', { S: m('die') }) }, { s: 12, d: 11, prop: 'vassoio' }, 'Vassoio volante'), aS: m('lat', 0, { f: .9, s: 15, hk: 'v' }, 'Tavolo per quanti?'), gS: m('spz', 0, { s: 18, d: 15 }, 'Attento allo scalino'),
    furia: ['Chiamate Marek!', 210, 1.2, [[42, 6], [58, 7], [92, 6], [112, 7], [146, 29]]],
    dice: { via: ['Cinque minuti e sono pronta!', 'Avevi prenotato?'], vince: ['Tavolo libero, avanti il prossimo!', 'E sono ancora in ordine.'], perde: ['Mi si sono pure rovinati i capelli.'], furia: 'Marek! Vieni, amore!' } },
  marika: { stile: 'muay', motto: 'Infermiera, camionista, principessa', vita: [4, 4, 2, 4], vince: 'fianchi',
    S: cm(26, {}), nS: 'Ho ragione io', aS: m('gom', { S: m('tes') }, { s: 13, f: .7 }, 'Largo ai soccorsi'), gS: m('cor', 0, { s: 13, hk: 'c', d: 15, bl: -12 }, 'Dove fa male?'),
    furia: ['Sentirai un pizzico', 210, 1.15, [[42, 6], [54, 6], [68, 7], [98, 8], [146, 28]]],
    dice: { via: ['Ho ragione io. Punto.', 'Largo, che sono infermiera!'], vince: ['L’ho detto io, quindi è giusto.', 'Codice verde. Aspetti lì.'], perde: ['Avevo ragione lo stesso.'], furia: 'Rilassa il braccio.' } },
  kekka: { stile: 'calma', motto: 'Piccola, ma si fa rispettare', vita: [3, 5, 2, 4], vince: 'punta',
    S: m('dir', 0, { px: .16, an: 'jab', s: 20, a: 18, r: 20, d: 12, lv: 'm', hk: 'c', bl: -8, f: 0 }, 'Ferma là!'), aS: m('monS', { S: m('mon', 0, { s: 13 }) }, { s: 11, f: .7 }, 'Non lo ripeto'), gS: m('sci', 0, { s: 17, d: 15 }, 'Sotto il metro e sessanta'),
    furia: ['Sguardo fulminante', 210, 1.15, [[40, 5], [50, 5], [62, 6], [98, 8], [146, 31]]],
    dice: { via: ['Ferma. Là.', 'Chi ha toccato? Lo so già.'], vince: ['Non lo ripeto due volte.', 'Così impari.'], perde: ['Questa me la segno.'], furia: 'Guardami. Negli. Occhi.' } },
  francy: { stile: 'danza', motto: 'Anche i lividi, ma con stile', vita: [3, 4, 4, 4], vince: 'fianchi',
    S: m('tal', 0, { s: 18, d: 22 }, 'Tacco dodici'), aS: m('ven', { S: m('gir') }, { s: 13, f: .6, prop: 'borsa' }, 'Colpo di borsetta'), gS: m('sti', { S: m('lat') }, { s: 13 }, 'Orlo da rifare'),
    furia: ['Fine sfilata', 210, 1.25, [[42, 6], [58, 6], [76, 7], [96, 8], [146, 28]]],
    dice: { via: ['Questo ring fa tanto couture!', 'Con quella tutina? Coraggioso.'], vince: ['Con una cintura sarebbe stato perfetto.', 'Aspetta… ah no, ho vinto!'], perde: ['Almeno ero vestita bene.'], furia: 'Luci, musica… passerella!' } },
  martina: { stile: 'lotta', motto: 'Proverbi storti, abbracci forti', vita: [4, 3, 3, 4], vince: 'bacio',
    S: m('spa', 0, { d: 25, f: 1.0, ar: 1, s: 19 }, 'Ti voglio bene!'), aS: m('mon', { S: m('mar') }, { s: 15, f: .7 }, 'Chi la fa la rifà'), gS: m('spz', 0, { s: 18, d: 16 }, 'Tanto va la gatta'),
    furia: ['Chi dorme non piglia Pasquale', 210, 1.15, [[46, 6], [62, 5], [78, 6], [98, 6], [114, 6], [146, 26]]],
    dice: { via: ['Siamo in un ascensore di ferro!', 'Chi dorme non piglia Pasquale!', 'Meglio un uovo oggi che due piccioni!'], vince: ['Il dito nella piega!', 'Tanto va la gatta al lardo che ingrassa!', 'Dai, vieni qui che ti abbraccio.'], perde: ['Né art né pan…'], furia: 'Come dice il proverbio…' } },
  paolo: { stile: 'oratore', motto: 'Con rispetto, dissente', vita: [3, 3, 4, 4], vince: 'parla',
    S: m('pal', 0, { px: .15, an: 'ventaglio', s: 21, a: 22, r: 21, d: 14, lv: 'm', hk: 's', bl: -6, f: 0 }, 'Chiedo la parola'), aS: m('gom', { S: m('pal') }, { s: 14, f: .8 }, 'Mozione d’ordine'), gS: cm(22, {}), ngS: 'Con rispetto, dissento',
    furia: ['Approvato all’unanimità', 210, 1.2, [[42, 7], [64, 8], [86, 10], [146, 30]]],
    dice: { via: ['Chiedo la parola!', 'Mettiamola ai voti.'], vince: ['Mozione approvata.', 'Il dibattito è chiuso.'], perde: ['Chiedo il riconteggio.'], furia: 'Cittadini di Succivo!' } },
  anna: { stile: 'karate', motto: 'Toledo le ha cambiato la vita', vita: [3, 4, 4, 4], vince: 'inchino',
    S: m('die', 0, { s: 17, d: 25 }, '¡Olé!'), aS: m('dir', { S: m('uno2', { S: m('lat') }) }, { s: 12, f: .8, d: 11, prop: 'libro' }, 'Sessione d’esame'), gS: cm(22, {}), ngS: 'Ci ho pensato troppo',
    furia: ['¡Toro!', 210, 1.25, [[42, 6], [66, 10], [100, 10], [146, 29]]],
    dice: { via: ['¡Tranquilos, chicos!', 'Ci ho pensato tutta la notte.'], vince: ['A Toledo si faceva così.', '¡Olé!'], perde: ['Ho pensato troppo.'], furia: '¡Eh, toro!' } },
  raffaele: { stile: 'boxe', motto: 'Anima della festa', vita: [4, 4, 3, 3], vince: 'balla',
    S: m('ganD', { S: m('gir') }, { s: 14, d: 18 }, 'Sveglia!'), aS: m('spa', 0, { f: 1.5, d: 23 }, 'Pogo'), gS: m('sci', { S: m('cap') }, { s: 18, d: 13 }, 'Limbo'),
    furia: ['Massaggio rilassante', 210, 1.2, [[44, 6], [68, 6], [82, 6], [96, 7], [146, 30]]],
    dice: { via: ['Sveglia! Che facce sono?!', 'Marikaaa, guarda qua!'], vince: ['Musica! Si riparte!', 'E adesso tutti in pista!'], perde: ['Abbassate la musica…'], furia: 'Sdraiati e rilassati.' } },
  silvio: { stile: 'lotta', motto: 'Qui le regole le fa lui', vita: [5, 3, 2, 4], vince: 'braccia',
    S: m('spa', 0, { s: 18, d: 25, f: 1.1 }, 'Aprite la cella'), aS: m('gin', { S: m('ganD', 0, { hk: 'v' }) }, { s: 13, f: .8 }, 'Riscaldamento'), gS: m('spz', { S: m('cap') }, { s: 18, d: 13 }, 'Dieci flessioni'),
    furia: ['Il ragno', 210, 1.2, [[42, 6], [54, 6], [68, 7], [106, 8], [146, 28]]],
    dice: { via: ['Qui le regole le faccio io.', 'Dieci flessioni. Poi parliamo.'], vince: ['Ora d’aria finita.', 'Defaticamento. Per me.'], perde: ['Questa va a rapporto.'], furia: 'Il ragno si è svegliato.' } },
  mimmo: { stile: 'boxe', motto: 'Cinico per scelta, pirata per passione', vita: [3, 4, 3, 5], vince: 'braccia',
    S: m('ven', { S: m('ganD') }, { s: 12, d: 13 }, 'Spread'), aS: m('mon', { S: m('mar') }, { s: 15, f: .7 }, 'Rialzo e ribasso'), gS: m('cor', 0, { s: 13, hk: 'c', d: 16, bl: -11 }, 'Taglio dei costi'),
    furia: ['Crollo in Borsa', 210, 1.2, [[42, 7], [58, 8], [78, 9], [146, 31]]],
    dice: { via: ['Quanto mi costa batterti? Poco.', 'L’amicizia è un costo fisso.'], vince: ['Investimento rientrato.', 'Domanda, offerta, mazzate.'], perde: ['Perdita già prevista a bilancio.'], furia: 'Vendete tutto. Adesso.' } },
  becio: { stile: 'vortice', motto: 'Aikido suo, il manuale non esiste', vita: [3, 4, 4, 4], vince: 'inchino',
    S: cm(24, {}), nS: 'Aikido (il suo)', aS: m('pal', { S: m('gir', 0, { s: 15, hk: 'v' }, 'L’altro mezzo') }, { an: 'mulinello', s: 18, d: 18, f: .6, hk: 's', ht: 7 }, 'Mezzo aikido'), gS: m('spz', 0, { s: 17, d: 16 }, 'Inquadratura dal basso'),
    furia: ['Aikido', 210, 1.3, [[42, 5], [58, 6], [84, 5], [102, 6], [120, 6], [146, 27]]],
    dice: { via: ['Fermo così, la luce è perfetta.', 'Dopo ti sistemo con Photoshop.'], vince: ['Buona la prima.', 'Tranquillo, i lividi li ritocco.'], perde: ['Questa la cancello.'], furia: 'Questo si chiama aikido.' } },
  fofo: { stile: 'kata', motto: 'Karate, cantieri e mal di testa', vita: [4, 4, 3, 5], vince: 'parla',
    S: m('tes', 0, { s: 13, d: 23, f: .6 }, 'Mal di testa'), aS: m('lat', { S: m('die', 0, 0, 'Ushiro-geri') }, { s: 15, d: 15, f: .8 }, 'Prova di carico'), gS: m('sti', { S: m('dir', 0, { s: 14, d: 19, f: .5, hk: 'v', lv: 'm', bl: -9 }, 'Un colpo, una certezza') }, { s: 13, d: 9 }, 'Dalle fondamenta'),
    furia: ['Collaudo della gru', 210, 1.15, [[42, 6], [56, 6], [74, 8], [104, 7], [146, 28]]],
    dice: { via: ['Ho mal di testa. Facciamo presto.', 'Questo kata lo faccio a occhi chiusi. Per il mal di testa.', 'Tecnicamente stai già perdendo.'], vince: ['Struttura instabile, si vedeva.', 'Sul tatami durano di più.', 'Lo dicevano già i Romani.'], perde: ['Ecco, mi è tornato il mal di testa.'], furia: 'Fate scendere il gancio.' } },
  pepe: { stile: 'brillo', motto: 'Un bicchiere e poi crolla. Sempre uno', vita: [4, 3, 3, 3], vince: 'balla',
    S: m('tes', { S: m('spa') }, { s: 14, d: 13 }, 'Scusa fra’, non ti vedevo'), aS: m('sch', 0, { s: 20, d: 23, f: 1.0 }, 'Crollo improvviso'), gS: m('sci', 0, { s: 18, d: 17 }, 'Chi ha messo ’sto gradino'),
    furia: ['L’ultimo bicchiere', 210, 1.2, [[44, 7], [62, 8], [84, 9], [146, 31]]],
    dice: { via: ['Vai Clav, moggala!', 'Ne ho battuto uno di tre metri. Giuro.', 'Vai Clav! Moggala!'], vince: ['Vai Clav, moggala!', 'Visto? Lo reggo benissimo!', 'Erano in dodici. Dodici!'], perde: ['Era… l’ultimo… bicchiere…'], furia: 'Alla salute!' } },
  fell: { stile: 'mistico', motto: 'Dice cose profondissime, pare', vita: [3, 4, 4, 4], vince: 'inchino',
    S: m('pal', 0, { px: .14, an: 'palmi', s: 21, a: 22, r: 20, d: 14, lv: 'm', hk: 's', bl: -5, f: 0 }, 'Energia'), aS: m('giv', 0, { s: 19, d: 22 }, 'Salto di coscienza'), gS: cm(22, {}), ngS: 'Il pugno non esiste',
    furia: ['Perla di saggezza', 210, 1.25, [[42, 6], [82, 6], [96, 6], [112, 9], [146, 28]]],
    dice: { via: ['Il pugno è chiuso, la mano è ovunque.', 'Chi cerca la porta è già finestra.'], vince: ['Hai vinto anche tu. In un altro senso.', 'La sconfitta è una vittoria seduta.'], perde: ['Sono caduto verso l’alto.'], furia: 'Ascolta il silenzio…' } },
  claudio: { stile: 'boxe', motto: 'Gli hai interrotto la serie', vita: [5, 3, 4, 3], vince: 'braccia',
    S: m('ganD', 0, { s: 15, d: 23, bl: -6 }, 'Ultima ripetizione'), aS: m('spa', 0, { s: 18, d: 24, ar: 1 }, 'Sei sulla mia panca'), gS: m('monL', { S: m('mar') }, { s: 15, d: 15, hk: 'l' }, 'Stacco da terra'),
    furia: ['Tre serie da 67', 210, 1.2, [[42, 5], [54, 5], [70, 7], [102, 6], [118, 7], [146, 25]]],
    dice: { via: ['Sessantasette.', 'Il 6 e il 7. E ho detto tutto.', 'Mi hai interrotto la serie. Ero a sei… sette.'], vince: ['67!', 'Il 6 e il 7, come sempre.', 'Neanche sudato. Sei, sette, ciao.'], perde: ['Che scocciatura. Sessantasette.'], furia: 'Il 6… e il 7!' } },
  robi: { stile: 'coreo', motto: 'Studia la società, balla il K-⁠pop', vita: [3, 4, 3, 4], vince: 'cuore',
    S: m('pal', 0, { px: .16, an: 'cuoricino', s: 20, a: 20, r: 19, d: 14, lv: 'm', hk: 's', bl: -4, f: 0 }, 'Cuoricino'), aS: m('ven', { S: m('gir', 0, { s: 15, hk: 'v' }, 'Ritornello, da capo') }, { s: 13, f: .85, d: 11 }, 'Ritornello'), gS: cm(22, {}), ngS: 'Osservazione partecipante',
    furia: ['Comeback', 210, 1.2, [[42, 6], [56, 6], [70, 7], [98, 8], [146, 28]]],
    dice: { via: ['Posso farti un questionario? Rispondi mentre meno.', 'Cinque, sei, sette, otto!', 'Da sociologa: sei un caso di studio.'], vince: ['Campione poco rappresentativo.', 'Grazie a tutti, siete stati un pubblico bellissimo!', 'Il gruppo reagisce come da manuale.'], perde: ['Lo scrivo nella tesi.'], furia: 'Fan club, tutti in piedi!' } },
  francesco: { stile: 'dati', motto: 'Vive a Maastricht, resta uno dei nostri', vita: [3, 4, 4, 4], vince: 'selfie',
    S: cm(23, {}), nS: 'Previsto', aS: m('dir', 0, { an: 'molla', s: 20, r: 24, d: 22, c: 1.55, f: .45, lv: 'm', hk: 'v', bl: -9, prop: 'molla' }, 'Pugno da cartone'), gS: m('sci', 0, { s: 18, d: 16, f: 1.6 }, 'Discesa del gradiente'),
    furia: ['Bici in arrivo', 210, 1.25, [[42, 6], [56, 6], [70, 7], [104, 8], [146, 28]]],
    dice: { via: ['Ciao! Che bello rivedervi. In guardia.', 'Sono venuto da Maastricht in bici. Quasi.', 'Il modello dice che vinco io. Novantanove per cento.'], vince: ['Come previsto dal modello.', 'Tranquillo, siamo amici come prima!', 'Meglio di un cartone animato.'], perde: ['Mi servono più dati.'], furia: 'Attento… bici in arrivo!' } },
};

/* ---------- costruzione dell'elenco ---------- */
/* le tre combo di ognuno: quella facile (rapido, rapido, forte), quella sua, e quella in aria che riusa la prima dopo un lancio. [nome, tasti, colpi dal secondo in poi] */
const COMBO = {
  giorgia: [['Tre danni in fila', '112', 'ven tes'], ['Effetto domino', '2134', 'gan sti cap']],
  olga: [['Dritta al punto', '112', 'gan ganD'], ['Manutenzione', '2214', 'cor monS lat']],
  luca: [['Uno, due, pallet', '112', 'gan mar'], ['Turno di notte', '2242', 'gan gin spa']],
  roxy: [['Andata e ritorno', '112', 'ven gir'], ['Roma-Succivo', '4434', 'med bas die']],
  manu: [['Ripasso', '112', 'gom ganD'], ['Sessione intensiva', '4424', 'gin gom froD']],
  sdif: [['Copia e incolla', '112', 'gan ganD'], ['Ciclo infinito', '2124', 'gan ganD alt']],
  gianni: [['Battuta pronta', '112', 'ven mar'], ['Barzelletta lunga', '2114', 'gan ven tal']],
  ciro: [['Tre tocchi', '112', 'monS sch'], ['Scambio lungo', '2212', 'gan monS sch']],
  matteo: [['Palleggio', '112', 'cor pal'], ['Contropiede', '4424', 'fro dir giv']],
  mariarita: [['Straccio e secchio', '112', 'ven mar'], ['Turno doppio', '2312', 'sti ven ganD']],
  annarosa: [['Antipasto, primo, conto', '112', 'ven gir'], ['Menù completo', '2434', 'alt sti tal']],
  marika: [['Triage', '112', 'gom tes'], ['Giro di visite', '4214', 'gom gan gin']],
  kekka: [['Uno. Due. Basta.', '112', 'gan pal'], ['Te l’avevo detto', '2123', 'gan cor spz']],
  francy: [['Tre pose', '112', 'ven gir'], ['Collezione autunno', '4414', 'lat ven die']],
  martina: [['Chi va piano', '112', 'gan mar'], ['Chi la dura la cuoce', '2122', 'gan cor spa']],
  paolo: [['Primo punto', '112', 'ven pal'], ['Interpellanza', '2142', 'ven med mar']],
  anna: [['Tapas', '112', 'cor dir'], ['Semestre all’estero', '4344', 'sti alt die']],
  raffaele: [['Stretching', '112', 'gan ganD'], ['Ciclo di terapia', '2142', 'gan gin gir']],
  silvio: [['Circuito', '112', 'gan gom'], ['Addestramento', '4212', 'dir gan spa']],
  mimmo: [['Compra, compra, vendi', '112', 'gan mar'], ['Leva finanziaria', '2124', 'gan ven froD']],
  becio: [['Tre scatti', '112', 'ven gir'], ['Raffica', '2212', 'gir ven pal']],
  fofo: [['Fondamenta, muri, tetto', '112', 'cor dir'], ['Kata a memoria', '4244', 'dir med die']],
  pepe: [['Un giro per tutti', '112', 'ven spa'], ['Equilibrio precario', '2242', 'ganD fro tes']],
  fell: [['Respira, respira, colpisci', '112', 'ven pal'], ['Ciclo lunare', '4414', 'med ven tal']],
  claudio: [['Riscaldamento', '112', 'gan ganD'], ['Superserie', '2122', 'gan cor mar']],
  robi: [['Strofa, strofa, ritornello', '112', 'ven gir'], ['Questionario a crocette', '2424', 'med pal tal']],
  francesco: [['Raccogli, pulisci, addestra', '112', 'gan ganD'], ['Ciclo di addestramento', '2142', 'gan fro cor']],
};
export const COMBI = {}; // per ogni lottatore: [{ n nome, seq colpi da mettere a segno, tasti }]
export const MOSSE = {}, LISTE = {};
const ALT = { giorgia: 1.65, olga: 1.65, luca: 1.81, roxy: 1.67, manu: 1.79, sdif: 1.77, gianni: 1.75, ciro: 1.92, matteo: 1.88, mariarita: 1.62, annarosa: 1.66, marika: 1.66, kekka: 1.56, francy: 1.71, martina: 1.63, paolo: 1.77, anna: 1.66, raffaele: 1.76, silvio: 1.69, mimmo: 1.75, becio: 1.85, fofo: 1.79, pepe: 1.74, fell: 1.80, claudio: 1.84, robi: 1.65, francesco: 1.80 };
/* Una presa comincia tenendo fermo l'altro: per TENUTA fotogrammi ci si può liberare, poi parte il resto.
   `quota` dice a che punto è il movimento (0-1), `istante` a che fotogramma corrisponde un punto del movimento. */
export const TENUTA = 26; const FERMO = .17;
export const quota = (m, t) => t <= TENUTA ? FERMO * t / TENUTA : FERMO + (1 - FERMO) * (t - TENUTA) / (m.D - TENUTA), istante = (m, q) => Math.floor(q <= FERMO ? q / FERMO * TENUTA : TENUTA + (q - FERMO) / (1 - FERMO) * (m.D - TENUTA));
MOSSE.presa1 = { id: 'presa1', n: 'Presa', an: 'afferra', s: 12, a: 2, r: 26, lv: 'p', d: 32, c: .92, f: .25, D: 112, dn: [[.60, 32]], gira: 1, chi: 'lancio', sub: 'lanciato' };
MOSSE.presa2 = { id: 'presa2', n: 'Presa e ginocchiate', an: 'afferra', s: 12, a: 2, r: 26, lv: 'p', d: 32, c: .92, f: .25, D: 120, dn: [[.32, 8], [.56, 8], [.80, 16]], chi: 'ginocchiate', sub: 'ginocchiato' };
MOSSE.rialzo = { id: 'rialzo', n: 'Calcio di rialzo', an: 'frontale', s: 21, a: 4, r: 17, lv: 'm', d: 14, c: 1.15, f: 0, bl: -13, hk: 'k', ht: 0 };
/* piccoli ritocchi di potenza trovati facendo combattere il computer contro sé stesso per migliaia di round */
export const POT = { giorgia: 1.405, olga: 0.887, luca: 0.922, roxy: 1.276, manu: 0.83, sdif: 0.819, gianni: 1.022, ciro: 1.052, matteo: 1.046, mariarita: 1.173, annarosa: 1.254, marika: 0.812, kekka: 0.877, francy: 1.286, martina: 0.914, paolo: 0.926, anna: 1.055, raffaele: 0.973, silvio: 0.958, mimmo: 0.857, becio: 1.083, fofo: 0.905, pepe: 1.146, fell: 1.121, claudio: 0.911, robi: 1.044, francesco: 0.889 };
for (const id in LOTTATORI) {
  const L = LOTTATORI[id], copia = x => x && ({ ...x, o: { ...x.o }, nx: x.nx ? Object.fromEntries(Object.entries(x.nx).map(([k, v]) => [k, copia(v)])) : 0 }), base = Object.fromEntries(Object.entries({ ...STILI[L.stile], S: L.S, aS: L.aS, gS: L.gS }).map(([k, v]) => [k, copia(v)])), el = {}, k = (ALT[id] - 1.72) * .32; LISTE[id] = [];
  const metti = (cmd, x, via) => { const [n, t] = T[x.t], mid = id + '_' + via, o = { ...t, ...x.o }; if (o.ht === undefined) o.ht = 5; o.d = Math.max(3, Math.round(o.d * POT[id])); o.id = mid; o.n = x.n || (cmd === 'S' && via === 'S' && L.nS) || (via === 'gS' && L.ngS) || (o.cm ? 'Contromossa' : n); o.c = o.c ? o.c + k : 0; o.via = via; o.st = /S/.test(via) ? 1 : 0; if (o.nx0) delete o.nx0; o.nx = 0; if (x.combo && x.n) o.co = x.n; MOSSE[mid] = o; LISTE[id].push(mid);
    if (x.nx) { o.nx = {}; for (const b in x.nx) o.nx[b] = metti(b, x.nx[b], via + '>' + b); } return mid; };
  /* infila le combo nella lista: i colpi in mezzo fanno poco e tengono fermo l'altro, l'ultimo chiude */
  COMBO[id].forEach(([nome, tasti, colpi]) => { let n = base[tasti[0]]; const Q = colpi.split(' '); Q.forEach((q, i) => { const b = tasti[i + 1], ul = i === Q.length - 1, t = T[q][1], vec = n.nx && n.nx[b], o = ul ? { d: Math.round(Math.min(t.d, 20) * .85), s: Math.min(t.s, 17), hk: ['v', 'k'].includes(t.hk) ? t.hk : q === 'spz' ? 'k' : 'v', bl: Math.min(t.bl, -13), f: Math.max(t.f, .55), lv: t.lv === 'a' ? 'm' : t.lv } : { d: Math.max(4, Math.round(t.d * .55)), s: Math.min(t.s, 13), hk: 'n', ch: 0, ht: 10, bl: Math.min(t.bl, -5), f: Math.max(t.f, .35), lv: t.lv === 'a' ? 'm' : t.lv, av: 0 }; n.nx = { ...(n.nx || {}) }; n = n.nx[b] = { t: q, o, nx: vec && !ul ? vec.nx : 0, n: ul ? nome : undefined, combo: 1 }; }); });
  for (const c in base) if (base[c]) el[c] = metti(c, base[c], c);
  { const via = t => t.split('').map((_, i) => id + '_' + t.slice(0, i + 1).split('').join('>')), lan = el.ga2 ? 'ga2' : 'S', [A, B] = COMBO[id]; COMBI[id] = [{ n: A[0], tasti: '1>1>2', seq: via(A[1]) }, { n: B[0], tasti: B[1].split('').join('>'), seq: via(B[1]) }, { n: 'In aria: ' + A[0], tasti: lan + ' 1>1>2', seq: [id + '_' + lan, ...via(A[1])] }]; }
  const [n, D, r, dn] = L.furia; MOSSE['furia_' + id] = { id: 'furia_' + id, n, an: 'palmi', s: 24, a: 5, r: 32, lv: 'm', d: 40, c: 1.02, f: .55, bl: -22, ht: 0, hk: 'v', ar: 3, om: 0, la: .45, pb: .5, furia: { D, r, dn }, via: 'FU' };
  L.el = el;
}
export const elenco = id => LOTTATORI[id].el;
