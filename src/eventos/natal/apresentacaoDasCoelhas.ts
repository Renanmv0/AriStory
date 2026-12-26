import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { SomNome } from '../../audio/efeitos';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import type { Gatito } from '../../entities/bichos/Gatito';
import type { Noel } from '../../entities/bichos/Noel';
import { ARI, RENAN } from '../../characters/cast';
import { fundir } from '../../world/fundir';
import { TabladoDasCoelhas } from '../../world/natal/tabladoDasCoelhas';
import type { EstadoDaGuerra } from './guerraDeNeve';
import { falouNoDia } from '../Natal';
import { KIT_ESTRELA_DA_PONTA } from '../../world/itens';
import {
  FIM_DA_COREOGRAFIA, LUGAR_NO_TABLADO, MARCOS_DAS_COELHAS, PAPEIS, PARTES, TABLADO,
  VOLTA_DO_ENSAIO, poseDaCoelha, poseDoNoel, poseNoEnsaio, type Papel, type PoseDeCoelhaNaDanca,
} from './coreografiaDasCoelhas';

/*
 * A APRESENTAÇÃO DAS COELHINHAS no dia de Natal (docs/NATAL.md §5.15, pedido do Renan, 2026-12-18): o tablado na
 * praça da roda gigante, onde era o canteiro; o dia inteiro as três ENSAIAM em cima dele (um pedaço da coreografia, em
 * volta), e no "Ver a dança das irmãs" a dupla senta na plateia — com o Gatito do lado e o Noel, que vem do bar —, e
 * elas dançam a coreografia inteira (`coreografiaDasCoelhas.ts`, a conta do relógio), com a câmera passeando: de
 * frente, rente ao chão, de cima no floco, de perto em cada destaque, de costas para elas no chamado. No fim, o número
 * do Noel: o trenó, a árvore, a pirueta… e o tombo.
 *
 * O RELÓGIO É UM SÓ, e anda ANTES de os bichos se mexerem no quadro (`antesDoQuadro`, chamado pela cena antes do
 * `update` da turma): a pose que cada um veste (`danca`) e o lugar do grupo são do mesmo instante.
 *
 * O ENSAIO EMPRESTA as três, e devolve sem brigar: ele só manda nelas quando estão no lugar, paradas e sem ordem de
 * ninguém (`temMissao`, a festa, a torcida, a guerra). Se outra cena levar uma delas (o show do Jean-Luc, o curling, a
 * guerra de neve, a foto), o ensaio larga na hora; quando ela volta ao lugar, ele pega de novo no começo da volta.
 */

/** onde fica o meio do tablado no parque (o giro é 0: a frente para `+Z`) */
export const TABLADO_NO_PARQUE = { x: -4.6, z: -14.7 } as const;
const CX = TABLADO_NO_PARQUE.x, CZ = TABLADO_NO_PARQUE.z;
const H = TABLADO.altura, HX = TABLADO.largura / 2, HZ = TABLADO.fundo / 2;
/** de onde se vê: a dupla, o Gatito e o Noel (no referencial do tablado: `+Z` é a plateia) */
const PLATEIA = { eu: { x: -0.35, z: 2.78 }, par: { x: 0.5, z: 2.82 }, gatito: { x: -1.6, z: 2.5 } } as const;
/** o ponto do "Ver a dança das irmãs", na frente do tablado */
export const PONTO_DAS_IRMAS = { x: CX + 0.5, z: CZ + 2.6 } as const;
export const MEMORIA_DAS_COELHAS = 'natal-2026-coreografia-das-coelhas';
/** o kit ESTRELA DA PONTA, o prêmio da primeira apresentação vista (a escolha do Renan, 2026-12-18) */
export const KIT_DAS_COELHAS = 'natal:2026:kit-estrela-da-ponta';
/** o teste acelera o show por aqui */
export const ritmoDasCoelhas = { vezes: 1 };

export interface ElencoDasCoelhas {
  irmas: Readonly<Record<Papel, CoelhaDaTorcida>>;
  gatito: Gatito;
  noel: Noel;
  deServico: Set<Bicho>;
  /** a guerra de neve (e quem mais ocupa a turma): o ensaio larga, e o show não começa */
  ocupado: EstadoDaGuerra;
  /** a tomada da isométrica (`zoomDaConversa`), para a câmera do show nascer nela e voltar para ela */
  tomadaDaIsometrica: (g: GameAPI) => { de: THREE.Vector3; para: THREE.Vector3 };
}

export interface ApresentacaoDasCoelhas {
  /** a cena chama ANTES do `update` da turma, a cada quadro */
  antesDoQuadro(dt: number): void;
  tocando(): boolean;
  /** o tablado (a neve fica limpa em cima dele) */
  tablado: THREE.Object3D;
}

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** um ponto do tablado, no mundo */
const pc = (x: number, y: number, z: number): THREE.Vector3 => V(CX + x, y, CZ + z);
const suave = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
const dentroDoTablado = (x: number, z: number): boolean => Math.abs(x - CX) < HX - 0.02 && Math.abs(z - CZ) < HZ - 0.02;

export function montarApresentacaoDasCoelhas(w: WorldBuilder, elenco: ElencoDasCoelhas): ApresentacaoDasCoelhas {
  const g0 = w.game;
  const A = ARI.name, R = RENAN.name;
  const { irmas, gatito, noel } = elenco;

  // ------------------------------------------------- o tablado
  const tablado = new TabladoDasCoelhas();
  tablado.group.position.set(CX, 0, CZ);
  w.add(fundir(tablado.group));
  w.blockBox(CX, CZ, HX + 0.05, HZ + 0.05);
  // a escadinha e a ribalta na frente (os lampiõezinhos no chão)
  w.blockBox(CX + 1.45, CZ + HZ + 0.36, 0.43, 0.29);
  w.blockBox(CX - 0.45, CZ + HZ + 0.32, 1.45, 0.12);
  w.onUpdate((dt) => tablado.update(dt));

  // ------------------------------------------------- o ensaio de sempre
  interface Controle { manda: boolean; ultimo: THREE.Vector3 }
  const controle: Record<Papel, Controle> = Object.fromEntries(PAPEIS.map((p) => [p, { manda: false, ultimo: V(0, -99, 0) }])) as Record<Papel, Controle>;
  let tEnsaio = 0;
  const casa = (p: Papel): THREE.Vector3 => pc(LUGAR_NO_TABLADO[p].x, H, LUGAR_NO_TABLADO[p].z);
  const vestir = (c: CoelhaDaTorcida, pose: PoseDeCoelhaNaDanca, ultimo?: THREE.Vector3): void => {
    c.group.position.set(CX + pose.x, H + pose.y, CZ + pose.z);
    c.group.rotation.y = pose.giro;
    c.danca = pose;
    ultimo?.copy(c.group.position);
  };
  const ocupada = (c: CoelhaDaTorcida): boolean =>
    c.temMissao || c.estaNaFesta || c.estaTorcendo || c.estaSaltando || c.estaFazendoEstrelinha || c.estaTimida || !c.group.visible;
  const largar = (p: Papel): void => {
    controle[p].manda = false;
    irmas[p].danca = null;
  };

  // ------------------------------------------------- o show: o relógio, a câmera, os sons
  let tocando = false, C = 0, ate = 0, rodando = false, parada: number | null = null;
  let pronto: (() => void) | null = null;
  let plano = '';
  let isoDeInicio: Plano | null = null;
  interface Plano { nome: string; de: THREE.Vector3; para: THREE.Vector3; fov: number; rolar?: number }
  /**
   * cada tomada: [quando começa, o plano, quanto tempo leva deslizando da anterior]. As que passam da plateia para a
   * frente dela (ou ao contrário) CORTAM (0): deslizando, a câmera atravessava a cabeça dos dois.
   */
  type Tomada = [number, (C: number) => Plano, number];
  const fixo = (nome: string, de: THREE.Vector3, para: THREE.Vector3, fov: number, rolar = 0) => (): Plano => ({ nome, de, para, fov, rolar });
  const naCoelha = (p: Papel, C: number, y: number): THREE.Vector3 => { const q = poseDaCoelha(p, C); return pc(q.x, y, q.z); };
  const noNoel = (C: number, y: number): THREE.Vector3 => { const q = poseDoNoel(C); return pc(q.x, y, q.z); };
  const M = MARCOS_DAS_COELHAS;
  const TOMADAS: Tomada[] = [
    // a abertura: da isométrica, deslizando até o tablado inteiro por cima dos ombros dos dois, e entrando devagar
    [0, (C) => ({ nome: 'abertura', de: pc(0.15, 3.05 - 0.12 * C, 6.4 - 0.45 * C), para: pc(0, 0.85, -0.35), fov: 50 }), 0],
    // acordando: rente ao chão, entre a ribalta e a plateia
    [PARTES.dorme + 1.35, (C) => ({ nome: 'acordam', de: pc(0, 0.42, 2.3 - 0.06 * (C - PARTES.dorme)), para: pc(0, 0.72, -0.35), fov: 56 }), 0],
    // os sinos: a câmera andando de lado com o passo
    [PARTES.sinos, (C) => ({ nome: 'sinos', de: pc(-1.5 + 0.38 * (C - PARTES.sinos), 1.0, 2.3), para: pc(-0.55 + 0.3 * (C - PARTES.sinos), 0.75, -0.35), fov: 50 }), 0.9],
    // a onda: de cima, para os braços em roda se lerem
    [PARTES.onda, (C) => ({ nome: 'onda', de: pc(1.9 - 0.15 * (C - PARTES.onda), 4.3, 4.6), para: pc(0, 0.45, -0.25), fov: 44 }), 0],
    // a troca: baixo, de lado
    [PARTES.troca, (C) => ({ nome: 'troca', de: pc(-3.2 + 0.25 * (C - PARTES.troca), 0.75, 2.3), para: pc(0.2, 0.62, -0.25), fov: 50 }), 0],
    // o floco: quase de cima, girando devagar junto com a roda
    [PARTES.floco - 0.2, (C) => {
      const a = -0.5 + (C - PARTES.floco) * 0.33;
      return { nome: 'floco', de: pc(Math.sin(a) * 1.3, 5.4, -0.2 + Math.cos(a) * 1.3 + 0.6), para: pc(0, 0, -0.2), fov: 50 };
    }, 1.1],
    // os destaques: a fila de frente, e depois de perto cada uma
    [PARTES.rumoAosDestaques, fixo('destaques', pc(0, 0.95, 2.3), pc(0, 0.7, 0), 60), 0.9],
    [M.saltoDaSol - 0.65, () => ({ nome: 'salto-da-sol', de: pc(-0.45, 0.55, 2.3), para: pc(-1.45, 0.95, 0), fov: 50 }), 0.45],
    [M.piruetaDaLuna - 0.55, () => ({ nome: 'pirueta-da-luna', de: pc(0.55, 0.9, 2.45), para: pc(-0.1, 0.72, 0.45), fov: 42 }), 0.45],
    [M.estrelinha - 0.75, (C) => ({ nome: 'estrelinha', de: pc(1.05, 0.7, 2.6), para: naCoelha('estrella', C, 0.75), fov: 50 }), 0.45],
    // os chutes: rente ao chão, a fila inteira
    [PARTES.rumoAosChutes + 0.3, fixo('chutes', pc(0, 0.72, 2.3), pc(0, 0.82, 0.35), 60), 0.7],
    // o chamado: o contraplano, de trás delas, olhando a plateia — o Noel lá
    [PARTES.chamado - 0.05, fixo('chamado', pc(-0.25, 1.45, -0.95), pc(1.9, 0.85, 2.6), 54), 0],
    // o Noel correndo até o tablado e subindo: do mesmo lado do contraplano, a câmera vira com ele (o rosto dele)
    [30.75, (C) => ({ nome: 'noel-sobe', de: pc(-0.1, 1.5, -1.05), para: noNoel(Math.min(C, 32.6), 0.6), fov: 50 }), 0.6],
    // o trenó: aberto, e depois rente acompanhando
    [PARTES.treno - 0.2, fixo('treno', pc(0.2, 3.2, 5.3), pc(0, 0.55, -0.1), 48), 0.8],
    [34.6, (C) => { const a = (C - 34.6) * 0.22; return { nome: 'treno-perto', de: pc(-2.4 + a, 0.5, 2.3), para: pc(0, 0.7, -0.1), fov: 54 }; }, 0],
    // a árvore: de frente, e de baixo para a estrela
    [PARTES.arvore, fixo('arvore', pc(0, 1.0, 2.55), pc(0, 0.95, -0.35), 48), 0.8],
    [M.estrela - 0.55, fixo('estrela', pc(0.25, 0.32, 2.0), pc(0, 1.55, -0.35), 56), 0.45],
    // a pirueta do Noel, de perto; tonto com a câmera torta; o tombo
    [PARTES.pirueta - 0.1, fixo('pirueta-do-noel', pc(0.45, 0.85, 1.75), pc(0, 0.72, -0.35), 44), 0.45],
    [PARTES.tonto, (C) => ({ nome: 'tonto', de: pc(0.5, 0.8, 1.8), para: noNoel(C, 0.6), fov: 46, rolar: 0.16 * Math.sin((C - PARTES.tonto) * 4.2) }), 0.4],
    [PARTES.sentou - 0.1, fixo('tombo', pc(0.3, 0.62, 1.95), pc(0, 0.5, -0.35), 48), 0.25],
    // o final e a mesura, aberto com a plateia
    [PARTES.final + 0.2, fixo('final', pc(0, 0.95, 2.3), pc(0, 0.78, 0), 60), 0.8],
    [PARTES.agradece - 0.2, (C) => ({ nome: 'mesura', de: pc(2.6, 3.1 + 0.05 * (C - PARTES.agradece), 6.0 + 0.12 * (C - PARTES.agradece)), para: pc(-0.3, 0.55, 0.5), fov: 52 }), 0],
  ];
  const mistura = (a: Plano, b: Plano, k: number): Plano => ({
    nome: b.nome, de: a.de.clone().lerp(b.de, k), para: a.para.clone().lerp(b.para, k),
    fov: THREE.MathUtils.lerp(a.fov, b.fov, k), rolar: THREE.MathUtils.lerp(a.rolar ?? 0, b.rolar ?? 0, k),
  });
  const planoEm = (C: number): Plano => {
    let n = 0;
    while (n + 1 < TOMADAS.length && C >= TOMADAS[n + 1][0]) n++;
    const [t0, fn, borda] = TOMADAS[n];
    const atual = fn(C);
    // a primeira nasce na isométrica e desliza até a tomada em 2 s
    if (n === 0) return isoDeInicio ? mistura(isoDeInicio, atual, suave(C / 2.0)) : atual;
    if (borda <= 0 || C >= t0 + borda) return atual;
    return mistura(TOMADAS[n - 1][1](C), atual, suave((C - t0) / borda));
  };

  const SONS: Array<[number, SomNome]> = [
    [M.acordaEstrella, 'sino'], [M.acordaLuna, 'sino'], [M.acordaSol, 'sino'],
    [M.saltoDaSol, 'quique'], [M.piruetaDaLuna, 'estrelaCadente'], [M.estrelinha + 0.6, 'quique'],
    [22.1, 'aplausos'], [25.0, 'aplausos'], [29.4, 'aplausos'],
    [M.surpresaDoNoel, 'assobio'], [M.noelSobe, 'quique'],
    ...M.enfeites.map((t): [number, SomNome] => [t + 0.2, 'sino']),
    [M.estrela, 'constelacao'], [M.giraNoel, 'estrelaCadente'], [M.tonto + 0.4, 'apitoDeQueda'], [M.tombo, 'pofNaNeve'],
    [M.tchan, 'aplausos'], [M.mesura + 0.3, 'aplausos'],
  ];
  /** as reações da plateia (o Gatito) no tempo do show */
  const REACOES: Array<[number, () => void]> = [
    [22.15, () => gatito.sixSeven()], [25.05, () => gatito.sixSeven()], [M.tchan + 0.1, () => gatito.sixSeven()],
    [M.tchan + 0.2, () => { g0.comemorar('jogador'); g0.comemorar('parceiro'); }],
  ];

  const posar = (C: number): void => {
    for (const p of PAPEIS) vestir(irmas[p], poseDaCoelha(p, C));
    const n = poseDoNoel(C);
    noel.group.position.set(CX + n.x, H + n.y, CZ + n.z);
    noel.group.rotation.y = n.giro;
    noel.danca = n;
    // a ribalta acende no começo e apaga no fim; a estrela acende no "estrela!" da Luna
    tablado.ribaltaAcesa = 0.35 + 0.65 * suave(C / 1.5) * (1 - suave((C - FIM_DA_COREOGRAFIA + 0.2) / 1.2));
    tablado.brilhoDaEstrela = C < M.estrela ? 0 : Math.max(0.35, Math.exp(-(C - M.estrela) * 0.9));
    const pl = planoEm(C);
    plano = pl.nome;
    g0.setCameraOmbro(pl.de, pl.para, pl.fov, pl.rolar ?? 0);
  };

  // ------------------------------------------------- a cada quadro (antes da turma se mexer)
  const antesDoQuadro = (dtReal: number): void => {
    if (tocando) {
      const dt = dtReal * ritmoDasCoelhas.vezes;
      const antes = C;
      if (rodando) {
        let novo = Math.min(ate, C + dt);
        if (parada !== null && novo >= parada && C <= parada) novo = parada;
        C = novo;
      }
      if (C - antes < 0.5) {
        for (const [t, som] of SONS) if (antes < t && C >= t) g0.som(som);
        for (const [t, fn] of REACOES) if (antes < t && C >= t) fn();
      }
      posar(C);
      if (C >= ate && pronto) { const fim = pronto; pronto = null; fim(); }
      return;
    }
    // o ensaio: uma volta de 12 s, as três juntas
    tEnsaio += dtReal;
    const naVolta = ((tEnsaio % VOLTA_DO_ENSAIO) + VOLTA_DO_ENSAIO) % VOLTA_DO_ENSAIO;
    const podePegar = naVolta > VOLTA_DO_ENSAIO - 1.2 || naVolta < 0.6;
    for (const p of PAPEIS) {
      const c = irmas[p], ctl = controle[p];
      if (ctl.manda) {
        // alguém levou (ou mandou embora, ou chamou para outra coisa): o ensaio larga na hora
        if (elenco.ocupado.ativa || ocupada(c) || c.group.position.distanceTo(ctl.ultimo) > 0.01) { largar(p); continue; }
        vestir(c, poseNoEnsaio(p, tEnsaio), ctl.ultimo);
      } else if (podePegar && !elenco.ocupado.ativa && !ocupada(c)) {
        const lugar = casa(p);
        if (Math.hypot(c.group.position.x - lugar.x, c.group.position.z - lugar.z) < 0.35) {
          ctl.manda = true;
          vestir(c, poseNoEnsaio(p, tEnsaio), ctl.ultimo);
        }
      }
    }
  };
  // a altura de quem está em cima do tablado (o motor só anda no chão): sobe ao entrar, desce ao sair — e só desce
  // quem estava na altura do tablado (a arquibancada da guerra põe a turma sentada mais alto, e fica)
  w.onUpdate(() => {
    if (tocando) return;
    for (const b of [...PAPEIS.map((p) => irmas[p]), gatito, noel] as Bicho[]) {
      const pos = b.group.position;
      if (PAPEIS.some((p) => irmas[p] === b && controle[p].manda)) continue;
      if (dentroDoTablado(pos.x, pos.z)) { if (pos.y < H) pos.y = H; }
      else if (Math.abs(pos.y - H) < 1e-4) pos.y = 0;
    }
  });

  const rodarAte = (fim: number): Promise<void> => new Promise<void>((r) => {
    ate = fim;
    rodando = true;
    pronto = r;
  });

  // ------------------------------------------------- o gancho do teste
  w.root.userData.apresentacaoDasCoelhas = {
    ritmo: ritmoDasCoelhas,
    relogio: () => C,
    plano: () => plano,
    tocando: () => tocando,
    parar: (em: number | null) => { parada = em; },
    ensaiando: () => PAPEIS.filter((p) => controle[p].manda),
    tablado: { x: CX, z: CZ, largura: TABLADO.largura, fundo: TABLADO.fundo, altura: H },
    marcos: MARCOS_DAS_COELHAS,
    partes: PARTES,
    fim: FIM_DA_COREOGRAFIA,
    pecas: tablado.group,
  };

  // ------------------------------------------------- tocar a apresentação
  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };
  const virarPara = (de: { x: number; z: number }, para: { x: number; z: number }): number => Math.atan2(para.x - de.x, para.z - de.z);
  const meio = pc(0, 0, 0);
  const tocar = async (g: GameAPI): Promise<void> => {
    elenco.ocupado.ativa = true;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
    await g.escurecerTela(true);
    // como estavam
    const noelAntes = { pos: noel.group.position.clone(), giro: noel.group.rotation.y };
    const gatitoAntes = { pos: gatito.group.position.clone(), giro: gatito.group.rotation.y };
    try {
      for (const p of PAPEIS) { largar(p); irmas[p].pararAFesta(); irmas[p].entrarEmServico(); }
      noel.entrarEmServico();
      // a plateia: os dois na frente, o Gatito do lado, o Noel do outro (a coreografia sabe onde ele está)
      const eu = pc(PLATEIA.eu.x, 0, PLATEIA.eu.z), par = pc(PLATEIA.par.x, 0, PLATEIA.par.z);
      g.releasePlayer(eu.x, eu.z, virarPara(eu, meio));
      g.releaseCompanion(par.x, par.z, virarPara(par, meio));
      g.holdCompanion(meio.x, meio.z);
      g.lockPlayer(true);
      const gp = pc(PLATEIA.gatito.x, 0, PLATEIA.gatito.z);
      gatito.group.position.set(gp.x, 0, gp.z);
      gatito.group.rotation.y = virarPara(gp, meio);
      gatito.encarar(meio.x, meio.z);
      const t = elenco.tomadaDaIsometrica(g);
      isoDeInicio = { nome: 'isometrica', de: t.de.clone(), para: t.para.clone(), fov: 58, rolar: 0 };
      C = 0; ate = 0; parada = null; rodando = false;
      tocando = true;
      posar(0);
      g.trocarMusica('coreografia-das-coelhas');
      await g.wait(0.3);
      await g.escurecerTela(false);

      // até o chamado: elas sozinhas
      await rodarAte(M.surpresaDoNoel + 0.3);
      // "eu?" — o relógio para com o Noel de asa no peito
      await conversa(g, [
        ['Luna', 'E agora… um voluntário da plateia!'],
        ['Noel', 'Eu?! Mas eu sou só o Papai Noel do bar de sucos…'],
        ['Sol', 'Ensaiamos com você a semana inteira, Noel. Sobe!'],
      ]);
      await rodarAte(FIM_DA_COREOGRAFIA);
      await conversa(g, [
        ['Noel', 'Ho… ho… ho. A queda estava no roteiro.'],
        ['Estrella', '…Não estava.'],
        ['Gatito', 'Six, seven! Nota dez para as três. E onze para o tombo.'],
        [A, 'A melhor apresentação do Natal!'],
        [R, 'E a gente na primeira fila.'],
      ]);
      g.setFlag(falouNoDia('irmas'));
      // a primeira vez (pela flag do kit: quem já tinha visto antes do kit existir ganha na próxima), o figurino das três
      if (!g.flag(KIT_DAS_COELHAS)) {
        await conversa(g, [
          ['Luna', 'Esperem! A gente tem um presente para vocês dois.'],
          ['Sol', 'A gente ensaiou vestida de árvore de Natal… e sobrou figurino!'],
          ['Estrella', 'Um pinheiro verde e um nevado. E a estrela vai na ponta, que é a cabeça.'],
          [A, 'Uma estrela acesa na cabeça! Eu vou ser a ponta da árvore.'],
          [R, 'E as bolinhas balançam quando a gente anda. Obrigado, meninas!'],
        ]);
        for (const peca of KIT_ESTRELA_DA_PONTA) g.ganharPeca(peca);
        g.setFlag(KIT_DAS_COELHAS);
        g.toast('O kit Estrela da ponta foi para o guarda-roupa dos dois!', '🎄');
      }
      if (!g.flag(MEMORIA_DAS_COELHAS)) {
        g.setFlag(MEMORIA_DAS_COELHAS);
        g.unlock({
          id: MEMORIA_DAS_COELHAS, title: 'A coreografia de Natal', place: 'Parque Villa Lobos', icon: '💃',
          note: 'No dia de Natal a Luna, a Sol e a Estrella montaram um tablado na praça da roda gigante e dançaram a coreografia de Natal delas: os sinos, o floco de neve, a estrelinha… e no fim o Noel virou trenó, virou árvore, girou de leque aberto e caiu sentado. Estava no roteiro, segundo ele.',
        });
      }
      await g.escurecerTela(true);
    } finally {
      tocando = false;
      rodando = false;
      pronto = null;
      isoDeInicio = null;
      tablado.ribaltaAcesa = 0.35;
      tablado.brilhoDaEstrela = 0;
      g.trocarMusica(null);
      g.setCameraOmbro(null);
      // as três de volta ao ensaio, cada uma no lugar dela, no começo da volta
      tEnsaio = 0;
      for (const p of PAPEIS) {
        controle[p].manda = true;
        vestir(irmas[p], poseNoEnsaio(p, 0), controle[p].ultimo);
      }
      noel.danca = null;
      noel.group.position.copy(noelAntes.pos);
      noel.group.rotation.set(0, noelAntes.giro, 0);
      noel.voltarAPassear();
      gatito.group.position.copy(gatitoAntes.pos);
      gatito.group.rotation.y = gatitoAntes.giro;
      gatito.pararDeEncarar();
      gatito.entrarEmServico();
      g.freeCompanion();
      g.bloquearTroca(false);
      elenco.ocupado.ativa = false;
      await g.wait(0.2);
      await g.escurecerTela(false);
      g.lockPlayer(false);
    }
  };

  // ------------------------------------------------- o convite (a conversa de sempre com elas, e a pergunta)
  const prompt = w.interact({
    id: 'natal:dia:irmas', x: PONTO_DAS_IRMAS.x, z: PONTO_DAS_IRMAS.z, radius: 1.4,
    label: 'Ver a dança das irmãs', icon: '💃', highlight: tablado.group,
    onInteract: async (g) => {
      if (elenco.ocupado.ativa || tocando) return;
      await conversa(g, [
        ['Luna', 'É a nossa coreografia de Natal! A gente ensaiou a semana inteira.'],
        ['Sol', 'E tem participação especial no final!'],
        ['Estrella', '…Senta que vai começar.'],
      ]);
      g.setFlag(falouNoDia('irmas'));
      const i = await g.ask(g.flag(MEMORIA_DAS_COELHAS) ? 'Ver a coreografia de novo?' : 'Ver a apresentação delas?', ['Ver a apresentação', 'Daqui a pouco']);
      if (i !== 0) return;
      await tocar(g);
    },
  });
  w.onUpdate(() => { prompt.enabled = !elenco.ocupado.ativa && !tocando; });

  return { antesDoQuadro, tocando: () => tocando, tablado: tablado.group };
}
