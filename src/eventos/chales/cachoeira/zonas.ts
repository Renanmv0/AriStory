import * as THREE from 'three';
import type { GameAPI, SceneAmbient } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import type { CoresDaAgua } from '../../../world/chales/cachoeiraAcima/agua';
import type { CoresDoChao, Planta } from '../../../world/chales/cachoeiraAcima/chao';

/**
 * AS ALTURAS da Cachoeira Acima: a subida muda de lugar enquanto se sobe. A mata do resort, o bambuzal na tarde, os bordos
 * no pôr do sol, a noite das lanternas (é onde o dragão deixa a dupla) e as cerejeiras da manhã; depois começa tudo de novo.
 * Uma altura vira a outra em `VIRA` metros, sem corte: a luz, a água, a grama e quem é a árvore.
 */
interface Altura {
  de: number; ceu: number; nevoa: number; ambiente: number; forcaAmbiente: number; sol: number; forcaSol: number; dirSol: readonly [number, number, number]; noite: number;
  raso: number; meio: number; fundo: number; crista: number; grama: number; pedra: number; plantas: Partial<Record<Planta, number>>; miudas: number;
  /** o que cai pelo ar: folha, pétala, vaga-lume */ ar: number;
}
const VIRA = 9;
export const VOLTA = 160;
export const ALTURAS: readonly Altura[] = [
  { de: 0, ceu: 0xc9ecf4, nevoa: 0xc9ecf0, ambiente: 0xe2f4ee, forcaAmbiente: 1.18, sol: 0xfff8ea, forcaSol: 1.9, dirSol: [9, 17, 12], noite: 0, raso: P.rioRaso, meio: P.rioMeio, fundo: P.rioFundo, crista: P.rioCrista, grama: 0x7cbb58, pedra: 0xffffff, plantas: { pinheiro: 0.72, betula: 0.2 }, miudas: 0.75, ar: 0xbfe08a },
  { de: 19, ceu: 0xffefcb, nevoa: 0xf8ecc8, ambiente: 0xfcf6e2, forcaAmbiente: 1.12, sol: 0xfff0c8, forcaSol: 1.95, dirSol: [-12, 13, 11], noite: 0, raso: 0xb4ebd6, meio: 0x5fc6b0, fundo: 0x33999a, crista: 0xeefbea, grama: 0xa4c357, pedra: 0xfff4da, plantas: { bambu: 0.92 }, miudas: 0.6, ar: 0xc6dc7e },
  { de: 36, ceu: 0xffb48c, nevoa: 0xfdb591, ambiente: 0xffe3d2, forcaAmbiente: 1.14, sol: 0xffc290, forcaSol: 1.9, dirSol: [-15, 9, 10], noite: 0.12, raso: 0xf6d6c8, meio: 0x7fbdbf, fundo: 0x4590a2, crista: 0xffeed8, grama: 0xc09a4e, pedra: 0xffe6cf, plantas: { bordo: 0.8 }, miudas: 0.5, ar: 0xf0823f },
  { de: 56, ceu: 0x33407f, nevoa: 0x414f92, ambiente: 0x93a0e8, forcaAmbiente: 0.98, sol: 0xc4d2ff, forcaSol: 1.05, dirSol: [8, 18, 9], noite: 1, raso: 0x7fb6e2, meio: 0x4a7fc0, fundo: 0x33589e, crista: 0xd6ecff, grama: 0x567f92, pedra: 0xc9cdf0, plantas: { pinheiro: 0.36, lanterna: 0.42, bordo: 0.16 }, miudas: 0.45, ar: 0xffe27a },
  { de: 106, ceu: 0xffd3dc, nevoa: 0xfcd6dd, ambiente: 0xffe9ee, forcaAmbiente: 1.12, sol: 0xffe4cf, forcaSol: 1.8, dirSol: [13, 12, 11], noite: 0.05, raso: 0xc4ece8, meio: 0x83c8d3, fundo: 0x549fbb, crista: 0xfff3f6, grama: 0x9cc678, pedra: 0xfff1f0, plantas: { cerejeira: 0.8 }, miudas: 0.7, ar: 0xffc9da },
  { de: 142, ceu: 0xaadcff, nevoa: 0xbfe4ff, ambiente: 0xeaf5ff, forcaAmbiente: 1.2, sol: 0xfff6dc, forcaSol: 1.9, dirSol: [9, 18, 11], noite: 0, raso: 0xc5f0ff, meio: 0x7cc8ee, fundo: 0x4fa3da, crista: 0xffffff, grama: 0xe9f4ff, pedra: 0xffffff, plantas: { nuvem: 0.98 }, miudas: 0, ar: 0xffffff },
];

const suave = (k: number): number => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };
/** em que altura `r` está: a de agora, a que vem, e quanto já virou */
export function naAltura(r: number): { a: Altura; b: Altura; k: number } {
  const q = ((r % VOLTA) + VOLTA) % VOLTA; let i = 0; while (i < ALTURAS.length - 1 && q >= ALTURAS[i + 1].de) i++;
  const fim = i < ALTURAS.length - 1 ? ALTURAS[i + 1].de : VOLTA; return { a: ALTURAS[i], b: ALTURAS[(i + 1) % ALTURAS.length], k: suave((q - (fim - VIRA)) / VIRA) };
}

export class Zonas {
  readonly agua: CoresDaAgua = { raso: new THREE.Color(), meio: new THREE.Color(), fundo: new THREE.Color(), crista: new THREE.Color() };
  readonly espuma = { sombra: new THREE.Color(), clara: new THREE.Color() };
  noite = 0;
  /** a cor do que cai pelo ar */
  readonly ar = new THREE.Color();
  private readonly x = new THREE.Color();
  private readonly y = new THREE.Color();
  private readonly chaoCor: CoresDoChao = { grama: new THREE.Color(), pedra: new THREE.Color(), plantas: {}, miudas: 0 };
  private readonly luz: Partial<SceneAmbient> & { sunDir: [number, number, number] } = { sunDir: [9, 17, 12] };
  private pintada = -99;

  private mistura(a: number, b: number, k: number, alvo: THREE.Color): THREE.Color { return alvo.setHex(a).lerp(this.y.setHex(b), k); }
  private hex(a: number, b: number, k: number): number { return this.mistura(a, b, k, this.x).getHex(); }

  /** a luz e a água da altura `r` (só repinta quando andou um quarto de metro) */
  pintar(g: GameAPI, r: number, forca = false): boolean {
    if (!forca && Math.abs(r - this.pintada) < 0.25) return false; this.pintada = r; const { a, b, k } = naAltura(r), l = this.luz, e = (p: number, q: number): number => p + (q - p) * k;
    l.sky = this.hex(a.ceu, b.ceu, k); l.fog = this.hex(a.nevoa, b.nevoa, k); l.ambientColor = this.hex(a.ambiente, b.ambiente, k); l.ambientIntensity = e(a.forcaAmbiente, b.forcaAmbiente); l.sunColor = this.hex(a.sol, b.sol, k); l.sunIntensity = e(a.forcaSol, b.forcaSol);
    for (let i = 0; i < 3; i++) l.sunDir[i] = e(a.dirSol[i], b.dirSol[i]); g.luzDoCeu(l); this.noite = e(a.noite, b.noite);
    this.ar.setHex(k < 0.5 ? a.ar : b.ar); this.mistura(a.raso, b.raso, k, this.agua.raso); this.mistura(a.meio, b.meio, k, this.agua.meio); this.mistura(a.fundo, b.fundo, k, this.agua.fundo); this.mistura(a.crista, b.crista, k, this.agua.crista);
    this.espuma.sombra.setHex(P.subidaEspumaSombra).lerp(this.agua.meio, 0.35); this.espuma.clara.setHex(P.subidaBranco).lerp(this.agua.crista, 0.25); return true;
  }
  /** as cores do chão da fileira `r` (cada fileira tem a dela: a virada se vê chegando) */
  chao(r: number): CoresDoChao {
    const { a, b, k } = naAltura(r), c = this.chaoCor; this.mistura(a.grama, b.grama, k, c.grama); this.mistura(a.pedra, b.pedra, k, c.pedra); c.miudas = a.miudas + (b.miudas - a.miudas) * k; const d = k < 0.5 ? a : b; c.plantas = d.plantas; return c;
  }
}
