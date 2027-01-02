import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { HolofoteDoShow } from '../../world/natal/palcoDoGelo';
import { ARI, RENAN } from '../../characters/cast';
import { fundirComoFundo } from '../../world/fundir';
import { mug } from '../../world/furniture';
import { novaTextura } from '../../world/texturasDeChao';
import { arvoreDeNatalDoParque, RAIO_DO_CANTEIRO } from '../../world/natal/arvoreDoParque';
import { enfeiteDoPoste } from '../../world/natal/enfeiteDoPoste';
import { Noel } from '../../entities/bichos/Noel';
import { Flynn } from '../../entities/bichos/Flynn';
import { Rocco } from '../../entities/bichos/Rocco';
import { Luna, Sol, Estrella, type CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import { Gatito } from '../../entities/bichos/Gatito';
import { Valentina } from '../../entities/bichos/Valentina';
import { Pavao } from '../../entities/bichos/Pavao';
import { TiaLiz } from '../../entities/bichos/TiaLiz';
import { Gina } from '../../entities/bichos/Gina';
import { Josefina } from '../../entities/bichos/Josefina';
import { Capy } from '../../entities/bichos/Capy';
import { Walter } from '../../entities/bichos/Walter';
import { CADERNO_DE_FIGURINOS, DE_SEMPRE, lookGuardado, trocarLook, turmaNaCena } from '../figurinos';
import { anoitecerLaFora } from './noiteLaFora';
import { diaDeNatalNoParque, falouNoDia, jaNevou } from '../Natal';
import { montarNeveNoParque, type PecasDaNeve } from './neveNoParque';
import { montarBolinhasDeNeve } from './bolinhasDeNeve';
import { GINA_NO_CAMPINHO, montarGuerraDeNeve, type EstadoDaGuerra } from './guerraDeNeve';
import { zoomDaConversa } from '../halloween/conversaComZoom';
import { circuloEncosta } from '../../world/collision';
import { EnfeitesDaBeira, lugaresNaBeira, type BeiraDoParque } from '../../world/natal/enfeitesDaBeira';
import { montarFotoNaArvore, type MoradorDoParque } from './fotoNaArvore';
import { montarPresentinhos } from './presentinhosDoParque';
import { montarProvadorNoParque } from './provadorNoParque';
import { montarShowNoGelo, type LagoDoShow, type PlateiaDoShow } from './showNoGelo';
import { montarChocolateComOJeanLuc } from './chocolateComOJeanLuc';
import { montarDancaNoGelo } from './dancaNoGelo';
import { JOSEFINA_NA_CABANA, montarOCurlingNoMundo, naPistaDeCurling, type RioDoCurling } from './curlingNoRio';
import { alturaNaPassarela, beiraDoRio } from '../../world/beiraDoRio';
import { montarJogoDeCurling } from './jogoDeCurling';
import { montarApresentacaoDasCoelhas, TABLADO_NO_PARQUE, type ApresentacaoDasCoelhas } from './apresentacaoDasCoelhas';
import { LUGAR_NO_TABLADO, TABLADO, type Papel } from './coreografiaDasCoelhas';

/*
 * O DIA DE NATAL NO VILLA-LOBOS (`docs/NATAL.md`, §5; pedido do Renan: "no dia
 * seguinte… só deixar o parque enfeitado para podermos passear por ele, todo
 * mundo estará em algum lugar do parque brincando… no meio do parque uma grande
 * árvore de Natal detalhada").
 *
 * Uma CAMADA do parque, como o Halloween: a árvore grande na praça redonda do
 * cruzamento (o largo que a cena abre no caminho), os postes de guirlanda e
 * fita de bengala, as bengalas de doce na beira do caminho principal, e a turma
 * inteira espalhada brincando, de gorro e cachecol (ou a roupa do caderno):
 *
 * - o Noel, de Papai Noel, ao lado da árvore;
 * - o Flynn e o Rocco apostando corrida em volta dela, um passando o outro;
 * - a Luna, a Sol e a Estrella dançando na praça da roda, e o Gatito de jurado;
 * - a Valentina posando e o Pietro fotografando, com o leque aberto;
 * - a Tia Liz servindo chocolate quente na mesa de piquenique;
 * - a Gina, a Josefina, o Capy e o Walter passeando cada um no seu canto.
 *
 * O clube, o Mania, a estufa e a escola ficam vazios no dia (`ausentarNaCena`).
 *
 * ONDE A ÁRVORE FICA (a câmera de sempre olha de `+X/+Z` a 34°, e uma peça de
 * altura `h` esconde ~1,5·h de chão atrás dela, na diagonal `−X/−Z`): no meio
 * do cruzamento, onde o que fica atrás é o pedaço de grama entre os dois
 * caminhos e a calçada da loja de patins. O balcão da loja, os bancos e os
 * postes ficam fora da sombra (medido: `scripts/natalDia.mjs`).
 */

/** o centro da praça redonda do cruzamento (o largo que a cena abre) */
export const PRACA_DA_ARVORE = { x: 0, z: 8.8, raio: 4.6 };

export interface PecasDoParqueDeNatal {
  /** a mesa de piquenique (a Tia Liz serve nela) e onde ela está */
  mesaDePiquenique: THREE.Object3D;
  piquenique: { x: number; z: number };
  /** a água do lago (a neve pinta a areia da beira) */
  agua?: PecasDaNeve['agua'] & { fundura?(x: number, z: number): number };
  /** a beira dos caminhos (os enfeites na junção da neve com o caminho varrido) */
  beira?: BeiraDoParque;
  /** os moradores do parque (o Mano, o Cookie, a Estella e o Jean-Luc) e a trava que os tira do posto: entram na foto da turma */
  moradores?: { quem: readonly MoradorDoParque[]; trava: { festa: boolean; quem?: string | null } };
  /** o lago congelado (só no dia 25): o palco do show do Jean-Luc (`showNoGelo.ts`) */
  lago?: LagoDoShow;
  /** o rio congelado (só no dia 25), a cabana da Josefina na beira e a pista de curling no gramado (`curlingNoRio.ts`) */
  rio?: RioDoCurling;
}

type V2 = { x: number; z: number };
const area = (p: V2, meia = 0.15, proibido: Array<{ x: number; z: number; r: number }> = []) => ({
  minX: p.x - meia, maxX: p.x + meia, minZ: p.z - meia, maxZ: p.z + meia, proibido,
});
const virarPara = (de: V2, para: V2): number => Math.atan2(para.x - de.x, para.z - de.z);

/** a bengala de doce: o gancho em tubo com a listra vermelha e branca em canvas */
function texturaDeBengala(): THREE.CanvasTexture {
  return novaTextura('bengala-de-doce', 1, (c, s) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, s, s);
    c.fillStyle = `#${P.fitaDeBengala.toString(16).padStart(6, '0')}`;
    // listras diagonais (a fita enrolada): o `u` corre pelo comprimento, o `v` em volta
    for (let i = -s; i < s * 2; i += s / 4) {
      c.beginPath();
      c.moveTo(i, 0); c.lineTo(i + s / 8, 0); c.lineTo(i + s / 8 + s / 2, s); c.lineTo(i + s / 2, s);
      c.closePath();
      c.fill();
    }
  });
}

function geometriaDaBengala(): THREE.BufferGeometry {
  const pontos: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(0, 0.78, 0)];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    pontos.push(new THREE.Vector3(0.11 - Math.cos(a) * 0.11, 0.78 + Math.sin(a) * 0.12, 0));
  }
  pontos.push(new THREE.Vector3(0.22, 0.7, 0));
  const curva = new THREE.CatmullRomCurve3(pontos);
  const geo = new THREE.TubeGeometry(curva, 40, 0.04, 8, false);
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 6);
  return geo;
}

export function montarNatalNoParque(w: WorldBuilder, pecas: PecasDoParqueDeNatal): void {
  const g0 = w.game;
  // antes da primeira neve, nada (o parque de sempre)
  if (!jaNevou(g0)) return;
  const C = PRACA_DA_ARVORE;
  const A = ARI.name, R = RENAN.name;
  // o parque de sempre, antes de o Natal pôr qualquer coisa (é nele que a neve cai em cima)
  const doParque = [...w.root.children];

  // ------------------------------------------------- a árvore grande
  const arvore = arvoreDeNatalDoParque();
  arvore.group.position.set(C.x, 0, C.z);
  w.add(arvore.group);
  w.blockCircle(C.x, C.z, RAIO_DO_CANTEIRO + 0.08);
  w.onUpdate((dt) => arvore.update(dt));

  // ------------------------------------------------- os postes enfeitados e as bengalas
  const postes = w.root.children.filter((o) => o.userData?.peca === 'poste');
  const perto: THREE.Group[] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  for (const p of postes) {
    const e = enfeiteDoPoste();
    e.position.copy(p.position);
    e.rotation.y = p.rotation.y;
    // um grupo por pedaço do parque (o que está fora da tela não é desenhado)
    perto[p.position.z < -4 ? 0 : p.position.z < 16 ? 1 : 2].add(e);
  }
  const bengalas: THREE.Vector3[] = [];
  const ocupado = (x: number, z: number): boolean =>
    w.root.children.some((o) => o.userData?.peca && o !== arvore.group && Math.hypot(o.position.x - x, o.position.z - z) < 1.1);
  for (const lado of [-1, 1]) {
    for (let z = -7; z <= 29; z += 3.2) {
      if (Math.abs(z - C.z) < C.raio + 0.6) continue;
      const x = lado * 3.15;
      if (!ocupado(x, z)) bengalas.push(new THREE.Vector3(x, 0, z));
    }
  }
  const lote = new THREE.InstancedMesh(geometriaDaBengala(), toon(0xffffff, { mapa: texturaDeBengala() }), bengalas.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  bengalas.forEach((p, i) => {
    // o gancho vira para o caminho
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.x < 0 ? 0 : Math.PI);
    lote.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(1, 1, 1)));
  });
  lote.name = 'bengalas-do-caminho';
  w.add(lote);
  for (const grupo of perto) if (grupo.children.length) w.add(fundirComoFundo(grupo));

  // os presentinhos escondidos pelo parque (desde a primeira neve; abrir dá uma decoração do quintal e R$ 30)
  montarPresentinhos(w);
  // o provador de Natal na beira do portão (trocar de fantasia no meio do parque)
  montarProvadorNoParque(w);

  /*
   * DESDE A PRIMEIRA NEVE (pedido do Renan: "andando dando os presentes antes da ceia, não tem a grande árvore de
   * Natal no meio"): a árvore, os postes, as bengalas e os enfeites da beira já estão lá; a turma brincando de gorro
   * e cachecol, as conversas, a árvore de perto, as bolinhas e a guerra de neve continuam só no dia 25.
   */
  if (!diaDeNatalNoParque(g0)) {
    enfeitarABeira(w, pecas, bengalas);
    montarNeveNoParque(w, { agua: pecas.agua, doParque, limpas: [pecas.mesaDePiquenique] });
    // na véspera, de volta da ceia, o parque também está de noite (no dia 25 quem anoitece é a foto da turma)
    anoitecerLaFora(w, { arvore: C });
    return;
  }

  // ------------------------------------------------- a turma
  const caderno = g0.flag(CADERNO_DE_FIGURINOS);
  /** a roupa do dia: a do caderno, se escolheram; senão gorro e cachecol (o Noel, de Papai Noel) */
  const vestirDoDia = (b: Bicho): void => {
    const etiqueta = b.group.userData.peca as string;
    const guardado = caderno ? lookGuardado(g0, etiqueta) : DE_SEMPRE;
    trocarLook(b, guardado !== DE_SEMPRE ? guardado : etiqueta === 'noel' ? 'papai-noel' : etiqueta === 'valentina' ? 'valentina:natal' : 'natal');
  };
  const vivos: Bicho[] = [];
  const deServico = new Set<Bicho>();
  const por = <T extends Bicho>(b: T, x: number, z: number, giro: number, servico = true): T => {
    b.group.position.set(x, 0, z);
    b.group.rotation.y = giro;
    if (servico) { b.entrarEmServico(); deServico.add(b); }
    w.add(b.group);
    vestirDoDia(b);
    vivos.push(b);
    return b;
  };
  const camera: V2 = { x: 30, z: 30 };

  // o Noel, de Papai Noel, ao lado da árvore (na boca da praça, do lado da quadra). Em (3,2; 5,2) o poste de (4; 6)
  // ficava bem na diagonal da câmera, na frente dele (o Renan reparou, 2026-12-16): aqui o poste fica atrás, a 1,2 m
  // de lado da linha de visada, e ele fica no asfalto aberto na frente da árvore
  const NOEL = { x: 2.4, z: 3.0 };
  const noel = por(new Noel(area(NOEL)), NOEL.x, NOEL.z, virarPara(NOEL, camera), false);
  noel.aoSoar = () => g0.som('gluglu');

  // o Flynn e o Rocco, apostando corrida em volta da árvore
  const RAIO_DA_CORRIDA = RAIO_DO_CANTEIRO + 1.15;
  const flynn = por(new Flynn(area(C)), C.x + RAIO_DA_CORRIDA, C.z, 0);
  const rocco = por(new Rocco(area(C)), C.x, C.z + RAIO_DA_CORRIDA, 0);
  flynn.correr(true);
  rocco.correr(true);
  let aF = 0, aR = -1.2, tempo = 0;
  /** o show da árvore de perto: onde o Flynn e o Rocco ficam assistindo (a corrida parada) */
  let assistindo: { flynn: V2; rocco: V2 } | null = null;
  /** a corrida volta de onde cada um parou */
  const voltarACorrer = (): void => {
    assistindo = null;
    aF = Math.atan2(flynn.group.position.z - C.z, flynn.group.position.x - C.x) - 0.5;
    aR = Math.atan2(rocco.group.position.z - C.z, rocco.group.position.x - C.x) - 0.5;
    flynn.correr(true);
    rocco.correr(true);
  };

  // as irmãs no tablado da praça da roda (ensaiando o dia inteiro; o show é `apresentacaoDasCoelhas.ts`), e o Gatito de
  // jurado na frente, do lado de onde a dupla assiste
  const noTablado = (p: Papel): V2 => ({ x: TABLADO_NO_PARQUE.x + LUGAR_NO_TABLADO[p].x, z: TABLADO_NO_PARQUE.z + LUGAR_NO_TABLADO[p].z });
  const IRMAS: Array<[V2, () => CoelhaDaTorcida]> = [
    [noTablado('luna'), () => new Luna(area(noTablado('luna')))],
    [noTablado('sol'), () => new Sol(area(noTablado('sol')))],
    [noTablado('estrella'), () => new Estrella(area(noTablado('estrella')))],
  ];
  const irmas = IRMAS.map(([p, f]) => por(f(), p.x, p.z, 0));
  for (const c of irmas) c.group.position.y = TABLADO.altura;
  const GATITO = { x: TABLADO_NO_PARQUE.x - 1.6, z: TABLADO_NO_PARQUE.z + 2.5 };
  const gatito = por(new Gatito(area(GATITO)), GATITO.x, GATITO.z, virarPara(GATITO, TABLADO_NO_PARQUE));
  let apresentacao: ApresentacaoDasCoelhas | null = null;

  // a Valentina posando e o Pietro fotografando. Os dois saíram de perto do banco de (−4,2; 14) (o Renan viu, 2026-12-20:
  // o Pietro ficava dentro dele) e ganharam um HOLOFOTE de palco (o do show do lago) virado para ela, aceso: uma sessão
  // de fotos natalina de verdade
  const VALENTINA = { x: -7.1, z: 11.3 }, PIETRO = { x: -5.45, z: 11.95 }, HOLOFOTE = { x: -6.0, z: 9.55 };
  const valentina = por(new Valentina(area(VALENTINA)), VALENTINA.x, VALENTINA.z, virarPara(VALENTINA, camera));
  const pietro = por(new Pavao(area(PIETRO)), PIETRO.x, PIETRO.z, virarPara(PIETRO, VALENTINA));
  const holofote = new HolofoteDoShow();
  holofote.group.position.set(HOLOFOTE.x, 0, HOLOFOTE.z);
  w.add(holofote.group);
  holofote.mirar(new THREE.Vector3(VALENTINA.x, 0.75, VALENTINA.z), 0.55);
  holofote.acender(1, P.luzDoShowDourada, 0.12);
  w.blockCircle(HOLOFOTE.x, HOLOFOTE.z, 0.42);
  w.aoDesmontar(() => holofote.dispose());

  // a Tia Liz servindo chocolate quente na mesa de piquenique
  const mesa = pecas.mesaDePiquenique;
  const caixa = new THREE.Box3().setFromObject(mesa);
  const tampo = caixa.max.y;
  // na ponta da mesa do lado do lago: na outra ponta, o poste de (−4; 20) ficava na frente dela na câmera de sempre
  const LIZ = { x: pecas.piquenique.x - 1.45, z: pecas.piquenique.z - 0.75 };
  const liz = por(new TiaLiz(area(LIZ)), LIZ.x, LIZ.z, virarPara(LIZ, pecas.piquenique));
  // na mesa: a garrafa térmica e as canecas
  const naMesa = new THREE.Group();
  const garrafa = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.32, 14), toon(P.bolaVermelha));
  garrafa.position.set(0.15, 0.16, -0.05);
  naMesa.add(garrafa);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.07, 12), toon(P.bolaPrateada));
  tampa.position.set(0.15, 0.355, -0.05);
  naMesa.add(tampa);
  for (let i = 0; i < 4; i++) {
    const caneca = mug(i % 2 ? P.peluciaBranca : P.cachecolCreme);
    caneca.position.set(-0.35 + i * 0.2, 0, 0.12 - (i % 2) * 0.14);
    naMesa.add(caneca);
  }
  naMesa.position.set(pecas.piquenique.x, tampo, pecas.piquenique.z);
  naMesa.rotation.y = 0.3;
  w.add(naMesa);

  // a Gina na boca do campinho (ela convida para a guerra de neve), a Josefina nos canteiros da praça, o Capy na beira do lago, o Walter com a bandeja
  // no dia em que o rio congela, a Josefina passa o dia na cabana do curling
  const GINA = GINA_NO_CAMPINHO, JOSEFINA = pecas.rio ? JOSEFINA_NA_CABANA : { x: -7.6, z: -12.2 }, CAPY = { x: -6.8, z: 15.4 }, WALTER = { x: 4.6, z: 15.2 };
  const gina = por(new Gina(area(GINA, 0.9)), GINA.x, GINA.z, virarPara(GINA, camera), false);
  const josefina = por(new Josefina(area(JOSEFINA, 0.7)), JOSEFINA.x, JOSEFINA.z, 0, false);
  const capy = por(new Capy(area(CAPY, 0.6)), CAPY.x, CAPY.z, 0, false);
  const walter = por(new Walter(area(WALTER, 1.1, [{ x: 4.2, z: 13.9, r: 0.9 }])), WALTER.x, WALTER.z, 0, false);
  gina.aoSoar = () => g0.som('apito');
  walter.aoSoar = () => g0.som('latido');

  // os que já moram no parque (o Mano, o Cookie, o Jean-Luc, a Estella) também se vestem para o dia
  for (const [etiqueta, b] of turmaNaCena(w.root)) {
    if (vivos.includes(b) || b.group.userData.figurino) continue;
    if (['mano', 'cookie', 'jean-luc', 'estella'].includes(etiqueta)) vestirDoDia(b);
  }

  // ------------------------------------------------- o que cada um faz, no relógio do jogo
  let proximoGatito = 3, proximaPose = 1, proximoLeque = 2, proximaLiz = 2.5;
  let leque = false;
  /** a guerra de neve no campinho: enquanto ela dura, a turma está na arquibancada e ninguém brinca do jeito de sempre */
  const guerra: EstadoDaGuerra = { ativa: false };
  w.onUpdate((dt) => {
    // a coreografia das irmãs anda antes: a pose de cada uma e o lugar dela são do mesmo instante
    apresentacao?.antesDoQuadro(dt);
    for (const b of vivos) b.update(dt);
    if (guerra.ativa) return;
    tempo += dt;
    // a corrida: cada um no seu ritmo, que vai e vem — um passa o outro de tempos em tempos
    const vel = 2.3 / RAIO_DA_CORRIDA;
    aF += dt * vel * (1 + 0.12 * Math.sin(tempo * 0.31));
    aR += dt * vel * (1 + 0.12 * Math.sin(tempo * 0.31 + Math.PI));
    if (assistindo) {
      // o show da árvore: os dois param a corrida e vão assistir do lado da dupla
      for (const [b, onde] of [[flynn, assistindo.flynn], [rocco, assistindo.rocco]] as const) {
        const longe = Math.hypot(b.group.position.x - onde.x, b.group.position.z - onde.z);
        if (longe > 0.15) b.seguir(onde.x, onde.z, 2.6);
        else { b.correr(false); b.encarar(C.x, C.z); }
      }
    } else {
      flynn.seguir(C.x + Math.cos(aF + 0.5) * RAIO_DA_CORRIDA, C.z + Math.sin(aF + 0.5) * RAIO_DA_CORRIDA, 2.6);
      rocco.seguir(C.x + Math.cos(aR + 0.5) * RAIO_DA_CORRIDA, C.z + Math.sin(aR + 0.5) * RAIO_DA_CORRIDA, 2.6);
    }
    // o jurado (as irmãs ensaiam no tablado: `apresentacaoDasCoelhas.ts`)
    proximoGatito -= dt;
    if (proximoGatito <= 0) { proximoGatito = 5.5; gatito.sixSeven(); }
    // a sessão de fotos
    proximaPose -= dt;
    if (proximaPose <= 0) { proximaPose = 4.2; valentina.posar(2.6); }
    proximoLeque -= dt;
    if (proximoLeque <= 0) { proximoLeque = leque ? 4 : 2.2; leque = !leque; pietro.abrirLeque(leque); }
    // a Tia Liz serve e, de vez em quando, acena para quem passa
    proximaLiz -= dt;
    if (proximaLiz <= 0) {
      proximaLiz = 4.5;
      if (Math.floor(tempo / 4.5) % 3 === 2) liz.acenar(1.6);
      else liz.servir(2);
    }
  });

  // ------------------------------------------------- as conversas (curtas: é dia de passear)
  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };
  const conversaCom = (id: string, rotulo: string, icone: string, onde: () => V2, falas: (g: GameAPI) => Array<readonly [string, string]>, gesto?: () => void) => {
    const p = onde();
    const it = w.interact({
      id: `natal:dia:${id}`, x: p.x, z: p.z, radius: 1.35, label: rotulo, icon: icone,
      onInteract: async (g) => {
        gesto?.();
        await conversa(g, falas(g));
        g.setFlag(falouNoDia(id));
      },
    });
    // na guerra de neve a turma está no campinho e na arquibancada: a conversa solta espera
    w.onUpdate(() => { const q2 = onde(); it.moveTo(q2.x, q2.z); it.enabled = !guerra.ativa; });
    return it;
  };
  const de = (b: Bicho, dx = 0.6, dz = 0.6) => (): V2 => ({ x: b.group.position.x + dx, z: b.group.position.z + dz });

  conversaCom('noel', 'Feliz Natal, Papai Noel!', '🎅', de(noel), () => [
    ['Noel', 'Ho, ho, ho! O Papai Noel do bar de sucos tirou o dia de folga… mas não tirou o gorro.'],
    [RENAN.name, 'Nem a barba!'],
  ], () => noel.receberCarinho());
  conversaCom('corrida', 'Torcer na corrida', '🏃', () => ({ x: C.x + 3.6, z: C.z + 2.6 }), () => [
    ['Flynn', 'Volta número quarenta! O Rocco jura que tá na frente, mas eu tô uma volta inteira na frente dele.'],
    ['Rocco', 'Uma volta na frente? Você tá contando a volta que tropeçou no presente!'],
  ], () => { flynn.acenar(1.4); });
  // as irmãs: o "Ver a dança das irmãs" é o show do tablado (`apresentacaoDasCoelhas.ts`, montado mais abaixo)
  conversaCom('gatito', 'Feliz Natal, Gatito!', '📖', de(gatito, -0.45, 0.75), () => [
    ['Gatito', 'Six, seven! Elas me pediram para ser o jurado. Nota dez para as três: é Natal.'],
    [A, 'Jurado mais justo do Villa-Lobos.'],
  ], () => gatito.sixSeven());
  // o ponto anda com os dois: de noite eles esperam a turma no tripé da foto (`fotoNaArvore.ts`)
  conversaCom('fotos', 'Ver a sessão de fotos', '📸', () => ({
    x: (valentina.group.position.x + pietro.group.position.x) / 2 + 0.5, z: (valentina.group.position.z + pietro.group.position.z) / 2 + 0.6,
  }), () => [
    ['Valentina', 'Gorro de veludo e cachecol listrado: é o editorial de Natal da revista dos Gatitos.'],
    ['Pietro', 'Mais um sorriso, senhorita. A árvore no fundo, por favor.'],
  ], () => valentina.posar(3));
  conversaCom('tia-liz', 'Tomar chocolate quente', '☕', de(liz, 0.5, 0.7), () => [
    ['Tia Liz', '¡Feliz Navidad, mis niños! Chocolate quente com canela, do jeito da minha avó. Peguem uma caneca!'],
    [ARI.name, 'Tá quentinho e com gosto de Natal. Obrigado, Tia Liz!'],
  ], () => liz.acenar(1.8));
  // a Gina não tem conversa solta: na boca do campinho, ela convida para a guerra de neve (`guerraDeNeve.ts`)
  conversaCom('josefina', 'Feliz Natal, Josefina!', '🌻', de(josefina), () => [
    ['Josefina', 'Plantei um azevinho no canteiro da roda. Daqui a um ano tem frutinha vermelha pra enfeitar a árvore.'],
    [A, 'O jardim mais bonito do parque vai ser o seu.'],
  ], () => josefina.receberCarinho());
  conversaCom('capy', 'Feliz Natal, Capy!', '🛟', de(capy), () => [
    ['Capy', 'Salva-vidas de folga também vigia o lago. Feliz Natal! Ninguém patina perto da beira, viu?'],
    [R, 'Pode deixar, comandante.'],
  ], () => capy.receberCarinho());
  // o Walter não fala, só late (o Renan): ele late, faz a mesura de garçom oferecendo a bandeja, e a dupla traduz
  conversaCom('walter', 'Pegar um biscoito do Walter', '🍪', de(walter), () => [
    ['Walter', 'Au! Au!'],
    [A, 'Biscoito de gengibre, ainda quentinho! Um pra cada um.'],
    [R, 'E ele guardou um de patinha pra ele. Feliz Natal, Walter!'],
  ], () => {
    const p = g0.playerPosition();
    walter.encarar(p.x, p.z);
    walter.aoSoar?.();
    walter.gesto('latir', 2, 'reverencia');
  });

  // ------------------------------------------------- a árvore DE PERTO: a câmera passeia em volta dela, de alguns
  // ângulos, enquanto ela pisca (NATAL.md §5; pedido do Renan: "close de alguns angulos da arvore de natal no
  // centro do parque, enquanto ela pisca"). Os planos moram em volta do tronco (ângulo, raio e altura), e a
  // câmera anda de um a outro pelo arco, e nunca pela reta: a reta entre dois lados da árvore passa por dentro
  // dela. Enquanto dura, o Flynn e o Rocco largam a corrida e vêm assistir ao lado da dupla (fora da pista, de
  // costas para a câmera do plano aberto), e os planos de perto ficam longe desse lado.
  const MEMORIA = 'natal-2026-arvore-do-parque';
  const zoom = zoomDaConversa(w);
  interface Plano { a: number; r: number; y: number; alvo: THREE.Vector3; fov: number; nome: string }
  const camAgora: Plano = { a: 0, r: 0, y: 0, alvo: new THREE.Vector3(), fov: 58, nome: '' };
  let rumo: { de: Plano; ate: Plano; dura: number; t: number; fim: () => void } | null = null;
  let passeando = false;
  /** o gancho do teste: o plano que está na tela e o relógio do passeio mais depressa */
  const ritmo = { vezes: 1 };
  let chegou = 0;
  w.root.userData.arvoreDePerto = { plano: () => (passeando ? camAgora.nome : null), chegou: () => chegou, ritmo };
  const olho = new THREE.Vector3();
  const aplicar = (g: GameAPI): void => {
    olho.set(C.x + Math.sin(camAgora.a) * camAgora.r, camAgora.y, C.z + Math.cos(camAgora.a) * camAgora.r);
    g.setCameraOmbro(olho, camAgora.alvo, camAgora.fov);
  };
  const copiar = (p: Plano): Plano => ({ ...p, alvo: p.alvo.clone() });
  w.onUpdate((dt) => {
    if (!passeando || !rumo) return;
    rumo.t = Math.min(1, rumo.t + (dt * ritmo.vezes) / rumo.dura);
    const s = THREE.MathUtils.smoothstep(rumo.t, 0, 1);
    const { de: a, ate: b } = rumo;
    camAgora.a = a.a + (b.a - a.a) * s;
    camAgora.r = a.r + (b.r - a.r) * s;
    camAgora.y = a.y + (b.y - a.y) * s;
    camAgora.alvo.lerpVectors(a.alvo, b.alvo, s);
    camAgora.fov = a.fov + (b.fov - a.fov) * s;
    camAgora.nome = s < 0.5 ? a.nome : b.nome;
    aplicar(g0);
    if (rumo.t >= 1) {
      chegou++;
      const fim = rumo.fim;
      rumo = null;
      fim();
    }
  });
  /** desliza até o plano, pelo arco em volta do tronco; o ângulo do plano é solto (+2π dá uma volta inteira) */
  const ir = (ate: Plano, dura: number): Promise<void> => new Promise((fim) => {
    rumo?.fim();
    rumo = { de: copiar(camAgora), ate, dura, t: 0, fim };
  });
  /** um plano a `a` radianos do lado da câmera; `alvo` também em volta do tronco ([ângulo, raio, altura]) */
  const plano = (nome: string, a: number, r: number, y: number, alvo: readonly [number, number, number], fov = 58): Plano => ({
    nome, a, r, y, fov,
    alvo: new THREE.Vector3(C.x + Math.sin(alvo[0]) * alvo[1], alvo[2], C.z + Math.cos(alvo[0]) * alvo[1]),
  });
  /** a tomada da isométrica, vista do tronco: o ângulo o mais perto possível de `perto` (o arco curto) */
  const daIsometrica = (g: GameAPI, perto: number): Plano => {
    const t = zoom.tomadaDaIsometrica(g);
    let a = Math.atan2(t.de.x - C.x, t.de.z - C.z);
    a += Math.round((perto - a) / (Math.PI * 2)) * Math.PI * 2;
    return { nome: 'isometrica', a, r: Math.hypot(t.de.x - C.x, t.de.z - C.z), y: t.de.y, alvo: t.para.clone(), fov: 58 };
  };
  /** um lugar livre para cada um da dupla, fora da pista da corrida, olhando a árvore */
  const lugarDaDupla = (a: number, raios: readonly number[] = [4.3, 4.6, 4.05, 4.9]): { x: number; z: number; f: number } | null => {
    for (const r of raios) {
      for (const da of [0, 0.12, -0.12, 0.24, -0.24]) {
        const x = C.x + Math.sin(a + da) * r, z = C.z + Math.cos(a + da) * r;
        const b = w.bounds;
        if (x < b.minX + 0.5 || x > b.maxX - 0.5 || z < b.minZ + 0.5 || z > b.maxZ - 0.5) continue;
        if (circuloEncosta(x, z, 0.42, w.colliders)) continue;
        return { x, z, f: Math.atan2(C.x - x, C.z - z) };
      }
    }
    return null;
  };
  w.interact({
    id: 'natal:dia:arvore', x: C.x + 2.2, z: C.z + 2.4, radius: 1.6, label: 'Olhar a árvore de Natal', icon: '🎄',
    highlight: arvore.group,
    onInteract: async (g) => {
      g.lockPlayer(true);
      const p = g.playerPosition();
      chegou = 0;
      // o lado da árvore em que a dupla está: o plano aberto olha por cima dos ombros dos dois
      const a0 = Math.atan2(p.x - C.x, p.z - C.z);
      const iso = daIsometrica(g, a0);
      Object.assign(camAgora, copiar(iso));
      passeando = true;
      aplicar(g);
      const eu = lugarDaDupla(a0 - 0.2);
      const par = lugarDaDupla(a0 + 0.2);
      if (eu) g.releasePlayer(eu.x, eu.z, eu.f);
      if (par) { g.releaseCompanion(par.x, par.z, par.f); g.holdCompanion(C.x, C.z); }
      g.lockPlayer(true);
      // o Flynn e o Rocco largam a corrida e vêm assistir logo atrás da dupla: no plano do meio a árvore tapa os quatro
      if (!guerra.ativa) {
        const f = lugarDaDupla(a0 + 0.1, [5.1, 5.4, 4.9]), r = lugarDaDupla(a0 - 0.1, [5.1, 5.4, 4.9]);
        if (f && r) assistindo = { flynn: f, rocco: r };
      }
      arvore.espetaculo(true);
      const graus = Math.PI / 180;
      try {
        // 1. a árvore inteira, de cima dos ombros da dupla
        await ir(plano('inteira', a0, 8.6, 7.0, [a0, 0, 3.0]), 1.9);
        // 2. o pé: os presentes e a saia de pelúcia, por cima da beira do canteiro
        await ir(plano('presentes', a0 + 70 * graus, 2.95, 0.85, [a0 + 70 * graus, 0.4, 0.95], 50), 2.6);
        await ir(plano('presentes', a0 + 100 * graus, 2.9, 0.92, [a0 + 100 * graus, 0.3, 1.0], 50), 3.6);
        // 3. o meio: as bolas, o festão e a espiral de luz, de pertinho, dando a volta
        await ir(plano('meio', a0 + 163 * graus, 4.4, 2.9, [a0 + 163 * graus, 0, 2.7], 44), 2.2);
        await ir(plano('meio', a0 + 193 * graus, 4.4, 3.4, [a0 + 193 * graus, 0, 3.2], 44), 4.2);
        // 4. de baixo até a estrela
        await ir(plano('estrela', a0 + 235 * graus, 4.6, 1.4, [a0 + 235 * graus, 0, 4.2], 50), 2.4);
        await Promise.all([
          ir(plano('estrela', a0 + 265 * graus, 4.4, 2.2, [a0 + 265 * graus, 0, 5.7], 44), 5.5),
          conversa(g, [[A, 'Olha o tamanho dela! Dá pra ver a estrela lá do portão.']]),
        ]);
        // 5. a volta inteira: a árvore toda outra vez, com a turma brincando em volta
        await ir(plano('inteira', a0 + 360 * graus, 8.6, 7.0, [a0, 0, 3.0]), 3.0);
        await conversa(g, [[R, 'E a turma inteira aqui embaixo. Feliz Natal, bebito.']]);
        if (!g.flag(MEMORIA)) {
          g.setFlag(MEMORIA);
          g.unlock({
            id: MEMORIA, title: 'Natal no Villa-Lobos', place: 'Parque Villa Lobos', icon: '🎄',
            note: 'No dia de Natal o parque amanheceu enfeitado, com uma árvore enorme no meio do cruzamento e a turma inteira espalhada brincando: corrida em volta da árvore, dança na praça da roda e chocolate quente na mesa de piquenique.',
          });
        }
        await ir(daIsometrica(g, camAgora.a), 1.3);
      } finally {
        rumo?.fim();
        rumo = null;
        passeando = false;
        if (assistindo) voltarACorrer();
        arvore.espetaculo(false);
        g.setCameraOmbro(null);
        g.freeCompanion();
        g.lockPlayer(false);
      }
    },
  });

  // ------------------------------------------------- a apresentação das irmãs no tablado da praça da roda (NATAL.md §5.15)
  const [luna, sol, estrella] = irmas;
  apresentacao = montarApresentacaoDasCoelhas(w, {
    irmas: { luna, sol, estrella }, gatito, noel, deServico, ocupado: guerra,
    tomadaDaIsometrica: (g) => zoom.tomadaDaIsometrica(g),
  });

  // ------------------------------------------------- o show do Jean-Luc no lago congelado (NATAL.md §5.11)
  // antes dos enfeites da beira: os holofotes em volta do lago são do mundo, e os enfeites fogem deles.
  // A plateia é a turma sem o Capy e o Noel (os dois já têm a cena engraçada deles no Natal).
  if (pecas.lago) {
    const plateiaDoLago: PlateiaDoShow = {
      todos: [gatito, ...irmas, valentina, pietro, liz, flynn, rocco, gina, josefina, walter],
      deServico, gatito, irmas, valentina, pietro, liz, flynn, rocco, walter,
      ocupado: guerra,
      corrida: (ligada) => {
        if (ligada) voltarACorrer();
        else { flynn.correr(false); rocco.correr(false); assistindo = null; }
      },
    };
    const palco = montarShowNoGelo(w, pecas.lago, plateiaDoLago);
    // a dança dos dois no gelo (NATAL.md §5.11, parte 3): no mesmo palco, só depois de ver o show
    montarDancaNoGelo(w, pecas.lago, plateiaDoLago, palco);
    // e o chocolate quente com o Jean-Luc no banco do ping pong, depois do show, com o Walter servindo (o kit inverno em Paris)
    montarChocolateComOJeanLuc(w, pecas.lago, plateiaDoLago, palco, vestirDoDia, pecas.moradores?.trava);
  }

  // ------------------------------------------------- o curling na beira do rio congelado (NATAL.md §5.12)
  const curling = pecas.rio ? montarOCurlingNoMundo(w, pecas.rio) : null;
  if (curling) {
    montarJogoDeCurling(w, curling, {
      rocco, josefina, deServico, ocupado: guerra,
      // a torcida da partida: as irmãs, o Gatito narrando e o Walter com o chocolate quente
      torcida: { irmas, gatito, walter, deServico },
      corrida: (ligada) => {
        if (ligada) voltarACorrer();
        else { flynn.correr(false); rocco.correr(false); assistindo = null; }
      },
    });
  }

  // ------------------------------------------------- os enfeites na beira dos caminhos (depois da turma: eles fogem de quem está lá)
  enfeitarABeira(w, pecas, bengalas);

  // ------------------------------------------------- a neve (depois de tudo pronto: a camada acha o chão de cada um)
  montarNeveNoParque(w, { agua: pecas.agua, doParque, limpas: [pecas.mesaDePiquenique, apresentacao.tablado] });

  // ------------------------------------------------- as bolinhas de neve: pegar em qualquer lugar de neve e jogar
  const beira = pecas.beira, agua = pecas.agua;
  montarBolinhasDeNeve(w, {
    // neve é o que não é caminho varrido (nem a praça de pedrinha, a calçada da loja e a rua), nem água
    naNeve: (x, z) => !!beira && beira.caminho(x, z) > 0.45 && beira.livre(x, z) && !(agua?.fundura && agua.fundura(x, z) > -0.15)
      // nem o rio (água ou gelo), a passarela da beira e a pista de curling do gramado (`world/beiraDoRio.ts`)
      && x > beiraDoRio(z) + 0.1 && alturaNaPassarela(x, z, true) === 0 && !(curling && naPistaDeCurling(x, z, 0.35))
      // nem o assoalho da cabana do curling
      && !(curling && curling.dentroDaCabana(x, z)),
    turma: [...new Set([...vivos, ...turmaNaCena(w.root).values()])],
    suspensa: () => guerra.ativa,
  });

  // ------------------------------------------------- a guerra de neve no campinho (NATAL.md §5.3)
  montarGuerraDeNeve(w, {
    gina, flynn, rocco, coelhas: irmas, noel, gatito, valentina, pietro, liz, josefina, capy, walter, deServico,
  }, guerra);

  // ------------------------------------------------- a noite e a foto da turma na árvore (NATAL.md §5.8)
  montarFotoNaArvore(w, {
    centro: C, turma: vivos, deServico, valentina, pietro, flynn, gatito, liz,
    sessaoDeFotos: { valentina: VALENTINA, pietro: PIETRO },
    moradores: pecas.moradores,
    ocupado: guerra,
    corrida: (ligada) => {
      if (ligada) voltarACorrer();
      else { flynn.correr(false); rocco.correr(false); assistindo = null; }
    },
  });
}

/**
 * Os ENFEITES NA BEIRA dos caminhos: pinheirinhos, bicos-de-papagaio, lanternas e presentes, fugindo de colisor,
 * de interação, das bengalas e de toda peça miúda que já está lá (no dia 25, da turma também — por isso vem depois
 * dela).
 */
function enfeitarABeira(w: WorldBuilder, pecas: PecasDoParqueDeNatal, bengalas: readonly THREE.Vector3[]): void {
  if (!pecas.beira) return;
  const longe = (x: number, z: number, folga: number): boolean =>
    !w.colliders.some((c) => {
      if (c.kind === 'circle') return Math.hypot(c.x - x, c.z - z) < c.r + folga;
      const cs = Math.cos(c.rot), sn = Math.sin(c.rot);
      const dx = x - c.x, dz = z - c.z;
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      return Math.abs(lx) < c.hw + folga && Math.abs(lz) < c.hd + folga;
    });
  // as peças miúdas sem colisor (pedra, moita, placa, a turma): a caixa de cada uma, uma vez só
  const caixa = new THREE.Box3(), tam = new THREE.Vector3(), meio = new THREE.Vector3();
  const miudas: Array<{ x: number; z: number; r: number }> = [];
  for (const o of w.root.children) {
    if ((o as THREE.InstancedMesh).isInstancedMesh || o.name === 'bengalas-do-caminho') continue;
    caixa.setFromObject(o);
    if (caixa.isEmpty()) continue;
    caixa.getSize(tam);
    if (tam.y < 0.15 || Math.max(tam.x, tam.z) > 5) continue;
    caixa.getCenter(meio);
    miudas.push({ x: meio.x, z: meio.z, r: Math.max(tam.x, tam.z) / 2 });
  }
  const ocupadoNaBeira = (x: number, z: number): boolean =>
    !longe(x, z, 0.55) ||
    w.interactables.some((it) => Math.hypot(it.x - x, it.z - z) < 1.4) ||
    bengalas.some((b) => Math.hypot(b.x - x, b.z - z) < 1) ||
    miudas.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + 0.45);
  const enfeites = new EnfeitesDaBeira(lugaresNaBeira(pecas.beira, ocupadoNaBeira));
  w.add(enfeites.grupo);
  for (const e of enfeites.lugares) w.blockCircle(e.x, e.z, 0.2);
  w.onUpdate((dt) => enfeites.update(dt));
  w.root.userData.enfeitesDaBeira = enfeites;
}
