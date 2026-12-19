import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { feixeDeLuz, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { haloDeLampada } from '../furniture';
import { texturaDePlaca } from '../moveisDaBoutique';

/*
 * O PALCO DO SHOW NO GELO do Jean-Luc (`docs/NATAL.md` §5.11, parte 2; pedido do Renan: "holofotes em volta da
 * pista"): as peças que o lago congelado ganha no dia 25 para o show — o HOLOFOTE de teatro no tripé (seis em volta
 * do lago, apagados de dia), o CABO que liga um ao outro pela neve, a NAMORADEIRA de veludo do camarote na ponta do
 * trapiche e a plaquinha de "RÉSERVÉ" em cima dela. Quem põe no mundo, acende, mira e dá colisor é a cena
 * (`eventos/natal/showNoGelo.ts`).
 */

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const CIMA = v(0, 1, 0);

/** um cilindro de `a` até `b` (o tripé, as travessas) */
function haste(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, mat: THREE.Material, lados = 10): THREE.Mesh {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), lados), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(CIMA, d.normalize());
  return m;
}

/**
 * O HOLOFOTE DE TEATRO, no tripé. A base em `y = 0`, centrado; a lata aponta para `+Z` no giro zero.
 *
 * O que faz ler como holofote, e não como um balde num poste:
 *
 *  - a LATA torneada com as ALETAS de resfriamento (a silhueta dentada é o que diz "equipamento de palco"), a
 *    tampa de trás abaulada e a boca alargada com o aro de alumínio;
 *  - as QUATRO ABAS na boca (as "barn doors"), meio abertas, cada uma num ângulo;
 *  - o GARFO em U que segura a lata pelos lados, com os dois manípulos de aperto, e a alça em cima;
 *  - o TRIPÉ aberto, com as travessas e os pezinhos de borracha, e o mastro telescópico com o anel de aperto.
 *
 * Dois pivôs com nome (a `fundir()` respeita): `cabeca-do-holofote` gira em `y` (o garfo e a lata) e
 * `inclinacao-do-holofote` deita a lata para o chão. A lente é uma malha própria (`lente-do-holofote`): troca de
 * material ao acender. O FEIXE (o cone de luz no ar) mora dentro da inclinação, com a ponta na lente.
 */
export class HolofoteDoShow {
  readonly group = new THREE.Group();
  /** o giro em `y` (garfo e lata) */
  readonly cabeca = new THREE.Group();
  /** a inclinação da lata (positivo deita a boca para o chão) */
  readonly inclinacao = new THREE.Group();
  readonly lente: THREE.Mesh;
  readonly feixe: THREE.Mesh;
  private readonly halo: THREE.Sprite;
  private readonly materialDoFeixe: THREE.MeshBasicMaterial;
  /** a altura do pivô da lata, acima do chão */
  static readonly ALTURA = 2.07;
  /** a lente, à frente do pivô (no `z` da inclinação) */
  static readonly LENTE = 0.27;
  private acesa = 0;

  constructor() {
    const g = this.group;
    g.userData.peca = 'holofote-do-show';
    const ferro = toon(P.holofoteFerro);
    const lata = toon(P.holofoteLata);
    const escura = toon(P.holofoteLataEscura);
    const aluminio = toon(P.holofoteAluminio);

    // ------------------------------------------------ o tripé
    const CUBO = 1.02;
    const cubo = v(0, CUBO, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const pe = v(Math.sin(a) * 0.62, 0.035, Math.cos(a) * 0.62);
      g.add(haste(cubo, pe, 0.022, 0.026, ferro, 8));
      // o pezinho de borracha
      const sapata = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.035, 10), escura);
      sapata.position.set(pe.x, 0.0175, pe.z);
      g.add(sapata);
      // a travessa do meio do mastro até o meio da perna
      const noMastro = v(0, 0.52, 0);
      const naPerna = cubo.clone().lerp(pe, 0.55);
      g.add(haste(noMastro, naPerna, 0.011, 0.011, ferro, 6));
    }
    // o mastro: o tubo de baixo grosso, o anel de aperto e o de cima fino (telescópico)
    g.add(haste(v(0, 0.48, 0), v(0, 1.62, 0), 0.034, 0.032, ferro, 12));
    const colar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 14), escura);
    colar.position.y = CUBO;
    g.add(colar);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16), aluminio);
    anel.rotation.x = Math.PI / 2;
    anel.position.y = 1.62;
    g.add(anel);
    // o parafuso em T do anel
    g.add(haste(v(0.04, 1.62, 0), v(0.12, 1.62, 0), 0.008, 0.008, aluminio, 6));
    const borboleta = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), escura);
    borboleta.scale.set(0.6, 1.4, 1.4);
    borboleta.position.set(0.125, 1.62, 0);
    g.add(borboleta);
    g.add(haste(v(0, 1.6, 0), v(0, 1.79, 0), 0.024, 0.024, aluminio, 10));

    // ------------------------------------------------ o garfo (gira em y)
    this.cabeca.name = 'cabeca-do-holofote';
    this.cabeca.position.y = 1.8;
    g.add(this.cabeca);
    const ombro = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 12), escura);
    ombro.position.y = 0.01;
    this.cabeca.add(ombro);
    const travessa = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.035, 0.06, 2, 0.012), lata);
    travessa.position.y = 0.04;
    this.cabeca.add(travessa);
    for (const lado of [-1, 1]) {
      const braco = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.29, 0.06, 2, 0.012), lata);
      braco.position.set(lado * 0.255, 0.17, 0);
      this.cabeca.add(braco);
    }

    // ------------------------------------------------ a lata (deita na inclinação)
    this.inclinacao.name = 'inclinacao-do-holofote';
    this.inclinacao.position.y = HolofoteDoShow.ALTURA - 1.8;
    this.cabeca.add(this.inclinacao);
    /*
     * O PERFIL da lata, torneado em volta do eixo e deitado em `+Z`: a tampa de trás abaulada, o corpo com as
     * ALETAS (o raio sobe e desce em degraus: no toon cada aleta vira uma linha de sombra), a cintura antes da
     * boca, a boca alargada.
     */
    const perfil: THREE.Vector2[] = [v2(0.001, -0.3), v2(0.07, -0.295), v2(0.13, -0.275), v2(0.165, -0.245), v2(0.18, -0.21)];
    for (let i = 0; i < 6; i++) {
      const y = -0.2 + i * 0.045;
      perfil.push(v2(0.18, y), v2(0.198, y + 0.008), v2(0.198, y + 0.024), v2(0.18, y + 0.032));
    }
    perfil.push(v2(0.176, 0.08), v2(0.172, 0.14), v2(0.19, 0.19), v2(0.205, 0.225), v2(0.205, 0.245), v2(0.19, 0.25));
    const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 28), lata);
    corpo.geometry.rotateX(Math.PI / 2);
    this.inclinacao.add(corpo);
    // o aro de alumínio na boca
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.013, 8, 28), aluminio);
    aro.position.z = 0.247;
    this.inclinacao.add(aro);
    // os manípulos de aperto dos lados (o eixo do garfo)
    for (const lado of [-1, 1]) {
      const eixo = haste(v(lado * 0.17, 0, 0), v(lado * 0.27, 0, 0), 0.022, 0.022, aluminio, 10);
      this.inclinacao.add(eixo);
      const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.026, 12), escura);
      botao.rotation.z = Math.PI / 2;
      botao.position.x = lado * 0.285;
      this.inclinacao.add(botao);
    }
    // a alça em cima
    const alca = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 6, 14, Math.PI), escura);
    alca.rotation.y = Math.PI / 2;
    alca.position.set(0, 0.198, -0.06);
    this.inclinacao.add(alca);
    // as quatro abas (as "barn doors"), presas na boca e meio abertas
    const aba = new RoundedBoxGeometry(0.34, 0.006, 0.13, 1, 0.003);
    aba.translate(0, 0, 0.065);
    for (let i = 0; i < 4; i++) {
      const dobradica = new THREE.Group();
      dobradica.rotation.z = (i * Math.PI) / 2;
      dobradica.position.z = 0.25;
      const folha = new THREE.Mesh(aba, lata);
      folha.position.y = 0.212;
      // cada uma num ângulo (a mão de quem ajustou)
      folha.rotation.x = -[0.62, 0.48, 0.7, 0.55][i];
      dobradica.add(folha);
      this.inclinacao.add(dobradica);
    }

    // a lente: malha própria, troca de material ao acender
    this.lente = new THREE.Mesh(new THREE.CircleGeometry(0.186, 28), toon(P.holofoteLenteApagada));
    this.lente.name = 'lente-do-holofote';
    this.lente.position.z = 0.243;
    this.inclinacao.add(this.lente);
    this.halo = haloDeLampada(1, P.luzDoShowBranca, 0.85);
    this.halo.position.z = 0.33;
    this.halo.visible = false;
    this.inclinacao.add(this.halo);

    // o feixe: o cone de ponta na lente e boca em +Z, de comprimento 1 (a cena estica)
    const geo = new THREE.ConeGeometry(1, 1, 28, 1, true);
    geo.translate(0, -0.5, 0);
    geo.rotateX(-Math.PI / 2);
    this.materialDoFeixe = feixeDeLuz(P.luzDoShowBranca, 0.16);
    this.feixe = new THREE.Mesh(geo, this.materialDoFeixe);
    this.feixe.name = 'feixe-do-holofote';
    this.feixe.position.z = HolofoteDoShow.LENTE - 0.02;
    this.feixe.visible = false;
    this.feixe.renderOrder = 5;
    this.feixe.userData.semSombra = true;
    this.feixe.castShadow = false;
    this.feixe.receiveShadow = false;
    this.feixe.frustumCulled = false;
    this.inclinacao.add(this.feixe);
  }

  /** onde a lente está no mundo agora */
  lenteNoMundo(alvo = new THREE.Vector3()): THREE.Vector3 {
    return this.inclinacao.localToWorld(alvo.set(0, 0, HolofoteDoShow.LENTE));
  }

  /**
   * Aponta a lata para um ponto do mundo e estica o feixe até ele, com a boca do tamanho da poça (`raio`).
   */
  mirar(alvo: THREE.Vector3, raio: number): void {
    const base = this.group;
    base.updateWorldMatrix(true, false);
    const local = base.worldToLocal(alvo.clone());
    const dx = local.x, dz = local.z, dy = local.y - HolofoteDoShow.ALTURA;
    this.cabeca.rotation.y = Math.atan2(dx, dz);
    this.inclinacao.rotation.x = Math.atan2(-dy, Math.hypot(dx, dz));
    const longe = Math.hypot(dx, dz, dy) - HolofoteDoShow.LENTE;
    this.feixe.scale.set(raio, raio, Math.max(0.1, longe));
  }

  /**
   * Acende de 0 (apagado) a 1, na cor dada. A lente acende de uma vez (metade do caminho), o halo e o feixe crescem
   * junto — o "tum" do holofote ligando, com o filamento esquentando.
   */
  acender(k: number, cor: number = P.luzDoShowBranca, forcaDoFeixe = 0.16): void {
    this.acesa = k;
    const lig = k > 0.02;
    this.lente.material = toon(lig ? P.holofoteLenteAcesa : P.holofoteLenteApagada, lig ? { glow: 0.95 } : {});
    this.halo.visible = lig;
    this.halo.scale.setScalar(0.25 + 0.75 * k);
    this.feixe.visible = lig;
    this.materialDoFeixe.opacity = forcaDoFeixe * k;
    this.materialDoFeixe.color.setHex(cor);
  }

  get forca(): number {
    return this.acesa;
  }

  dispose(): void {
    this.materialDoFeixe.dispose();
  }
}

function v2(x: number, y: number): THREE.Vector2 {
  return new THREE.Vector2(x, y);
}

/**
 * O CABO dos holofotes: uma mangueira preta deitada na neve, passando de um tripé ao outro com uma folga torta
 * (cabo de palco nunca está esticado). Uma malha só para todos os trechos. `pontos`: os pés dos holofotes em
 * ordem, no mundo; `desvio(x, z)` empurra o meio do trecho para longe do gelo (a cena diz para onde é "fora").
 */
export function caboDosHolofotes(pontos: ReadonlyArray<{ x: number; z: number }>, paraFora: (x: number, z: number) => { x: number; z: number }): THREE.Mesh {
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i + 1 < pontos.length; i++) {
    const a = pontos[i], b = pontos[i + 1];
    const caminho: THREE.Vector3[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      // a barriga do cabo vai para fora (longe do gelo) e serpenteia
      const fora = paraFora(x, z);
      const barriga = Math.sin(t * Math.PI) * 0.55 + Math.sin(t * Math.PI * 3 + i) * 0.12;
      caminho.push(v(x + fora.x * barriga, 0.03, z + fora.z * barriga));
    }
    // sobe pelo pé do tripé nas pontas
    caminho.unshift(v(a.x, 0.32, a.z));
    caminho.push(v(b.x, 0.32, b.z));
    const curva = new THREE.CatmullRomCurve3(caminho);
    geos.push(new THREE.TubeGeometry(curva, 48, 0.018, 6, false));
  }
  const geo = geos.length ? mergeTudo(geos) : new THREE.BufferGeometry();
  const m = new THREE.Mesh(geo, toon(P.caboDoHolofote));
  m.name = 'cabo-dos-holofotes';
  return m;
}

function mergeTudo(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  // os tubos têm os mesmos atributos: junta à mão (posição, normal e uv)
  let n = 0, ni = 0;
  for (const g of geos) { n += g.getAttribute('position').count; ni += g.getIndex()!.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const idx = new Uint32Array(ni);
  let o = 0, oi = 0;
  for (const g of geos) {
    const p = g.getAttribute('position'), q = g.getAttribute('normal'), u = g.getAttribute('uv'), id = g.getIndex()!;
    pos.set(p.array as Float32Array, o * 3);
    nor.set(q.array as Float32Array, o * 3);
    uv.set(u.array as Float32Array, o * 2);
    for (let i = 0; i < id.count; i++) idx[oi + i] = id.getX(i) + o;
    o += p.count;
    oi += id.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/** as medidas do camarote que a cena usa para sentar a dupla */
export const NAMORADEIRA = {
  /** o topo da almofada do assento, acima do piso onde ela está (a altura do banco do jogo: o pé da dupla no piso) */
  assento: 0.52,
  /** meia distância entre os dois lugares */
  lado: 0.33,
  /** o meio do assento, à frente da origem (o encosto fica em −Z) */
  frente: 0.06,
};

/**
 * A NAMORADEIRA DO CAMAROTE: o sofazinho de dois lugares de veludo vinho que o Jean-Luc pôs na ponta do trapiche
 * para a dupla (o camarote VIP do show). Base em `y = 0`, centrada, os dois lugares olhando para `+Z`.
 *
 * O encosto é o CAMELO (a silhueta sobe no meio, como sofá antigo) extrudado com bisel e com os botões de
 * capitonê afundando nele; os braços são rolos; as duas almofadas do assento, gordinhas; e os pés torneados
 * dourados. A plaquinha do "RÉSERVÉ" vem à parte (`placaDeReservado`).
 */
export function namoradeiraDoCamarote(): THREE.Group {
  /** quanto o estofado sobe em cima dos pés (o desenho foi feito para um assento a 0,46) */
  const SOBE = NAMORADEIRA.assento - 0.46;
  const g = new THREE.Group();
  g.userData.peca = 'namoradeira-do-camarote';
  const veludo = toon(P.camaroteVeludo);
  const escuro = toon(P.camaroteVeludoEscuro);
  const ouro = toon(P.camaroteDourado);
  const L = 1.34;
  // os pés torneados
  const perfilDoPe = [v2(0.001, 0), v2(0.028, 0.0), v2(0.032, 0.03), v2(0.022, 0.06), v2(0.03, 0.1), v2(0.04, 0.13), v2(0.034, 0.155), v2(0.001, 0.16)];
  const geoPe = new THREE.LatheGeometry(perfilDoPe, 12);
  // o pé torneado é esticado até a altura do assento do banco do jogo (o estofado inteiro sobe junto)
  geoPe.scale(1, (0.16 + SOBE) / 0.16, 1);
  const pes: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pe = new THREE.Mesh(geoPe, ouro);
      pe.position.set(sx * (L / 2 - 0.1), 0, sz * 0.24);
      g.add(pe);
      pes.push(pe);
    }
  }
  // a saia do assento (a base estofada) e o friso dourado embaixo dela
  const base = new THREE.Mesh(new RoundedBoxGeometry(L - 0.08, 0.16, 0.62, 3, 0.05), escuro);
  base.position.set(0, 0.235, 0);
  g.add(base);
  const friso = new THREE.Mesh(new RoundedBoxGeometry(L - 0.06, 0.03, 0.64, 2, 0.012), ouro);
  friso.position.y = 0.165;
  g.add(friso);
  // as duas almofadas do assento
  for (const sx of [-1, 1]) {
    const almofada = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.13, 0.5, 4, 0.06), veludo);
    almofada.position.set(sx * 0.305, 0.385, 0.045);
    g.add(almofada);
  }
  // o encosto: o camelo extrudado com bisel
  const forma = new THREE.Shape();
  const meia = L / 2 - 0.06;
  forma.moveTo(-meia, 0);
  forma.lineTo(-meia, 0.36);
  forma.bezierCurveTo(-meia * 0.6, 0.42, -meia * 0.35, 0.6, 0, 0.62);
  forma.bezierCurveTo(meia * 0.35, 0.6, meia * 0.6, 0.42, meia, 0.36);
  forma.lineTo(meia, 0);
  forma.lineTo(-meia, 0);
  const encosto = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 18 }), veludo);
  encosto.position.set(0, 0.3, -0.31);
  encosto.rotation.x = -0.12;
  g.add(encosto);
  // os botões do capitonê, em losango, afundando no veludo da frente do encosto
  const botao = new THREE.SphereGeometry(0.016, 8, 6);
  for (const [bx, by] of [[-0.42, 0.17], [-0.14, 0.17], [0.14, 0.17], [0.42, 0.17], [-0.28, 0.33], [0, 0.33], [0.28, 0.33], [0, 0.47]] as const) {
    const b = new THREE.Mesh(botao, escuro);
    // a frente do encosto (z = 0,1 + bisel), deitado com ele
    const y = 0.3 + by * Math.cos(0.12), z = -0.31 + 0.14 - by * Math.sin(0.12);
    b.position.set(bx, y, z + 0.005);
    g.add(b);
  }
  // a moldura dourada no alto do encosto (um friso que segue o camelo)
  const borda = new THREE.CatmullRomCurve3(forma.getPoints(24).filter((p) => p.y > 0.3).map((p) => v(p.x, p.y + 0.035, 0)));
  const moldura = new THREE.Mesh(new THREE.TubeGeometry(borda, 40, 0.018, 6, false), ouro);
  moldura.position.set(0, 0.3, -0.25);
  moldura.rotation.x = -0.12;
  g.add(moldura);
  // os braços: o rolo e a face com a voluta dourada
  for (const sx of [-1, 1]) {
    const braco = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.24, 0.6, 3, 0.04), veludo);
    braco.position.set(sx * (L / 2 - 0.05), 0.42, 0.0);
    g.add(braco);
    const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.6, 16), veludo);
    rolo.rotation.x = Math.PI / 2;
    rolo.position.set(sx * (L / 2 - 0.04), 0.56, 0.0);
    g.add(rolo);
    const voluta = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 16), ouro);
    voluta.position.set(sx * (L / 2 - 0.04), 0.56, 0.305);
    g.add(voluta);
  }
  // o estofado inteiro em cima dos pés esticados
  for (const o of g.children) if (!pes.includes(o as THREE.Mesh)) o.position.y += SOBE;
  return g;
}

/**
 * A PLAQUINHA DE "RÉSERVÉ": um cartão dobrado em tenda, de pé em cima do assento da namoradeira. Base em `y = 0`, a
 * frente (com o letreiro) para `+Z`; a outra face tem o mesmo letreiro.
 */
export function placaDeReservado(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'placa-de-reservado';
  const mapa = texturaDePlaca('show-no-gelo-reserve', 320, 200, (c, w, h) => {
    c.fillStyle = '#2a2440';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9a948';
    c.lineWidth = 6;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.lineWidth = 2;
    c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = '#f6e2b0';
    c.textAlign = 'center';
    c.font = 'italic bold 58px Georgia';
    c.fillText('Réservé', w / 2, 102);
    c.font = 'bold 22px Georgia';
    c.fillText('★  CAMAROTE  ★', w / 2, 150);
  });
  const face = toon(0xffffff, { mapa });
  const L = 0.24, A = 0.15, ABRE = 0.32;
  for (const lado of [1, -1]) {
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(L, A), face);
    placa.position.set(0, (A / 2) * Math.cos(ABRE), lado * (A / 2) * Math.sin(ABRE));
    placa.rotation.x = -lado * ABRE;
    if (lado < 0) placa.rotation.y = Math.PI;
    g.add(placa);
  }
  // a dobra de cima
  const dobra = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, L, 6), toon(P.camaroteDourado));
  dobra.rotation.z = Math.PI / 2;
  dobra.position.y = A * Math.cos(ABRE);
  g.add(dobra);
  return g;
}

/**
 * A PLAQUINHA DE NOTA dos jurados da dança no gelo (`eventos/natal/dancaNoGelo.ts`): o cartão de quina redonda com a
 * nota pintada em canvas dos dois lados (de frente para quem dança e para a câmera de trás) e o cabo de madeira. A
 * origem é a ponta de baixo do cabo (a mão); o cartão olha para `+Z`.
 */
export function plaquinhaDeNota(nota: string, de: string): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'plaquinha-de-nota';
  const mapa = texturaDePlaca(`nota-no-gelo-${nota}-${de}`, 256, 200, (c, w, h) => {
    c.fillStyle = '#fbf6ea';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2440';
    c.lineWidth = 10;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = '#2a2440';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 112px Georgia';
    c.fillText(nota, w / 2, h / 2 - 12);
    c.fillStyle = '#a8253c';
    c.font = 'italic bold 26px Georgia';
    c.fillText(de, w / 2, h - 30);
  });
  const L = 0.34, A = 0.266;
  const cartao = new THREE.Mesh(new RoundedBoxGeometry(L + 0.02, A + 0.02, 0.014, 2, 0.008), toon(P.plaquinhaDeNotaBorda));
  cartao.position.y = 0.3 + A / 2;
  g.add(cartao);
  const face = toon(0xffffff, { mapa });
  for (const lado of [1, -1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(L, A), face);
    f.position.set(0, cartao.position.y, lado * 0.0085);
    if (lado < 0) f.rotation.y = Math.PI;
    g.add(f);
  }
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.34, 8), toon(P.plaquinhaDeNotaCabo));
  cabo.position.set(0, 0.17, -0.012);
  g.add(cabo);
  return g;
}
