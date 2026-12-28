import * as THREE from 'three';
import { CharacterRig } from './CharacterRig';
import type { CharacterSpec } from './spec';
import type { Loadout } from '../core/types';
import { ITENS } from '../world/itens';
import { caixaDe } from '../world/medirPeca';
import type { TintaDaPeca } from '../world/tintas';

/**
 * O boneco do painel do guarda-roupa.
 *
 * Ele NAO e o personagem do mundo — e um `CharacterRig` proprio, montado do
 * mesmo `CharacterSpec`, numa cena so dele. Foi a escolha deliberada contra as
 * duas alternativas:
 *
 * - reparentar o rig do jogo para uma cena de retrato enquanto o painel esta
 *   aberto tira o corpo do lugar por baixo do parceiro, do beijo e das maos
 *   dadas, que leem posicao todo quadro;
 * - desenhar a cena do jogo com uma segunda camera traria o quarto inteiro
 *   junto, e o que se quer ver e a roupa.
 *
 * Montar um rig e barato — e geometria procedural, o jogo ja monta dois no
 * comeco —, entao a copia sai mais simples e nao pode quebrar nada do mundo.
 *
 * E ele tem CANVAS PROPRIO, dentro do painel. A primeira versao recortava um
 * retangulo do canvas do jogo com tesoura, e o boneco saiu fantasma: o canvas
 * do jogo fica ATRAS do HTML, entao a folha translucida do painel passava por
 * cima dele. Um filho nao fura o fundo do pai — a saida e o boneco ser um
 * elemento do painel, e nao um pedaco do fundo.
 */
export class Previa {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly cena = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  private readonly pedestal = new THREE.Group();
  private rig: CharacterRig | null = null;
  private spec: CharacterSpec | null = null;
  /** quanto o boneco ja girou, em radianos */
  private giro = 0;
  /** para onde ele esta girando; o giro e suave, como no rig do jogo */
  private alvo = 0;
  /**
   * O TRAJE do boneco: o de rua, ou o de banho (sem camiseta e de calcao).
   * O vestiario do clube mostra o boneco de banho, que e como a peca vai
   * ficar na piscina; o guarda-roupa de casa, o de rua.
   */
  private traje: 'normal' | 'banho' = 'normal';

  /** de perto, na altura do cós: o painel dos chaveiros */
  private naCintura = false;

  constructor(canvas: HTMLCanvasElement) {
    // `alpha` para o painel aparecer por tras do boneco; sem antialias o
    // contorno das capsulas fica serrilhado num quadro parado, que e
    // justamente o que se olha aqui
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.cena.add(this.pedestal);

    // Luz propria: a do mundo acompanha a cena e mudaria a cor da roupa
    // conforme o cenario. No painel a peca tem que aparecer com a COR dela.
    const ceu = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.5);
    this.cena.add(ceu);
    const sol = new THREE.DirectionalLight(0xfff4e0, 1.5);
    sol.position.set(3, 5, 4);
    this.cena.add(sol);
    const contra = new THREE.DirectionalLight(0xbfd8ff, 0.5);
    contra.position.set(-3, 2, -3);
    this.cena.add(contra);
  }

  /**
   * Troca o corpo do boneco, se for preciso.
   *
   * O painel mostra quem esta sendo controlado, e o `T` troca isso a qualquer
   * momento — por isso a comparacao por id em vez de montar uma vez so.
   */
  mostrar(spec: CharacterSpec): void {
    if (this.spec?.id === spec.id) return;
    if (this.rig) {
      this.pedestal.remove(this.rig.group);
      this.rig.dispose();
    }
    this.spec = spec;
    this.rig = new CharacterRig(spec);
    this.rig.setOutfit(this.traje);
    this.pedestal.add(this.rig.group);

    // Enquadra pela altura da pessoa — o Renan e 6 cm mais alto que o Ari.
    //
    // A distancia nao e gosto: com fov de 30 graus, a altura visivel a uma
    // distancia d e `2·d·tan(15°)` = 0,536·d. Para caber 1,72 de gente com
    // folga em cima e embaixo sao precisos ~2,1 de altura visivel, ou seja
    // d ≈ 3,9. A primeira versao usava 1,62 x a altura e cortava os pes.
    const alto = spec.height;
    this.rig.group.position.y = -alto * 0.5;
    this.camera.position.set(0, alto * 0.04, alto * 2.28);
    this.camera.lookAt(0, 0, 0);
  }

  /** `tintas`: as peças que a pessoa pintou no ateliê (ver `world/tintas.ts`) */
  vestir(loadout: Loadout, tintas: Readonly<Record<string, TintaDaPeca>> = {}): void {
    this.rig?.vestirRoupa(loadout, tintas);
    // o chapeu de campeao nao e roupa, e peca do RIG (`setCampeao`): sem isto
    // o boneco vestia o chapeu na vaga e aparecia de cabeca vazia
    this.rig?.setCampeao(loadout.cabeca === ITENS.chapeuPingPong.id);
    this.medirOTopo();
  }

  /** até onde o que ele veste sobe, do meio do corpo: o chapéu de cozinheiro e o de bruxo eram cortados no alto da moldura */
  private topo = 0;
  private topoNaTela = 0;
  private medirOTopo(): void {
    if (!this.rig) return;
    this.rig.group.updateMatrixWorld(true);
    this.topo = caixaDe([this.rig.pedacos.cabeca]).max.y;
    if (!this.topoNaTela) this.topoNaTela = this.topo;
  }

  /** o chaveiro que ele leva na cintura (`null` tira) */
  pendurar(id: string | null): void {
    this.rig?.setChaveiro(id);
  }

  /** Aproxima a câmera da cintura (a coleção de chaveiros); vale para o próximo corpo também. */
  focarNaCintura(): void {
    this.naCintura = true;
    this.giro = this.alvo = 0.5;
  }

  /** (para o teste) */
  get corpo(): CharacterRig | null { return this.rig; }

  /** Troca o traje do boneco (ver `traje`); vale tambem para o proximo corpo. */
  vestirTraje(traje: 'normal' | 'banho'): void {
    this.traje = traje;
    this.rig?.setOutfit(traje);
  }

  /** Gira o boneco. Positivo vai para a direita. */
  girar(delta: number): void {
    this.alvo += delta;
  }

  update(dt: number): void {
    if (!this.rig) return;
    this.giro += (this.alvo - this.giro) * Math.min(1, dt * 9);
    this.pedestal.rotation.y = this.giro;
    // o rig anima parado: respira e balanca de leve, que e o que faz o boneco
    // parecer vivo em vez de manequim
    this.rig.update(dt, 0);
    // pose de provador (pedido do Renan): braço um pouco para fora, para a
    // mão sair de trás do corpo e dar para ver luva, pulseira e manga
    this.rig.abrirBracos(0.36);
  }

  /** Desenha o boneco, acompanhando o tamanho que o CSS deu ao canvas. */
  desenhar(): void {
    if (!this.rig) return;
    const canvas = this.renderer.domElement;
    /*
     * O TAMANHO VEM DA MOLDURA, NUNCA DO PRÓPRIO CANVAS. Medindo o canvas, o
     * tamanho do desenho podia virar o tamanho dele na tela no quadro seguinte
     * (o Safari faz isso) — e cada quadro dobrava o anterior: o boneco "dava
     * zoom" sem parar e travava o armário. A moldura (`.moldura`, no CSS) tem
     * tamanho só de layout; o canvas fica preso dentro dela.
     */
    const moldura = canvas.parentElement ?? canvas;
    const w = Math.min(moldura.clientWidth, 2048);
    const h = Math.min(moldura.clientHeight, 2048);
    if (w < 2 || h < 2) return;
    /*
     * `false` para o renderer NAO escrever width/height no style: quem manda no
     * tamanho aqui e o CSS do painel.
     *
     * A COMPARACAO E EM PIXELS DO APARELHO. O renderer multiplica pelo
     * `pixelRatio` (2 no celular): o `canvas.width` sai 2x o `clientWidth`, e a
     * conta antiga (`canvas.width !== w`) nunca batia — redimensionava todo
     * quadro. No Safari do iPhone isso virava o "zoom que nao para" no
     * armario: o canvas maior empurrava a altura do painel (ver `contain:
     * size` no CSS do `.boneco`), o painel esticava o canvas, e o quadro
     * seguinte dobrava de novo, ate o boneco tomar a tela.
     */
    const pr = this.renderer.getPixelRatio();
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    /*
     * MOLDURA ESTREITA: a câmera recua até caber a LARGURA. O guarda-roupa
     * grande põe o boneco numa coluna alta e fina entre as vagas do corpo, e
     * enquadrando só pela altura o cabelo do Ari e as mãos (a pose de provador
     * abre os braços) saíam cortados dos lados. Com a moldura larga a conta da
     * altura (`mostrar`) continua mandando.
     */
    const alto = this.spec?.height ?? 1.7;
    const largura = alto * 0.64;
    const pelaLargura = largura / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect);
    // o chapéu alto: a câmera sobe metade do que falta e recua até caber (deslizando, para o boneco não dar um pulo ao vestir)
    this.topoNaTela += (this.topo - this.topoNaTela) * 0.18;
    const sobra = Math.max(0, this.topoNaTela - alto * 0.545);
    this.camera.position.set(0, alto * 0.04 + sobra / 2, Math.max(alto * 2.28 + sobra * 1.95, pelaLargura));
    this.camera.lookAt(0, sobra / 2, 0);
    if (this.naCintura) {
      // do peito ao joelho, um pouco de cima
      const perto = Math.max(alto * 1.02, (alto * 0.36) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect));
      this.camera.position.set(0, alto * -0.2 + perto * 0.2, perto);
      this.camera.lookAt(0, alto * -0.215, 0);
    }
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.cena, this.camera);
  }

  dispose(): void {
    this.rig?.dispose();
    this.rig = null;
    this.spec = null;
    this.renderer.dispose();
  }
}
