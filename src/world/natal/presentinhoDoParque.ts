import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura } from '../texturasDeChao';
import { haloDeLampada } from '../furniture';
import { quina } from '../lojaDeRoupas';

/*
 * O PRESENTINHO DO PARQUE (`eventos/natal/presentinhosDoParque.ts`, pedido do Renan, 2026-12-10): a caixa que fica
 * escondida pelo Villa-Lobos nevado e, aberta, solta uma decoração de Natal para o quintal.
 *
 * Tem que se distinguir dos presentes de ENFEITE da beira dos caminhos (`enfeitesDaBeira.ts`: caixas lisas de 35 cm,
 * uma cor só) de longe, na câmera de sempre: é maior (46 cm), o PAPEL É ESTAMPADO (listras de bengala, bolinhas,
 * estrelas, flocos, corações, xadrez — em canvas), tem a fita de cetim larga com o laço de duas alças e as pontas
 * caídas, a etiqueta pendurada, um pouco de neve na tampa e, por cima, o BRILHO: o halo dourado pulsando e quatro
 * estrelinhas girando em volta do laço (em lote). O laço balança um tiquinho.
 *
 * A TAMPA é um grupo com nome (`tampa`): é ela que voa quando o presentinho abre (`abrir(t)`, de 0 a 1).
 */

export type PapelDoPresentinho = 'listras' | 'bolinhas' | 'estrelas' | 'flocos' | 'coracoes' | 'xadrez';

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** o papel estampado: o fundo, o desenho e o miúdo (pintado; a cor sai da paleta) */
function papel(estilo: PapelDoPresentinho): THREE.CanvasTexture {
  return novaTextura(`papel-de-presente:${estilo}`, 1, (c, s) => {
    const fundo: Record<PapelDoPresentinho, number> = {
      listras: P.punhoDaMeia, bolinhas: P.presenteVerde, estrelas: P.quebraNozesAzul,
      flocos: P.bolaTurquesa, coracoes: P.bolaRosa, xadrez: P.bolaVermelha,
    };
    c.fillStyle = hex(fundo[estilo]);
    c.fillRect(0, 0, s, s);
    if (estilo === 'listras') {
      // as listras de bengala, em diagonal, com o fio verde no meio de cada branca
      c.save();
      c.translate(s / 2, s / 2);
      c.rotate(-Math.PI / 4);
      for (let x = -s; x < s; x += s / 5) {
        c.fillStyle = hex(P.fitaDeBengala);
        c.fillRect(x, -s, s / 10, s * 2);
        c.fillStyle = hex(P.presenteVerde);
        c.fillRect(x + s / 7, -s, s / 60, s * 2);
      }
      c.restore();
    } else if (estilo === 'bolinhas') {
      c.fillStyle = hex(P.punhoDaMeia);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc((i + (j % 2) * 0.5) * (s / 5) + s / 10, j * (s / 5) + s / 10, s / 26, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = hex(P.bolaVermelha);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc((i + ((j + 1) % 2) * 0.5) * (s / 5) + s / 10, j * (s / 5) + s / 10, s / 60, 0, Math.PI * 2);
        c.fill();
      }
    } else if (estilo === 'estrelas' || estilo === 'coracoes') {
      const desenho = (x: number, y: number, r: number) => {
        c.beginPath();
        if (estilo === 'estrelas') {
          for (let k = 0; k <= 10; k++) {
            const a = -Math.PI / 2 + (k / 10) * Math.PI * 2, rr = k % 2 ? r * 0.45 : r;
            c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          }
        } else {
          c.moveTo(x, y + r * 0.9);
          c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
          c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
        }
        c.fill();
      };
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        c.fillStyle = hex(estilo === 'estrelas' ? P.festaoDourado : P.bolaVermelha);
        desenho((i + (j % 2) * 0.5) * (s / 4) + s / 8, j * (s / 4) + s / 8, s / 13);
        c.fillStyle = hex(P.punhoDaMeia);
        desenho((i + ((j + 1) % 2) * 0.5) * (s / 4) + s / 8, j * (s / 4) + s / 8, s / 34);
      }
    } else if (estilo === 'flocos') {
      c.strokeStyle = hex(P.punhoDaMeia);
      c.lineCap = 'round';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const x = (i + (j % 2) * 0.5) * (s / 3) + s / 6, y = j * (s / 3) + s / 6, r = s / 11;
        c.lineWidth = s / 90;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
          c.beginPath(); c.moveTo(x, y); c.lineTo(px, py); c.stroke();
          // as farpinhas do floco
          for (const lado of [-1, 1]) {
            const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6;
            c.beginPath(); c.moveTo(mx, my);
            c.lineTo(mx + Math.cos(a + lado * 0.8) * r * 0.32, my + Math.sin(a + lado * 0.8) * r * 0.32);
            c.stroke();
          }
        }
      }
    } else {
      // o xadrez escocês: as faixas verdes largas, o fio dourado e o branco fininho
      for (const [cor, larg, alfa] of [[P.presenteVerde, s / 6, 0.7], [P.quebraNozesPreto, s / 22, 0.45], [P.festaoDourado, s / 60, 0.9]] as const) {
        c.fillStyle = hex(cor);
        c.globalAlpha = alfa;
        for (let k = 0; k < 4; k++) {
          const p = k * (s / 4) + s / 8 - larg / 2;
          c.fillRect(p, 0, larg, s);
          c.fillRect(0, p, s, larg);
        }
      }
      c.globalAlpha = 1;
    }
  }, 256);
}

/** a etiqueta: o cartãozinho com o barbante e o desenho de um pinheirinho */
function texturaDaEtiqueta(): THREE.CanvasTexture {
  return novaTextura('etiqueta-do-presentinho', 1, (c, s) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, s, s);
    c.strokeStyle = hex(P.bolaVermelha);
    c.lineWidth = s / 30;
    c.strokeRect(s * 0.08, s * 0.08, s * 0.84, s * 0.84);
    c.fillStyle = hex(P.presenteVerde);
    c.beginPath();
    c.moveTo(s * 0.5, s * 0.22); c.lineTo(s * 0.7, s * 0.62); c.lineTo(s * 0.3, s * 0.62); c.closePath();
    c.fill();
    c.fillStyle = hex(P.festaoDourado);
    c.beginPath(); c.arc(s * 0.5, s * 0.2, s * 0.05, 0, Math.PI * 2); c.fill();
    c.fillStyle = hex(P.troncoDaArvoreGrande);
    c.fillRect(s * 0.46, s * 0.62, s * 0.08, s * 0.1);
  }, 128);
}

const L = 0.46, A = 0.36;
/** a altura do topo da tampa (onde a decoração começa a subir) */
export const TOPO_DO_PRESENTINHO = A + 0.075;

export class PresentinhoDoParque {
  readonly group = new THREE.Group();
  readonly tampa = new THREE.Group();
  private readonly laco = new THREE.Group();
  private readonly brilhos: THREE.InstancedMesh;
  private readonly halo: THREE.Sprite;
  private t = Math.random() * 10;
  /** 0 fechado, 1 a tampa no chão do lado */
  private aberto = 0;

  constructor(estilo: PapelDoPresentinho, fita: number = P.festaoDourado) {
    const g = this.group;
    g.userData.peca = 'presentinho-do-parque';
    const caixa = toon(P.papelDePresente, { mapa: papel(estilo) });
    const cetim = toon(fita);
    // a caixa e as duas faixas da fita dando a volta (4 mm a mais que a caixa: nada de face no mesmo plano)
    const corpo = new THREE.Mesh(quina(L, A, L, 0.022), caixa);
    corpo.position.y = A / 2;
    g.add(corpo);
    for (const [lx, lz] of [[L + 0.008, 0.07], [0.07, L + 0.008]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(lx, A - 0.03, lz), cetim);
      f.position.y = A / 2 - 0.01;
      g.add(f);
    }
    // a TAMPA: a aba de papel, a fita por cima, a neve nos cantos e o laço
    this.tampa.name = 'tampa';
    this.tampa.position.y = A - 0.012;
    g.add(this.tampa);
    const aba = new THREE.Mesh(quina(L + 0.03, 0.085, L + 0.03, 0.02), caixa);
    aba.position.y = 0.0425;
    this.tampa.add(aba);
    for (const [lx, lz] of [[L + 0.038, 0.072], [0.072, L + 0.038]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(lx, 0.09, lz), cetim);
      f.position.y = 0.043;
      this.tampa.add(f);
    }
    const neve = toon(P.neveNosGalhos);
    for (const [x, z, r] of [[-0.17, -0.15, 0.06], [0.16, -0.17, 0.05], [-0.15, 0.17, 0.045], [0.18, 0.12, 0.04]]) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), neve);
      n.position.set(x, 0.084, z);
      n.scale.set(1.4, 0.4, 1.1);
      this.tampa.add(n);
    }
    // o laço: duas alças de cetim (toro achatado), o nó e as duas pontas caídas com o corte em V
    this.laco.name = 'laco-do-presentinho';
    this.laco.position.y = 0.09;
    this.tampa.add(this.laco);
    for (const s of [-1, 1]) {
      const alca = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.026, 8, 20), cetim);
      alca.scale.set(1.2, 0.85, 0.55);
      alca.position.set(s * 0.085, 0.06, 0);
      alca.rotation.z = s * 0.45;
      this.laco.add(alca);
      const ponta = new THREE.Shape();
      ponta.moveTo(-0.032, 0); ponta.lineTo(0.032, 0); ponta.lineTo(0.032, -0.16); ponta.lineTo(0, -0.13); ponta.lineTo(-0.032, -0.16);
      ponta.closePath();
      const geo = new THREE.ExtrudeGeometry(ponta, { depth: 0.008, bevelEnabled: false });
      const pm = new THREE.Mesh(geo, cetim);
      pm.position.set(s * 0.05, 0.03, 0.02);
      pm.rotation.set(-0.95, 0, s * 0.5);
      this.laco.add(pm);
    }
    const no = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), cetim);
    no.scale.set(1, 0.9, 0.8);
    no.position.y = 0.035;
    this.laco.add(no);
    // a etiqueta pendurada no laço, virada para a câmera de sempre
    const etiqueta = new THREE.Group();
    etiqueta.position.set(0.1, 0.02, 0.1);
    etiqueta.rotation.y = Math.PI / 4;
    const barbante = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.07, 4), toon(P.cestoDeVimeEscuro));
    barbante.position.y = -0.035;
    etiqueta.add(barbante);
    const cartao = new THREE.Mesh(quina(0.075, 0.075, 0.006, 0.006), toon(P.capaDoCaderno, { mapa: texturaDaEtiqueta() }));
    cartao.position.y = -0.105;
    cartao.rotation.z = 0.12;
    etiqueta.add(cartao);
    this.laco.add(etiqueta);

    // o BRILHO: o halo dourado pulsando e as estrelinhas girando em volta do laço (sem sombra, em lote)
    this.halo = haloDeLampada(1.1, P.luzinhaQuente, 0.5);
    this.halo.position.y = A + 0.2;
    g.add(this.halo);
    const forma = new THREE.Shape();
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.012 : 0.04;
      if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    this.brilhos = new THREE.InstancedMesh(new THREE.ShapeGeometry(forma), flat(P.estrelaAcesa), 4);
    this.brilhos.name = 'brilhos-do-presentinho';
    this.brilhos.frustumCulled = false;
    this.brilhos.userData.semSombra = true;
    this.brilhos.castShadow = false;
    g.add(this.brilhos);
    this.update(0);
  }

  /** a tampa voando: sobe girando, faz o arco para o lado da câmera e pousa torta na neve */
  abrir(u: number): void {
    this.aberto = Math.max(0, Math.min(1, u));
    const k = this.aberto;
    const arco = Math.sin(k * Math.PI);
    this.tampa.position.set(k * 0.62, A - 0.012 + arco * 0.85 - k * (A - 0.012) + k * 0.02, k * 0.42);
    this.tampa.rotation.set(k * 0.35, k * Math.PI * 2.4, -k * 1.2 + (k > 0.98 ? 0 : 0));
    if (k >= 1) this.tampa.rotation.set(0.3, 0.6, -1.25);
  }

  update(dt: number): void {
    this.t += dt;
    const t = this.t;
    // o laço balança um tiquinho (fechado)
    this.laco.rotation.set(Math.sin(t * 1.6) * 0.05, 0, Math.sin(t * 1.1) * 0.06);
    // o halo pulsa; aberto, ele apaga
    const pulso = 0.85 + Math.sin(t * 2.2) * 0.15;
    this.halo.scale.setScalar(1.1 * pulso * (1 - this.aberto));
    this.halo.visible = this.aberto < 1;
    // as estrelinhas: giram em volta do laço, cada uma piscando no seu tempo, viradas para a câmera de sempre
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6, Math.PI / 4, 0, 'YXZ'));
    for (let i = 0; i < 4; i++) {
      const a = t * 0.9 + (i / 4) * Math.PI * 2;
      const brilho = Math.max(0, Math.sin(t * 3 + i * 1.9)) * (1 - this.aberto);
      const p = new THREE.Vector3(Math.cos(a) * 0.36, A + 0.22 + Math.sin(t * 1.3 + i) * 0.08, Math.sin(a) * 0.36);
      m.compose(p, q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.35 + brilho * 0.9));
      this.brilhos.setMatrixAt(i, m);
    }
    this.brilhos.instanceMatrix.needsUpdate = true;
  }
}
