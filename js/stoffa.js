// Dettagli dei vestiti: cuciture, bottoni, scritte, fantasie. Una tela con quattro riquadri:
// sopra davanti | sopra dietro  /  sotto davanti | sotto dietro.
// Unità "sopra": x = 1 alla spalla, y = 0 alle anche e 1 alla linea delle spalle. "Sotto": x idem, y = 0 a terra e 1 alle anche.
const L = 1024, M = L / 2, INK = '#1d1520';
const tinta = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const chiaro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .6 + (n & 255) * .1 > 125; };
const caso = i => { const x = Math.sin(i * 77.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

export function dipingiStoffa(P, A) {
  const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'), T = A.top, B = A.sotto; g.lineCap = g.lineJoin = 'round';
  let verso = 1; const sopra = (dietro, fn) => { verso = dietro ? -1 : 1; g.save(); g.beginPath(); g.rect(dietro ? M : 0, 0, M, M); g.clip(); g.setTransform(M / 4.6 * (dietro ? -1 : 1), 0, 0, -M / 1.75, (dietro ? M : 0) + M / 2, M * (1.25 / 1.75)); fn(); g.restore(); };
  const sotto = (dietro, fn) => { g.save(); g.beginPath(); g.rect(dietro ? M : 0, M, M, M); g.clip(); g.setTransform(M / 3.2 * (dietro ? -1 : 1), 0, 0, -M / 1.2, (dietro ? M : 0) + M / 2, L); fn(); g.restore(); };
  const linea = (d, col, w, a = 1) => { g.save(); g.globalAlpha = a; const p = new Path2D(d); g.strokeStyle = col; g.lineWidth = w; g.stroke(p); g.restore(); }, forma = (d, col, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = col; g.fill(new Path2D(d)); g.restore(); };
  // le unità x e y sono diverse: `tondo` e `testo` compensano
  const R = 4.6 / 1.75, tondo = (x, y, r, col, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r / R, 0, 0, 7); g.fill(); g.restore(); };
  const testo = (s, x, y, h, col, font = "900 1px 'Dela Gothic One', Impact, sans-serif", bordo) => { g.save(); g.translate(x, y); g.scale(h * verso, -h / R); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; if (bordo) { g.lineWidth = .14; g.strokeStyle = bordo; g.strokeText(s, 0, 0); } g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  const scura = tinta(T.c, -.32), chiara = tinta(T.c, chiaro(T.c) ? -.16 : .28), cuci = chiaro(T.c) ? scura : tinta(T.c, .22), c2 = T.c2 || '#ffffff';
  const pieghe = () => {}; // le pieghe ora sono scolpite nella stoffa
  const bottoni = (x, y0, y1, n, col) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1); tondo(x, y, .040, INK, .55); tondo(x, y, .031, col); } };
  const cravatta = col => { forma('M-.09,.955 L.09,.955 L.06,.885 L-.06,.885Z', col); forma('M-.05,.885 L.05,.885 L.125,.42 L0,.35 L-.125,.42Z', col); for (let i = 0; i < 5; i++) linea(`M-.10,${.47 + i * .09} L.08,${.53 + i * .09}`, tinta(col, .3), .025, .8); };
  const pizzo = () => { g.save(); g.strokeStyle = tinta(T.c, .50); for (let i = 0; i < 520; i++) { const x = (caso(i) - .5) * 4.6, y = -.15 + caso(i + 700) * 1.35, r = .045 + caso(i + 90) * .06, a = caso(i + 33) * 6.28; g.globalAlpha = .62; g.lineWidth = .018; g.beginPath(); g.ellipse(x, y, r, r / R, 0, a, a + 4.6); g.stroke(); g.beginPath(); g.ellipse(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5 / R, r * .5, r * .5 / R, 0, a + 1, a + 5); g.stroke(); } g.restore(); };
  const strisce = () => { for (let i = 0; i < 9; i++) forma(`M-2.4,${i * .135 - .06} H2.4 v.062 H-2.4Z`, c2); };
  const righe = () => { const C = T.righe || ['#7c2f1c', '#e8b25a', '#b5432a', '#f0d9a4']; let x = -2.4, i = 0; while (x < 2.4) { const w = [.05, .03, .09, .025, .06, .04][i % 6]; forma(`M${x},1.3 H${x + w} V-.4 H${x}Z`, C[i % C.length], .95); x += w + [.05, .035, .06, .045][i % 4]; i++; } };
  /* piste di un circuito: partono dal centro del petto e finiscono in un punto */
  const circuito = d => { const k = T.circuito; for (let i = 0; i < 15; i++) { const q = i % 2 ? 1 : -1, y0 = .92 - (i >> 1) * .125, x1 = .22 + caso(i + d * 9) * .30, x2 = x1 + .25 + caso(i + 5) * .5, y1 = y0 + (caso(i + 20 + d) - .45) * .14; linea(`M${q * .10},${y0} H${q * x1} L${q * (x1 + .14)},${y1} H${q * x2}`, k, .024, .95); tondo(q * x2, y1, .045, k); } linea('M-.10,1 V-.2 M.10,1 V-.2', k, .016, .6); if (!d) { tondo(0, .62, .17, k, .35); tondo(0, .62, .115, k); tondo(0, .62, .06, '#f2fffb'); } };
  const cielo = d => { for (let i = 0; i < 60; i++) { const x = (caso(i + d) - .5) * 4.4, y = -.35 + caso(i + 60 + d) * 1.35, r = .018 + caso(i + 9) * .04; if (i % 5) { let q = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 2, R0 = k % 2 ? r * .35 : r * 1.5; q += (k ? 'L' : 'M') + (x + Math.cos(a) * R0).toFixed(3) + ',' + (y + Math.sin(a) * R0 / R).toFixed(3); } forma(q + 'Z', i % 3 ? c2 : '#ffffff', .95); } else { tondo(x, y, r * 2.1, c2); tondo(x + r * .8, y + r * .25, r * 1.8, T.c); } } linea('M-1.6,-.42 H1.6', c2, .07); };
  const allentata = col => { forma('M-.02,.78 L.15,.80 L.12,.70 L-.02,.69Z', col); forma('M.02,.70 L.10,.70 L.26,.28 L.12,.20 L.02,.30Z', col); linea('M-.34,1.0 L.02,.77 M.32,1.0 L.12,.78', col, .075); for (let i = 0; i < 4; i++) linea(`M.04,${.38 + i * .09} L.20,${.42 + i * .08}`, tinta(col, .35), .024, .8); };
  sopra(0, () => { switch (T.k) {
    case 'tee': if (T.sotto) linea('M-2.4,-.095 H2.4', T.sotto, .05); break;
    case 'liscio': if (T.strisce) strisce(); if (T.circuito) circuito(0); break;
    case 'over': linea('M-1,.02 Q0,-.02 1,.02', scura, .018, .5); break;
    case 'attillata': for (const q of [1, -1]) { linea(`M${q * .12},.70 Q${q * .48},.60 ${q * .70},.76`, scura, .022, .45); } linea('M0,.90 V.66', scura, .018, .35); break;
    case 'righe': righe(); linea('M0,1 V-.2', '#4a2414', .024, .75); bottoni(0, .50, -.02, 4, '#f2dcae'); break;
    case 'smoking': { for (const q of [1, -1]) { forma(`M${q * .28},1.01 L${q * .52},.92 L${q * .50},.70 L${q * .08},.30 L${q * .05},.38Z`, tinta(T.c, .20)); linea(`M${q * .52},.92 L${q * .50},.70 L${q * .08},.30`, INK, .020, .8); linea(`M${q * .42},.16 H${q * .80}`, INK, .022, .6); } for (let i = 0; i < 3; i++) tondo(0, .76 - i * .12, .022, '#26222e'); tondo(0, .26, .036, '#0f0e14'); forma('M-.02,.955 L-.26,1.02 L-.26,.87Z M.02,.955 L.26,1.02 L.26,.87Z', c2); tondo(0, .945, .05, tinta(c2, -.3)); forma('M.40,.70 L.60,.70 L.56,.60 L.44,.60Z', '#f6f2e8', .9); break; }
    case 'eroe': { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .16 : .36; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(3) + ',' + (.70 + Math.sin(a) * r / R).toFixed(3); } forma(d + 'Z', c2); linea(d + 'Z', tinta(c2, -.35), .022); testo('M', 0, .69, .22, '#c2202c'); break; }
    case 'gi': linea('M.30,1.0 L-.16,.10', scura, .030, .8); linea('M-.30,1.0 L.02,.52', scura, .026, .6); for (const q of [1, -1]) linea(`M${q * .98},.7 L${q * .92},.1`, scura, .014, .5); tondo(-.52, .66, .085, T.c3 || '#c23b2e'); break;
    case 'tunica': cielo(0); break;
    case 'divisa': { for (const q of [1, -1]) { forma(`M${q * .28},1.01 L${q * .56},.90 L${q * .44},.80 L${q * .54},.74 L${q * .08},.30 L${q * .05},.38Z`, tinta(T.c, .10)); linea(`M${q * .56},.90 L${q * .44},.80 L${q * .54},.74 L${q * .08},.30`, INK, .022, .8); forma(`M${q * .30},.985 L${q * .47},.925 L${q * .43},.845 L${q * .27},.915Z`, T.c2); linea(`M${q * .30},.985 L${q * .47},.925 L${q * .43},.845 L${q * .27},.915Z`, '#dfe6f2', .014); forma(`M${q * .20},.60 H${q * .76} V.50 L${q * .48},.46 L${q * .20},.50Z`, tinta(T.c, .07)); linea(`M${q * .20},.60 H${q * .76} V.50 L${q * .48},.46 L${q * .20},.50Z M${q * .24},.50 V.30 H${q * .72} V.50`, INK, .016, .7); forma(`M${q * .24},.10 H${q * .82} V.02 H${q * .24}Z`, tinta(T.c, .07)); linea(`M${q * .24},.10 H${q * .82} V.02 H${q * .24}Z`, INK, .016, .7); } linea('M.04,.34 L.06,-.2', INK, .020, .8); if (T.cravatta) cravatta(T.cravatta); break; }
    case 'polo': pieghe(); forma('M-.10,.98 H.10 V.60 H-.10Z', tinta(T.c, -.07)); linea('M-.10,.98 V.60 H.10 V.98', scura, .022, .7); bottoni(0, .90, .67, 3, tinta(T.c, .5)); tondo(-.52, .74, .05, tinta(T.c, -.4), .9); break;
    case 'camicia': pieghe(); linea('M0,1 V-.2', scura, .028, .75); linea('M-.09,1 V-.2 M.09,1 V-.2', scura, .014, .45); bottoni(0, T.aperta ? .60 : .80, -.02, T.aperta ? 4 : 5, chiaro(T.c) ? '#fffaf0' : '#6a6a7c'); forma('M-.72,.74 H-.34 V.56 L-.53,.50 L-.72,.56Z', chiara, .5); linea('M-.72,.74 H-.34 V.56 L-.53,.50 L-.72,.56Z', scura, .018, .7); if (T.cravatta) cravatta(T.cravatta); if (T.allentata) allentata(T.allentata); break;
    case 'canotta':  break;
    case 'vneck': pieghe(); break;
    case 'zip': linea('M0,1.02 V-.1', '#c9ced8', .05); for (let i = 0; i < 24; i++) linea(`M-.03,${i * .045} h.06`, '#7e8594', .012); forma('M-.035,.86 h.07 v-.07 h-.07Z', '#eef1f6'); break;
    case 'serafino': for (let i = -9; i <= 9; i++) linea(`M${i * .11},1 V-.2`, scura, .010, .30); forma('M-.075,1 H.075 V.64 H-.075Z', tinta(T.c, -.08)); linea('M-.075,1 V.64 H.075 V1', scura, .018, .7); bottoni(0, .90, .69, 3, '#5a3a24'); break;
    case 'pizzo': pizzo(); break;
    case 'goccia': forma('M-.030,.90 Q0,.93 .030,.90 Q.085,.74 0,.68 Q-.085,.74 -.030,.90Z', P.pelle); linea('M-.030,.90 Q-.085,.74 0,.68 Q.085,.74 .030,.90', c2, .020); break;
    case 'stella': pieghe(); { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .035 : .075; d += (i ? 'L' : 'M') + (.44 + Math.cos(a) * r).toFixed(3) + ',' + (.78 + Math.sin(a) * r / R).toFixed(3); } forma(d + 'Z', c2); linea(d + 'Z', tinta(c2, -.35), .012); } for (let i = 0; i < 21; i++) linea(`M${-1 + i * .1},-.02 v.07`, scura, .016, .4); break;
    case 'cappuccio': { for (const q of [1, -1]) linea(`M${q * .62},-.06 V.13 L${q * .40},.30`, scura, .020, .75); linea('M-.40,.30 H.40', scura, .016, .55); for (let i = 0; i < 31; i++) linea(`M${-1.05 + i * .07},-.145 v.075`, scura, .014, .42);
      if (T.motivo === 'cuore') { const k = .30, cy = .47, P2 = (a, b) => `${(a * k).toFixed(3)},${(cy + b * k / R * 1.1).toFixed(3)}`; forma(`M${P2(0, -.95)} C${P2(-1.5, .05)} ${P2(-.95, 1.05)} ${P2(0, .42)} C${P2(.95, 1.05)} ${P2(1.5, .05)} ${P2(0, -.95)}Z`, c2); for (const [a, b, u, v] of [[-.95, 1.05, -1.25, 1.42], [0, 1.15, 0, 1.62], [.95, 1.05, 1.25, 1.42]]) linea(`M${P2(a, b)} L${P2(u, v)}`, c2, .040); }
      if (T.scritta) testo(T.scritta, 0, .60, T.alta || .215, c2, undefined, tinta(T.c, -.35)); break; }
    case 'raso': for (const q of [1, -1]) for (let i = 0; i < 5; i++) linea(`M${q * .05},${.62 + i * .012} Q${q * .45},${.86 - i * .10} ${q * .92},${.90 - i * .15}`, i & 1 ? tinta(T.c, .45) : scura, .028, .42); linea('M0,.94 V.42', scura, .03, .6); forma('M-.05,.66 h.10 v-.05 h-.10Z', tinta(T.c, -.25)); break;
    case 'blazer': case 'torero': { const ap = T.k === 'torero'; for (const q of [1, -1]) { forma(`M${q * .30},1.01 L${q * .56},.90 L${q * .44},.80 L${q * .56},.74 L${q * .10},.36 L${q * .05},.42Z`, tinta(T.c, ap ? -.25 : .13)); linea(`M${q * .30},1.01 L${q * .56},.90 L${q * .44},.80 L${q * .56},.74 L${q * .10},.36`, ap ? c2 : INK, .024, .8); linea(`M${q * .40},.20 H${q * .78}`, INK, .022, .6); if (ap) for (let i = 0; i < 26; i++) { const y = .1 + caso(i) * .75, x = q * (.36 + caso(i + 40) * .5); tondo(x, y, .035, c2, .95); linea(`M${x},${y} q${q * .08},.03 ${q * .02},.06`, c2, .022); } } if (!ap) { tondo(-.03, .28, .045, INK); tondo(-.03, .28, .032, '#3a3743'); } else linea('M-.2,.95 Q0,.80 .2,.95 M0,.84 V.45', '#ffffff', .03, .9); break; }
    case 'fascia': { for (const q of [1, -1]) { forma(`M${q * .28},1.01 L${q * .56},.90 L${q * .44},.80 L${q * .54},.74 L${q * .08},.30 L${q * .05},.38Z`, tinta(T.c, .16)); linea(`M${q * .56},.90 L${q * .44},.80 L${q * .54},.74 L${q * .08},.30`, INK, .022, .8); } if (T.cravatta) cravatta(T.cravatta); const f = (o, col) => linea(`M${-.92 + o},1.06 L${.98 + o},.02`, col, .115); f(-.115, '#1f8a4c'); f(0, '#f6f3ea'); f(.115, '#cf2b36'); break; }
    case 'giubbino': linea('M-.16,.98 L-.20,-.1 M.16,.98 L.20,-.1', '#c9ced8', .032); for (const q of [1, -1]) { linea(`M${q * .30},.62 L${q * .72},.52`, '#c9ced8', .03); linea(`M${q * .95},.88 Q${q * .6},.72 ${q * .22},.74`, scura, .02, .8); } break;
    case 'gilet': for (const q of [1, -1]) linea(`M${q * .30},.98 L${q * .16},.68 V.05`, scura, .03, .9); { let d = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.PI / 2, r = i % 2 ? .085 : .165; d += (i ? 'L' : 'M') + (.52 + Math.cos(a) * r) + ',' + (.70 + Math.sin(a) * r / R); } forma(d + 'Z', '#f0c04a'); linea(d + 'Z', '#7a5418', .018); } for (let i = 0; i < 4; i++) tondo(-1.4 - i * .2, .55 - i * .1, .03, scura, .3); break;
    case 'altavis': linea('M0,1 V-.2', '#5a5a60', .04); for (const y of [.52, .20]) { linea(`M-1.3,${y} H1.3`, c2, .19); linea(`M-1.3,${y} H1.3`, '#dfe6ea', .10); } for (const q of [1, -1]) { linea(`M${q * .58},1.1 V.52`, c2, .16); linea(`M${q * .58},1.1 V.52`, '#dfe6ea', .085); } break;
    case 'maglietta10': forma('M-1.4,.34 L1.4,.52 V.62 L-1.4,.44Z', c2); testo(T.num, 0, .72, .36, c2); break;
    case 'basket': if (T.grande) { testo(T.num, 0, .50, .86, c2, undefined, tinta(T.c, -.6)); break; } testo('SUCCIVO', 0, .66, .215, c2); testo(T.num, 0, .43, .46, c2, undefined, '#3a1c10'); break;
    case 'sparta': testo('SPARTA', 0, .60, .34, c2, undefined, '#3a0f0f'); linea('M-.7,.42 H.7', c2, .03); break;
    case 'maglia': for (let r = 0; r < 14; r++) for (let x = -2.3; x < 2.3; x += .16) linea(`M${x},${r * .078} l.08,.03 l.08,-.03`, r % 4 === 1 ? c2 : r % 4 === 3 ? tinta(T.c, .35) : scura, .034, r % 2 ? .95 : .35); break;
    case 'camice': linea('M0,1 V-.3', scura, .03, .8); bottoni(0, .72, -.05, 5, c2); forma('M.22,.72 H.72 V.60 H.22Z', c2); testo('BIDELLA', .47, .66, .115, '#2c4a5a'); for (const q of [1, -1]) linea(`M${q * .30},.16 H${q * .80} V-.05`, scura, .024, .8); break;
    case 'infermiera': linea('M-.40,.99 L0,.72 L.40,.99', c2, .055); forma('M-.74,.66 H-.32 V.44 H-.74Z', tinta(T.c, .12)); linea('M-.74,.66 H-.32', c2, .04); forma('M.40,.70 h.10 v-.04 h.10 v-.04 h-.10 v-.04 h-.10 v.04 h-.10 v.04 h.10Z', '#d8343f'); linea('M-.62,.66 v.07 M-.52,.66 v.05', '#d8343f', .03); break;
    case 'sala': linea('M0,1 V-.2', scura, .025, .7); bottoni(0, .82, .1, 5, '#2a2630'); forma('M0,.93 L-.22,.98 L-.22,.88Z M0,.93 L.22,.98 L.22,.88Z', c2); tondo(0, .93, .05, tinta(c2, -.3)); forma('M-.95,.98 L-.20,.94 L-.10,.10 H-.95Z M.95,.98 L.20,.94 L.10,.10 H.95Z', c2, .92); break;
    case 'couture': for (let i = -5; i <= 5; i++) linea(`M${i * .16},.86 Q${i * .11},.45 ${i * .17},-.05`, i & 1 ? tinta(T.c, .4) : tinta(T.c, -.3), .024, .6); linea('M-1,.10 Q0,.02 1,.10', c2, .06); break;
    case 'fiori': case 'hawaii': for (let i = 0; i < 46; i++) { const x = (caso(i) - .5) * 4.2, y = -.1 + caso(i + 60) * 1.15, r = .10 + caso(i + 9) * .05, col = i % 3 ? c2 : '#ffffff'; for (let p = 0; p < 5; p++) { const a = p * 1.257 + i; tondo(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6 / R, r * .48, col, .95); } tondo(x, y, r * .3, i % 3 ? '#fff2c0' : '#f2b134'); if (T.k === 'hawaii') linea(`M${x + r},${y} q.14,.02 .2,.07`, tinta(T.c, -.35), .04, .7); } if (T.k === 'hawaii') { linea('M0,.75 V-.2', scura, .03, .8); bottoni(0, .58, 0, 4, '#f7edd8'); } break;
  } });
  sopra(1, () => { const nome = P.nome.toUpperCase(); switch (T.k) {
    case 'altavis': for (const y of [.52, .20]) { linea(`M-1.3,${y} H1.3`, c2, .19); linea(`M-1.3,${y} H1.3`, '#dfe6ea', .10); } testo(T.retro || 'MULETTO', 0, .74, .20, '#5a2408'); break;
    case 'maglietta10': case 'basket': testo(nome, 0, .80, .19, c2); testo(T.num, 0, .48, .52, c2, undefined, tinta(T.c, -.5)); break;
    case 'liscio': if (T.strisce) strisce(); if (T.circuito) circuito(1); break;
    case 'righe': righe(); break;
    case 'tunica': cielo(30); break;
    case 'gi': testo(nome, 0, .70, .17, '#2a2630'); break;
    case 'cappuccio': { for (let i = 0; i < 31; i++) linea(`M${-1.05 + i * .07},-.145 v.075`, scura, .014, .42); (T.retro || []).forEach((t, i) => testo(t, 0, .43 - i * .115, i ? .15 : T.retro[0].length > 9 ? .165 : .24, c2)); break; }
    case 'sparta': testo(nome, 0, .62, .28, c2, undefined, '#3a0f0f'); break;
    case 'camice': testo('MILANO', 0, .72, .18, c2); break;
    case 'raso': case 'blazer': linea('M0,1 V0', scura, .02, .6); break;
    case 'pizzo': pizzo(); break;
    case 'maglia': for (let r = 0; r < 14; r++) for (let x = -2.3; x < 2.3; x += .16) linea(`M${x},${r * .078} l.08,.03 l.08,-.03`, r % 4 === 1 ? c2 : r % 4 === 3 ? tinta(T.c, .35) : scura, .034, r % 2 ? .95 : .35); break;
    case 'fiori': case 'hawaii': for (let i = 0; i < 40; i++) { const x = (caso(i + 5) - .5) * 4.2, y = -.1 + caso(i + 90) * 1.15; for (let p = 0; p < 5; p++) { const a = p * 1.257 + i; tondo(x + Math.cos(a) * .07, y + Math.sin(a) * .07 / R, .055, i % 3 ? c2 : '#fff', .95); } } break;
    case 'torero': for (let i = 0; i < 30; i++) { const y = .1 + caso(i) * .8, x = (caso(i + 40) - .5) * 1.4; tondo(x, y, .035, c2, .95); } linea('M-.8,.12 Q0,.05 .8,.12', c2, .04); break;
    default: break;
  } });
  // sotto
  const bs = tinta(B.c, -.30), bc = tinta(B.c, chiaro(B.c) ? .35 : .30), cf = B.k === 'jeans' ? '#d9a867' : bs;
  for (const d of [0, 1]) sotto(d, () => {
    if (B.k === 'gonna') { for (let i = -7; i <= 7; i++) linea(`M${i * .10},1.12 L${i * .17},.68`, bs, .022, .38); return; }
    if (B.k === 'jeans') { for (const q of [1, -1]) { g.save(); const G = g.createRadialGradient(q * .46, .82, .02, q * .46, .82, .34); G.addColorStop(0, tinta(B.c, .42)); G.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = .55; g.fillStyle = G; g.fillRect(q * .46 - .4, .45, .8, .62); g.restore(); } } // niente cucitura sul fianco: lì il disegno si stira e diventerebbe una macchia
    for (const q of [1, -1]) { linea(`M${q * .50},.94 L${q * .52},.12`, bs, .013, B.k === 'pantaloni' ? .32 : 0); }
    if (!d) { if (!['tee', 'over', 'attillata', 'righe', 'tunica', 'camicia', 'polo', 'hawaii', 'sala', 'maglietta10', 'basket', 'altavis', 'infermiera', 'cappuccio'].includes(T.k)) linea('M0,1.13 V.98 Q.02,.95 .10,1.0', cf, .016, .9); for (const q of [1, -1]) linea(`M${q * .30},1.10 Q${q * .42},1.025 ${q * .72},1.005`, cf, .016, .9); }
    else for (const q of [1, -1]) { linea(`M${q * .24},1.03 H${q * .70} V.92 L${q * .47},.89 L${q * .24},.92Z`, cf, .016, .9); if (B.k === 'jeans') linea(`M${q * .28},.975 Q${q * .47},.945 ${q * .66},.975`, cf, .012, .8); }
    if (P.abiti.indexOf(A) === 1 && ['basket', 'maglietta10'].includes(T.k)) for (const q of [1, -1]) linea(`M${q * .98},1.12 L${q * 1.05},.5`, c2, .06);
    if (B.banda) for (const q of [1, -1]) { linea(`M${q * .76},1.12 L${q * .72},.62 L${q * .60},.06`, B.banda, .055); }
    if (T.k === 'altavis') for (const q of [1, -1]) { linea(`M${q * .15},.30 H${q * 1.1}`, c2, .075); linea(`M${q * .15},.30 H${q * 1.1}`, '#dfe6ea', .04); }
  });
  g.clearRect(L - 4, 0, 4, 4); g.clearRect(M - 3, 0, 5, L); return c;
}
