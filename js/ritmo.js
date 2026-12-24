// Il ritmo dello schermo. Il gioco conta 60 passi al secondo; gli schermi ne mostrano 60, 90, 120 o 30, e spesso dicono l'ora
// arrotondata al millesimo (iPhone). Contando i millesimi così come arrivano, ogni tanto un fotogramma fa zero passi e il dopo ne fa due:
// si vedono scatti anche se il telefono non è affatto lento. Qui si riconosce il ritmo vero dello schermo e si tiene quello.
const RITMI = [[1, 1], [.5, .5], [2 / 3, 1 / 3], [5 / 12, 1 / 12], [4 / 11, 1 / 11], [.8, .2], [2, 1]]; // [passi per fotogramma, a che gradini cadono]: 60, 120, 90, 144, 165, 75, 30 Hz

export class Ritmo {
  constructor() { this.L = []; this.fatica = 0; this.risparmia = false; this.base = 0; this.g = 1; this.n = 0; this.via(); }
  /** comincia uno scontro: T è il punto da mostrare, F i passi fatti */
  via() { this.T = 0; this.F = 0; this.da = 0; }
  quanti(ms) {
    if (ms < 100) { this.L.push(ms); if (this.L.length > 31) this.L.shift(); if (++this.n % 8 === 0 && this.L.length > 10) { const m = [...this.L].sort((a, b) => a - b)[this.L.length >> 1] * .06; const r = RITMI.find(([b]) => Math.abs(m / b - 1) < .06); this.base = r ? r[0] : 0; this.g = r ? r[1] : 1;
      // schermo da 90 o più che il telefono non riesce a riempire: meglio 60 disegni regolari che 80 a singhiozzo
      const o = [...this.L].sort((a, b) => a - b), corto = o[3]; if (corto < 14 && this.L.filter(x => x > corto * 1.5).length > this.L.length * .25) { if (++this.fatica > 6) this.risparmia = true; } else this.fatica = 0; } }
    const q = Math.min(6, ms * .06); if (!this.base) return q; const m = Math.max(1, Math.round(q / this.base)); return Math.abs(q / this.base - m) < .36 ? m * this.base : q;
  }
  /** passo(): un passo di gioco, dice se è andato avanti. Restituisce quanto manca al passo dopo (1 = proprio sull'ultimo): serve a disegnare le vie di mezzo */
  avanza(ms, lento, passo) {
    const T0 = this.T, v = lento ? 1 / 3 : 1; this.T += this.quanti(ms) * v; if (v === 1 && this.base) this.T = Math.ceil(this.T / this.g - .001) * this.g; this.fatti = 0;
    while (this.F < this.T - .001) { if (this.fatti >= 4 || !passo()) { this.T = this.F; break; } this.F++; this.fatti++; }
    this.corso = Math.max(0, this.T - T0); return Math.max(.02, Math.min(1, this.T - this.F + 1));
  }
}
