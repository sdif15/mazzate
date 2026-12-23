// Misura ogni animazione a 60 fotogrammi al secondo: giri troppo veloci, limiti superati, arti che si ribaltano.
import path from 'path'; const dir = path.resolve(process.argv[2] || '../js'), I = f => import(dir + '/' + f);
const { Scheletro, NP, specchia, vec } = await I('posa.js'), A = await I('anim.js'), { scheletro, OSSA } = await I('corpo.js'), { PER } = await I('personaggi.js'), { MOSSE } = await I('mosse.js');
const J = scheletro(PER.sdif), S = new Scheletro(J), D = 180 / Math.PI; const tr = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
const ang = (a, b) => { let t = 0; for (let i = 0; i < 9; i++) t += a[i] * b[i]; return Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2))) * D; };
const LEN = {}; for (const k in MOSSE) { const m = MOSSE[k]; if (m.an && !m.moto && !m.cm && (!LEN[m.an] || m.s < LEN[m.an][0])) LEN[m.an] = [m.s, m.a, m.r]; }
const DUR = { salta: 34, scatto: 17, scattoI: 20, latoL: 16, latoR: 16, parataA: 14, parataB: 14, colpitoA: 22, colpitoM: 22, colpitoB: 22, barcolla: 40, crolla: 74, vola: 40, avvita: 36, colpitoV: 26, steso: 26, rialza: 28, rialzaCalcio: 42, capriolaT: 32, muro: 58, liberaA: 26, giu: 20 };
const ossi = ['braL', 'avaL', 'manL', 'braR', 'avaR', 'manR', 'cosL', 'stiL', 'pieL', 'cosR', 'stiR', 'pieR', 'testa', 'petto', 'bacino'], ix = ossi.map(o => OSSA.indexOf(o));
const righe = [], filtro = process.argv[3];
for (const [tipo, T] of [['c', A.COLPI], ['m', A.MOTI]]) for (const nome in T) { if (filtro && !filtro.split(',').includes(nome)) continue; let vel = 0, dove = '', sc = 0, mis = {}, acc = 0;
  for (const g of Object.keys(A.BASI)) { let P0 = null, V0 = null; const [s, a, r] = LEN[nome] || [16, 3, 24], N = tipo === 'c' ? s + a + r : DUR[nome] || 60; for (let f = 0; f <= N; f++) { const t = tipo === 'c' ? A.fase(f, s, a, r) : f / N, p = A.leggi(tipo, nome, g, t, new Float64Array(NP)); S.risolvi(p, mis, f ? 1 : 0); const G = tr(S.R[ix[14]]), R = ix.map((b, i) => i >= 13 ? S.R[b].slice() : vec.mul(tr(S.R[OSSA.indexOf(i === 12 ? 'petto' : i < 6 ? 'petto' : 'bacino')]), S.R[b]));
      if (P0) R.forEach((m, i) => { const v = ang(P0[i], m); if (v > vel) { vel = v; dove = `${ossi[i]}@${g}:${f}`; } if (v > 45) sc++; }); P0 = R; } }
  righe.push({ nome: tipo + ' ' + nome, vel: Math.round(vel), dove, scatti: sc, lim: Object.entries(mis).filter(([, v]) => v > 3).map(([k, v]) => k + ':' + Math.round(v)).join(' ') }); }
righe.sort((a, b) => b.vel - a.vel); console.log('animazioni', righe.length, '· giri oltre 45°/fotogramma:', righe.reduce((a, r) => a + r.scatti, 0)); for (const r of righe.slice(0, +(process.argv[4] || 45))) console.log(r.nome.padEnd(20), String(r.vel).padStart(4), r.dove.padEnd(24), String(r.scatti).padStart(4), r.lim);
