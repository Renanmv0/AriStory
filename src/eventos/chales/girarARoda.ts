import * as THREE from 'three';
import { misturar, pose, type PoseLivre } from '../../characters/poseLivre';
import type { AguaDoRio } from '../../core/aguaDoRio';
import { raiosDeLuz } from '../../core/materials';
import type { SomNome } from '../../audio/efeitos';
import type { GameAPI, Memory, SceneAmbient } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { PRECO_EM_MOEDINHAS, type OQueSaiu } from '../../minigames/rodaDagua';
import { Pressa, cartaoDaSorte, clarao, mostrarBolsa } from '../../ui/cartaoDaSorte';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { BolotaDaVez, RAIO_DA_BOLOTA, fichaDeMadeira } from '../../world/chales/bolotas';
import { NIVEL, RODA_DA_SORTE as M, RODA_DA_VOVO, daVovo } from '../../world/chales/planta';
import { SOLTA_EM, type RodaDaSorte } from '../../world/chales/rodaDaSorte';
import { chaveiro } from '../../world/chaveiros';
import { CHAVEIROS, chaveiroPorId, type FiguraDoChaveiro, type RaridadeDoChaveiro, type RodaDoChaveiro } from '../../world/chaveirosData';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { NOITE, POR_DO_SOL, luzDoMomento, misturarMomentos, momentoDoDia, momentoEmBranco } from '../../world/noite';
import { Particulas } from '../../world/particulas';
import { A, CameraDePerto, R, conversa, relogio, ritmoDoAeroporto, suave, type Fala, type Tomada } from '../aeroporto/ajudantes';
import type { TurmaDosCastores } from './castores';
import { GRAVETINHO } from './obraDosCastores';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * GIRAR A RODA D'ÁGUA (`docs/CHALES.md`): uma ficha vira uma bolota, e a bolota vira um chaveiro.
 *
 * O caminho, tomada por tomada: um dá a ficha ao castor de madeira, o outro puxa o rabo dele → a roda dispara, as
 * luzinhas correm e as bolotas do rio rodam → rente à água, um copo sobe com UMA bolota dentro → no alto ele a atira no
 * funil → ela dá a volta, desce o caracol tocando os sininhos → cai no ninho → treme, a luz vaza, o chapéu salta e o
 * chaveiro sobe girando na frente dos dois.
 *
 * O SUSPENSE mora na cor dela: toda bolota nasce azul. Se vier rara, ela fica rosada quando entra no caracol; se vier
 * dourada, doura no último pedaço da calha. A chave é o contrário: nada muda até o ninho, e aí é o DIA que escurece.
 *
 * O que saiu já está sorteado e guardado no save antes da primeira tomada: fechar o jogo no meio não perde nada. Nada
 * aqui pede para apertar na hora certa; quem já viu segura o E (ou o dedo) e tudo corre 3,4 vezes mais depressa, ou aperta
 * PULAR (pedido do Ari, 2026-12-28: o botão do canto, ou o P), e a bolota já está aberta no ninho com o prêmio na frente.
 *
 * AS DUAS RODAS são esta mesma história: a do vovô e a da vovó (`qual`). As contas daqui são todas no PALCO da roda, onde
 * as medidas da primeira valem para as duas; só o que é do mundo (a câmera, os dois, a água) passa por `no` e `noMundo`.
 *
 * As falas são todas PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** o que o teste lê e força */
export const depuracaoDaRoda = { girando: false, marcos: [] as string[], marco: '', forcar: null as OQueSaiu | null, saiu: null as OQueSaiu | null, curta: false };

// ---------------------------------------------------------------- onde cada um fica e as tomadas (no palco da roda)
const NO_TOTEM = { da: { x: 4.92, z: -5.5 }, puxa: { x: 6.36, z: -6.42 } } as const;
const NA_BEIRA = { a: { x: 4.65, z: -4.0 }, b: { x: 5.55, z: -4.05 } } as const;
const NO_NINHO = { a: { x: 4.85, z: -4.26 }, b: { x: 4.12, z: -5.3 } } as const;
const PONTO = { x: 5.92, z: -5.3 } as const;
const NO_PALCO = {
  dar: { de: v3(6.75, 1.55, -3.55), para: v3(5.5, 1.02, -6.25), fov: 40, fovEmPe: 50 },
  puxar: { de: v3(6.7, 1.35, -4.15), para: v3(5.78, 0.95, -6.45), fov: 40, fovEmPe: 52 },
  geral: { de: v3(-1.0, 1.35, -0.6), para: v3(3.0, 1.12, -5.75), fov: 47, fovEmPe: 62 },
  geralPerto: { de: v3(-0.15, 1.15, -1.55), para: v3(2.75, 1.05, -5.6), fov: 47, fovEmPe: 62 },
  agua: { de: v3(0.55, 0.32, -2.35), para: v3(2.0, 0.12, -4.35), fov: 46, fovEmPe: 64, fixa: true },
  alto: { de: v3(1.0, 2.3, -2.0), para: v3(2.8, 1.95, -5.0), fov: 46, fovEmPe: 60 },
  funil: { de: v3(3.35, 3.0, -4.25), para: v3(4.0, 2.32, -5.85), fov: 40 },
  caracol: { de: v3(2.72, 2.2, -3.5), para: v3(3.98, 1.4, -6.1), fov: 46 },
  ninho: { de: v3(2.18, 1.25, -2.75), para: v3(3.72, 0.88, -4.24), fov: 46, fovEmPe: 58 },
  premio: { de: v3(2.3, 1.46, -2.88), para: v3(3.68, 1.06, -4.16), fov: 48, fovEmPe: 58 },
} satisfies Record<string, Tomada>;

const LACA: Record<RaridadeDoChaveiro, number> = { comum: P.bolotaComum, rara: P.bolotaRara, dourada: P.bolotaDourada, secreta: P.bolotaSecreta };
const METAL: Record<RaridadeDoChaveiro, number> = { comum: P.chaveiroAco, rara: P.chaveiroRose, dourada: P.chaveiroOuro, secreta: P.chaveiroOuro };
const RAIO: Record<RaridadeDoChaveiro, number> = { comum: P.raioComum, rara: P.raioRaro, dourada: P.raioDourado, secreta: P.raioSecreto };
const TAMANHO = { comum: 3.6, rara: 4.6, dourada: 6.4, secreta: 5.6 } as const, ACESA = { comum: 0, rara: 0.2, dourada: 0.7, secreta: 0.35 } as const;

const PARADO = pose({});
const ESTICA_A_FICHA = pose({ bracoD: { frente: 1.62, abre: -0.06 }, tronco: { frente: 0.1 }, cabeca: { frente: 0.1 } });
const PEGA_O_RABO = pose({ bracoE: { frente: 2.2, abre: 0.02 }, bracoD: { frente: 2.2, abre: 0.02 }, tronco: { frente: 0.16 }, cabeca: { frente: -0.1 } });
const PUXOU = pose({ bracoE: { frente: 0.98, abre: 0.02 }, bracoD: { frente: 0.98, abre: 0.02 }, tronco: { frente: 0.34 }, cabeca: { frente: 0.16 }, pernaE: { frente: -0.16 }, pernaD: { frente: 0.1 } });
const OLHANDO = pose({ cabeca: { frente: -0.24 }, bracoE: { frente: 0.35, abre: 0.1 }, bracoD: { frente: 0.35, abre: 0.1 } });
const ESPERANDO = pose({ cabeca: { frente: 0.24 }, tronco: { frente: 0.12 }, bracoE: { frente: 1.02, abre: -0.2 }, bracoD: { frente: 1.02, abre: -0.2 } });
const UAU = pose({ cabeca: { frente: -0.06 }, tronco: { frente: -0.05 }, bracoE: { frente: 2.5, abre: 0.4 }, bracoD: { frente: 2.5, abre: 0.4 } });
const SEGURA = pose({ cabeca: { frente: 0.04 }, bracoE: { frente: 0.75, abre: 0.02 }, bracoD: { frente: 0.75, abre: 0.02 } });

/** os primeiros de cada um que merece festa (o do Noel vale para a primeira roupa dele que vier) */
const FESTAS: Partial<Record<FiguraDoChaveiro, readonly Fala[]>> = {
  noel: [[A, 'É o NOEL!'], [R, 'Com o leque aberto e tudo!'], [A, 'Olha o aventalzinho do bar de sucos!'], [R, 'Esse vai direto pra sua cintura, né?']],
  'noel-natal': [[A, 'O Noel de Papai Noel!'], [R, 'Ele trouxe até o saco.'], [A, 'Será que tem presente dentro?'], [R, 'O presente é ele.']],
  'noel-prova': [[A, 'É a prova de roupa da Estella!'], [R, 'Ele provou tudo aquilo pra terminar de Papai Noel.'], [A, 'E eu quero todas.']],
  rubina: [[A, 'É a RUBINA!'], [R, 'Olha os cachinhos dela!'], [A, 'E o colar de coração! Vou mostrar pra ela.']],
  'hello-kitty': [[A, 'A HELLO KITTY!'], [R, 'Você gritou.'], [A, 'Eu não gritei.'], [R, 'O rio inteiro ouviu.']],
};
const TORCIDA = ['VAI!', 'GIRA, GIRA!', 'VEM, BOLOTA!', 'AGORA VAI!', 'RODA, RODA!'] as const;
const lerp = THREE.MathUtils.lerp, limita = THREE.MathUtils.clamp;
const giroPara = (de: { x: number; z: number }, x: number, z: number): number => Math.atan2(x - de.x, z - de.z);

/** o que muda na história de uma roda para a outra */
const DE_QUEM: Record<RodaDoChaveiro, { ficha: string; id: string; flag: string; memoria: Memory; boca: string }> = {
  'vovô': { ficha: 'Dar uma ficha para o vovô', id: 'chales:roda', flag: 'chales:roda', boca: 'O vovô está de boca aberta', memoria: { id: 'chales-roda', title: 'A roda que pesca bolotas', place: NOME_DO_RESORT, note: 'Uma ficha para o vovô de madeira, um puxão no rabo dele, e o rio devolve um chaveiro.', icon: '🎡' } },
  'vovó': { ficha: 'Dar uma ficha para a vovó', id: 'chales:roda-da-vovo', flag: 'chales:roda-da-vovo', boca: 'A vovó está de boca aberta', memoria: { id: 'chales-roda-da-vovo', title: 'A roda da vovó', place: NOME_DO_RESORT, note: 'Do outro lado da ponte, a vovó pesca outra coleção. É nela que o Noel vem dentro da bolota.', icon: '🎡' } },
};
/** o botão de pular saiu da mão de alguém: o giro larga o que estava fazendo e vai para o prêmio */
class Pulou extends Error {}

export function rodaDaSorteNosChales(w: WorldBuilder, o: { roda: RodaDaSorte; agua: AguaDoRio; turma: TurmaDosCastores; ambiente: SceneAmbient }): { update(dt: number): void } {
  const { roda, agua, turma } = o, g0 = w.game, { qual, palco } = roda, conto = DE_QUEM[qual], giro = qual === 'vovó' ? RODA_DA_VOVO.giro : 0;
  /** do palco para o mundo */
  const no = (q: { x: number; z: number }): { x: number; z: number } => { if (qual === 'vovô') return q; const [x, z] = daVovo(q.x, q.z); return { x, z }; };
  const noMundo = (q: THREE.Vector3): THREE.Vector3 => { const m = no(q); return v3(m.x, q.y, m.z); }, tomada = (q: Tomada): Tomada => ({ ...q, de: noMundo(q.de), para: noMundo(q.para) });
  const T = Object.fromEntries(Object.entries(NO_PALCO).map(([k, q]) => [k, tomada(q)])) as Record<keyof typeof NO_PALCO, Tomada>, noPalco = (q: THREE.Vector3): THREE.Vector3 => palco.worldToLocal(q);
  const giros = (g: GameAPI): number => (qual === 'vovó' ? g.roda().girosDaVovo : g.roda().giros);
  let pressa: Pressa | null = null; const vezes = (): number => pressa?.vezes ?? 1, som = (n: SomNome): void => { if (!pressa?.pulando) g0.som(n); };
  const t = relogio(w, vezes), cam = new CameraDePerto(g0, t);
  const bolota = new BolotaDaVez(); palco.add(bolota.group);
  const ficha = fichaDeMadeira(0.13), gotas = new Particulas(90, 0.35, 1, 5), brilhos = new Particulas(150, 0.22, 1, 5);
  gotas.malha.userData.semSombra = brilhos.malha.userData.semSombra = true; palco.add(gotas.malha, brilhos.malha);
  const raios = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), raiosDeLuz(0xffffff)); m.visible = false; m.renderOrder = 6 + i; m.userData.semSombra = true; m.name = 'raios'; palco.add(m); return m; });
  const grito = new GritoNoAr(P.boiaCoral), gritoB = new GritoNoAr(P.gritoContorno); w.root.add(grito.sprite, gritoB.sprite);

  // ---------------------------------------------------------------- o motor da roda e o que ela faz com a água
  let girando = false, vel = 0.32, velAlvo = 0.32, agitoAlvo = 0, freio: { de: number; falta: number; t: number; s: number; pronto: () => void } | null = null, dentes = 0, marola = 0, coice = 0;
  /** encosta a roda exatamente no ângulo pedido, saindo da velocidade em que ela está */
  const frear = (falta: number): Promise<void> => new Promise((pronto) => { const p = 2.3; freio = { de: roda.giro, falta, t: 0, s: (falta * p) / Math.max(0.6, vel), pronto }; });
  const rodar = (dt: number): void => {
    const antes = roda.giro;
    if (freio) { const f = freio; f.t += dt; const k = Math.min(1, f.t / f.s); roda.girar(f.de + f.falta * (1 - Math.pow(1 - k, 2.3)) - roda.giro); if (k >= 1) { freio = null; vel = velAlvo = 0; f.pronto(); } }
    else { vel += (velAlvo - vel) * (1 - Math.exp(-dt * 2.6)); coice *= Math.exp(-dt * 5); roda.girar((vel + coice) * dt); }
    roda.agito += (agitoAlvo - roda.agito) * (1 - Math.exp(-dt * 1.8));
    const andou = Math.abs(roda.giro - antes);
    if (girando) { dentes += andou; if (dentes > 0.42) { dentes = 0; som('catraca'); } }
    marola -= dt; if (marola <= 0 && andou / Math.max(dt, 0.001) > 0.9) { marola = 0.16; const z = M.z + 0.9 + Math.random() * 0.6, x = M.x + (Math.random() - 0.5) * 0.9; { const q = no({ x, z }); agua.marola(q.x, q.z, 0.5 + vel * 0.12); } respingar(x, NIVEL.alto + 0.06, z, 3, 0.7 + vel * 0.3); }
  };
  const respingar = (x: number, y: number, z: number, n: number, forca: number): void => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; gotas.emitir({ x, y, z, vx: Math.cos(a) * forca * 0.6, vy: (0.9 + Math.random()) * forca, vz: Math.sin(a) * forca * 0.6 + 0.4, vida: 0.7, tamanho: 0.022 + Math.random() * 0.018, cor: Math.random() < 0.4 ? P.rioEspuma : P.rioRaso, esticar: 0.05 }); } };
  const brilhar = (p: THREE.Vector3, n: number, forca: number, cores: readonly number[], cai = 2.4, vida = 1.2): void => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.3 - 0.25, f = forca * (0.55 + Math.random() * 0.6); brilhos.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * Math.cos(b) * f, vy: Math.sin(b) * f + forca * 0.35, vz: Math.sin(a) * Math.cos(b) * f, vida: vida * (0.7 + Math.random() * 0.6), tamanho: 0.012 + Math.random() * 0.018, cor: cores[i % cores.length], gravidade: cai, arrasto: 1.6 }); } };

  // ---------------------------------------------------------------- os dois (quem joga dá a ficha; quem acompanha puxa o rabo)
  const poses = { jogador: PARADO as PoseLivre | null, parceiro: PARADO as PoseLivre | null };
  const posar = (g: GameAPI, quem: 'jogador' | 'parceiro', p: PoseLivre | null): void => { poses[quem] = p; g.poseLivreNaCena(quem, p); };
  /** desliza os dois de onde estão para a pose nova */
  const paraAPose = (g: GameAPI, s: number, j: PoseLivre, p: PoseLivre): Promise<void> => { const j0 = poses.jogador ?? PARADO, p0 = poses.parceiro ?? PARADO; return t.durante(s, (k) => { const q = suave(k); posar(g, 'jogador', misturar(j0, j, q)); posar(g, 'parceiro', misturar(p0, p, q)); }); };
  const pousar = (g: GameAPI, j: { x: number; z: number }, p: { x: number; z: number }, olha: { x: number; z: number }, olhaP = olha): void => {
    j = no(j); p = no(p); olhaP = no(olhaP); olha = no(olha);
    g.releasePlayer(j.x, j.z, giroPara(j, olha.x, olha.z)); g.releaseCompanion(p.x, p.z, giroPara(p, olhaP.x, olhaP.z)); g.lockPlayer(true); g.holdCompanion(olhaP.x, olhaP.z);
  };
  const noTotem = (g: GameAPI): void => { pousar(g, NO_TOTEM.da, NO_TOTEM.puxa, { x: M.totem.x + 0.18, z: M.totem.z + 0.3 }, { x: 5.6, z: -6.55 }); };
  const noNinho = (g: GameAPI): void => { pousar(g, NO_NINHO.a, NO_NINHO.b, M.ninho); posar(g, 'jogador', OLHANDO); posar(g, 'parceiro', OLHANDO); };

  // ---------------------------------------------------------------- a bolota da vez
  const laca = new THREE.Color(), metal = new THREE.Color(), corA = new THREE.Color(), corB = new THREE.Color(), q0 = new THREE.Quaternion(), eixo = v3(0, 0, 0), rumo = v3(0, 0, 0), p = v3(0, 0, 0);
  let raridadeNaCor: RaridadeDoChaveiro = 'comum';
  const pintar = (de: RaridadeDoChaveiro, para: RaridadeDoChaveiro, k: number, brilho = 0): void => { laca.copy(corA.set(LACA[de])).lerp(corB.set(LACA[para]), k); metal.copy(corA.set(METAL[de])).lerp(corB.set(METAL[para]), k); bolota.cor(laca, metal, Math.min(1, brilho + lerp(ACESA[de], ACESA[para], k))); };
  /** a virada de cor no meio do caminho: um clarão, os brilhos e a cor nova */
  const virar = (para: RaridadeDoChaveiro): void => { const de = raridadeNaCor; raridadeNaCor = para; som(para === 'dourada' ? 'sininhoDaCalha' : 'vagaLume'); void t.durante(0.4, (k) => { pintar(de, para, k, Math.sin(k * Math.PI)); }); brilhar(bolota.group.position, para === 'dourada' ? 26 : 14, 1.5, [RAIO[para], LACA[para], P.boiaBranca]); roda.corDasLuzes.set(para === 'dourada' ? P.luzinhaDaRodaOuro : P.raioRaro); };

  let noCopo: number | null = null;
  /** olha a cada quadro até a conta dar verdade */
  const vigias: Array<{ f: () => boolean; pronto: () => void }> = [], enquanto = (f: () => boolean): Promise<void> => new Promise((pronto) => { vigias.push({ f, pronto }); });

  // ================================================================== UM GIRO
  const girar = async (g: GameAPI, saiu: OQueSaiu, curta: boolean): Promise<THREE.Group> => {
    const D = depuracaoDaRoda, marco = (n: string): void => { D.marco = n; D.marcos.push(n); };
    D.girando = girando = true; D.marcos = []; D.saiu = saiu; D.curta = curta; raridadeNaCor = 'comum'; bolota.fechar(); bolota.group.visible = false; pintar('comum', 'comum', 0); roda.corDasLuzes.set(P.luzinhaDaRodaAcesa); roda.aceso = null;
    pressa?.soltar(); const daVez = (pressa = new Pressa(curta)), quer = saiu.raridade, ninho = roda.noNinho(v3(0, 0, 0)), mao = g.playerId();
    let pulou = false; const pulo = new Promise<never>((_, larga) => { daVez.aoPular = () => larga(new Pulou()); }); pulo.catch(() => {});
    /** espera, a menos que alguém pule */
    const ate = <X>(q: Promise<X>): Promise<X> => Promise.race([q, pulo]);
    try {
      // ---------------------------------------------------- 1. a ficha, e o castor mastigando
      marco('ficha'); cam.cortar(T.dar); noTotem(g); posar(g, 'parceiro', PARADO); posar(g, 'jogador', PARADO);
      ficha.position.set(0, -0.05, 0.02); ficha.rotation.set(-1.2, 0.5, 0); ficha.scale.setScalar(1); g.segurarNaCena(mao, ficha, 'none');
      await ate(paraAPose(g, curta ? 0.32 : 0.6, ESTICA_A_FICHA, PEGA_O_RABO));
      const de = noPalco(ficha.getWorldPosition(v3(0, 0, 0))), giroDe = ficha.getWorldQuaternion(new THREE.Quaternion()).premultiply(palco.quaternion.clone().invert()), boca = noPalco(roda.boca.getWorldPosition(v3(0, 0, 0))); g.segurarNaCena(mao, null); palco.add(ficha); ficha.quaternion.copy(giroDe); ficha.visible = true;
      const abre = t.durante(0.3, (k) => { roda.mastigar(suave(k)); });
      await ate(t.durante(0.42, (k) => { ficha.position.lerpVectors(de, boca, k); ficha.position.y += Math.sin(k * Math.PI) * 0.2; ficha.rotation.x += 0.16; ficha.scale.setScalar(lerp(1, 0.62, k)); })); await ate(abre);
      palco.remove(ficha); ficha.scale.setScalar(1); mostrarBolsa(g.roda());
      for (let i = 0; i < (curta ? 2 : 3); i++) { som('mordidaDaFicha'); await ate(t.durante(0.21, (k) => { roda.mastigar(Math.max(0, Math.cos(k * Math.PI * 2)) * 0.85); })); }
      roda.mastigar(0); void paraAPose(g, 0.35, SEGURA, PEGA_O_RABO);
      // ---------------------------------------------------- 2. o rabo-alavanca
      marco('rabo'); if (!curta) { cam.cortar(T.puxar); await ate(t.esperar(0.45)); }
      som('alavancaDeMadeira'); velAlvo = -0.5;
      await ate(t.durante(0.5, (k) => { const q = k < 0.18 ? -0.09 * Math.sin((k / 0.18) * Math.PI) : Math.pow((k - 0.18) / 0.82, 1.7); roda.puxar(q); posar(g, 'parceiro', misturar(PEGA_O_RABO, PUXOU, limita(q, 0, 1))); }));
      coice = -0.6; velAlvo = 3.7; roda.modo = 'correndo'; agitoAlvo = 1; som('rioCorrendo'); await ate(t.esperar(curta ? 0.2 : 0.5));
      // ---------------------------------------------------- 3. a roda dispara
      marco('dispara'); cam.cortar(T.geral); void cam.ir(T.geralPerto, curta ? 1.7 : 3.0);
      void t.durante(0.9, (k) => { roda.puxar(1 - suave(k)); });
      pousar(g, NA_BEIRA.a, NA_BEIRA.b, { x: M.x, z: M.z + 0.6 }); posar(g, 'jogador', OLHANDO); posar(g, 'parceiro', OLHANDO);
      await ate(t.esperar(0.35)); const texto = TORCIDA[giros(g) % TORCIDA.length]; const c = g.companionPosition(); gritoB.sprite.position.set(c.x, 0, c.z); gritoB.sprite.userData.altura = 2.0; gritoB.gritar(texto, 1.5);
      som('rioCorrendo'); await ate(t.esperar(curta ? 0.95 : 2.2));
      // ---------------------------------------------------- 4. rente à água: um copo sobe com uma bolota
      marco('pesca'); cam.cortar(T.agua); velAlvo = 1.35; agitoAlvo = 0.55;
      const { copo } = roda.copoPara(2.75, 0.35); let dentro = false, saiuDaAgua = false; bolota.group.visible = false;
      await ate(enquanto(() => {
        const a = roda.anguloDoCopo(copo), sobe = a < 2.75 || a > 5.5;
        if (sobe && !dentro) { dentro = true; noCopo = copo; roda.sumida = 3; bolota.group.visible = true; bolota.miolo.rotation.set(2.5, 0.4, 0.3); }
        if (dentro && !saiuDaAgua && a < 2.36) { saiuDaAgua = true; som('bolotaNoCopo'); { const q = no({ x: M.x, z: M.z + 1.0 }); agua.marola(q.x, q.z, 1.1); } respingar(M.x, NIVEL.alto + 0.1, M.z + 1.0, 26, 1.5); }
        return dentro && a < 1.4;
      }));
      // ---------------------------------------------------- 5. para no alto, e o copo atira
      marco('alto'); cam.cortar(T.alto); agitoAlvo = 0.2; { const a = roda.anguloDoCopo(copo); await ate(frear(a - SOLTA_EM)); }
      await ate(t.esperar(0.22)); marco('atira'); som('copoAtira'); coice = -2.6; noCopo = null; roda.noCopo(copo, p); const sai = p.clone(), chega = roda.noFunil(0, v3(0, 0, 0)); respingar(sai.x, sai.y, sai.z, 10, 0.9);
      eixo.set(1, 0.3, 0.2).normalize();
      void cam.ir(tomada({ de: v3(1.75, 2.45, -2.35), para: v3(3.3, 2.15, -5.3), fov: 46, fovEmPe: 58 }), 0.85);
      await ate(t.durante(0.92, (k) => { const q = k < 0.5 ? 0.5 - Math.pow(1 - 2 * k, 1.35) * 0.5 : 0.5 + Math.pow(2 * k - 1, 1.35) * 0.5; bolota.group.position.lerpVectors(sai, chega, q); bolota.group.position.y += Math.sin(q * Math.PI) * 0.62; bolota.miolo.quaternion.multiply(q0.setFromAxisAngle(eixo, 0.17)); }));
      // ---------------------------------------------------- 6. o funil, o caracol e a calha
      marco('funil'); cam.cortar(T.funil); pousar(g, { x: 5.75, z: -4.75 }, { x: 6.2, z: -5.6 }, M.poste); som('bolotaNoFunil'); roda.aceso = 0;
      await ate(t.durante(1.25, (k) => { roda.noFunil(k, bolota.group.position); bolota.miolo.quaternion.multiply(q0.setFromAxisAngle(eixo.set(Math.cos(k * 14), 0.2, Math.sin(k * 14)).normalize(), 0.22 + k * 0.2)); }));
      marco('caracol'); roda.rodarCatavento(); void cam.ir(T.caracol, 0.75); let bateu = 0, rolou = 0, virouRara = false, virouOuro = false; const sinos = [0.3, 0.52, 0.72], comp = roda.comprimentoDoTrilho; let foiAoNinho = false;
      await ate(t.durante(3.1, (k) => {
        const u = k * 0.72 + k * k * 0.28, antes = rolou; rolou = u * comp; roda.noTrilho(u, bolota.group.position, rumo); roda.aceso = u;
        eixo.set(rumo.z, 0, -rumo.x).normalize(); bolota.miolo.quaternion.premultiply(q0.setFromAxisAngle(eixo, (rolou - antes) / RAIO_DA_BOLOTA));
        if (Math.floor(rolou / 0.42) !== Math.floor(antes / 0.42)) som('bolotaRolando');
        if (bateu < 3 && u >= sinos[bateu]) { roda.tocarSino(bateu); som('sininhoDaCalha'); bateu++; }
        if (!virouRara && u > 0.17 && (quer === 'rara' || quer === 'dourada')) { virouRara = true; virar('rara'); marco('rosada'); }
        if (!virouOuro && u > 0.76 && quer === 'dourada') { virouOuro = true; virar('dourada'); marco('dourou'); }
        if (!foiAoNinho && u > 0.8) { foiAoNinho = true; cam.cortar(T.ninho); noNinho(g); }
      }));
      // ---------------------------------------------------- 7. o ninho
      marco('ninho'); const solta = bolota.group.position.clone(); posar(g, 'jogador', ESPERANDO); posar(g, 'parceiro', ESPERANDO);
      await ate(t.durante(0.34, (k) => { bolota.group.position.lerpVectors(solta, ninho, k); bolota.group.position.y = lerp(solta.y, ninho.y, k * k); bolota.miolo.quaternion.premultiply(q0.setFromAxisAngle(eixo, 0.2)); }));
      som('bolotaNaPalha'); for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283; brilhos.emitir({ x: ninho.x + Math.cos(a) * 0.2, y: ninho.y - 0.05, z: ninho.z + Math.sin(a) * 0.2, vx: Math.cos(a) * 0.7, vy: 0.8 + Math.random() * 0.7, vz: Math.sin(a) * 0.7, vida: 0.8, tamanho: 0.014, cor: P.palha, gravidade: 4, arrasto: 1.2, esticar: 0.1 }); }
      const deitada = bolota.miolo.quaternion.clone(), emPe = new THREE.Quaternion();
      await ate(t.durante(0.62, (k) => { bolota.miolo.quaternion.slerpQuaternions(deitada, emPe, suave(Math.min(1, k * 1.35))); bolota.group.position.y = ninho.y + Math.abs(Math.sin(k * Math.PI * 2)) * 0.1 * (1 - k); }));
      bolota.group.position.copy(ninho); bolota.miolo.quaternion.identity();
      // ---------------------------------------------------- 8. ela treme, a luz vaza…
      if (quer === 'secreta') { marco('escurece'); roda.modo = 'apagada'; roda.aceso = null; await ate(escurecer(g, 1, 1.5)); virar('secreta'); }
      marco('treme'); void cam.ir(T.premio, 1.5); const cor = RAIO[quer], volta = curta ? 2 : 3;
      for (let i = 0; i < volta; i++) { som('bolotaTreme'); const base = i / volta; await ate(t.durante(0.34, (k) => { const f = Math.sin(k * Math.PI); bolota.miolo.rotation.set(Math.sin(k * 26) * 0.13 * f, 0, Math.sin(k * 31 + 1) * 0.16 * f * (1 + i * 0.4)); bolota.vazar((base + k / volta) * 0.95, cor); pintar(raridadeNaCor, raridadeNaCor, 0, (base + k / volta) * 0.6); })); await ate(t.esperar(i === volta - 1 ? 0.12 : 0.2)); }
      await ate(t.durante(0.2, (k) => { const s = suave(k); bolota.miolo.scale.set(1 + s * 0.1, 1 - s * 0.16, 1 + s * 0.1).multiplyScalar(RAIO_DA_BOLOTA); }));
    } catch (e) {
      if (!(e instanceof Pulou)) throw e;
      // ---------------------------------------------------- PULOU: o que estava no ar termina num instante (mudo, por baixo de um clarão)…
      pulou = true; clarao(); for (let i = 0; i < 3; i++) await t.esperar(0.01);
      vigias.length = 0; freio = null; noCopo = null; vel = velAlvo = coice = 0; agitoAlvo = 0.2; roda.agito = 0.2; roda.sumida = 3; roda.mastigar(0); roda.puxar(0); roda.modo = 'correndo';
      g.segurarNaCena(mao, null); palco.remove(ficha); ficha.scale.setScalar(1); mostrarBolsa(g.roda()); gritoB.gritar('', 0.01);
      // …e a bolota já está em pé no ninho, com a cor dela
      cam.cortar(T.premio); noNinho(g); posar(g, 'jogador', ESPERANDO); posar(g, 'parceiro', ESPERANDO); roda.aceso = quer === 'secreta' ? null : 1; if (quer === 'secreta') { roda.modo = 'apagada'; await escurecer(g, 1, 0.01); }
      bolota.group.visible = true; bolota.group.position.copy(ninho); bolota.miolo.quaternion.identity(); bolota.miolo.scale.setScalar(RAIO_DA_BOLOTA); raridadeNaCor = quer; pintar(quer, quer, 0, 0.6); bolota.vazar(0.95, RAIO[quer]);
      if (quer === 'rara' || quer === 'dourada') roda.corDasLuzes.set(quer === 'dourada' ? P.luzinhaDaRodaOuro : P.raioRaro);
      daVez.pulando = false;
    }
    // ---------------------------------------------------- 9. …e abre
    marco('abre'); daVez.semBotao(); const cor = RAIO[quer]; som('bolotaAbre'); som(({ comum: 'sorteComum', rara: 'sorteRara', dourada: 'sorteDourada', secreta: 'sorteSecreta' } as const)[quer]);
    const c0 = bolota.chapeu.position.y; void t.durante(1.05, (k) => { const s = k * 1.05; bolota.chapeu.position.set(-s * 3.4, c0 + s * 15 - s * s * 15.5, s * 2.2); bolota.chapeu.rotation.set(s * 6, s * 3, s * 7.5); if (k >= 1) bolota.chapeu.visible = false; });
    void t.durante(0.5, (k) => { const s = Math.exp(-k * 5) * Math.cos(k * 16) * 0.14; bolota.miolo.scale.set(1 - s, 1 + s, 1 - s).multiplyScalar(RAIO_DA_BOLOTA); });
    const premio = chaveiro(saiu.id), alto = (premio.userData.comprido as number) + 0.42, sobe = v3(ninho.x - 0.07, 1.62, ninho.z + 0.29), tam = 0.56 / Math.max(0.9, alto), nasce = v3(ninho.x, ninho.y + 0.12, ninho.z); palco.add(premio); premio.name = 'premio';
    brilhar(nasce, quer === 'comum' ? 24 : quer === 'rara' ? 42 : 64, quer === 'comum' ? 1.7 : 2.4, [cor, P.boiaBranca, LACA[quer]], 2.2, quer === 'comum' ? 0.9 : 1.4);
    abrirRaios(cor, TAMANHO[quer], quer === 'comum' ? 0.55 : 0.85); if (quer !== 'secreta') roda.modo = quer === 'comum' ? 'correndo' : 'cheia';
    void paraAPose(g, 0.25, UAU, UAU).then(() => paraAPose(g, 0.6, SEGURA, SEGURA)); if (quer !== 'comum') { g.comemorar('jogador'); g.comemorar('parceiro'); }
    const rumoDaLente = Math.atan2(NO_PALCO.premio.de.x - sobe.x, NO_PALCO.premio.de.z - sobe.z); mostrando = { premio, base: sobe, tam, rumo: rumoDaLente, t: 0, quer };
    await t.durante(pulou ? 0.55 : 1.15, (k) => { const s = 1 - Math.pow(1 - k, 3), estica = 1 + Math.sin(k * Math.PI) * 0.12; premio.position.lerpVectors(nasce, sobe, s); premio.scale.setScalar(tam * Math.min(1, 0.15 + s * 0.85) * estica); premio.rotation.y = rumoDaLente + (1 - s) * Math.PI * 5; });
    marco('cartao'); pressa.soltar(); pressa = null; mostrarBolsa(g.roda()); if (!saiu.novo) som('moedinhas');
    await cartaoDaSorte({ nome: chaveiroPorId(saiu.id)?.nome ?? saiu.id, raridade: saiu.raridade, novo: saiu.novo, vezes: g.quantosChaveiros(saiu.id), moedinhas: saiu.moedinhas });
    D.girando = girando = false; return premio;
  };
  let mostrando: { premio: THREE.Group; base: THREE.Vector3; tam: number; rumo: number; t: number; quer: RaridadeDoChaveiro } | null = null, chuva = 0, sumindoOsRaios = false;
  /** os raios de trás dos dois (os grandes) e um solzinho logo atrás do chaveiro */
  const abrirRaios = (cor: number, tam: number, forca: number): void => { sumindoOsRaios = false; raios.forEach((m, i) => { const mat = m.material as THREE.MeshBasicMaterial; mat.color.set(cor); m.visible = true; void t.durante(0.5, (k) => { mat.opacity = (i ? 0.32 : forca) * suave(k); m.scale.setScalar((i ? 0.86 : tam) * (0.4 + 0.6 * (1 - Math.pow(1 - k, 3)))); }); }); };
  const fecharRaios = (): void => { if (sumindoOsRaios) return; sumindoOsRaios = true; const f = raios.map((m) => (m.material as THREE.MeshBasicMaterial).opacity); void t.durante(0.35, (k) => { if (!sumindoOsRaios) return; raios.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).opacity = f[i] * (1 - k); if (k >= 1) m.visible = false; }); }); };
  // ---------------------------------------------------------------- o entardecer da chave
  const dia = momentoDoDia(o.ambiente), dusk = misturarMomentos(POR_DO_SOL, NOITE, 0.62, momentoEmBranco()), agora = momentoEmBranco(); let escuro = 0;
  const escurecer = async (g: GameAPI, ate: number, s: number): Promise<void> => { const de = escuro; await t.durante(s, (k) => { escuro = lerp(de, ate, suave(k)); g.luzDoCeu(luzDoMomento(misturarMomentos(dia, dusk, escuro, agora))); }); if (ate === 0) g.luzDoCeu(null); };

  // ================================================================== GUARDAR O PRÊMIO
  const guardar = async (g: GameAPI, premio: THREE.Group, naCintura: boolean): Promise<void> => {
    fecharRaios(); mostrando = null; const de = premio.position.clone(), e = premio.scale.x, q = g.playerPosition(), para = noPalco(v3(q.x, naCintura ? 0.62 : 0.8, q.z)), r = premio.rotation.y;
    g.som('pegar'); await t.durante(0.55, (k) => { const s = suave(k); premio.position.lerpVectors(de, para, s); premio.position.y += Math.sin(k * Math.PI) * 0.22; premio.scale.setScalar(lerp(e, naCintura ? 0.12 : 0.02, s)); premio.rotation.y = r + s * Math.PI * 2; });
    palco.remove(premio); if (naCintura) { g.pendurarNaCintura(premio.userData.chaveiro as string); brilhar(para, 14, 1.0, [P.raioDourado, P.boiaBranca], 1.6, 0.7); g.som('moeda'); }
    bolota.group.visible = false; roda.sumida = -1; roda.aceso = null;
  };

  // ================================================================== O TOTEM
  const maisBarato = (g: GameAPI): number | null => { let m: number | null = null; for (const c of CHAVEIROS) { const v = PRECO_EM_MOEDINHAS[c.raridade]; if (v !== null && !g.quantosChaveiros(c.id) && (m === null || v < m)) m = v; } return m; };
  const temDoDia = (g: GameAPI): boolean => g.roda().doDia;
  const pegarADoDia = async (g: GameAPI): Promise<void> => {
    if (!temDoDia(g)) return;
    const f = roda.fichaDoDia, de = noPalco(f.getWorldPosition(v3(0, 0, 0))); void paraAPose(g, 0.35, ESTICA_A_FICHA, SEGURA); await t.esperar(0.35);
    g.pegarFichaDoDia(); f.visible = false; palco.add(ficha); ficha.visible = true; g.som('pegar'); const q = g.playerPosition(), para = noPalco(v3(q.x, 0.9, q.z));
    await t.durante(0.55, (k) => { ficha.position.lerpVectors(de, para, suave(k)); ficha.position.y += Math.sin(k * Math.PI) * 0.35; ficha.rotation.set(0, k * 7, 0); ficha.scale.setScalar(k < 0.7 ? 1 : lerp(1, 0.2, (k - 0.7) / 0.3)); });
    palco.remove(ficha); ficha.scale.setScalar(1); mostrarBolsa(g.roda()); g.som('moedinhas'); await paraAPose(g, 0.3, PARADO, PARADO);
  };
  /** a conversa depois de um prêmio: só quando ele merece (comum repetido não para o jogo) */
  const comentar = async (g: GameAPI, s: OQueSaiu): Promise<void> => {
    const n = giros(g), f = chaveiroPorId(s.id), nome = f?.nome ?? '';
    if (s.raridade === 'secreta') { await conversa(g, [[A, 'Esse chaveiro é uma chave.'], [R, 'É uma chave de VERDADE.'], [A, 'Com um coração na ponta. Onde foi que a gente viu um coração igual?'], [R, 'Na fechadura do chalé grandão. Lá em cima.'], [A, 'Será que o dono do condomínio sabe o que ela abre?']]); return; }
    if (!s.novo) { if (g.flag('chales:primeiro-repetido')) return; g.setFlag('chales:primeiro-repetido'); await conversa(g, [[A, 'Esse a gente já tinha.'], [R, 'Mas veio com moedinha, olha.'], [A, 'Juntando bastante, dá pra trocar por um que falta.'], [R, 'Então repetido também presta.']]); return; }
    // quem os dois conhecem de perto ganha a festa dele, na primeira vez em que sai
    const festa = f && FESTAS[f.figura]; if (festa && !g.flag(`chales:festa:${f.figura}`)) { g.setFlag(`chales:festa:${f.figura}`); await conversa(g, festa); return; }
    if (n <= 1 && qual === 'vovó') { await conversa(g, [[R, `${nome}!`], [A, 'A da vovó é outra coleção mesmo!'], [R, 'Então agora são duas rodas.'], [A, 'E a mesma quantidade de fichas.']]); return; }
    if (n <= 1) { await conversa(g, [[R, `${nome}!`], [A, 'Que coisa mais bem feitinha!'], [R, 'Tava boiando no rio dentro de uma BOLOTA.'], [A, 'Vou pendurar na cintura agora mesmo.']]); return; }
    const raras: ReadonlyArray<readonly Fala[]> = [[[A, 'Rosada! Quando fica rosada é boa!'], [R, 'Eu vi primeiro.']], [[R, 'Olha o acabamento disso.'], [A, 'Você falou igual vendedor.']], [[A, 'Esse vai combinar com tudo.'], [R, 'Você fala isso de todos.']]];
    const ouros: ReadonlyArray<readonly Fala[]> = [[[R, 'DOURADO!'], [A, 'DOURADO!'], [R, 'Não derruba.'], [A, 'Eu não vou derrubar!']], [[A, 'Eu não acredito.'], [R, 'Belisca eu.'], [A, 'Pronto.'], [R, 'Ai. É verdade.']]];
    if (s.raridade === 'rara') await conversa(g, raras[n % raras.length]); else if (s.raridade === 'dourada') await conversa(g, ouros[n % ouros.length]);
  };
  const apresentar = async (g: GameAPI): Promise<void> => {
    const G = turma.gravetinho.group; turma.soltar(false); turma.gravetinho.tarefa = 'esperar'; turma.gravetinho.galhoNaBoca.visible = false; const la = no({ x: 4.62, z: -5.72 }), olha = no({ x: 5.75, z: -4.6 }); G.position.set(la.x, M.deque.y, la.z); G.rotation.y = giroPara(la, olha.x, olha.z);
    await cam.ir(tomada({ de: v3(3.75, 1.7, -3.55), para: v3(5.25, 0.85, -5.95), fov: 48 }), 1.3);
    if (qual === 'vovó') await conversa(g, [
      [GRAVETINHO, 'Essa é a vovó!'], [R, 'Tem OUTRA?'], [GRAVETINHO, 'O vovô pescava tudo sozinho e misturava. Aí a vovó falou: “cada um com a sua roda”.'],
      [A, 'E o que vem na dela?'], [GRAVETINHO, 'Gente! Quer dizer, chaveiro de gente. E de bicho. Tem um de leque que abre TUDO.'], [A, 'De leque?'], [R, '…de leque?'],
      [GRAVETINHO, 'É igual à do vovô: ficha na boca, puxão no rabo. Mas pede licença, que ela é chique.'], [GRAVETINHO, 'Toma, essa é minha. Ela disse que é pra vocês não irem embora sem nada.'],
    ]); else await conversa(g, [
      [GRAVETINHO, 'Cai MUITA coisa nesse rio.'], [GRAVETINHO, 'Minha mãe guarda tudo em bolota, pra não molhar. Aí a roda pesca.'],
      [A, 'E o que tem dentro?'], [GRAVETINHO, 'Chaveiro! Cada um de um jeito. Tem um que brilha.'],
      [GRAVETINHO, 'Dá uma ficha pro vovô e puxa o rabo dele.'], [R, 'Puxar o RABO do seu avô?'], [GRAVETINHO, 'Ele é de madeira. O de verdade não deixa.'],
      [GRAVETINHO, 'Toma, a primeira é minha. E todo dia o vovô segura uma pra vocês.'],
    ]);
    g.ganharFichas(1); mostrarBolsa(g.roda()); g.som('pegar'); g.setFlag(conto.flag); g.unlock(conto.memoria);
  };
  const devolverOGravetinho = (): void => { turma.gravetinho.tarefa = 'nadar'; turma.soltar(true); };

  const ponto = no(PONTO), prompt = w.interact({
    id: conto.id, x: ponto.x, z: ponto.z, radius: 1.5, label: 'Pescar uma bolota', icon: '🎡', highlight: roda.group,
    onInteract: async (g) => {
      const primeira = !g.flag(conto.flag); g.lockPlayer(true); noTotem(g); posar(g, 'jogador', PARADO); posar(g, 'parceiro', PARADO); mostrarBolsa(g.roda());
      if (primeira) await apresentar(g); else await cam.ir(T.dar, 1.2);
      await pegarADoDia(g);
      let girou = 0;
      for (;;) {
        const s = g.roda(), barato = maisBarato(g), da = barato !== null && s.moedinhas >= barato, op: string[] = [];
        if (s.fichas) op.push(girou ? `Girar de novo (${s.fichas})` : conto.ficha); if (da) op.push('Trocar moedinhas'); op.push(girou ? 'Chega por hoje' : 'Agora não');
        const fala = s.fichas ? `Vocês têm ${s.fichas} ${s.fichas === 1 ? 'ficha' : 'fichas'}.` : girou ? 'As fichas acabaram. Os peixes do remanso sempre acham mais, e a cachoeira também.' : `${conto.boca}, mas vocês estão sem ficha. Os peixes do remanso sempre acham uma.`;
        const r = op[await g.ask(fala, op)];
        if (r === 'Trocar moedinhas') { await g.abrirColecaoDeChaveiros(true); mostrarBolsa(g.roda()); continue; }
        if (!s.fichas || r === op[op.length - 1]) break;
        const saiu = depuracaoDaRoda.forcar ?? g.girarARoda(qual); if (!saiu) break;
        if (girou === 0 && primeira) devolverOGravetinho();
        const premio = await girar(g, saiu, giros(g) > 2); girou++;
        await comentar(g, saiu);
        const usa = (saiu.novo || saiu.raridade !== 'comum') && await g.ask(`${chaveiroPorId(saiu.id)?.nome ?? ''}: pendurar na cintura?`, ['Pendurar', 'Só guardar']) === 0;
        await guardar(g, premio, usa); if (escuro > 0) await escurecer(g, 0, 1.2);
        velAlvo = 0.32; agitoAlvo = 0; roda.modo = 'dormindo'; roda.corDasLuzes.set(P.luzinhaDaRodaAcesa); posar(g, 'jogador', PARADO); posar(g, 'parceiro', PARADO);
      }
      // (de onde vem mais ficha: uma vez só, até a dupla achar o tablado da pescaria)
      if (girou && !g.roda().fichas && !g.flag('chales:pescaria') && !g.flag('chales:dica-da-pescaria')) { g.setFlag('chales:dica-da-pescaria'); await conversa(g, [[A, 'E onde a gente arruma mais ficha?'], [R, 'Os peixes acham no fundo do remanso. Tem um tablado com duas almofadas lá na beira.'], [A, 'Duas almofadas? É pra gente!']]); }
      devolverOGravetinho(); mostrarBolsa(null); g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null); velAlvo = 0.32;
      if (girou) { const a = no({ x: PONTO.x - 0.6, z: PONTO.z + 0.7 }), b = no({ x: PONTO.x + 0.4, z: PONTO.z + 0.9 }); g.releasePlayer(a.x, a.z, 0.6 + giro); g.releaseCompanion(b.x, b.z, 0.6 + giro); g.lockPlayer(true); }
      await cam.voltar(girou ? 1.4 : 0.9); g.freeCompanion(); g.lockPlayer(false);
    },
  });
  void prompt;

  let olhaODia = 0; const lente = v3(0, 0, 0), viradaDosRaios = new THREE.Quaternion();
  return {
    update(quadro) {
      const dt = quadro * ritmoDoAeroporto.vezes * vezes();
      rodar(dt); roda.update(dt); for (let i = vigias.length - 1; i >= 0; i--) if (vigias[i].f()) vigias.splice(i, 1)[0].pronto(); gotas.update(dt); brilhos.update(dt); grito.update(dt); gritoB.update(dt);
      // a ficha da casa aparece na tigelinha quando o dia vira
      olhaODia -= quadro; if (olhaODia <= 0) { olhaODia = 1; roda.fichaDoDia.visible = temDoDia(g0) && g0.flag(conto.flag); }
      if (noCopo !== null) roda.noCopo(noCopo, bolota.group.position);
      if (mostrando) {
        const m = mostrando; m.t += dt;
        if (m.t > 1.15) { m.premio.rotation.y = m.rumo + Math.sin((m.t - 1.15) * 1.25) * 0.42; m.premio.position.y = m.base.y + Math.sin((m.t - 1.15) * 1.7) * 0.018; }
        if (m.quer !== 'comum') { chuva -= dt; if (chuva <= 0) { chuva = m.quer === 'dourada' ? 0.035 : 0.09; const lado = (Math.random() - 0.5) * 2.6, f = 0.2 + Math.random() * 1.1, sobe = m.quer === 'secreta'; brilhos.emitir({ x: m.base.x + 0.7 * lado + 0.7 * f, y: sobe ? 0.3 : 2.5, z: m.base.z + 0.7 * lado - 0.7 * f, vx: (Math.random() - 0.5) * 0.3, vy: sobe ? 0.35 : -0.5, vz: (Math.random() - 0.5) * 0.3, vida: 2.6, tamanho: 0.012 + Math.random() * 0.012, cor: m.quer === 'rara' ? P.raioRaro : Math.random() < 0.3 ? P.boiaBranca : P.chaveiroOuroClaro, gravidade: sobe ? -0.05 : 0.5, arrasto: 0.8, balanco: 0.5 }); } }
      }
      raios.forEach((r, i) => { if (!r.visible || !mostrando && !sumindoOsRaios) return; const c = cam.vista.de, b = mostrando?.base ?? r.position; noPalco(lente.copy(c)); if (mostrando) { p.copy(b).sub(lente).normalize(); r.position.copy(b).addScaledVector(p, i ? 0.22 : 2.5); r.position.y -= mostrando.tam * 0.5; } r.lookAt(c); r.quaternion.multiply(viradaDosRaios.setFromAxisAngle(eixo.set(0, 0, 1), (i ? -0.16 : 0.24) * giroDosRaios)); });
      giroDosRaios += dt;
    },
  };
}
let giroDosRaios = 0;
