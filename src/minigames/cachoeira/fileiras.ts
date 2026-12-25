/**
 * ================================================= CACHOEIRA ACIMA: as fileiras (sem three)
 *
 * A cachoeira é uma escada de quedas. Cada degrau é uma FILEIRA de 1 metro, e nela mora uma coisa só: uma laje de pedra
 * (o descanso), troncos descendo de lado, ninfeias, tartarugas, capivaras nadando em fila. O `Gerador` sorteia uma depois
 * da outra por uma semente, sem fim, e garante que SEMPRE dá para passar: nenhuma laje vira beco, toda ninfeia do caminho
 * tem de onde se chegar, e nenhum tronco demora mais que `ESPERA_MAXIMA` para passar de novo no mesmo lugar.
 *
 * Quem joga aqui dentro é o `index.ts`; quem desenha é `eventos/chales/cachoeira/`.
 */

/** as casas de lado, e o passo de uma para a outra, em metros */
export const COLUNAS = 7;
export const PASSO = 1.3;
/** até onde um tronco leva alguém: dali em diante ele entra debaixo das pedras da beira */
export const BEIRA = 4.5;
/** o maior tempo (s) que uma fileira andante deixa uma casa sem nada para pisar */
export const ESPERA_MAXIMA = 2.5;
/** de quantos em quantos metros aparece um portão do dragão */
export const PORTAO_A_CADA = 50;
/**
 * O COMECINHO QUE ENSINA (a primeira subida): oito fileiras sempre iguais, uma coisa de cada vez. Subir; uma pedra na frente
 * (ir de lado); uma folha longe (ir de lado até ela); um tronco (esperar e subir). Ali a espuma não anda e cair não custa nada.
 */
export const COMECINHO = 8;
const DO_COMECINHO: readonly TipoDeFileira[] = ['pedra', 'pedra', 'pedra', 'pedra', 'ninfeia', 'pedra', 'tronco', 'pedra', 'pedra'];
/** quantas fileiras o cogumelo joga para cima */
export const SALTO_DO_COGUMELO = 4;

export const xDaColuna = (c: number): number => (c - (COLUNAS - 1) / 2) * PASSO;
export const colunaDe = (x: number): number => Math.max(0, Math.min(COLUNAS - 1, Math.round(x / PASSO + (COLUNAS - 1) / 2)));

export type TipoDeFileira = 'pedra' | 'tronco' | 'ninfeia' | 'tartaruga' | 'capivara';
export type TipoDeCoisa = 'escama' | 'ficha' | 'coracao' | 'sapo';

export interface Plataforma {
  n: number;
  r: number;
  tipo: Exclude<TipoDeFileira, 'pedra'>;
  /** quantas casas cabem nela */
  casas: number;
  /** onde ela está no instante zero, e a velocidade da fileira (m/s, para a direita é positivo) */
  x0: number;
  v: number;
  /** o comprimento da volta: saiu de um lado, entra do outro */
  volta: number;
  /** o tronco podre aguenta um, mas não dois: rachado conta o tempo até quebrar (`null` inteiro) */
  podre: boolean;
  racha: number | null;
  quebrou: boolean;
  /** a tartaruga que mergulha: em que ponto do ciclo ela nasce (`null` nunca mergulha) */
  fase: number | null;
  /** a ninfeia com alguém em cima: quanto já cansou (0 a 1), e o tempo no fundo */
  cansa: number;
  noFundo: number;
}

export interface Coisa { n: number; tipo: TipoDeCoisa; r: number; /** a coluna, na pedra; ou a plataforma e a casa dela */ coluna: number; plat: Plataforma | null; casa: number; pegaram: boolean }
/** uma mãe pata e os filhotes atravessando a laje (`x` é o da mãe) */
export interface Patos { x: number; v: number; quantos: number; /** alguém na frente: eles param e reclamam */ reclama: number; avisou: boolean }

export interface Fileira {
  r: number;
  tipo: TipoDeFileira;
  v: number;
  plats: Plataforma[];
  /** as casas fechadas da laje (pedregulho, moita) */
  fechadas: boolean[];
  cogumelo: number;
  patos: Patos | null;
  portao: boolean;
}

export const VOLTA_DOS_PATOS = 2 * (BEIRA + 3.2);
/** a distância entre um pato e o próximo da fila */
export const FILA_DOS_PATOS = 0.62;

const suave = (k: number): number => Math.max(0, Math.min(1, k));
export const sorteio = (semente: number): (() => number) => {
  let a = (semente >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

/** quanto a altura já apertou o jogo: 0 no pé, 1 lá pelos 80 m */
export const aperto = (r: number): number => suave(r / 80);

export class Gerador {
  readonly fileiras: Fileira[] = [];
  readonly coisas: Coisa[] = [];
  private readonly sorte: () => number;
  private fila: TipoDeFileira[] = [];
  private contagem = 0;
  /** lugares prometidos: o cogumelo da fileira r − 4 precisa de uma casa livre em r */
  private readonly prometidas = new Map<number, number[]>();
  /** as casas por onde dá para sair da última fileira parada (`null`: a última anda, e passa por todas) */
  private saidas: number[] | null = null;
  private sentido = 1;
  private descansos = 0;
  private ultimaFicha = 0;
  private ultimoSapo = 0;
  private ultimoCoracao = 0;
  private ultimosPatos = 0;

  constructor(readonly semente: number, private readonly ensina = false) { this.sorte = sorteio(semente); }

  /** a fileira `r`, montando as que faltam até lá */
  em(r: number): Fileira { const q = Math.max(0, Math.floor(r)); while (this.fileiras.length <= q) this.mais(); return this.fileiras[q]; }

  private entre(a: number, b: number): number { return a + (b - a) * this.sorte(); }
  private inteiro(a: number, b: number): number { return Math.floor(this.entre(a, b + 0.999999)); }
  private chance(p: number): boolean { return this.sorte() < p; }

  private mais(): void {
    if (this.ensina && this.fileiras.length <= COMECINHO) { this.doComecinho(this.fileiras.length); return; }
    const r = this.fileiras.length, perto = Math.min(r % PORTAO_A_CADA, PORTAO_A_CADA - (r % PORTAO_A_CADA)), noPortao = r > PORTAO_A_CADA / 2 && perto <= 1;
    if (!this.fila.length) this.proximoTrecho(r);
    const obrigada = r < 3 || noPortao || this.prometidas.has(r);
    const tipo = obrigada ? 'pedra' : this.fila.shift()!;
    // (uma laje que caiu no meio de um trecho de água conta como descanso)
    if (tipo === 'pedra' && obrigada && this.fila[0] === 'pedra') this.fila.shift();
    // (a laje precisa saber o que vem depois dela: antes das ninfeias não há pedra no meio do caminho)
    if (!this.fila.length) this.proximoTrecho(r + 1);
    const f: Fileira = { r, tipo, v: 0, plats: [], fechadas: Array<boolean>(COLUNAS).fill(false), cogumelo: -1, patos: null, portao: r > 0 && r % PORTAO_A_CADA === 0 };
    this.fileiras.push(f);
    if (tipo === 'pedra') this.laje(f, noPortao || r < 3); else if (tipo === 'ninfeia') this.ninfeias(f); else this.andante(f);
    this.espalhar(f);
  }

  private doComecinho(r: number): void {
    const tipo = DO_COMECINHO[r], f: Fileira = { r, tipo, v: 0, plats: [], fechadas: Array<boolean>(COLUNAS).fill(false), cogumelo: -1, patos: null, portao: false }; this.fileiras.push(f);
    // (a pedra pega o meio inteiro; a folha é uma só, no meio: quem desviou da pedra tem que voltar até ela)
    if (r === 2) for (const c of [2, 3, 4]) f.fechadas[c] = true;
    if (tipo === 'ninfeia') f.plats.push(this.plataforma(f, 'ninfeia', 1, xDaColuna(3), 0, 99));
    if (tipo === 'tronco') { f.v = 0.85; for (const k of [0, 1, 2]) f.plats.push(this.plataforma(f, 'tronco', 3, 1.5 + k * 6.1, f.v, 18.3)); }
    this.saidas = f.fechadas.map((x, c) => (x ? -1 : c)).filter((c) => c >= 0); this.fila = [];
  }

  /** o próximo trecho de água, sempre seguido de um descanso */
  private proximoTrecho(r: number): void {
    const a = aperto(r), tipos: Array<[number, () => TipoDeFileira[]]> = [];
    const repete = (t: TipoDeFileira, n: number): TipoDeFileira[] => Array<TipoDeFileira>(n).fill(t);
    tipos.push([5, () => repete('tronco', this.inteiro(1, 1 + Math.round(1 + a * 2.6)))]);
    if (r >= 6) tipos.push([2.6, () => repete('ninfeia', this.inteiro(1, a > 0.35 ? 3 : 2))]);
    if (r >= 9) tipos.push([1.7, () => ['capivara', ...repete('tronco', this.inteiro(0, 1 + Math.round(a)))]]);
    if (r >= 18) tipos.push([2.4 + a, () => [...repete('tartaruga', this.inteiro(1, 2)), ...repete('tronco', this.inteiro(0, 2))]]);
    if (r >= 30) tipos.push([2 + a * 3, () => ['tronco', this.chance(0.5) ? 'ninfeia' : 'tartaruga', 'tronco', ...(a > 0.6 && this.chance(0.5) ? ['ninfeia' as const] : [])]]);
    // (depois do dragão as fileiras seguintes são a pressa: trechos mais compridos)
    if (r >= 62) tipos.push([2.2, () => ['tronco', 'tartaruga', 'tronco', 'capivara', 'tronco']]);
    const soma = tipos.reduce((s, [p]) => s + p, 0); let k = this.sorte() * soma; let escolhido = tipos[0][1];
    for (const [p, f] of tipos) { k -= p; if (k <= 0) { escolhido = f; break; } }
    const descanso = r < 14 ? this.inteiro(1, 2) : this.chance(0.32 - a * 0.2) ? 2 : 1;
    this.fila = r < 6 ? ['tronco', ...repete('pedra', 2)] : [...escolhido(), ...repete('pedra', descanso)];
  }

  // ------------------------------------------------------------------ a laje

  private laje(f: Fileira, limpa: boolean): void {
    const antes = this.saidas, prometidas = this.prometidas.get(f.r) ?? [], proxima = this.fila[0], a = aperto(f.r);
    this.descansos++;
    const patos = !limpa && !prometidas.length && f.r >= 8 && f.r - this.ultimosPatos >= 7 && this.chance(0.42) && antes === null;
    if (patos) { this.ultimosPatos = f.r; f.patos = { x: this.entre(-BEIRA, BEIRA), v: (this.chance(0.5) ? 1 : -1) * this.entre(0.75, 1.0 + a * 0.35), quantos: this.inteiro(3, 5), reclama: 0, avisou: false }; }
    if (!limpa && !patos) for (let tenta = 0; tenta < 14; tenta++) {
      const fecha = Array<boolean>(COLUNAS).fill(false);
      if (proxima === 'ninfeia') { // (antes das ninfeias a laje é inteira de ponta a ponta: nenhuma fica do outro lado de uma pedra)
        const e = this.inteiro(0, 2), d = this.inteiro(0, 2); for (let i = 0; i < e; i++) fecha[i] = true; for (let i = 0; i < d; i++) fecha[COLUNAS - 1 - i] = true;
      } else for (let i = this.inteiro(1, 2 + Math.round(a * 1.4)); i > 0; i--) fecha[this.inteiro(0, COLUNAS - 1)] = true;
      // (a casa da ponta sozinha atrás de uma pedra é armadilha: o tronco que vem para fora some antes de dar tempo)
      if ((!fecha[0] && fecha[1]) || (!fecha[COLUNAS - 1] && fecha[COLUNAS - 2]) || prometidas.some((c) => fecha[c])) continue;
      if (antes && !this.semBeco(antes, fecha)) continue;
      f.fechadas = fecha; break;
    }
    // o cogumelo: joga quatro fileiras para cima, e a casa de lá fica prometida
    if (!limpa && !patos && f.r >= 12 && this.chance(0.2 + a * 0.06) && (f.r + SALTO_DO_COGUMELO) % PORTAO_A_CADA > 3 && ![1, 2, 3].some((i) => this.prometidas.has(f.r + i))) {
      const livres = f.fechadas.map((x, c) => (x ? -1 : c)).filter((c) => c >= 0 && !prometidas.includes(c));
      if (livres.length > 3) { f.cogumelo = livres[this.inteiro(0, livres.length - 1)]; this.prometidas.set(f.r + SALTO_DO_COGUMELO, [f.cogumelo]); }
    }
    this.saidas = f.fechadas.map((x, c) => (x ? -1 : c)).filter((c) => c >= 0);
  }

  /** todo pedaço de laje de onde se veio tem uma casa aberta logo acima */
  private semBeco(antes: readonly number[], fecha: readonly boolean[]): boolean {
    let trecho: number[] = []; const trechos: number[][] = [];
    for (const c of antes) { if (trecho.length && c !== trecho[trecho.length - 1] + 1) { trechos.push(trecho); trecho = []; } trecho.push(c); }
    if (trecho.length) trechos.push(trecho);
    return trechos.every((t) => t.some((c) => !fecha[c]));
  }

  // ------------------------------------------------------------------ as ninfeias

  private ninfeias(f: Fileira): void {
    const de = this.saidas ?? [1, 2, 3, 4, 5], entra = de[this.inteiro(0, de.length - 1)], casas = new Set<number>([entra]);
    // o caminho anda de lado às vezes, e sempre tem uma ou duas a mais (o engano, ou a que tem prêmio)
    if (this.chance(0.55)) { const l = this.chance(0.5) ? 1 : -1; for (let i = 1, ate = this.inteiro(1, 2); i <= ate; i++) { const c = entra + l * i; if (c >= 0 && c < COLUNAS) casas.add(c); } }
    if (de.length > 2 || this.chance(0.4)) casas.add(de[this.inteiro(0, de.length - 1)]);
    if (this.chance(0.5 - aperto(f.r) * 0.3)) casas.add(this.inteiro(0, COLUNAS - 1));
    for (const c of [...casas].sort((a, b) => a - b)) f.plats.push(this.plataforma(f, 'ninfeia', 1, xDaColuna(c), 0, 99));
    // de onde se sai: as que se alcançam a pé pelas vizinhas
    const chega = new Set<number>([...casas].filter((c) => de.includes(c))); let cresceu = true;
    while (cresceu) { cresceu = false; for (const c of casas) if (!chega.has(c) && (chega.has(c - 1) || chega.has(c + 1))) { chega.add(c); cresceu = true; } }
    this.saidas = [...chega].sort((a, b) => a - b);
  }

  // ------------------------------------------------------------------ o que anda: troncos, tartarugas, capivaras

  private andante(f: Fileira): void {
    const a = aperto(f.r), tipo = f.tipo as 'tronco' | 'tartaruga' | 'capivara'; this.sentido *= this.chance(0.82) ? -1 : 1;
    const v = tipo === 'capivara' ? this.entre(0.55, 0.85) : tipo === 'tartaruga' ? this.entre(0.8, 1.15 + a * 0.35) : this.entre(0.8 + a * 0.2, 1.25 + a * 0.85);
    f.v = v * this.sentido; let anda = 0; const blocos: Array<{ casas: number; x: number }> = [], teto = ESPERA_MAXIMA * v * (0.7 + a * 0.3), precisa = 2 * (BEIRA + 1.4) + 4 * PASSO;
    while (anda < precisa) {
      const casas = tipo === 'capivara' ? 2 : tipo === 'tartaruga' ? this.inteiro(2, 3) : this.inteiro(a > 0.7 ? 1 : 2, a > 0.45 ? 3 : 4);
      const vao = tipo === 'capivara' ? this.entre(0.5, 1.1) : Math.min(teto, this.entre(PASSO * 1.1, PASSO * (1.9 + a * 1.1)));
      blocos.push({ casas, x: anda + casas * PASSO / 2 }); anda += casas * PASSO + vao;
    }
    const desloca = this.sorte() * anda; let podres = 0;
    for (const b of blocos) {
      const p = this.plataforma(f, tipo, b.casas, b.x + desloca, f.v, anda);
      if (tipo === 'tronco' && f.r >= 13 && podres < 1 && this.chance(0.13 + a * 0.12)) { p.podre = true; podres++; }
      if (tipo === 'tartaruga' && f.r >= 20 && this.chance(0.45)) p.fase = this.entre(0, 5);
      f.plats.push(p);
    }
    this.saidas = null;
  }

  private plataforma(f: Fileira, tipo: Plataforma['tipo'], casas: number, x0: number, v: number, volta: number): Plataforma {
    return { n: this.contagem++, r: f.r, tipo, casas, x0, v, volta, podre: false, racha: null, quebrou: false, fase: null, cansa: 0, noFundo: 0 };
  }

  // ------------------------------------------------------------------ o que se pega

  private espalhar(f: Fileira): void {
    if (f.r < 2 || f.portao) return; const r = f.r;
    const livres: Array<{ coluna: number; plat: Plataforma | null; casa: number }> = f.tipo === 'pedra'
      ? f.fechadas.map((x, c) => ({ coluna: x || c === f.cogumelo ? -1 : c, plat: null, casa: 0 })).filter((q) => q.coluna >= 0)
      : f.plats.flatMap((p) => Array.from({ length: p.casas }, (_, casa) => ({ coluna: -1, plat: p, casa })));
    const por = (tipo: TipoDeCoisa, q?: { coluna: number; plat: Plataforma | null; casa: number }): void => {
      if (!q) return; livres.splice(livres.indexOf(q), 1); this.coisas.push({ n: this.contagem++, tipo, r, ...q, pegaram: false });
    };
    const qualquer = (): typeof livres[number] | undefined => livres[this.inteiro(0, Math.max(0, livres.length - 1))];
    // a ficha mora no lugar arriscado: o tronco podre, a ponta de um tronco, a tartaruga que mergulha, a ninfeia de fora do caminho
    const arriscado = (): typeof livres[number] | undefined => { const c = livres.filter((q) => q.plat && (q.plat.podre || q.plat.fase !== null || (q.plat.casas > 1 && (q.casa === 0 || q.casa === q.plat.casas - 1)))); return c[this.inteiro(0, Math.max(0, c.length - 1))] ?? (f.tipo === 'ninfeia' ? qualquer() : undefined); };
    if (r >= 7 && r - this.ultimaFicha >= 13 + r * 0.12 && f.tipo !== 'pedra' && this.chance(0.4)) { const q = arriscado(); if (q) { por('ficha', q); this.ultimaFicha = r; } }
    if (r >= 14 && r - this.ultimoCoracao >= 17 && f.tipo !== 'pedra' && this.chance(0.3)) { por('coracao', qualquer()); this.ultimoCoracao = r; }
    if (r >= 24 && r - this.ultimoSapo >= 30 && f.tipo === 'pedra' && !f.patos && this.chance(0.4)) { por('sapo', qualquer()); this.ultimoSapo = r; }
    if (this.chance(f.tipo === 'pedra' ? 0.26 : 0.32)) por('escama', qualquer());
  }
}

/** onde a plataforma está no instante `t` (o meio dela) */
export function xDaPlataforma(p: Plataforma, t: number): number {
  if (p.v === 0) return p.x0;
  const x = p.x0 + p.v * t + p.volta / 2; return x - Math.floor(x / p.volta) * p.volta - p.volta / 2;
}

/** O MERGULHO DA TARTARUGA: 3,4 s em cima, 0,9 s avisando (as bolhas), 1,3 s embaixo */
export const MERGULHO = { firme: 3.4, avisa: 0.9, fundo: 1.3 } as const;
const CICLO = MERGULHO.firme + MERGULHO.avisa + MERGULHO.fundo;
export function mergulhoDa(p: Plataforma, t: number): 'firme' | 'avisa' | 'fundo' {
  if (p.fase === null) return 'firme';
  const k = (t + p.fase) % CICLO; return k < MERGULHO.firme ? 'firme' : k < MERGULHO.firme + MERGULHO.avisa ? 'avisa' : 'fundo';
}
/** quanto falta para ela mergulhar (0 já embaixo; 99 nunca) */
export function faltaParaMergulhar(p: Plataforma, t: number): number {
  if (p.fase === null) return 99;
  const k = (t + p.fase) % CICLO; return Math.max(0, MERGULHO.firme + MERGULHO.avisa - k);
}
/** o afundar desenhado (0 em cima, 1 no fundo), sem degrau */
export function fundoDa(p: Plataforma, t: number): number {
  if (p.quebrou) return 1;
  if (p.noFundo > 0) return 1;
  if (p.tipo === 'ninfeia') return p.cansa * p.cansa * 0.45;
  if (p.racha !== null) return 0.12;
  if (p.fase === null) return 0;
  const k = (t + p.fase) % CICLO, desce = MERGULHO.firme + MERGULHO.avisa;
  if (k < MERGULHO.firme) return k < 0.35 ? 1 - suave(k / 0.35) : 0;
  if (k < desce) return 0.12 * suave((k - MERGULHO.firme) / 0.2);
  return 0.12 + 0.88 * suave((k - desce) / 0.3);
}
/** dá para pisar nela agora? */
export const firme = (p: Plataforma, t: number): boolean => !p.quebrou && p.noFundo <= 0 && mergulhoDa(p, t) !== 'fundo';
