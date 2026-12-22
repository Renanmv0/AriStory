import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundirComoFundo } from '../../world/fundir';
import { jaNevou } from '../Natal';
import { montarNeve, type NeveDoParque } from './neveNoParque';
import { enfeiteDoPoste } from '../../world/natal/enfeiteDoPoste';
import { guardaSolDeInverno } from '../../world/natal/guardaSolDeInverno';
import { VaporDaPiscina } from '../../world/natal/vaporDaPiscina';
import { Pisca } from '../../world/natal/cercaDeNatal';
import { fioDePisca } from '../../world/natal/piscaDeFora';
import { arvoreDeNatalDoParque, RAIO_DO_CANTEIRO } from '../../world/natal/arvoreDoParque';
import { anoitecerLaFora } from './noiteLaFora';
import { EnfeitesDaBeira, type EnfeiteNaBeira, type TipoDeEnfeite } from '../../world/natal/enfeitesDaBeira';
import { bengalaGigante, lampiaoDaCeia, renaDeLuz } from '../../world/natal/enfeitesDaCeia';
import { bonecoDeNeve } from '../../world/pracaDeGelo';
import { fofo } from '../../world/natal/papaiNoel';

/*
 * O CLUBE NO NATAL (`docs/NATAL.md` §1.7; pedido do Renan, 2026-12-04: "tem
 * uma hora que vamos ao clube dar presente da Josefina, mas o clube não está
 * enfeitado para o Natal nem com neve, façam com que o clube fique lindo para
 * o Natal"). Uma CAMADA do clube, como a neve do parque: desde a primeira neve
 * (`jaNevou`), e nada sem o `?natal`.
 *
 *  - a NEVE: o mesmo chão fofo, a neve em cima das coisas, os flocos e o céu
 *    de inverno do parque (`montarNeve`); o piso de placas da piscina fica
 *    polvilhado (varrido), e o que se usa (a piscina, as espreguiçadeiras, as
 *    mesas) fica limpo;
 *  - a PISCINA AQUECIDA (a escolha do Renan): a água de sempre, de nadar, com
 *    o vapor subindo (`world/natal/vaporDaPiscina.ts`) — e a dupla anda de
 *    roupa pelo clube e fica de banho só dentro d'água (`scenes/clube.ts`);
 *  - a ÁRVORE GRANDE (a mesma do Villa Lobos) no gramado do lado do
 *    bebedouro, com as bengalas gigantes em volta e os presentes no pé;
 *  - o PISCA-PISCA nos prédios: o beiral do Mania, a guarita da Gina, a
 *    platibanda do vestiário, a cobertura da barraca de sucos e o muro da rua
 *    (com uma guirlanda em cada pilastra do portão — arco em cima do vão, não:
 *    ele cortaria a cabeça de quem passa, ver o `portaoDoClube`);
 *  - os POSTES de guirlanda e fita de bengala (os mesmos do parque);
 *  - os GUARDA-SÓIS fechados, com neve e o pisca enrolado;
 *  - o GRAMADO DE INVERNO: bonecos de neve, as renas de luz, os lampiões e os
 *    pinheirinhos, bicos-de-papagaio, lanternas e presentes ao longo da sebe e
 *    do muro — sempre fora do caminho e longe de onde se conversa.
 *
 * ONDE A ÁRVORE FICA: a câmera de sempre vem de `+X/+Z`, e uma peça de altura
 * `h` esconde ~1,5·h de chão na diagonal `−X/−Z`. Em `(18; 7,5)` o que fica
 * atrás dela é o deque de descanso, de lado — a espreguiçadeira e a borda da
 * piscina ficam fora da sombra (medido: `scripts/natalClube.mjs`).
 */

/** a árvore grande do clube */
export const ARVORE_DO_CLUBE = { x: 18, z: 7.5 };
/** a árvore do clube é a do parque um pouco menor */
const ESCALA_DA_ARVORE = 0.82;

export interface PecasDoClubeDeNatal {
  /** o que os presentes de Natal já puseram no mundo (não ganha neve em cima: já veio pronto) */
  doNatal: ReadonlySet<THREE.Object3D>;
  /** o que se usa e fica limpo (a piscina, as espreguiçadeiras, as mesas) */
  limpas: THREE.Object3D[];
  /** os prédios com gente e coisa debaixo do telhado: só o alto neva */
  soOAlto: Array<THREE.Object3D | { peca: THREE.Object3D; acima: number }>;
  /** a piscina: o vapor sai da água */
  piscina: { x: number; z: number; largura: number; profundidade: number; agua: number };
  /** os guarda-sóis abertos da beira da piscina (com a cor da lona): no inverno, fechados */
  guardaSois: Array<{ peca: THREE.Object3D; cor: number }>;
  /** a guarita: o meio da frente do beiral (no mundo), a meia largura dele e a altura */
  guarita: { x: number; z: number; meia: number; y: number };
  /** o muro da rua (em `x`), os dois trechos (de `z` a `z`) e as pilastras do portão (o `z` de cada uma e a face de dentro) */
  muro: { x: number; trechos: Array<[number, number]>; pilastras: number[]; faceDasPilastras: number };
}

/** o piso de placas da beira da piscina (a cor dele no `clube.ts`) */
const PISO_DA_PISCINA = 0xe4e0d6;

export function montarNatalNoClube(w: WorldBuilder, pecas: PecasDoClubeDeNatal): NeveDoParque | null {
  const g = w.game;
  if (!jaNevou(g)) return null;
  // o clube de sempre, antes de o Natal pôr qualquer coisa: é nele que a neve cai em cima
  const doClube = w.root.children.filter((o) => !pecas.doNatal.has(o));
  // o que se desenha uma vez e não mexe, por pedaço do mapa (o que está fora da tela não é desenhado)
  const fundo = { frente: new THREE.Group(), piscina: new THREE.Group() };
  const fios: THREE.BufferGeometry[] = [];
  const luzes: THREE.Vector3[] = [];
  const noMundo = (geo: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry => geo.applyMatrix4(m);

  // ------------------------------------------------- a piscina aquecida
  const P0 = pecas.piscina;
  const vapor = new VaporDaPiscina(P0.largura, P0.profundidade);
  vapor.malha.position.set(P0.x, P0.agua, P0.z);
  w.root.add(vapor.malha);
  w.onUpdate((dt) => vapor.update(dt));

  // ------------------------------------------------- o pisca-pisca dos prédios
  const pendurar = (pregos: THREE.Vector3[], caida = 0.16): void => {
    const f = fioDePisca(pregos, { caida });
    fios.push(f.fio);
    luzes.push(...f.luzes);
  };
  /** os pregos de `de` a `ate`, um a cada `passo` metros, na altura `y` */
  const linha = (de: THREE.Vector3, ate: THREE.Vector3, passo = 1.3): THREE.Vector3[] => {
    const n = Math.max(1, Math.round(de.distanceTo(ate) / passo));
    return Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3().lerpVectors(de, ate, i / n));
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // o beiral da frente do Mania (a testeira em 4,8, 60 cm na frente da fachada)
  pendurar(linha(V(-23.7, 4.78, -9.84), V(-10.3, 4.78, -9.84), 1.5), 0.2);
  // a guarita da Gina, no beiral da frente
  {
    const { x, z, meia, y } = pecas.guarita;
    pendurar(linha(V(x - meia, y, z), V(x + meia, y, z), 1.0), 0.12);
  }
  // a platibanda da frente do vestiário
  pendurar(linha(V(10.6, 3.83, -15.28), V(19.4, 3.83, -15.28), 1.4), 0.18);
  // a cobertura da barraca de sucos (a frente dela, girada com a barraca)
  {
    const bar = new THREE.Matrix4().makeRotationY(0.35).setPosition(-12.5, 0, 7.2);
    pendurar(linha(V(-1.28, 1.9, 0.74), V(1.28, 1.9, 0.74), 0.85).map((p) => p.applyMatrix4(bar)), 0.1);
  }
  // o muro da rua, pela face de dentro (a que a câmera vê), e uma guirlanda em cada pilastra do portão
  {
    const { x, trechos, pilastras, faceDasPilastras } = pecas.muro;
    for (const [z0, z1] of trechos) pendurar(linha(V(x + 0.33, 1.46, z0), V(x + 0.33, 1.46, z1), 2.0), 0.13);
    const verde = toon(P.guirlandaDoPoste);
    for (const z of pilastras) {
      const coroa = new THREE.Mesh(fofo(new THREE.TorusGeometry(0.3, 0.1, 8, 26), 0.03, 24, 3), verde);
      coroa.position.set(faceDasPilastras + 0.06, 2.35, z);
      coroa.rotation.y = Math.PI / 2;
      fundo.frente.add(coroa);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bola = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), toon(i % 2 ? P.bolaDourada : P.bolaVermelha));
        bola.position.set(faceDasPilastras + 0.15, 2.35 + Math.sin(a) * 0.31, z + Math.cos(a) * 0.31);
        fundo.frente.add(bola);
      }
      for (const lado of [-1, 1] as const) {
        const volta = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.026, 6, 12), toon(P.fitaDeBengala));
        volta.position.set(faceDasPilastras + 0.14, 2.06, z + lado * 0.08);
        volta.rotation.set(0, Math.PI / 2, lado * 0.5);
        volta.scale.set(1, 0.7, 0.6);
        fundo.frente.add(volta);
      }
    }
  }

  // ------------------------------------------------- os postes enfeitados
  for (const p of w.root.children.filter((o) => o.userData?.peca === 'poste')) {
    const e = enfeiteDoPoste();
    e.position.copy(p.position);
    e.rotation.y = p.rotation.y;
    fundo.frente.add(e);
  }

  // ------------------------------------------------- os guarda-sóis fechados
  for (const { peca, cor } of pecas.guardaSois) {
    peca.visible = false;
    const gs = guardaSolDeInverno(cor);
    gs.group.position.copy(peca.position);
    gs.group.rotation.y = peca.rotation.y;
    fundo.piscina.add(gs.group);
    gs.group.updateMatrix();
    fios.push(noMundo(gs.pisca.fio, gs.group.matrix));
    for (const l of gs.pisca.luzes) luzes.push(l.applyMatrix4(gs.group.matrix));
  }

  // ------------------------------------------------- a árvore grande, com as bengalas em volta
  const A0 = ARVORE_DO_CLUBE;
  const arvore = arvoreDeNatalDoParque();
  // um pouco menor que a do parque: o gramado do clube é mais estreito, e a sombra dela não pode engolir o deque
  arvore.group.position.set(A0.x, 0, A0.z);
  arvore.group.scale.setScalar(ESCALA_DA_ARVORE);
  w.add(arvore.group);
  const RAIO = RAIO_DO_CANTEIRO * ESCALA_DA_ARVORE;
  w.blockCircle(A0.x, A0.z, RAIO + 0.08);
  w.onUpdate((dt) => arvore.update(dt));
  /** o lugar está livre: fora dos colisores (com folga), longe das interações e dentro da área de andar */
  const longe = (x: number, z: number, folga: number): boolean =>
    !w.colliders.some((c) => {
      if (c.kind === 'circle') return Math.hypot(c.x - x, c.z - z) < c.r + folga;
      const cs = Math.cos(c.rot), sn = Math.sin(c.rot);
      const dx = x - c.x, dz = z - c.z;
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      return Math.abs(lx) < c.hw + folga && Math.abs(lz) < c.hd + folga;
    });
  const livre = (x: number, z: number, folga = 0.5): boolean =>
    longe(x, z, folga) && w.interactables.every((it) => Math.hypot(it.x - x, it.z - z) >= 1.4);
  const fincar = (peca: THREE.Object3D, x: number, z: number, giro: number, raio: number, grupo: THREE.Group, folga = 0.5): boolean => {
    if (!livre(x, z, folga)) return false;
    peca.position.set(x, 0, z);
    peca.rotation.y = giro;
    grupo.add(peca);
    w.blockCircle(x, z, raio);
    return true;
  };
  const gramado = { arvore: new THREE.Group(), sul: new THREE.Group(), fundo: new THREE.Group() };
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const r = RAIO + 0.7;
    // o gancho para fora da árvore (a bengala nasce com ele para +X)
    fincar(bengalaGigante(1.9), A0.x + Math.cos(a) * r, A0.z + Math.sin(a) * r, -a, 0.15, gramado.arvore, 0.2);
  }

  // ------------------------------------------------- o gramado de inverno
  // os bonecos de neve: um do lado da árvore, um perto das mesas de piquenique e um na entrada
  for (const [x, z, giro] of [[22.2, 4.2, -0.5], [16.4, -11.4, 0.6], [-21.4, 15.2, 0.9]] as const) {
    fincar(bonecoDeNeve(0.85), x, z, giro, 0.45, x > 0 && z > 0 ? gramado.arvore : z > 0 ? gramado.sul : gramado.fundo, 0.6);
  }
  // as renas de luz, pastando no gramado da frente
  for (const [x, z, giro, pastando] of [[-6.2, 16.4, 0.5, true], [-4.3, 17.2, 0.2, false], [-2.5, 16.1, 0.8, true]] as const) {
    fincar(renaDeLuz(pastando), x, z, giro, 0.4, gramado.sul, 0.4);
  }
  // os lampiões, na faixa da frente, entre os postes
  for (const x of [-15.5, 1.5, 9]) fincar(lampiaoDaCeia(), x, 17.6, Math.PI, 0.18, gramado.sul, 0.4);
  for (const grupo of Object.values(gramado)) if (grupo.children.length) w.add(fundirComoFundo(grupo));

  // os enfeites miúdos ao longo da sebe da frente, do muro e em volta da árvore (num lote só)
  const lugares: EnfeiteNaBeira[] = [];
  const tipos: TipoDeEnfeite[] = ['pinheirinho', 'poinsetia', 'lanterna', 'pinheirinho', 'presente', 'poinsetia'];
  let k = 0;
  const miudo = (x: number, z: number, giro: number, tipo?: TipoDeEnfeite): void => {
    if (!livre(x, z, 0.55) || lugares.some((l) => Math.hypot(l.x - x, l.z - z) < 1)) return;
    lugares.push({ x, z, giro, tipo: tipo ?? tipos[k++ % tipos.length] });
  };
  for (let x = -22; x <= 30; x += 3.3) miudo(x, 18.6, Math.PI);
  for (let z = 13; z <= 18; z += 2.6) miudo(-23.9, z, Math.PI / 2);
  // os presentes e os bicos-de-papagaio no pé da árvore, do lado da câmera
  // (rente ao canteiro, dentro da folga do colisor dela: só não podem cair em cima de uma bengala)
  for (let i = 0; i < 5; i++) {
    const a = 0.2 + i * 0.3;
    const r = RAIO + 0.3;
    const x = A0.x + Math.cos(a) * r, z = A0.z + Math.sin(a) * r;
    const d = (((a - Math.PI / 4) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
    if (Math.min(d, Math.PI / 2 - d) < 0.16) continue;
    lugares.push({ x, z, giro: Math.atan2(Math.cos(a), Math.sin(a)), tipo: i % 2 ? 'poinsetia' : 'presente' });
  }
  const enfeites = new EnfeitesDaBeira(lugares);
  enfeites.grupo.name = 'enfeites-do-clube';
  w.add(enfeites.grupo);
  for (const e of lugares) w.blockCircle(e.x, e.z, 0.2);
  w.onUpdate((dt) => enfeites.update(dt));

  for (const grupo of Object.values(fundo)) if (grupo.children.length) w.add(fundirComoFundo(grupo));

  // ------------------------------------------------- o pisca-pisca: um fio e um lote de lâmpadas para o clube inteiro
  if (fios.length) {
    const geo = mergeGeometries(fios)!;
    fios.forEach((f) => f.dispose());
    const fio = new THREE.Mesh(geo, toon(P.fioDoPiscaDeFora));
    fio.name = 'fio-do-pisca-do-clube';
    fio.castShadow = false;
    w.root.add(fio);
    const pisca = new Pisca(luzes, 'pisca-do-clube', 0.045, 0.3);
    w.root.add(pisca.lampadas, pisca.halos);
    w.onUpdate((dt) => pisca.update(dt));
    w.aoDesmontar(() => {
      geo.dispose();
      pisca.dispose();
    });
  }

  // ------------------------------------------------- a neve (depois de tudo pronto)
  const neve = montarNeve(w, {
    doCenario: doClube,
    limpas: pecas.limpas,
    soOAlto: [...pecas.soOAlto, 'arquibancada'],
    // o piso da piscina varrido (a neve em montinhos nas juntas), e a grama, neve fofa
    trocasExtras: [[PISO_DA_PISCINA, { jeito: 'polvilho', cor: P.neveDoChao, quanto: 0.22 }]],
  });
  // nas duas noites de Natal o clube também está de noite
  anoitecerLaFora(w, { arvore: A0 });
  w.aoDesmontar(() => vapor.dispose());
  w.root.userData.natalNoClube = { vapor, neve, arvore, enfeites, luzes: luzes.length, guardaSois: pecas.guardaSois.map((gs) => gs.peca) };
  return neve;
}
