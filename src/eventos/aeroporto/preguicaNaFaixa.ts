import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import { fundir } from '../../world/fundir';
import type { NaPista } from '../../world/estrada';
import { malaDaVovo, MALA_DA_VOVO } from '../../world/aeroporto/malasDaTurma';
import { Caminho, type Atravessando } from '../bebitoMobile/escolaNaEstrada';
import { ELENCO } from './elenco';

/**
 * ============================================= A DONA PREGUIÇA NA FAIXA DO AEROPORTO
 *
 * A travessia da avenida do terminal (docs/VIAGEM-DOS-BEBITOS.md): a Dona Preguiça vai ver
 * os aviões, no passo dela, puxando a mala antiga de quando era aeromoça, com o Tiquinho em
 * cima. É ela que faz o carro parar bem embaixo do pouso: o avião passa por cima de todo
 * mundo, o Tiquinho pula de alegria… e ela PARA no meio da rua para olhar, dois segundos
 * depois de ele já ter ido embora.
 *
 * Tudo sai do relógio da cena (nada de promessa): quem passa a faixa, a parada, a cabeça
 * que sobe e a mala atrás são contas do quanto ela andou.
 */

const VEL = 0.86;
/** onde ela para para olhar o avião (metros do caminho: já quase na outra guia, uns 3 s depois de ele passar) e por quanto tempo */
const PARA_EM = 7.6, OLHA_POR = 2.3;
const suave = (t: number): number => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

export class PreguicaNaFaixa implements Atravessando {
  readonly group = new THREE.Group();
  estado: 'esperando' | 'atravessando' | 'feito' = 'esperando';
  readonly avo: VisitanteDaPortaria;
  readonly tiquinho: VisitanteDaPortaria;
  /** o Tiquinho viu o avião (a cena liga quando ele aparece e desliga quando ele some) */
  animado = false;
  /** a vovó parou para olhar o avião que já passou */
  aoParar: (() => void) | null = null;
  private readonly caminho: Caminho;
  private readonly mala = new THREE.Group();
  private readonly correia: THREE.Mesh;
  /** quantos metros do caminho ela já andou */
  private u = -1.1;
  private olhando = 0;
  private parou = false;
  private aceno = 0;
  private tempo = 0;
  private readonly pulo = { y: 0, v: 0 };
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly cenaDela = { bracos: [{ x: 0, z: -0.18 }, { x: 0.62, z: 0.2 }] as [{ x: number; z: number }, { x: number; z: number }], cabeca: { x: 0, z: 0 }, correndo: 0 };
  private readonly cenaDele = { bracos: [{ x: 0, z: -0.3 }, { x: 0, z: 0.3 }] as [{ x: number; z: number }, { x: number; z: number }], cabeca: { x: 0, z: 0 }, correndo: 0 };

  constructor(naPista: NaPista, s: number, private readonly lado: number, altoDaCalcada: number) {
    this.group.userData.peca = 'preguica-na-faixa';
    this.caminho = new Caminho(naPista, s, lado, 1.55, altoDaCalcada);
    this.group.add(this.caminho.quadro);
    const area = { minX: -0.1, maxX: 0.1, minZ: -0.1, maxZ: 0.1 };
    this.avo = ELENCO.preguica(area) as VisitanteDaPortaria;
    this.tiquinho = ELENCO.tiquinho(area) as VisitanteDaPortaria;
    for (const b of [this.avo, this.tiquinho]) b.entrarEmServico();
    this.avo.cena = this.cenaDela;
    this.tiquinho.cena = this.cenaDele;
    this.mala.name = 'mala-na-faixa';
    this.mala.add(fundir(malaDaVovo()));
    this.correia = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).rotateX(Math.PI / 2), toon(P.tiaoCouroEscuro));
    this.correia.castShadow = true;
    this.caminho.quadro.add(this.avo.group, this.mala, this.tiquinho.group, this.correia);
    this.pousar(0);
  }

  get naPista(): boolean {
    return this.estado === 'atravessando' && this.caminho.noAsfalto((this.u - 1.3) / this.caminho.escala, 1.6);
  }

  comecar(): void {
    if (this.estado === 'esperando') this.estado = 'atravessando';
  }

  /** a buzina: ela acena, educada, sem mudar o passo */
  buzinar(): 'apressou' | 'escondeu' | 'nada' {
    if (this.estado !== 'atravessando') return 'nada';
    this.aceno = 1.9;
    return 'nada';
  }

  assustar(): void {
    this.aceno = 1.9;
  }

  update(dt: number): void {
    this.tempo += dt;
    const fim = this.caminho.comprimento + 0.9;
    let anda = 0;
    if (this.estado === 'atravessando') {
      if (!this.parou && this.u >= PARA_EM) { this.parou = true; this.olhando = OLHA_POR; this.aoParar?.(); }
      if (this.olhando > 0) this.olhando -= dt;
      else {
        anda = VEL;
        this.u = Math.min(fim, this.u + VEL * dt);
        if (this.u >= fim) this.estado = 'feito';
      }
    }
    this.aceno = Math.max(0, this.aceno - dt);
    // ---- ela: o passo pela distância andada, a cabeça subindo devagar para o céu, o aceno para o carro
    const d = this.cenaDela, olha = this.olhando > 0 ? suave((OLHA_POR - this.olhando) / 0.9) * (1 - suave((0.35 - this.olhando) / 0.35)) : 0;
    d.correndo = anda ? 0.62 : 0;
    d.cabeca.x = -0.52 * olha;
    d.cabeca.z = 0.1 * olha * this.lado;
    const ac = Math.min(1, this.aceno * 3, (1.9 - this.aceno) * 4);
    d.bracos[0].x = -2.35 * ac + (anda && !ac ? Math.sin(this.tempo * 3.4) * 0.16 : 0);
    d.bracos[0].z = -0.18 - (0.35 + Math.sin(this.tempo * 9) * 0.22) * ac;
    this.avo.update(dt);
    // ---- o Tiquinho: em pé na almofada, balançando com as rodinhas; com o avião, os dois braços para cima e os pulinhos
    const t = this.cenaDele, p = this.pulo;
    if (this.animado && p.y <= 0 && p.v <= 0) p.v = 1.55;
    p.v -= 7.4 * dt;
    p.y += p.v * dt;
    if (p.y <= 0) { p.y = 0; if (p.v < 0) p.v = 0; }
    const alegre = this.animado ? 1 : 0;
    t.bracos[0].x = -2.75 * alegre; t.bracos[1].x = -2.75 * alegre;
    t.bracos[0].z = -0.3 - 0.22 * Math.sin(this.tempo * 10) * alegre; t.bracos[1].z = 0.3 + 0.22 * Math.sin(this.tempo * 10) * alegre;
    t.cabeca.x = -0.42 * alegre;
    t.cabeca.z = anda ? Math.sin(this.tempo * 5.2) * 0.05 : 0;
    this.tiquinho.update(dt);
    this.pousar(anda);
    this.group.userData.naPista = this.naPista;
  }

  /** põe os três no chão: ela na frente, a mala um passo atrás (cada um desce e sobe a guia na sua vez) */
  private pousar(anda: number): void {
    const { caminho: c, avo, tiquinho, mala } = this, e = c.escala, atras = 1.62;
    avo.group.position.set(0, c.chao(this.u), this.u / e);
    avo.group.rotation.y = 0;
    const um = this.u - atras;
    mala.position.set(0.05, c.chao(um), um / e);
    mala.rotation.set(anda ? Math.sin(this.tempo * 21) * 0.008 : 0, 0, anda ? Math.sin(this.tempo * 17) * 0.012 : 0);
    tiquinho.group.position.set(mala.position.x, mala.position.y + MALA_DA_VOVO.alto + this.pulo.y, mala.position.z - 0.03);
    // a correia: da argola da mala até a mão dela, esticada
    this.a.set(mala.position.x + MALA_DA_VOVO.argola[0], mala.position.y + MALA_DA_VOVO.argola[1], mala.position.z + MALA_DA_VOVO.argola[2]);
    this.b.set(0.21, avo.group.position.y + 0.42, avo.group.position.z - 0.16);
    this.correia.position.copy(this.a).lerp(this.b, 0.5);
    this.correia.scale.set(1, 1, this.a.distanceTo(this.b));
    this.correia.lookAt(c.quadro.localToWorld(this.b));
  }
}
