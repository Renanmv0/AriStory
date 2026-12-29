/**
 * A FÍSICA DO OFURÔ LOTADO (`docs/CHALES.md`), sem three: bolas de verdade numa tina, vistas de frente.
 *
 * - **Posição e depois velocidade** (dinâmica por posição, em passos miúdos): cada passo anda, desfaz o que se atravessou e só
 *   então lê a velocidade do que sobrou. É o jeito que deixa uma pilha de quarenta hóspedes quieta sem tremer.
 * - **Atrito que rola**: quem escorrega na barriga do vizinho gira junto.
 * - **João-bobo**: cada um tem o peso embaixo, e por isso tomba, rola e volta a ficar de cabeça para cima. É física, e é o que
 *   deixa todo rostinho legível.
 * - **A água empurra para cima** quem está dentro (cada um cai leve lá embaixo) e freia. Ela sobe com o quanto a tina enche
 *   (Arquimedes) e tem onda de verdade: uma fila de molas que se puxam (`Superficie`).
 */
export const TINA = { /** a meia largura por dentro */ meia: 2, /** a borda */ alto: 4.5 } as const;
const PASSOS = 8, GRAVIDADE = 19, ATRITO = 0.34, QUIQUE = 0.16, FOLGA = 0.022;

export interface Bola {
  id: number; n: number; x: number; y: number; a: number; vx: number; vy: number; w: number;
  /** o raio de agora e o que ele vai ter (quem acabou de nascer cresce e empurra os outros) */ r: number; alvo: number;
  /** já encostou em alguém ou no fundo */ encostou: boolean; /** quanto dela está debaixo d'água, de 0 a 1 */ dentro: number;
  /** a mola do corpo macio: quanto está amassada, a velocidade disso e de que lado veio o tranco */ amasso: number; vAmasso: number; ladoDoAmasso: number;
  /** de onde ela saiu neste passo */ px: number; py: number; pa: number;
}
/** a física avisa quem encostou em quem (e com que força) */
export interface Encontro { a: Bola; b: Bola | null; forca: number; x: number; y: number }

const preso = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);

/** A SUPERFÍCIE da água: molas lado a lado; o que cai nela vira onda, bate na borda e volta */
export class Superficie {
  static readonly N = 56;
  readonly h = new Float64Array(Superficie.N);
  private readonly v = new Float64Array(Superficie.N);
  /** a altura calma, que persegue o quanto a tina encheu */
  nivel = 0.5;
  em(x: number): number { const k = preso((x + TINA.meia) / (TINA.meia * 2), 0, 1) * (Superficie.N - 1), i = Math.min(Superficie.N - 2, Math.floor(k)), f = k - i; return this.nivel + this.h[i] * (1 - f) + this.h[i + 1] * f; }
  /** um tranco na água: para baixo onde caiu, e o que saiu dali sobe em volta */
  tranco(x: number, raio: number, forca: number): void {
    const N = Superficie.N, dx = (TINA.meia * 2) / (N - 1); let soma = 0;
    for (let i = 0; i < N; i++) { const d = (i * dx - TINA.meia - x) / raio, k = Math.exp(-d * d * 1.6) * (1 - 1.15 * Math.min(1, d * d)); this.v[i] -= forca * k; soma -= forca * k; }
    for (let i = 0; i < N; i++) this.v[i] -= soma / N; // (a água não some)
  }
  passo(dt: number, alvo: number): void {
    this.nivel += (alvo - this.nivel) * (1 - Math.exp(-dt * 3.2)); const { h, v } = this, N = Superficie.N, voltas = Math.max(1, Math.ceil(dt / (1 / 120))), t = dt / voltas;
    for (let q = 0; q < voltas; q++) {
      for (let i = 0; i < N; i++) { const e = h[Math.max(0, i - 1)], d = h[Math.min(N - 1, i + 1)]; v[i] += ((e + d - 2 * h[i]) * 900 - h[i] * 14 - v[i] * 1.5) * t; }
      for (let i = 0; i < N; i++) h[i] = preso(h[i] + v[i] * t, -0.55, 0.55);
    }
  }
  /** o quanto ela está mexida (para o som e para a espuma) */
  agito(): number { let s = 0; for (const q of this.v) s += Math.abs(q); return s / Superficie.N; }
}

export class Fisica {
  readonly bolas: Bola[] = [];
  readonly agua = new Superficie();
  readonly encontros: Encontro[] = [];
  private readonly toques: Array<{ a: Bola; b: Bola | null; nx: number; ny: number; vn: number }> = [];
  /** o empurrão da rabada: quanto falta dele e para que lado */
  private empurra = { t: 0, lado: 1 };
  private ids = 0;

  nova(n: number, x: number, y: number, r: number, comeca = r): Bola {
    const b: Bola = { id: ++this.ids, n, x, y, a: 0, vx: 0, vy: 0, w: 0, r: comeca, alvo: r, encostou: false, dentro: 0, amasso: 0, vAmasso: 0, ladoDoAmasso: Math.PI / 2, px: x, py: y, pa: 0 };
    this.bolas.push(b); return b;
  }
  tirar(b: Bola): void { const i = this.bolas.indexOf(b); if (i >= 0) this.bolas.splice(i, 1); }
  onda(lado: number): void { this.empurra = { t: 0.34, lado }; this.agua.tranco(-lado * TINA.meia * 0.8, 0.8, 5.5); }

  /** a área de todo mundo junto (é ela que faz a água subir) */
  area(): number { let s = 0; for (const b of this.bolas) if (b.encostou) s += Math.PI * b.r * b.r; return s; }

  passo(dt: number): void {
    this.encontros.length = 0; const h = dt / PASSOS, B = this.bolas, E = this.empurra;
    for (const b of B) { const s = b.dentro; if (b.r !== b.alvo) { b.r += (b.alvo - b.r) * (1 - Math.exp(-dt * 15)); if (Math.abs(b.alvo - b.r) < 0.002) b.r = b.alvo; } const fundo = this.agua.em(b.x) - (b.y - b.r); b.dentro = preso(fundo / (2 * b.r), 0, 1);
      if (s < 0.02 && b.dentro >= 0.02 && b.vy < -1) this.agua.tranco(b.x, 0.18 + b.r * 0.8, Math.min(6, -b.vy * (0.16 + b.r * 0.62)));
      const F = 210, D = 13; b.vAmasso += (-F * b.amasso - D * b.vAmasso) * dt; b.amasso = preso(b.amasso + b.vAmasso * dt, -0.12, 0.2); }
    for (let q = 0; q < PASSOS; q++) {
      for (const b of B) {
        const f = b.dentro; b.vy -= GRAVIDADE * (1 - 0.5 * f) * h; const quieto = b.encostou && b.vx * b.vx + b.vy * b.vy < 0.03 ? 7 : 0, freio = Math.exp(-(0.05 + 2.3 * f + quieto) * h); b.vx *= freio; b.vy *= freio; b.w *= Math.exp(-(0.7 + 2.2 * f) * h);
        // o peso embaixo: puxa a cabeça de volta para cima (mais devagar em quem é grande)
        b.w -= Math.sin(b.a) * (20 / (0.6 + b.r * 1.6)) * h; const vira = Math.sin(b.a) * h * (b.encostou ? 1.3 : 0.4); b.a -= vira;
        if (E.t > 0) { const k = 1 - b.r * 0.35; b.vx += E.lado * 40 * k * h; if (b.y < TINA.alto - 0.6) b.vy += (25 + 7 * Math.sin(b.id * 2.4)) * k * h; }
        b.px = b.x; b.py = b.y; b.pa = b.a; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h;
      }
      if (E.t > 0) E.t -= h;
      this.toques.length = 0; this.desatravessar();
      for (const b of B) { b.vx = (b.x - b.px) / h; b.vy = (b.y - b.py) / h; b.w = preso((b.a - b.pa) / h, -14, 14); }
      this.quicar();
    }
  }

  private desatravessar(): void {
    const B = this.bolas, M = TINA.meia;
    for (let i = 0; i < B.length; i++) {
      const a = B[i];
      for (let j = i + 1; j < B.length; j++) {
        const b = B[j], dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (Math.abs(dx) >= R || Math.abs(dy) >= R) continue; const d2 = dx * dx + dy * dy; if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 1e-6, nx = d2 ? dx / d : 0, ny = d2 ? dy / d : 1, wa = 1 / (a.r * a.r), wb = 1 / (b.r * b.r), c = R - d;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny, l = c / (wa + wb); a.x -= nx * l * wa; a.y -= ny * l * wa; b.x += nx * l * wb; b.y += ny * l * wb;
        // (o que passa do que alguém anda num passo é de quem está crescendo: abre espaço, mas não vira velocidade)
        const demais = l * preso((c - FOLGA) / c, 0, 1); if (demais > 0) { a.px -= nx * demais * wa; a.py -= ny * demais * wa; b.px += nx * demais * wb; b.py += ny * demais * wb; }
        // o atrito: o quanto as duas peles escorregaram uma na outra neste passo, até onde a força do encosto segura
        const tx = -ny, ty = nx, s = (b.x - b.px - (a.x - a.px)) * tx + (b.y - b.py - (a.y - a.py)) * ty - (b.a - b.pa) * b.r - (a.a - a.pa) * a.r, lt = preso(s / (3 * (wa + wb)), -ATRITO * l, ATRITO * l);
        a.x += tx * lt * wa; a.y += ty * lt * wa; b.x -= tx * lt * wb; b.y -= ty * lt * wb; a.a += (2 * wa * lt) / a.r; b.a += (2 * wb * lt) / b.r;
        this.toque(a, b, nx, ny, vn);
      }
      if (a.y < a.r) this.parede(a, 0, 1, a.r - a.y); if (a.x < a.r - M) this.parede(a, 1, 0, a.r - M - a.x); if (a.x > M - a.r) this.parede(a, -1, 0, a.x - M + a.r);
    }
  }
  private parede(a: Bola, nx: number, ny: number, c: number): void {
    const vn = a.vx * nx + a.vy * ny; a.x += nx * c; a.y += ny * c; const demais = Math.max(0, c - FOLGA); a.px += nx * demais; a.py += ny * demais; const tx = -ny, ty = nx, s = (a.x - a.px) * tx + (a.y - a.py) * ty - (a.a - a.pa) * a.r, lt = preso(s / 3, -ATRITO * c, ATRITO * c); a.x -= tx * lt; a.y -= ty * lt; a.a += (2 * lt) / a.r;
    // (o fundo é ny = 1; a "bola" da parede é ninguém) 
    this.toque(a, null, -nx, -ny, vn);
  }
  private toque(a: Bola, b: Bola | null, nx: number, ny: number, vn: number): void {
    if (b || ny < 0) { a.encostou = true; if (b) b.encostou = true; }
    this.toques.push({ a, b, nx, ny, vn }); const forca = -vn; if (b && a.n === b.n) this.encontros.push({ a, b, forca, x: a.x + nx * a.r, y: a.y + ny * a.r });
    if (forca > 1.1) { const lado = Math.atan2(ny, nx), q = Math.min(3.2, forca * 0.42); this.amassar(a, lado, b ? (q * b.r * b.r * 2) / (a.r * a.r + b.r * b.r) : q); if (b) this.amassar(b, lado, (q * a.r * a.r * 2) / (a.r * a.r + b.r * b.r)); if (!(b && a.n === b.n)) this.encontros.push({ a, b, forca, x: a.x + nx * a.r, y: a.y + ny * a.r }); }
  }
  private amassar(a: Bola, lado: number, forca: number): void { if (forca > Math.abs(a.vAmasso)) { a.vAmasso = forca; a.ladoDoAmasso = lado; } }
  private quicar(): void {
    for (const { a, b, nx, ny, vn } of this.toques) {
      if (vn > -1.4) continue; const agora = b ? (b.vx - a.vx) * nx + (b.vy - a.vy) * ny : -(a.vx * nx + a.vy * ny), quer = -vn * QUIQUE; if (agora >= quer) continue; const wa = 1 / (a.r * a.r), wb = b ? 1 / (b.r * b.r) : 0, p = (quer - agora) / (wa + wb);
      a.vx -= nx * p * wa; a.vy -= ny * p * wa; if (b) { b.vx += nx * p * wb; b.vy += ny * p * wb; }
    }
  }
}
