import * as THREE from 'three';
import { pose, type PoseLivre } from '../../../characters/poseLivre';
import type { GameAPI } from '../../../core/types';
import { AGUA, type Direcao, type NoEscuro, type Pessoa } from '../../../minigames/cachoeiraNoEscuro';
import { DEGRAU } from '../../../world/chales/cachoeiraAcima/medidas';
import { chegarNaPose, emPeNaPedra, sentadoNaBoia, type Alvo } from '../../chales/cachoeira/corpos';
import { noAndar } from './palco';

/**
 * OS CORPOS DOS DOIS na Cachoeira no Escuro: quem joga desce de frente para a câmera, olhando onde pisa; o outro vai na frente, e quando
 * espera VIRA para trás, procura e chama. As poses saem do mesmo molde da Cachoeira Acima.
 */
const GIRO: Record<Direcao, number> = { baixo: 0, cima: Math.PI, esquerda: -Math.PI / 2, direita: Math.PI / 2 };
const limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); };
interface Um { quem: 'jogador' | 'parceiro'; ancora: THREE.Object3D; p: PoseLivre; giro: number; x: number; y: number; z: number; alvo: Alvo; assenta: number; antes: string }

export class CorposNoEscuro {
  private readonly gente: readonly Um[]; readonly onde = [new THREE.Vector3(), new THREE.Vector3()] as const; private readonly l = { x: 0, d: 0, y: 0 }; private t = 0;
  /** acenando para a câmera, antes do primeiro pulo */ oi = 0; /** a hora em que o guia chamou (os dois braços no alto) */ chama = 9; /** o guia achou bonito: olha em volta */ bonito = 9;
  /** dormindo: quanto já dormiram (0 a 1), e quanto a bolha já subiu, em metros */ sono = 0; sobe = 0;
  constructor(private readonly g: GameAPI, raiz: THREE.Object3D) {
    const zero = (): Alvo => ({ frente: 0, lado: 0, torce: 0, cabeca: 0, cabTorce: 0, bracoE: 0, bracoD: 0, abreE: 0.17, abreD: 0.17, pernaE: 0, pernaD: 0, abrePerna: 0, olhos: 0 }); this.gente = (['jogador', 'parceiro'] as const).map((quem) => { const ancora = new THREE.Object3D(); raiz.add(ancora); return { quem, ancora, p: pose({}), giro: 0, x: 0, y: 0, z: 0, alvo: zero(), assenta: 9, antes: '' }; });
  }
  montar(): void { const g = this.g; g.ridePlayer(this.gente[0].ancora, new THREE.Vector3(), 1, 0); g.rideCompanion(this.gente[1].ancora, new THREE.Vector3(), 1, 0); for (const q of this.gente) g.poseLivreNaCena(q.quem, q.p); }
  soltar(): void { for (const q of this.gente) this.g.poseLivreNaCena(q.quem, null); }
  recomecar(): void { this.sono = this.sobe = 0; this.oi = 1; this.chama = this.bonito = 9; for (const q of this.gente) q.antes = ''; }

  quadro(j: NoEscuro, dt: number, corta = false): void { this.t += dt; this.chama += dt; this.bonito += dt; this.um(this.gente[0], j.eu, 0, j, dt, corta); this.um(this.gente[1], j.par, 1, j, dt, corta); }
  private um(q: Um, s: Pessoa, i: number, j: NoEscuro, dt: number, corta: boolean): void {
    const l = j.lugar(s, this.l), a = emPeNaPedra(q.alvo, this.t + i * 1.7), tempo = this.t + i * 1.7, noChao = noAndar(l.d, l.x, 0, this.v), outro = i ? j.eu : j.par; let { x, y, z } = noChao, chao = y, giro = GIRO[s.olha], rapido = 20; y += l.y;
    if (q.antes !== s.estado) { if (s.estado === 'pe') q.assenta = 0; q.antes = s.estado; } q.assenta += dt; const mesmo = s.estado === 'pe' && outro.estado === 'pe' && s.em.d === outro.em.d && Math.abs(j.x(s.em) - j.x(outro.em)) < 0.5; if (mesmo) x += i ? 0.34 : -0.34;
    if (s.estado === 'pe') {
      const agacha = Math.exp(-q.assenta * 13), quieto = suave((s.t - 0.6) / 0.5); y -= agacha * 0.05; a.pernaE = agacha * 0.28; a.pernaD = -agacha * 0.2; a.frente = 0.02 + agacha * 0.22; a.abreE = a.abreD = 0.2 + agacha * 0.75; a.cabeca = agacha * 0.2;
      if (this.oi > 0) { giro = i ? -0.35 : 0.35; a.bracoD = 2.5; a.abreD = 0.5 + Math.sin(tempo * 9) * 0.32; }
      else if (i) { // o guia: esperando, vira para trás e procura; chamando, os dois braços no alto
        const p = j.lugar(j.eu, { x: 0, d: 0, y: 0 }), para = Math.atan2(p.x - l.x, (p.d - l.d) * DEGRAU.fundo), vira = quieto * (j.espera > 0.3 || this.chama < 1.6 ? 1 : 0); giro = lerp(giro, para * 0.82, vira); a.cabTorce = Math.sin(tempo * 1.1) * 0.4 * (1 - vira); const c = suave(this.chama / 0.2) * (1 - suave((this.chama - 1.3) / 0.3)); a.bracoE = a.bracoE * (1 - c) + 2.75 * c; a.bracoD = a.bracoD * (1 - c) + 2.75 * c; a.abreE += c * (0.35 + Math.sin(tempo * 12) * 0.3); a.abreD += c * (0.35 - Math.sin(tempo * 12) * 0.3); y += c * Math.abs(Math.sin(tempo * 9)) * 0.1;
        const b = suave(this.bonito / 0.3) * (1 - suave((this.bonito - 1.2) / 0.4)); if (b > 0) { a.cabeca = -0.3 * b; a.cabTorce = Math.sin(this.bonito * 4) * 0.6 * b; a.bracoE += 1.3 * b; a.bracoD += 1.3 * b; a.abreE -= 0.1 * b; }
      } else { a.cabeca = 0.24 * quieto; a.cabTorce = Math.sin(tempo * 0.9) * 0.4 * quieto; if (s.em.pedra) { const b = Math.sin(tempo * 2.9); a.abreE += quieto * (0.4 + b * 0.14); a.abreD += quieto * (0.4 - b * 0.14); a.lado = quieto * b * 0.04; } }
      if (s.bate > 0) { const k = Math.sin((s.bate / 0.16) * Math.PI), e = s.olha === 'direita' ? 1 : s.olha === 'esquerda' ? -1 : 0; x += e * k * 0.22; z -= s.olha === 'cima' ? k * 0.2 : 0; a.frente = 0.25 * k; a.olhos = 1; }
    } else if (s.estado === 'pulo') { const k = limite(s.k, 0, 1), sobe = Math.cos(k * Math.PI); a.bracoE = 1.4 + sobe * 0.9; a.bracoD = 1.1 + sobe * 1.0; a.abreE = a.abreD = 0.62; a.pernaE = 0.85 * Math.sin(k * Math.PI) + 0.1; a.pernaD = -0.75 * Math.sin(k * Math.PI); a.frente = 0.12; a.cabeca = 0.12; rapido = 26; if (s.dura > 0.5) { a.bracoE = a.bracoD = 2.4; a.pernaE = a.pernaD = 0.5; giro = k * Math.PI * 2; } }
    else if (s.estado === 'boing') { const k = limite(s.k, 0, 1), sobe = Math.cos(k * Math.PI); a.bracoE = a.bracoD = 1.3 + sobe * 1.3; a.abreE = a.abreD = 1.15; a.pernaE = 0.4; a.pernaD = -0.4; a.abrePerna = 0.45; a.cabeca = -0.2; giro = suave(k) * Math.PI * 2; rapido = 26; }
    else if (s.estado === 'agua') { // afunda, e a água que sobe leva os dois sentados, rodando
      const m = limite(s.t / AGUA.mergulho, 0, 1), sai = suave((s.k - 0.84) / 0.16), onda = Math.sin(tempo * 9) * 0.05; sentadoNaBoia(a, tempo, 0.85); giro = s.t * 3.4 * (1 - sai); y += (-0.95 * suave(m) * (1 - suave(s.k * 5)) - 0.12 + onda) * (1 - sai); if (sai > 0.5) emPeNaPedra(a, tempo); a.olhos = m < 1 || sai < 0.1 ? 1 : 0; rapido = 12; }
    else if (s.estado === 'bolha') { const b = Math.sin(tempo * 1.3); a.bracoE = 0.9 + b * 0.2; a.bracoD = 0.9 - b * 0.2; a.abreE = a.abreD = 0.75; a.pernaE = 0.3 + b * 0.25; a.pernaD = 0.3 - b * 0.25; a.abrePerna = 0.2; a.cabeca = -0.1; a.cabTorce = (i ? -0.5 : 0.5) + b * 0.25; a.frente = 0.05; giro = (i ? -1 : 1) * 0.45; const k = suave((s.t - 0.1) / 0.5) * (1 - suave((s.t - 3.1) / 0.5)), m = (j.lugar(j.eu, { x: 0, d: 0, y: 0 }).x + j.lugar(j.par, { x: 0, d: 0, y: 0 }).x) / 2; x += (m + (i ? 0.5 : -0.5) - x) * k; y += 0.35 * k + b * 0.05 * k; rapido = 5; }
    else if (s.estado === 'sono') { // senta, a cabeça pesa, e os dois dormem encostados
      const k = suave(this.sono * 1.6), pende = suave(this.sono * 1.6 - 0.5), r = Math.sin(tempo * 1.6) * 0.03; a.pernaE = a.pernaD = 1.42 * k; a.abrePerna = 0.12 * k; a.frente = 0.16 * k; a.cabeca = 0.42 * pende + r; a.cabTorce = 0; a.lado = (i ? 1 : -1) * 0.14 * pende; a.olhos = this.sono > 0.18 ? 1 : 0; a.bracoE = a.bracoD = 0.55 * k; a.abreE = a.abreD = 0.06; if (this.sono < 0.45) { const b = suave(this.sono / 0.12) * (1 - suave((this.sono - 0.3) / 0.12)); a.bracoE += 2.1 * b; a.bracoD += 2.1 * b; a.abreE += 0.45 * b; a.abreD += 0.45 * b; a.cabeca -= 0.5 * b; } giro = (i ? -1 : 1) * 0.18; y -= 0.02 * k; rapido = 6; const e = j.lugar(j.eu, { x: 0, d: 0, y: 0 }), junto = suave(this.sono * 1.4 - 0.2), P0 = noAndar(e.d, e.x + (i ? 0.33 : -0.33), 0, this.w); if (i) { x += (P0.x - x) * junto; y += (P0.y - y) * junto + Math.sin(junto * Math.PI) * 0.8; z += (P0.z - z) * junto; } else x += (P0.x - x) * junto; y += this.sobe; chao = y; }
    chegarNaPose(q.p, a, corta ? 1 : dt, rapido); const dg = Math.atan2(Math.sin(giro - q.giro), Math.cos(giro - q.giro)); q.giro = corta || s.estado === 'boing' || s.estado === 'agua' ? giro : q.giro + dg * (1 - Math.exp(-dt * 20)); const macio = corta ? 1 : 1 - Math.exp(-dt * (s.estado === 'bolha' ? 9 : s.estado === 'sono' ? 11 : 55)); q.x += (x - q.x) * macio; q.y += (y - q.y) * macio; q.z += (z - q.z) * macio;
    q.ancora.position.set(q.x, Math.min(chao, q.y), q.z); this.g.moverNaCena(q.quem, 0, q.y - q.ancora.position.y, 0, q.giro); this.onde[i].set(q.x, q.y, q.z);
  }
  private readonly v = new THREE.Vector3(); private readonly w = new THREE.Vector3();
}
const lerp = (a: number, b: number, k: number): number => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
