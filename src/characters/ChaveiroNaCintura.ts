import * as THREE from 'three';
import type { SomNome } from '../audio/efeitos';
import type { MedidasCorpo } from '../core/types';
import { brilhoEmLote } from '../core/materials';
import { PALETTE as P } from '../palette';
import { DUAS_CARPAS } from '../world/chaveirosData';
import { chaveiro, girarRodas, TAMANHO_DO_CHAVEIRO, COMPRIMENTO_DA_CORRENTE } from '../world/chaveiros';

/**
 * O CHAVEIRO PENDURADO NA CINTURA de uma pessoa: um pêndulo de duas partes (a corrente e, atrás dela, a figura).
 *
 * Quem empurra o pêndulo é o próprio corpo: a cada quadro ele lê onde o gancho está no MUNDO e sente a MUDANÇA de
 * velocidade (arrancar, parar, virar, pular, a boia balançando). Por isso vale em qualquer pose e em qualquer carona,
 * sem a cena saber que ele existe. Três coisas o seguram para fora do corpo:
 *
 *  - a ROUPA: a saia rodada é medida quando ele é pendurado (`assentar`), e ele deita por cima dela;
 *  - a COXA: a passada empurra a figura, e sentado ela descansa em cima da perna (por isso ele roda DEPOIS da pose);
 *  - o próprio quadril.
 *
 * Nada é alocado no `update`; os passos são de 1/120 s, para um quadro engasgado não estourar a mola.
 */

/** o lado: na frente, do lado esquerdo de quem veste (à direita mora a correntinha de estrela do Ari) */
const ANGULO = -0.66;
/** a rapidez e o amortecimento da corrente e da figura */
const MOLA = { w: 12.5, z: 0.2, w2: 17, z2: 0.24 };
/** a queda mais rápida (rad/s): a de um pêndulo de 15 cm solto da horizontal, para levantar do banco não ser um estalo */
const QUEDA = 11;

const _cor = new THREE.Color();

export class ChaveiroNaCintura {
  readonly grupo = new THREE.Group();
  private readonly elos: THREE.Object3D;
  private readonly pingente: THREE.Object3D;
  private readonly rodas: THREE.InstancedMesh | null;
  private readonly brilhos: THREE.InstancedMesh | null;
  private readonly forcas: number[] = [];
  private coxa: THREE.Object3D | null = null;
  // as medidas do corpo de quem veste
  private raio = 0; private corrente = 0; private comprido = 0; private meia = 0; private ponta = 0; private raioDaCoxa = 0; private deRoupa = 0;
  /** sentado (0 a 1): a coxa vira um banquinho e a figura deita em cima dela */
  private deitado = 0; private giro = ANGULO;
  /** 0 como ele é, 1 respirando luz: o cogumelo, perto da roda (`docs/O-AVESSO.md`, §4) */
  acende = 0; private luz: THREE.InstancedMesh | null = null;
  /** 0 pendurado, 1 subindo na corrente e apontando para cima, feito balão (a travessia da roda de cogumelos) */
  flutua = 0;
  // o pêndulo: `a` para fora do corpo, `b` para o lado; o `2` é a figura, que vem atrás
  private a = 0.06; private va = 0; private b = 0; private vb = 0;
  private a2 = 0.06; private va2 = 0; private b2 = 0; private vb2 = 0;
  private relogio = 0; private giroDasRodas = 0; private dtAntes = 0;
  private px = 0; private py = 0; private pz = 0; private vx = 0; private vy = 0; private vz = 0; private temPosicao = false;

  /** as duas carpas nadam mais depressa quando quem usa anda */
  private readonly comOPasso: boolean; private passada = 0; /** a dupla está de mãos dadas: as carpas acendem, devagarinho */ deMaos = false; private juntos = 0;
  /** o movimento bobo dos esquisitos, e o que toca sozinho de tanto em tanto tempo (o motor liga o som) */
  private readonly bobo: ((t: number) => void) | null; private readonly toca: { som: SomNome; cada: number } | null; private falta = 6;
  static aoTocar: ((som: SomNome) => void) | null = null;

  constructor(readonly id: string, quem: string) {
    const peca = chaveiro(id, quem);
    this.comOPasso = peca.userData.chaveiro === DUAS_CARPAS; this.bobo = (peca.userData.bobo as ((t: number) => void) | undefined) ?? null; this.toca = (peca.userData.toca as { som: SomNome; cada: number } | undefined) ?? null;
    this.grupo.name = 'chaveiro-na-cintura';
    this.grupo.add(peca);
    this.elos = peca.getObjectByName('corrente')!;
    this.pingente = peca.getObjectByName('pingente')!;
    this.rodas = (peca.getObjectByName('rodas') as THREE.InstancedMesh | undefined) ?? null;
    this.brilhos = ((peca.getObjectByName('faiscas') ?? peca.getObjectByName('halo')) as THREE.InstancedMesh | undefined) ?? null;
    if (this.brilhos) for (let i = 0; i < this.brilhos.count; i++) this.forcas.push(i * 2.3);
    // miudeza de 12 cm não faz sombra que se veja: fica fora da passada de sombra
    peca.traverse((o) => { o.castShadow = false; });
  }

  /**
   * Prende na cintura desta pessoa. `porBaixo(angulo, y)` é a roupa medida (0 onde não há pano): ela diz até onde o
   * gancho avança e quanto a figura tem que deitar para não entrar na saia.
   */
  assentar(m: MedidasCorpo, porBaixo: (angulo: number, y: number) => number): void {
    const escala = TAMANHO_DO_CHAVEIRO * m.h, corpo = m.h * 0.105 * m.w, y = m.legH + m.torsoH * 0.16;
    this.raioDaCoxa = m.h * 0.042 * m.w; this.coxa = m.pernas?.[0] ?? null;
    const peca = this.grupo.children[0].userData as { costas: number; comprido: number; ponta: number };
    this.meia = escala * Math.max(0.12, peca.costas); this.ponta = escala * peca.ponta; this.corrente = escala * COMPRIMENTO_DA_CORRENTE; this.comprido = escala * peca.comprido;
    this.raio = Math.max(corpo * 0.97, porBaixo(ANGULO, y)) + m.h * 0.004;
    this.deRoupa = 0;
    for (let d = escala * 0.3; d < escala * (COMPRIMENTO_DA_CORRENTE + peca.comprido); d += 0.02) {
      const pano = porBaixo(ANGULO, y - d); if (!pano) continue;
      // a figura é fina no alto e embaixo, e gorda no meio
      const t = (d / escala - COMPRIMENTO_DA_CORRENTE) / peca.comprido, folga = 0.004 + (t > 0 ? this.meia * 0.85 * Math.sin(Math.PI * Math.min(1, t)) : 0);
      this.deRoupa = Math.max(this.deRoupa, Math.atan2(pano + folga - this.raio, d));
    }
    this.grupo.position.set(this.raio * Math.sin(ANGULO), y, this.raio * Math.cos(ANGULO));
    this.grupo.rotation.y = ANGULO;
    this.grupo.children[0].scale.setScalar(escala);
  }

  /**
   * Está livre da coxa abrindo `k` para fora? Quatro bolinhas ao longo da figura (a última, na
   * ponta de baixo) contra a cápsula da perna, no quadro do
   * corpo: a passada, o balanço de lado e a perna de quem está sentado saem todos da mesma conta.
   */
  private livreDaCoxa(k: number, eixoY: number, eixoZ: number): boolean {
    const coxa = this.coxa!, g = this.grupo.position, sg = Math.sin(this.giro), cg = Math.cos(this.giro);
    const sb = Math.sin(this.b), cb = Math.cos(this.b), sb2 = Math.sin(this.b2), cb2 = Math.cos(this.b2);
    // sentado, a figura assenta reta: ela não passa da horizontal
    const f = k - this.deitado * Math.max(0, k - Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const c = this.corrente, t = this.comprido * (i < 3 ? 0.25 + i * 0.27 : 0.93);
      const lx = c * sb + t * sb2, ly = -c * cb * Math.cos(k) - t * cb2 * Math.cos(f), lz = c * cb * Math.sin(k) + t * cb2 * Math.sin(f);
      const x = g.x + lx * cg + lz * sg - coxa.position.x, y = g.y + ly - coxa.position.y, z = g.z - lx * sg + lz * cg - coxa.position.z;
      const ao = Math.max(0, y * eixoY + z * eixoZ), dy = y - eixoY * ao, dz = z - eixoZ * ao;
      const r = this.raioDaCoxa + (i === 3 ? this.ponta : this.meia * (i === 1 ? 1 : 0.8));
      if (x * x + dy * dy + dz * dz < r * r) return false;
    }
    return true;
  }

  /** quanto a figura precisa abrir para fora agora, para não entrar na roupa nem na coxa */
  private minimo(): number {
    const base = Math.max(0.02, this.deRoupa);
    if (!this.coxa) return base;
    const rx = this.coxa.rotation.x, eixoY = -Math.cos(rx), eixoZ = -Math.sin(rx);
    if (this.livreDaCoxa(base, eixoY, eixoZ)) return base;
    let preso = base, solto = 2.1;
    for (let i = 0; i < 9; i++) { const meio = (preso + solto) / 2; if (this.livreDaCoxa(meio, eixoY, eixoZ)) solto = meio; else preso = meio; }
    return solto;
  }

  update(dt: number): void {
    if (!this.grupo.visible) { this.temPosicao = false; return; }
    this.relogio += dt;
    const e = this.grupo.matrixWorld.elements, x = e[12], y = e[13], z = e[14];
    // a matriz é a do último quadro desenhado: o passo dela é o `dt` de antes, e não o de agora
    if (this.temPosicao && this.dtAntes > 1e-4) {
      const dx = x - this.px, dy = y - this.py, dz = z - this.pz;
      if (dx * dx + dy * dy + dz * dz < 0.6) {
        const k = Math.min(1, this.dtAntes * 22), ax = (dx / this.dtAntes - this.vx) * k, ay = (dy / this.dtAntes - this.vy) * k, az = (dz / this.dtAntes - this.vz) * k;
        this.vx += ax; this.vy += ay; this.vz += az;
        const parado = ax * ax + ay * ay + az * az < 1e-10;
        if (!parado) {
          // no quadro do gancho: para fora do corpo (a coluna 2) e para o lado (a coluna 0)
          const fora = ax * e[8] + ay * e[9] + az * e[10], lado = ax * e[0] + ay * e[1] + az * e[2], teto = 1.1;
          this.va += -Math.max(-teto, Math.min(teto, fora)) * 3.1 + Math.min(0.5, Math.abs(ay)) * 1.3;
          this.vb += -Math.max(-teto, Math.min(teto, lado)) * 3.1;
        }
        if (this.rodas) {
          const anda = Math.sqrt(this.vx * this.vx + this.vz * this.vz);
          if (anda > 0.05) { this.giroDasRodas += anda * dt * 5; girarRodas(this.rodas, this.giroDasRodas); }
        }
      } else { this.vx = this.vy = this.vz = 0; } // trocou de lugar de uma vez: não é um tranco
    }
    this.px = x; this.py = y; this.pz = z; this.temPosicao = true; this.dtAntes = dt;

    const deitado = this.deitado = this.coxa ? Math.max(0, Math.min(1, (-this.coxa.rotation.x - 0.95) / 0.4)) : 0;
    this.giro = ANGULO + deitado * 0.5; // com a coxa de banquinho, a figura vira para a frente e fica em cima dela
    const min = this.minimo(), voa = this.flutua, teto = 2.1 + voa * 0.95, alvo = min + 0.03 + Math.max(0, 2.42 - min) * voa + Math.sin(this.relogio * 1.7) * 0.07 * voa;
    const { w, z: zeta, w2, z2 } = MOLA, freio = 1 + deitado * 4; // deitada na coxa, ela quase não balança
    for (let resta = Math.min(dt, 0.1); resta > 0; resta -= 1 / 120) {
      const h = Math.min(resta, 1 / 120);
      this.va += (-w * w * (this.a - alvo) - 2 * zeta * freio * w * this.va) * h; if (this.va < -QUEDA) this.va = -QUEDA; this.a += this.va * h;
      this.vb += (-w * w * this.b - 2 * zeta * freio * w * this.vb) * h; this.b += this.vb * h;
      if (this.a < min) { this.a = min; if (this.va < 0) this.va *= -0.25; }
      this.va2 += (-w2 * w2 * (this.a2 - this.a) - 2 * z2 * freio * w2 * (this.va2 - this.va)) * h; if (this.va2 < -QUEDA) this.va2 = -QUEDA; this.a2 += this.va2 * h;
      this.vb2 += (-w2 * w2 * (this.b2 - this.b) - 2 * z2 * freio * w2 * (this.vb2 - this.vb)) * h; this.b2 += this.vb2 * h;
      if (this.a2 < min) { this.a2 = min; if (this.va2 < 0) this.va2 *= -0.25; }
    }
    this.a = Math.min(this.a, teto); this.a2 = Math.min(this.a2, teto + 0.1);
    this.b = Math.max(-0.8, Math.min(0.8, this.b)); this.b2 = Math.max(-0.95, Math.min(0.95, this.b2));
    this.elos.rotation.set(-this.a, 0, this.b);
    // sentado, a corrente sobe na coxa e a figura assenta reta em cima dela
    this.pingente.rotation.set(-(this.a2 - this.a) + deitado * Math.max(0, this.a - Math.PI / 2), this.b2 * 0.5 + Math.sin(this.relogio * 0.9) * 0.07 * (1 - deitado), this.b2 - this.b);
    this.grupo.rotation.y = this.giro;
    if (this.comOPasso) this.passada += Math.min(5, Math.sqrt(this.vx * this.vx + this.vz * this.vz)) * dt * 1.5; this.bobo?.(this.relogio + this.passada); if (this.toca && (this.falta -= dt) <= 0) { this.falta = this.toca.cada; ChaveiroNaCintura.aoTocar?.(this.toca.som); }
    if (this.comOPasso) this.juntos += ((this.deMaos ? 1 : 0) - this.juntos) * (1 - Math.exp(-dt * 2.2)); if (this.acende > 0.01 || this.juntos > 0.01 || this.luz?.visible) this.respirar();
    this.brilhar();
  }

  private respirar(): void {
    if (!this.luz) { this.luz = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(this.comOPasso ? P.koiLuaLuz : P.avessoAcesoAzul, 0.9), 1); this.luz.setMatrixAt(0, new THREE.Matrix4().makeScale(1.5, 1.5, 1).setPosition(0, -0.4, 0.1)); this.luz.frustumCulled = false; this.luz.userData.semSombra = true; this.luz.renderOrder = 6; this.pingente.add(this.luz); }
    const k = Math.max(this.acende, this.juntos); this.luz.visible = k > 0.01; this.luz.setColorAt(0, _cor.setScalar(k * (0.62 + 0.38 * Math.sin(this.relogio * 1.6)))); this.luz.instanceColor!.needsUpdate = true;
  }

  /** as faíscas do ouro piscam uma de cada vez; o halo do cogumelo respira */
  private brilhar(): void {
    const m = this.brilhos; if (!m || !m.instanceColor) return;
    for (let i = 0; i < m.count; i++) {
      const s = Math.sin(this.relogio * (m.name === 'halo' ? 1.6 : 2.2) + this.forcas[i]);
      m.setColorAt(i, _cor.setScalar(m.name === 'halo' ? 0.75 + 0.25 * s : Math.pow(Math.max(0, s), 5)));
    }
    m.instanceColor.needsUpdate = true;
  }

  /** (para o teste) quanto ela abriu para fora, para o lado, e onde a ponta da figura está no mundo */
  medida(alvo: THREE.Vector3): { fora: number; lado: number; ponta: THREE.Vector3 } {
    this.pingente.updateWorldMatrix(true, false);
    return { fora: this.a2, lado: this.b2, ponta: alvo.set(0, -0.5, 0).applyMatrix4(this.pingente.matrixWorld) };
  }
}
