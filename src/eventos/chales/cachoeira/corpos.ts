import * as THREE from 'three';
import { pose, type PoseLivre } from '../../../characters/poseLivre';
import type { GameAPI } from '../../../core/types';
import { RESGATE, type Cachoeira, type Direcao, type Pessoa } from '../../../minigames/cachoeira';
import { DEGRAU } from '../../../world/chales/cachoeiraAcima/medidas';
import type { Palco } from './palco';

/**
 * OS CORPOS DOS DOIS na Cachoeira Acima: a regra diz onde cada um está e o que está fazendo; aqui isso vira pose. O corpo é o
 * chibi de sempre (um pivô por membro), escrito quadro a quadro pela pose livre, e cada membro CHEGA na pose do momento em vez
 * de saltar para ela: por isso o pulo, a cabeçada, a boia e a carona emendam um no outro.
 */
const GIRO: Record<Direcao, number> = { cima: Math.PI, baixo: 0, esquerda: -Math.PI / 2, direita: Math.PI / 2 };
const limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); };

export interface Alvo { frente: number; lado: number; torce: number; cabeca: number; cabTorce: number; bracoE: number; bracoD: number; abreE: number; abreD: number; pernaE: number; pernaD: number; abrePerna: number; olhos: number }

/** de pé, parado: o braço respira e o olho pisca (o ponto de partida de toda pose daqui e da descida no escuro) */
export function emPeNaPedra(a: Alvo, tempo: number): Alvo { return Object.assign(a, { frente: 0.02, lado: 0, torce: 0, cabeca: 0, cabTorce: 0, bracoE: Math.sin(tempo * 1.7) * 0.05, bracoD: -Math.sin(tempo * 1.7) * 0.05, abreE: 0.2, abreD: 0.2, pernaE: 0, pernaD: 0, abrePerna: 0.04, olhos: Math.sin(tempo * 0.9) > 0.985 ? 1 : 0 }); }
/** sentado com os braços para o alto: a boia, a lontra, a carpa */
export function sentadoNaBoia(a: Alvo, t: number, festa: number): void { a.pernaE = 1.4 + Math.sin(t * 6) * 0.06; a.pernaD = 1.4 - Math.sin(t * 6) * 0.06; a.abrePerna = 0.3; a.frente = -0.12; a.bracoE = 2.4 * festa + 0.5; a.bracoD = 2.4 * festa + 0.5; a.abreE = 0.45 + Math.sin(t * 8) * 0.2 * festa; a.abreD = 0.45 - Math.sin(t * 8 + 1) * 0.2 * festa; a.cabeca = -0.15; }
/** cada membro CHEGA na pose do momento, em vez de saltar para ela */
export function chegarNaPose(p: PoseLivre, a: Alvo, dt: number, rapido: number): void {
  const k = 1 - Math.exp(-dt * rapido), v = (de: number, para: number): number => de + (para - de) * k;
  p.tronco.frente = v(p.tronco.frente, a.frente); p.tronco.lado = v(p.tronco.lado, a.lado); p.tronco.torce = v(p.tronco.torce, a.torce); p.cabeca.frente = v(p.cabeca.frente, a.cabeca); p.cabeca.torce = v(p.cabeca.torce, a.cabTorce);
  p.bracoE.frente = v(p.bracoE.frente, a.bracoE); p.bracoD.frente = v(p.bracoD.frente, a.bracoD); p.bracoE.abre = v(p.bracoE.abre, a.abreE); p.bracoD.abre = v(p.bracoD.abre, a.abreD); p.pernaE.frente = v(p.pernaE.frente, a.pernaE); p.pernaD.frente = v(p.pernaD.frente, a.pernaD); p.pernaE.abre = v(p.pernaE.abre, a.abrePerna); p.pernaD.abre = v(p.pernaD.abre, a.abrePerna); p.olhos = v(p.olhos, a.olhos);
}

export class Corpos {
  private readonly gente: ReadonlyArray<{ quem: 'jogador' | 'parceiro'; ancora: THREE.Object3D; p: PoseLivre; giro: number; y: number; x: number; z: number; alvo: Alvo; assenta: number; antes: string; visto: boolean }>;
  /** onde cada um está no mundo agora (os pés) */
  readonly onde = [new THREE.Vector3(), new THREE.Vector3()] as const;
  private readonly l = { x: 0, r: 0, y: 0 };
  private t = 0;
  /** acenando para a câmera (antes de começar, e no resultado) */
  oi = 0;
  /** os dois sentados na carpa ou no dragão: a cena diz onde e para que lado */
  montaria: { p: THREE.Vector3; q: number; tomba: number }[] | null = null;
  /** a descida de escorregador do fim: a cena diz onde */
  descida: { p: THREE.Vector3; giro: number; festa: number }[] | null = null;

  constructor(private readonly g: GameAPI, raiz: THREE.Object3D) {
    const zero = (): Alvo => ({ frente: 0, lado: 0, torce: 0, cabeca: 0, cabTorce: 0, bracoE: 0, bracoD: 0, abreE: 0.17, abreD: 0.17, pernaE: 0, pernaD: 0, abrePerna: 0, olhos: 0 });
    this.gente = (['jogador', 'parceiro'] as const).map((quem) => { const ancora = new THREE.Object3D(); raiz.add(ancora); return { quem, ancora, p: pose({}), giro: Math.PI, y: 0, x: 0, z: 0, alvo: zero(), assenta: 9, antes: '', visto: true }; });
  }
  montar(): void { const g = this.g; g.ridePlayer(this.gente[0].ancora, new THREE.Vector3(), 1, Math.PI); g.rideCompanion(this.gente[1].ancora, new THREE.Vector3(), 1, Math.PI); for (const q of this.gente) g.poseLivreNaCena(q.quem, q.p); }
  soltar(): void { for (const q of this.gente) this.g.poseLivreNaCena(q.quem, null); this.g.setCompanionVisible(true); }

  /** `parado` é quanto tempo faz que o mundo espera (o abraço congela a água, mas não os dois) */
  quadro(j: Cachoeira, palco: Palco, dt: number): void {
    this.t += dt; this.gente.forEach((q, i) => this.um(q, i ? j.par : j.eu, i, j, palco, dt));
  }

  private um(q: Corpos['gente'][number], s: Pessoa, i: number, j: Cachoeira, palco: Palco, dt: number): void {
    const T = DEGRAU, l = j.lugar(s, this.l), outro = i ? j.eu : j.par, a = q.alvo, tempo = this.t + i * 1.7; let x = l.x, y = l.r * T.alto + l.y, z = -l.r * T.fundo, giro = GIRO[s.olha], rapido = 20, chao = y - l.y;
    const visto = s.estado !== 'fora' || this.descida !== null || this.montaria !== null; if (visto !== q.visto) { q.visto = visto; if (i) this.g.setCompanionVisible(visto); }
    emPeNaPedra(a, tempo);
    if (q.antes !== s.estado) { if (s.estado === 'pe') q.assenta = 0; q.antes = s.estado; } q.assenta += dt;
    if (j.colados && s.estado === 'pe' && !this.descida) x += (i ? 1 : -1) * 0.3;
    if (this.descida) { const d = this.descida[i]; x = d.p.x; y = chao = d.p.y; z = d.p.z; giro = d.giro; sentadoNaBoia(a, tempo, d.festa); rapido = 9; }
    else if (this.montaria) { const m = this.montaria[i]; x = m.p.x; y = chao = m.p.y; z = m.p.z; giro = m.q; sentadoNaBoia(a, tempo, 0.7); a.lado = m.tomba; rapido = 9; }
    else if (s.estado === 'pe') {
      const p = s.em.plat; if (p) { const d = palco.afunda(p, j.t); y += d; chao += d; } const agacha = Math.exp(-q.assenta * 13); y -= agacha * 0.05; a.pernaE = agacha * 0.28; a.pernaD = -agacha * 0.2; a.frente = 0.02 + agacha * 0.22; a.abreE = a.abreD = 0.2 + agacha * 0.75; a.cabeca = agacha * 0.2;
      // parado um tempinho: olha em volta; num tronco, se equilibra
      const quieto = suave((s.t - 0.7) / 0.6); if (p && p.tipo !== 'capivara') { const b = Math.sin(tempo * 3.1); a.abreE += quieto * (0.5 + b * 0.16); a.abreD += quieto * (0.5 - b * 0.16); a.lado = quieto * b * 0.05; }
      if (this.oi > 0) { giro = i ? 0.35 : -0.35; a.bracoD = 2.5 + Math.sin(tempo * 9) * 0.0; a.abreD = 0.5 + Math.sin(tempo * 9) * 0.32; } else if (quieto > 0 && s.olha === 'cima') a.cabTorce = Math.sin(tempo * 0.8) * 0.55 * quieto;
      // o outro está pendurado: quem joga vira a cabeça para baixo, procurando
      if (!i && outro.estado === 'pendurado') { a.cabTorce = 0; giro = lerpGiro(giro, 0.0, 0.55 * quieto); a.cabeca = 0.25; }
      if (s.bate > 0) { const k = Math.sin((s.bate / 0.16) * Math.PI); z += s.olha === 'cima' ? -k * 0.24 : s.olha === 'baixo' ? k * 0.24 : 0; x += s.olha === 'direita' ? k * 0.24 : s.olha === 'esquerda' ? -k * 0.24 : 0; a.frente = 0.3 * k; a.cabeca = -0.25 * k; a.olhos = 1; }
    } else if (s.estado === 'pulo') {
      const k = limite(s.k, 0, 1), longo = s.dura > 0.4, sobe = Math.cos(k * Math.PI); if (longo) { // o cogumelo: aberto feito estrela
        a.bracoE = a.bracoD = 1.2 + sobe * 1.3; a.abreE = a.abreD = 1.15; a.pernaE = 0.35; a.pernaD = -0.35; a.abrePerna = 0.45; a.cabeca = -0.2; a.frente = -0.05; }
      else { a.bracoE = 1.5 + sobe * 0.9; a.bracoD = 1.2 + sobe * 1.0; a.abreE = a.abreD = 0.62; a.pernaE = 0.85 * Math.sin(k * Math.PI) + 0.1; a.pernaD = -0.75 * Math.sin(k * Math.PI); a.frente = 0.12; a.cabeca = -0.12; }
      chao = (k < 0.5 ? s.de.r : s.em.r) * T.alto; rapido = 26;
    } else if (s.estado === 'agua') { const k = limite(s.t / 0.28, 0, 1), boia = Math.sin(tempo * 4) * 0.05, caindo = suave(k); y += -1.02 * caindo + 0.1 * boia; z += 0.05; chao = y; giro = 0; a.bracoE = a.bracoD = 2.6; a.abreE = 0.5 + Math.sin(tempo * 15) * 0.35; a.abreD = 0.5 - Math.sin(tempo * 15) * 0.35; a.cabeca = -0.25; a.olhos = k < 1 ? 1 : 0; }
    else if (s.estado === 'boia') { giro = 0; sentadoNaBoia(a, tempo, 0.9); y -= 0.3 * (1 - s.k); chao = y; }
    else if (s.estado === 'lontra') { giro = 0; sentadoNaBoia(a, tempo, 1); a.lado = Math.sin(tempo * 13) * 0.16; y += 0.18; chao = y; }
    else if (s.estado === 'pendurado' || s.estado === 'puxa') {
      // agarrado na beira do degrau, com as pernas balançando
      const k = s.estado === 'puxa' ? suave(j.par.t / 0.42) : 0, pendura = Math.sin(tempo * 4.2); y = chao = s.de.r * 0 + (s.estado === 'puxa' ? s.de.r + (s.em.r - s.de.r) * k : s.em.r) * T.alto - 1.38 * (1 - k) + Math.sin(k * Math.PI) * 0.4; z = -(s.estado === 'puxa' ? s.de.r + (s.em.r - s.de.r) * k : s.em.r) * T.fundo + 0.98 * (1 - k); giro = Math.PI; a.bracoE = a.bracoD = 2.95 * (1 - k) + 1.3 * k; a.abreE = a.abreD = 0.16; a.pernaE = pendura * 0.45 * (1 - k); a.pernaD = -pendura * 0.45 * (1 - k); a.lado = pendura * 0.07 * (1 - k); a.cabTorce = Math.sin(tempo * 1.4) * 0.5 * (1 - k); a.cabeca = -0.3 * (1 - k);
      if (s.estado === 'puxa' && k > 0.85) { giro = i ? -1.2 : 1.2; x += 0.27; }
    } else if (s.estado === 'voo') { sentadoNaBoia(a, tempo, 0.7); chao = y; }
    // o abraço: o mundo para, e quem joga vira para ele
    if (!i && j.parado) { const k = suave(j.par.t / 0.3), fim = suave((j.par.t - 0.42) / 0.16); giro = lerpGiro(0, 1.15, fim); x -= 0.27 * fim; a.frente = 0.5 * k * (1 - fim) + 0.06 * fim; a.bracoE = a.bracoD = (0.9 * k) * (1 - fim) + 1.35 * fim; a.abreE = a.abreD = 0.1; a.cabeca = 0.3 * k * (1 - fim); a.olhos = fim; }
    if (i && s.estado === 'puxa' && j.par.t > 0.5) { a.bracoE = a.bracoD = 1.35; a.abreE = a.abreD = 0.1; a.olhos = 1; a.frente = 0.06; }
    chegarNaPose(q.p, a, dt, rapido); const dg = Math.atan2(Math.sin(giro - q.giro), Math.cos(giro - q.giro)); q.giro += dg * (1 - Math.exp(-dt * 24));
    // (escorregar da beira e agarrar no degrau são quase dois metros: o corpo desce até lá, não aparece lá)
    const macio = this.montaria || this.descida ? 1 : 1 - Math.exp(-dt * (s.estado === 'pendurado' ? 9 : s.estado === 'boia' ? 15 : 60)); q.x += (x - q.x) * macio; q.y += (y - q.y) * macio; q.z += (z - q.z) * macio;
    if (Math.abs(x - q.x) + Math.abs(y - q.y) + Math.abs(z - q.z) > 3.5) { q.x = x; q.y = y; q.z = z; }
    q.ancora.position.set(q.x, Math.min(chao, q.y), q.z); this.g.moverNaCena(q.quem, 0, q.y - q.ancora.position.y, 0, q.giro); this.onde[i].set(q.x, q.y, q.z);
  }
}
export const lerpGiro = (a: number, b: number, k: number): number => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** a boia no ar e na água: de quem joga até quem caiu, no tempo do resgate */
export function ondeAnda(j: Cachoeira, de: THREE.Vector3, para: THREE.Vector3, alvo: THREE.Vector3): boolean {
  const eu = j.eu; if (eu.estado === 'boia') { alvo.copy(para); return true; } if (eu.estado !== 'agua' || j.acabou) return false;
  const k = suave((eu.t - RESGATE.boia * 0.35) / (RESGATE.boia * 0.65)); if (eu.t < RESGATE.boia * 0.35) return false; alvo.lerpVectors(de, para, k); alvo.y += Math.sin(k * Math.PI) * 1.1 + (1 - k) * 0.9 + (k >= 1 ? 0.78 : k * 0.78); return true;
}
