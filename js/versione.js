// La versione nuova: cercarla appena il gioco si apre, dire che sta arrivando, ricaricarsi al momento giusto.
// Il browser la cercherebbe da solo, ma quando gli pare: spesso alla seconda o alla terza apertura, e se la pagina sta disegnando le figure in 3D anche più tardi.
// Intanto online non ci si trova, perché due versioni con regole diverse non si vedono. Quindi il gioco legge da sé il numero in cima a sw.js, e poi dice al browser di scaricarla.
const SITO = 'https://sdif15.github.io/mazzate/', pausa = ms => new Promise(r => setTimeout(r, ms));
const leggi = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, scrivi = (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* navigazione privata */ } };
export const piuNuova = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

/** VER: la versione di questa pagina. dove: 'web' (si aggiorna da sola), 'app' (Android: avvisa e fa scaricare), '' (dentro Claude è sempre quella giusta) */
export default function versione(X, VER, dove) {
  const { $, avvisa, apri, chiudi, finestra, mem, salva, IC } = X; let stato = '', sul = '', g = null, visto = 0, daQuando = 0; // stato: '' non si sa · cerco · arriva · pronta · ultima · sito (sul sito ce n'è una più nuova dell'app)
  const scritta = () => `versione ${VER}` + ({ arriva: ' · arriva la nuova', pronta: ' · è pronta la nuova', ultima: ' · è l’ultima', sito: ` · è uscita la ${sul}` }[stato] || ''), segna = s => { stato = s; daQuando = Date.now(); const v = $('.ver', finestra); if (v) v.textContent = scritta(); };
  const numero = () => fetch((dove === 'app' ? SITO : '') + 'sw.js', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => (/mazzate-(\d+(?:\.\d+)*)/.exec(t) || [])[1] || '');
  const ricarica = () => { const q = +leggi('mz-ric'); if (q && Date.now() - q < 15000) return false; scrivi('mz-ric', Date.now()); location.reload(); return true; };
  /* ci si ricarica dal titolo, oppure con l'invito di un amico ancora da accettare (il codice resta nell'indirizzo). Mai mentre uno scrive, sceglie o combatte */
  const scrive = () => { const n = $('#nn', finestra), a = document.activeElement; return !!a && /INPUT|TEXTAREA/.test(a.tagName) || !!n && n.value !== (mem.nome || ''); }, comodo = () => X.schermo === 'titolo' && !X.P && (finestra.hidden || location.hash.length > 1 && !scrive());

  const arriva = () => { if (stato === 'arriva' || stato === 'pronta') return; segna('arriva'); if (!X.P) avvisa(X.schermo === 'titolo' ? 'Arriva la versione nuova: tra poco il gioco si riapre da solo' : 'Arriva la versione nuova', 7000); setTimeout(() => { if (stato === 'arriva') segna(''); }, 9e4); };
  const segui = prima => { const n = g.installing; if (!n || !prima || n.seguito) return; n.seguito = 1; arriva(); n.addEventListener('statechange', () => { if (n.state === 'redundant' && stato === 'arriva') segna(''); if (n.state === 'installed') spingi(); }); };
  /* scaricata tutta: se resta in attesa le si dice di farsi avanti */
  const spingi = () => { const o = setInterval(() => { if (stato !== 'pronta' && g.waiting) g.waiting.postMessage('avanti'); else clearInterval(o); }, 500); };
  const cercaWeb = prima => { if (stato === 'arriva' || stato === 'pronta') return; segna('cerco'); numero().then(n => { if (stato !== 'cerco') return; if (prima && n && piuNuova(n, VER)) arriva(); else segna(n ? 'ultima' : ''); }).catch(() => { if (stato === 'cerco') segna(''); }); if (g) g.update().catch(() => {}); };
  const cercaApp = () => { if (Date.now() - visto < 18e5) return; visto = Date.now(); numero().then(n => { if (!n) return; const gia = sul; sul = n; if (!piuNuova(sul, VER)) { segna('ultima'); return; } segna('sito'); if (gia === sul) return;
    const o = setInterval(() => { if (X.schermo !== 'titolo' || !finestra.hidden) return; clearInterval(o); invito(); }, 500); }).catch(() => { visto = 0; }); };
  const invito = () => apri(`<div class="testa"><h2>È uscita la ${sul}</h2><button class="ind" data-a="x" aria-label="Chiudi">${IC.x}</button></div><p>Tu hai la ${VER}. Online ci si trova solo con la stessa versione. Scarica quella nuova e aprila: monete e progressi restano.</p><div class="fila"><a class="btn" href="${SITO}mazzate.apk">Scarica la ${sul}</a><button class="btn ca" data-a="n">Dopo</button></div>`, { x: chiudi, n: chiudi });
  const cerca = dove === 'web' ? () => cercaWeb(!!navigator.serviceWorker.controller) : dove === 'app' ? cercaApp : () => {};

  if (dove === 'web') {
    const SW = navigator.serviceWorker, prima = !!SW.controller;
    SW.addEventListener('controllerchange', () => { if (!prima || stato === 'pronta') return; segna('pronta'); if (comodo() && ricarica()) return; if (!X.P && X.schermo !== 'titolo') avvisa('È pronta la versione nuova: arriva appena torni al titolo', 4200); const o = setInterval(() => { if (comodo() && ricarica()) clearInterval(o); }, 600); });
    cercaWeb(prima); SW.register('sw.js', { updateViaCache: 'none' }).then(r => { g = r; r.addEventListener('updatefound', () => segui(prima)); segui(prima); if (prima && r.waiting) { arriva(); spingi(); } r.update().catch(() => {}); }).catch(() => {});
  } else cerca();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cerca(); });

  return {
    VER, scritta, cerca, /** le figure dei menu rallentano se la versione nuova tarda: su un telefono affaticato il browser la scarica solo quando la pagina è tranquilla */ riposo: () => stato === 'arriva' && Date.now() - daQuando > 2500,
    /** tornando al titolo */ passa: () => stato === 'pronta' && ricarica(),
    /** all'avvio: dice una volta sola che il gioco è cambiato, e riprende da dove si era quando si è ricaricato */
    avvio() { if (mem.ver !== VER) { const c = mem.ver || mem.giocati || mem.scuola || mem.tut; mem.ver = VER; salva(); if (c) avvisa(`Gioco aggiornato alla versione ${VER}`, 3600); } const d = leggi('mz-dopo'); scrivi('mz-dopo', null); return d; },
    /** prima di entrare online: se sta arrivando una versione nuova la aspetta, poi si ricarica e riparte da lì. Vero se ci pensa lui */
    async online(cod) {
      const t = Date.now(); while (stato === 'cerco' && Date.now() - t < 2500) await pausa(80);
      if (stato === 'arriva') { avvisa('Arriva la versione nuova: un momento e si entra', 20000); while (stato === 'arriva' && Date.now() - t < 20000) await pausa(120); $('#avviso').classList.remove('on'); }
      if (stato === 'sito') avvisa(`È uscita la ${sul} e tu hai la ${VER}: online trovi solo chi ha la tua`, 4600); if (stato !== 'pronta') return false;
      history.replaceState(null, '', location.pathname + location.search + (cod ? '#' + cod : '')); scrivi('mz-dopo', cod ? 'entra' : 'online'); scrivi('mz-ric', Date.now()); location.reload(); return true;
    },
  };
}
