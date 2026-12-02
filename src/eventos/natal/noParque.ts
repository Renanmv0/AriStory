import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { fundirComoFundo } from '../../world/fundir';
import { mug } from '../../world/furniture';
import { novaTextura } from '../../world/texturasDeChao';
import { arvoreDeNatalDoParque, RAIO_DO_CANTEIRO } from '../../world/natal/arvoreDoParque';
import { fofo } from '../../world/natal/papaiNoel';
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
import { diaDeNatalNoParque } from '../Natal';
import { montarNeveNoParque, type PecasDaNeve } from './neveNoParque';
import { montarBolinhasDeNeve } from './bolinhasDeNeve';
import { GINA_NO_CAMPINHO, montarGuerraDeNeve, type EstadoDaGuerra } from './guerraDeNeve';
import { EnfeitesDaBeira, lugaresNaBeira, type BeiraDoParque } from '../../world/natal/enfeitesDaBeira';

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

/** a guirlanda e a fita de bengala de UM poste (no referencial do pé dele) */
function enfeiteDoPoste(): THREE.Group {
  const g = new THREE.Group();
  const verde = toon(P.guirlandaDoPoste);
  const coroa = new THREE.Mesh(fofo(new THREE.TorusGeometry(0.2, 0.075, 8, 22), 0.025, 20, 3), verde);
  coroa.rotation.x = Math.PI / 2;
  coroa.position.y = 1.62;
  g.add(coroa);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), toon(i % 2 ? P.bolaDourada : P.bolaVermelha));
    bola.position.set(Math.cos(a) * 0.21, 1.66, Math.sin(a) * 0.21);
    g.add(bola);
  }
  // o laço vermelho na frente da guirlanda (olhando a câmera)
  const fita = toon(P.fitaDeBengala);
  for (const lado of [-1, 1] as const) {
    const volta = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 12), fita);
    volta.position.set(0.17 + lado * 0.06, 1.56, 0.17);
    volta.rotation.set(0, Math.PI / 4, lado * 0.5);
    volta.scale.set(1, 0.7, 0.6);
    g.add(volta);
  }
  // a fita enrolando a coluna, de cima a baixo, como uma bengala
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, a = t * Math.PI * 2 * 5;
    pontos.push(new THREE.Vector3(Math.cos(a) * 0.088, 0.72 + t * 0.78, Math.sin(a) * 0.088));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 160, 0.014, 5, false), fita));
  return g;
}

export function montarNatalNoParque(w: WorldBuilder, pecas: PecasDoParqueDeNatal): void {
  const g0 = w.game;
  if (!diaDeNatalNoParque(g0)) return;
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

  // o Noel, de Papai Noel, ao lado da árvore (na boca da praça, do lado da quadra)
  const NOEL = { x: 3.2, z: 5.2 };
  const noel = por(new Noel(area(NOEL)), NOEL.x, NOEL.z, virarPara(NOEL, camera), false);
  noel.aoSoar = () => g0.som('gluglu');

  // o Flynn e o Rocco, apostando corrida em volta da árvore
  const RAIO_DA_CORRIDA = RAIO_DO_CANTEIRO + 1.15;
  const flynn = por(new Flynn(area(C)), C.x + RAIO_DA_CORRIDA, C.z, 0);
  const rocco = por(new Rocco(area(C)), C.x, C.z + RAIO_DA_CORRIDA, 0);
  flynn.correr(true);
  rocco.correr(true);
  let aF = 0, aR = -1.2, tempo = 0;

  // as irmãs dançando na praça da roda, e o Gatito de jurado
  const IRMAS: Array<[V2, () => CoelhaDaTorcida]> = [
    [{ x: -5.0, z: -15.0 }, () => new Luna(area({ x: -5.0, z: -15.0 }))],
    [{ x: -3.6, z: -15.7 }, () => new Sol(area({ x: -3.6, z: -15.7 }))],
    [{ x: -2.2, z: -15.0 }, () => new Estrella(area({ x: -2.2, z: -15.0 }))],
  ];
  const irmas = IRMAS.map(([p, f]) => por(f(), p.x, p.z, virarPara(p, camera)));
  const GATITO = { x: -6.6, z: -12.9 };
  const gatito = por(new Gatito(area(GATITO)), GATITO.x, GATITO.z, virarPara(GATITO, { x: -3.6, z: -15.4 }));

  // a Valentina posando e o Pietro fotografando
  const VALENTINA = { x: -6.4, z: 12.4 }, PIETRO = { x: -4.9, z: 13.5 };
  const valentina = por(new Valentina(area(VALENTINA)), VALENTINA.x, VALENTINA.z, virarPara(VALENTINA, camera));
  const pietro = por(new Pavao(area(PIETRO)), PIETRO.x, PIETRO.z, virarPara(PIETRO, VALENTINA));

  // a Tia Liz servindo chocolate quente na mesa de piquenique
  const mesa = pecas.mesaDePiquenique;
  const caixa = new THREE.Box3().setFromObject(mesa);
  const tampo = caixa.max.y;
  const LIZ = { x: pecas.piquenique.x + 1.45, z: pecas.piquenique.z - 0.75 };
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
  const GINA = GINA_NO_CAMPINHO, JOSEFINA = { x: -7.6, z: -12.2 }, CAPY = { x: -6.8, z: 15.4 }, WALTER = { x: 4.6, z: 15.2 };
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
  let proximaDanca = 0.5, proximoGatito = 3, proximaPose = 1, proximoLeque = 2, proximaLiz = 2.5;
  let leque = false;
  /** a guerra de neve no campinho: enquanto ela dura, a turma está na arquibancada e ninguém brinca do jeito de sempre */
  const guerra: EstadoDaGuerra = { ativa: false };
  w.onUpdate((dt) => {
    for (const b of vivos) b.update(dt);
    if (guerra.ativa) return;
    tempo += dt;
    // a corrida: cada um no seu ritmo, que vai e vem — um passa o outro de tempos em tempos
    const vel = 2.3 / RAIO_DA_CORRIDA;
    aF += dt * vel * (1 + 0.12 * Math.sin(tempo * 0.31));
    aR += dt * vel * (1 + 0.12 * Math.sin(tempo * 0.31 + Math.PI));
    flynn.seguir(C.x + Math.cos(aF + 0.5) * RAIO_DA_CORRIDA, C.z + Math.sin(aF + 0.5) * RAIO_DA_CORRIDA, 2.6);
    rocco.seguir(C.x + Math.cos(aR + 0.5) * RAIO_DA_CORRIDA, C.z + Math.sin(aR + 0.5) * RAIO_DA_CORRIDA, 2.6);
    // a dança das irmãs (a coreografia da festa da torcida, 10,8 s) e o jurado
    proximaDanca -= dt;
    if (proximaDanca <= 0) {
      proximaDanca = 13;
      irmas.forEach((c) => c.dancarAFesta());
    }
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
      },
    });
    // na guerra de neve a turma está no campinho e na arquibancada: a conversa solta espera
    w.onUpdate(() => { const q2 = onde(); it.moveTo(q2.x, q2.z); it.enabled = !guerra.ativa; });
    return it;
  };
  const de = (b: Bicho, dx = 0.6, dz = 0.6) => (): V2 => ({ x: b.group.position.x + dx, z: b.group.position.z + dz });

  conversaCom('noel', 'Feliz Natal, Papai Noel!', '🎅', de(noel), (g) => [
    ['Noel', 'Ho, ho, ho! O Papai Noel do bar de sucos tirou o dia de folga… mas não tirou o gorro.'],
    [g.companionName(), 'Nem a barba!'],
  ], () => noel.receberCarinho());
  conversaCom('corrida', 'Torcer na corrida', '🏃', () => ({ x: C.x + 3.6, z: C.z + 2.6 }), () => [
    ['Flynn', 'Volta número quarenta! O Rocco jura que tá na frente, mas eu tô uma volta inteira na frente dele.'],
    ['Rocco', 'Uma volta na frente? Você tá contando a volta que tropeçou no presente!'],
  ], () => { flynn.acenar(1.4); });
  conversaCom('irmas', 'Ver a dança das irmãs', '💃', () => ({ x: -3.6, z: -13.6 }), () => [
    ['Luna', 'É a coreografia de Natal! A Sol inventou o passo do floco de neve.'],
    ['Sol', 'E a Estrella inventou o de não escorregar na neve!'],
    ['Estrella', '…Feliz Natal.'],
  ], () => { proximaDanca = 0; });
  conversaCom('gatito', 'Feliz Natal, Gatito!', '📖', de(gatito, 0.7, 0.5), () => [
    ['Gatito', 'Six, seven! Elas me pediram para ser o jurado. Nota dez para as três: é Natal.'],
    [A, 'Jurado mais justo do Villa-Lobos.'],
  ], () => gatito.sixSeven());
  conversaCom('fotos', 'Ver a sessão de fotos', '📸', () => ({ x: (VALENTINA.x + PIETRO.x) / 2 + 0.5, z: (VALENTINA.z + PIETRO.z) / 2 + 0.6 }), () => [
    ['Valentina', 'Gorro de veludo e cachecol listrado: é o editorial de Natal da revista dos Gatitos.'],
    ['Pietro', 'Mais um sorriso, senhorita. A árvore no fundo, por favor.'],
  ], () => valentina.posar(3));
  conversaCom('tia-liz', 'Tomar chocolate quente', '☕', de(liz, 0.5, 0.7), (g) => [
    ['Tia Liz', '¡Feliz Navidad, mis niños! Chocolate quente com canela, do jeito da minha avó. Peguem uma caneca!'],
    [g.playerName(), 'Tá quentinho e com gosto de Natal. Obrigado, Tia Liz!'],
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
  conversaCom('walter', 'Pegar um biscoito do Walter', '🍪', de(walter), () => [
    ['Walter', 'Biscoito de gengibre recém-saído! Um pra cada um… e um de patinha pro garçom.'],
    [A, 'Hmm, de canela! Feliz Natal, Walter.'],
  ], () => walter.receberCarinho());

  // ------------------------------------------------- a árvore: chegar perto, olhar até a estrela, e a memória
  const MEMORIA = 'natal-2026-arvore-do-parque';
  w.interact({
    id: 'natal:dia:arvore', x: C.x + 2.2, z: C.z + 2.4, radius: 1.6, label: 'Olhar a árvore de Natal', icon: '🎄',
    highlight: arvore.group,
    onInteract: async (g) => {
      g.lockPlayer(true);
      const estrela = arvore.estrela.getWorldPosition(new THREE.Vector3());
      const pe = new THREE.Vector3(C.x, 1.4, C.z);
      const de0 = new THREE.Vector3(C.x + 5.2, 1.5, C.z + 5.2);
      try {
        // a câmera sobe dos presentes até a estrela
        let k = 0;
        await new Promise<void>((pronto) => {
          const passo = (dt: number): void => {
            if (k >= 1) return;
            k = Math.min(1, k + dt / 3.2);
            const s = THREE.MathUtils.smoothstep(k, 0, 1);
            g.setCameraOmbro(de0.clone().add(new THREE.Vector3(0, s * 1.6, 0)), pe.clone().lerp(estrela, s), 55);
            if (k >= 1) pronto();
          };
          w.onUpdate(passo);
        });
        await conversa(g, [
          [A, 'Olha o tamanho dela! Dá pra ver a estrela lá do portão.'],
          [R, 'E a turma inteira aqui embaixo. Feliz Natal, bebito.'],
        ]);
        if (!g.flag(MEMORIA)) {
          g.setFlag(MEMORIA);
          g.unlock({
            id: MEMORIA, title: 'Natal no Villa-Lobos', place: 'Parque Villa Lobos', icon: '🎄',
            note: 'No dia de Natal o parque amanheceu enfeitado, com uma árvore enorme no meio do cruzamento e a turma inteira espalhada brincando: corrida em volta da árvore, dança na praça da roda e chocolate quente na mesa de piquenique.',
          });
        }
      } finally {
        g.setCameraOmbro(null);
        g.lockPlayer(false);
      }
    },
  });

  // ------------------------------------------------- os enfeites na beira dos caminhos (depois da turma: eles fogem de quem está lá)
  if (pecas.beira) {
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

  // ------------------------------------------------- a neve (depois de tudo pronto: a camada acha o chão de cada um)
  montarNeveNoParque(w, { agua: pecas.agua, doParque, limpas: [pecas.mesaDePiquenique] });

  // ------------------------------------------------- as bolinhas de neve: pegar em qualquer lugar de neve e jogar
  const beira = pecas.beira, agua = pecas.agua;
  montarBolinhasDeNeve(w, {
    // neve é o que não é caminho varrido (nem a praça de pedrinha, a calçada da loja e a rua), nem água
    naNeve: (x, z) => !!beira && beira.caminho(x, z) > 0.45 && beira.livre(x, z) && !(agua?.fundura && agua.fundura(x, z) > -0.15),
    turma: [...new Set([...vivos, ...turmaNaCena(w.root).values()])],
    suspensa: () => guerra.ativa,
  });

  // ------------------------------------------------- a guerra de neve no campinho (NATAL.md §5.3)
  montarGuerraDeNeve(w, {
    gina, flynn, rocco, coelhas: irmas, noel, gatito, valentina, pietro, liz, josefina, capy, walter, deServico,
  }, guerra);
}
