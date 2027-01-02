import * as THREE from 'three';
import { RENAN } from '../../characters/cast';
import type { GameAPI, SceneAmbient } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { discarNoOrelhao, ORDEM_DAS_TECLAS } from '../../ui/tecladoDoOrelhao';
import { pocaDeLuz } from '../../world/furniture';
import type { PainelDePalhetas } from '../../world/aeroporto/mobiliario';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, CameraDePerto, conversa, R, ritmoDoAeroporto, suave, type Fala, type Relogio, type Tomada } from './ajudantes';
import type { MalasNaMao } from './malasNaMao';
import { BENTO, BETO, PIBBLE, RAMON } from './prosa';

/**
 * O ORELHÃO QUE LIGA DE VERDADE (pedido do Renan, 2026-12-22): disca-se QUALQUER número no teclado
 * (`ui/tecladoDoOrelhao.ts`), confirma-se no "Ligar", e alguns números guardam segredos.
 *
 * É SEGREDO (o Renan): a tela não diz que há números escondidos nem quantos; a parede só ganha rabisco do que já foi achado. As
 * pistas moram no mundo: o que a turma fala, as letras das teclas e a telefonista, quando o número não existe.
 *
 * NÚMERO NOVO: uma linha em `NUMEROS` (o número e o que fica anotado) e a ligação dele em
 * `ligacoes`. As letras das teclas são as do telefone, então um número pode ser uma PALAVRA: BEIJO é 23456, MIAU é 6428.
 * As falas são provisórias (minhas), menos o número do namoro, que é do Renan.
 */
export const DATA_DO_NAMORO = '1508'; // 15 de agosto (confirmado pelo Renan, 2026-12-22)

export interface NumeroDoOrelhao { id: string; numero: string; /** o que fica rabiscado na parede DEPOIS de achar */ nota: string }
export const NUMEROS: readonly NumeroDoOrelhao[] = [
  { id: 'walter', numero: '2828', nota: 'Walter (AU AU)' }, // AU AU
  { id: 'pelusa', numero: '6428', nota: 'Pelusa (MIAU)' }, // MIAU
  { id: 'namoro', numero: DATA_DO_NAMORO, nota: 'Aquele dia ♥' },
  { id: 'beijo', numero: '23456', nota: 'Disque BEIJO' }, // BEIJO
  { id: 'ari', numero: '274', nota: 'O passageiro da 12A (ARI)' }, // ARI
  { id: 'voo', numero: '67', nota: 'O voo atrasado… e o Gatito' }, // o voo 67 que o Ramón anuncia
  { id: 'wmb', numero: '962', nota: 'Pibble, na banheira (WMB)' }, // WMB
  { id: 'foto', numero: '214', nota: 'Bento e Beto' }, // a foto número 214 do Bento
];
const achou = (id: string): string => `viagem:ligou:${id}`;

/** o número que não se devia ligar (0000: curiosidade acha), e a voz do outro lado */
export const NUMERO_PROIBIDO = '0000', DISCOU_O_PROIBIDO = 'viagem:discou-o-proibido', DESCONHECIDA = '???';
/** já atenderam o Ramón: o orelhão não toca mais sozinho */
export const ATENDEU = 'viagem:atendeu-o-ramon';
export const TELEFONISTA = 'Telefonista', AQUELE_DIA = `${RENAN.name}, naquele dia`;

/** número que não existe: a telefonista, em roda — e ela vai soltando as pistas */
const ENGANOS: ReadonlyArray<readonly Fala[]> = [
  [[TELEFONISTA, 'Este número não existe. Ainda.'], [A, 'Ela foi muito educada.']],
  [[TELEFONISTA, 'Este telefone está desligado, ou foi pra Bariloche.'], [R, 'Sorte dele.']],
  [[TELEFONISTA, 'Número incorreto. Um lembrete: as letras das teclas também servem.'], [A, 'Dá pra discar PALAVRA?!']],
  [[TELEFONISTA, 'Não encontramos. O senhor já tentou uma data que nunca esquece?'], [R, 'Ela está falando com você.'], [A, 'Eu sei com quem ela está falando.']],
  [[TELEFONISTA, 'Este número não existe. Mas o senhor disca com muito carinho.'], [A, 'Obrigado, moça.']],
];

export interface LugarDoOrelhao { x: number; z: number; painel: PainelDePalhetas; vistaDoPainel: { de: THREE.Vector3; para: THREE.Vector3; fov: number }; /** o céu da cena, para baixar a luz e devolver */ ambiente: SceneAmbient; /** onde os dois dançam: na frente do painel, que fica aceso atrás deles */ pista: { x: number; z: number }; destaque: THREE.Object3D; malas: MalasNaMao; /** o que o Ramón testa */ teste: { ligar14Bis(): void; bis: { x: number; z: number }; girarOGlobo(): void } }

export function montarOOrelhao(w: WorldBuilder, t: Relogio, cam: CameraDePerto, l: LugarDoOrelhao): void {
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const emPe = (): boolean => innerWidth / innerHeight < 0.8;
  // deitado, o teclado fica à direita e os dois à esquerda; no celular em pé ele cobre a metade de baixo, e os dois sobem no quadro
  const discando = (): Tomada => emPe() ? { de: V(l.x + 1.6, 1.7, l.z + 4.0), para: V(l.x - 0.3, 0.15, l.z + 0.5), fov: 52 } : { de: V(l.x + 2.3, 1.95, l.z + 3.7), para: V(l.x + 0.75, 1.1, l.z + 0.3), fov: 46 };
  const FALANDO = { de: V(l.x + 1.9, 1.75, l.z + 3.5), para: V(l.x - 0.3, 1.1, l.z + 0.5), fov: 44 };
  /** colado no aparelho: só o fone e quem escuta */
  const NO_FONE = { de: V(l.x + 1.25, 1.55, l.z + 2.1), para: V(l.x + 0.06, 1.2, l.z + 0.2), fov: 40, fovEmPe: 48 };
  // de frente para a câmera, um de cada lado da boca do orelhão
  const noFone = (g: GameAPI): void => { g.releasePlayer(l.x - 0.02, l.z + 0.92, 1.35); g.releaseCompanion(l.x - 0.95, l.z + 1.0, 1.0); g.lockPlayer(true); g.holdCompanion(l.x + 1.4, l.z + 2.4); };
  const chamar = async (g: GameAPI, vezes: number): Promise<void> => { for (let i = 0; i < vezes; i++) { g.som('chamando'); await t.esperar(1.7); } g.som('chavinha'); };

  // ============================================================ AQUELE DIA (1508)
  const pista = new THREE.Object3D(); pista.position.set(l.pista.x, 0, l.pista.z); w.root.add(pista);
  const foco = pocaDeLuz(2.6, P.luzDeAbajur, 0.55); foco.name = 'foco-da-danca'; foco.position.set(l.pista.x, 0.03, l.pista.z); foco.visible = false; w.add(foco);
  const cor = (v: number | undefined, d: number): THREE.Color => new THREE.Color(v ?? d);
  /** a luz do saguão baixa para um dourado de baile, ou para o FRIO do número proibido (0 é a da cena) */
  const baixar = (g: GameAPI, k: number, frio = false): void => {
    foco.visible = !frio && k > 0.02; foco.scale.setScalar(0.6 + 0.4 * k); if (k <= 0) { g.luzDoCeu(null); return; } const a = l.ambiente, m = (x: number, y: number): number => x + (y - x) * k;
    const [ceu, sol, sombra, fs, fa] = frio ? [P.linhaFriaCeu, P.linhaFriaSol, P.linhaFriaSombra, 0.5, 0.62] as const : [P.skyDusk, P.luzDeAbajur, P.luzDeBaile, 0.75, 0.95] as const, para = (de: number | undefined, alvo: number): number => cor(de, 0xffffff).lerp(cor(alvo, 0), k).getHex();
    g.luzDoCeu({ sky: para(a.sky, ceu), fog: para(a.fog, ceu), sunColor: para(a.sunColor, sol), sunIntensity: m(a.sunIntensity ?? 2, fs), ambientColor: para(a.ambientColor, sombra), ambientIntensity: m(a.ambientIntensity ?? 1.3, fa) });
  };
  let dancando = false, u = 0; const olho = V(0, 0, 0), alvo = V(l.pista.x, 1.42, l.pista.z);
  // a câmera fica do lado da rua, de perfil para o par e balançando pouco: o painel não sai de trás deles
  const vista = (): void => { const a = Math.sin(u * 0.5) * 0.3, d = emPe() ? 4.6 : 3.1; olho.set(l.pista.x + Math.sin(a) * d, d > 4 ? 2.3 : 1.75, l.pista.z + Math.cos(a) * d); };
  w.onUpdate((quadro) => { if (!dancando) return; u += quadro * ritmoDoAeroporto.vezes; vista(); w.game.setCameraOmbro(olho, alvo, emPe() ? 54 : 48); });
  const aqueleDia = async (g: GameAPI): Promise<void> => {
    const primeira = !g.flag(achou('namoro')); await chamar(g, primeira ? 2 : 1);
    if (primeira) await conversa(g, [[AQUELE_DIA, 'Alô?'], [A, '…Renan?'], [R, 'Eu estou aqui do lado.'], [A, 'Não. É você. Só que daquele dia.'], [AQUELE_DIA, 'Quem fala?'], [A, 'É do futuro. Tenho que falar rápido, é ficha.'], [AQUELE_DIA, 'Do futuro? E… deu certo?'], [A, 'Deu. A gente está num aeroporto.'], [AQUELE_DIA, 'Os dois?'], [R, 'Os dois.'], [AQUELE_DIA, '…'], [AQUELE_DIA, 'Cuida dele pra mim.'], [R, 'Pode deixar.']]);
    else await conversa(g, [[AQUELE_DIA, 'São vocês de novo?'], [A, 'A gente só queria ouvir a música.'], [AQUELE_DIA, 'Peraí, vou pôr o fone na caixa de som.']]);
    g.som('clique'); g.setFlag(achou('namoro'));
    // o painel inteiro vira: todo destino, a mesma hora, o mesmo portão, e a situação
    const { x, z } = l.pista, deFrente = { de: V(x, 1.75, z + 3.1), para: V(x, 1.42, z), fov: 48, fovEmPe: 54, deEmPe: V(x, 2.05, z + 3.3) }; const malas = l.malas.comEles; if (malas) for (const d of ['ari', 'renan'] as const) l.malas.soltar(d).visible = false;
    const deLado = (): void => { g.releasePlayer(x - 0.46, z, 0.5); g.releaseCompanion(x + 0.46, z, -0.5); g.lockPlayer(true); g.holdCompanion(x - 0.4, z + 1.6); };
    await cam.ir(emPe() ? { ...l.vistaDoPainel, para: l.vistaDoPainel.para.clone().add(V(1.75, 0, 0)), fov: 60 } : l.vistaDoPainel, 1.6); g.trocarMusica('danca-lenta'); l.painel.dizer(DATA_DO_NAMORO); void t.durante(3.2, (k) => baixar(g, suave(k)));
    do await t.esperar(0.3); while (!l.painel.parado); await t.esperar(1.2);
    deLado(); cam.cortar(deFrente); await t.esperar(0.7);
    await conversa(g, primeira ? [[A, 'Olha o painel!'], [R, 'Caracas, com você. Paris, com você…'], [A, 'Tóquio, com você.'], [RAMON, '¡Atención! Nenhum voo sai agora. Nenhum.'], [R, 'Dança comigo no meio de um aeroporto?'], [A, 'Achei que você não ia pedir.']] : [[A, 'Todo aeroporto devia ter isso.'], [R, 'Todo aeroporto tem. Falta discar.']]);
    // a dança
    g.ridePlayer(pista, V(-0.3, 0, 0), 1, Math.PI / 2); g.rideCompanion(pista, V(0.3, 0, 0), 1, -Math.PI / 2); g.dancaLenta(R); u = 0; vista(); cam.cortar({ de: olho.clone(), para: alvo.clone(), fov: emPe() ? 54 : 48, fixa: true }); dancando = true;
    await t.esperar(5.0); await g.voltinhaNaDanca(); g.soltarCoracoes(5); g.som('beijo'); await t.esperar(3.6);
    g.dancaLenta(null); await t.esperar(1.0); dancando = false; deLado(); cam.cortar(deFrente); g.soltarCoracoes(3); await t.esperar(0.8);
    if (primeira) { await conversa(g, [[A, 'Se eu soubesse, tinha ligado antes.'], [RAMON, '…Podem voar.']]); g.unlock({ id: 'viagem-aquele-dia', title: 'Aquele dia', place: 'O orelhão do aeroporto', note: 'Eles ligaram para o dia em que tudo começou. Do outro lado, atenderam.', icon: '☎️' }); }
    void t.durante(1.4, (k) => baixar(g, 1 - suave(k))); g.trocarMusica(null); await cam.voltar(1.5); baixar(g, 0); l.painel.dizer(null); if (malas) l.malas.pegar();
  };

  // ============================================================ os outros números
  const ligacoes: Record<string, (g: GameAPI) => Promise<void>> = {
    walter: async (g) => { g.som('latido'); await g.say(['Au! Au, au!'], 'Walter'); await conversa(g, [[A, 'É do Mania! Oi, Walter! A gente vai viajar!']]); g.som('latido'); await g.say(['Auuu…'], 'Walter'); await conversa(g, [[R, 'Ele quer que traga petisco.']]); },
    pelusa: async (g) => { g.som('miado'); await g.say(['…Miau.'], 'Pelusa'); await conversa(g, [[R, 'Quem ensinou o Pelusa a atender?'], [A, 'A pergunta é quem ensinou ele a desligar na nossa cara.']]); },
    ari: async (g) => { await conversa(g, [[R, 'Alô? Quem fala?'], [A, 'Fala o seu passageiro da 12A.'], [R, 'Você tá do meu lado.'], [A, 'Mas no telefone eu fico com saudade.']]); },
    beijo: async (g) => { await conversa(g, [[TELEFONISTA, 'Disque-Beijo, boa tarde. Pra entrega ou pra retirar no local?'], [A, 'No local.'], [TELEFONISTA, 'O entregador está do seu lado.']]); g.soltarCoracoes(6); g.som('beijo'); await t.esperar(1.4); await conversa(g, [[R, 'Entregue.'], [A, 'Veio um só. Eu pedi a dúzia.']]); },
    voo: async (g) => { await conversa(g, [[RAMON, 'Voo 67, bom dia. Ainda atrasado.'], [A, 'Até quando?'], [RAMON, 'Até o último capítulo. Um momento, tem alguém na linha…'], ['Gatito', 'SIX SEVEEEN!'], [R, 'Gatito?! Como você achou esse número?'], ['Gatito', 'Professor sabe tudo. Façam a lição no avião!']]); },
    wmb: async (g) => { g.som('washMyBelly'); await conversa(g, [['Pibble', 'Alô? Wash my belly.'], [A, 'Senhor presidente, a gente está vendo o senhor daqui.'], ['Pibble', '…']]); g.som('cleanMyBelly'); await conversa(g, [['Pibble', 'Clean my belly.'], [R, 'Isso foi uma ordem?'], [A, 'Isso foi a missão da empresa.']]); },
    foto: async (g) => { await conversa(g, [[BENTO, 'Bento falando. Duração prevista da chamada: vinte segundos.'], [A, 'É da foto número 214?'], [BETO, 'É! Vocês ficaram lindos! O Bento piscou.'], [BENTO, 'Eu não pisquei. Eu descansei os olhos.'], [BENTO, 'Vinte segundos. Tchau.']]); g.som('ocupado'); await conversa(g, [[R, 'Pontual até pra desligar.']]); },
  };
  // ============================================================ O NÚMERO PROIBIDO
  /**
   * O gancho de um VILÃO que ainda não existe (pedido do Renan, 2026-12-22: "um segredo mais sombrio… uma pessoa desconhecida
   * respondendo: não ligue de novo"). Quem é, ninguém sabe: nada aqui diz nome, bicho nem gênero. Não conta para a "Lista
   * telefônica" e não dá memória; o que fica é a flag `DISCOU_O_PROIBIDO`, para o futuro pegar daqui.
   */
  const proibido = async (g: GameAPI): Promise<void> => {
    const vez = g.bump('viagem.proibido'); if (vez > 2) { await chamar(g, 1); g.som('ocupado'); await t.esperar(0.9); await conversa(g, [[TELEFONISTA, 'Este número não existe.'], [A, 'Existe, sim. A gente já ligou.'], [TELEFONISTA, 'Este número nunca existiu, senhor.']]); return; }
    await chamar(g, 1); let respira = true; void (async () => { while (respira) { g.som('linhaMuda'); await t.esperar(2.9); } })();
    await t.durante(1.8, (k) => baixar(g, suave(k), true)); await cam.ir(NO_FONE, 2.2);
    if (vez === 1) await conversa(g, [[DESCONHECIDA, '…'], [A, 'Alô?'], [DESCONHECIDA, 'Quem te deu este número?'], [A, 'Ninguém. A gente só discou.'], [DESCONHECIDA, 'Ninguém só disca.'], [R, 'Quem está falando?'], [DESCONHECIDA, '…'], [DESCONHECIDA, 'Não ligue de novo para este número.']]);
    else await conversa(g, [[DESCONHECIDA, 'Eu pedi.']]);
    respira = false; g.som('clique'); g.setFlag(DISCOU_O_PROIBIDO);
    // a luz volta falhando, como lâmpada
    await t.durante(1.5, (k) => baixar(g, k > 0.92 ? 0 : (Math.sin(k * 34) > 0.1 ? 1 - k : 1), true)); baixar(g, 0); await cam.ir(FALANDO, 0.9);
    await conversa(g, vez === 1 ? [[R, '…Foi engano.'], [A, 'Foi. Engano.'], [R, 'Disca outra coisa. Disca o Walter.']] : [[A, 'Não ligo mais. Prometo.'], [R, 'Você está com os dedos cruzados.']]);
  };

  // ============================================================ ELE TOCA SOZINHO: o Ramón testando o som de tudo
  const aparelho = l.destaque.getObjectByName('aparelho')!, riscos = l.destaque.getObjectByName('risquinhos')!;
  let tocando = false, perto = 0, ciclo = 0, tocou = false, avisou = false;
  /** toca quando a dupla passa a menos de 4,5 m, e insiste (trrrim… trrrim…) até atenderem ou irem embora */
  w.onUpdate((quadro) => {
    const g = w.game, dt = quadro * ritmoDoAeroporto.vezes, p = g.playerPosition(), longe = Math.hypot(p.x - l.x, p.z - l.z - 0.9), calado = w.root.userData.deCarrinho === true || g.flag(ATENDEU) || g.emDialogo() || g.emCameraDeCena();
    perto = longe < 4.5 && !calado ? perto + dt : 0; if (!tocando && perto > 0.8) { tocando = true; ciclo = 0; tocou = false; } if (tocando && (calado || longe > 9)) tocando = false;
    orelha.label = tocando ? 'Atender o orelhão' : 'Ligar do orelhão';
    ciclo = tocando ? (ciclo + dt) % 2.9 : 9; const bate = ciclo < 1.1; if (bate && !tocou) { g.som('telefoneTocando'); if (!avisou) { avisou = true; g.toast('O orelhão está tocando?!', '☎️'); } } tocou = bate;
    aparelho.rotation.z = bate ? Math.sin(ciclo * 62) * 0.055 : aparelho.rotation.z * Math.exp(-14 * dt); aparelho.position.y = 1.5 + (bate ? Math.abs(Math.sin(ciclo * 31)) * 0.012 : 0);
    riscos.visible = bate; if (bate) riscos.scale.setScalar(0.94 + 0.1 * Math.abs(Math.sin(ciclo * 14)));
  });
  const testeDeSom = async (g: GameAPI): Promise<void> => {
    const { bis, ligar14Bis, girarOGlobo } = l.teste, painel = emPe() ? { ...l.vistaDoPainel, fov: 66 } : l.vistaDoPainel, noBis = { de: V(bis.x + 3.4, 2.4, bis.z + 4.0), para: V(bis.x, 1.15, bis.z), fov: 48, fovEmPe: 58 };
    /** o "tac-tac-tac" do painel e o "pó-pó-pó" do 14-Bis, no relógio do jogo */
    const palhetas = async (): Promise<void> => { l.painel.bater(); for (let i = 0; i < 40 && !l.painel.parado; i++) { g.som('palheta'); await t.esperar(0.15); } }, motor = async (): Promise<void> => { ligar14Bis(); for (let i = 0; i < 9; i++) { g.som('motorDoBebito'); await t.esperar(0.34); } };
    noFone(g); g.som('chavinha'); await cam.ir(FALANDO, 1.1); await conversa(g, [[A, 'Quem liga pra um ORELHÃO?'], [R, 'Atende. É pra você.'], [A, 'Como você sabe?'], [R, 'É pra quem atender.'], [A, '…Alô?'], [RAMON, 'Probando, probando. Un, dos… ¿me escuchan?'], [A, 'Ramón?!'], [RAMON, 'Revisão geral do som. Aeroporto que soa mal estraga a despedida. Eu toco, e vocês me dizem se chegou aí.'], [RAMON, 'Número um: o bim-bom.']]);
    g.som('avisoDoAeroporto'); await t.esperar(1.9); await conversa(g, [[R, 'Chegou. Três notas.'], [RAMON, 'Com sentimento?'], [A, 'Com MUITO sentimento.'], [RAMON, 'Número dois: o painel.']]);
    await cam.ir(painel, 1.5); await palhetas(); await conversa(g, [[A, 'Chegou! Parece aplauso.'], [RAMON, 'Por isso eu agradeço toda vez que ele vira.'], [RAMON, 'Número três: o velhinho.']]);
    cam.cortar(noBis); await motor(); await conversa(g, [[R, 'O 14-Bis ainda pega?!'], [RAMON, 'Só o som, bebito. O resto dele é saudade.'], [RAMON, 'Número quatro: a buz—']]);
    const q = (w.root.userData.pibbleNoTeste as (() => THREE.Vector3) | undefined)?.() ?? V(l.x, 0, l.z), y = q.y + 0.42; g.som('washMyBelly'); cam.cortar({ de: V(q.x + 0.75, y + 0.55, q.z + 1.9), para: V(q.x, y - 0.12, q.z), fov: 44, fovEmPe: 52 }); await t.esperar(0.5);
    await conversa(g, [[PIBBLE, 'Wash my belly.'], [RAMON, '…Esse não é um som. Esse é o presidente.'], [A, 'Chegou perfeito.'], [RAMON, 'Muito bem. E agora… TODOS.']]);
    // todos de uma vez: a vista do saguão inteiro, tremendo
    cam.cortar({ de: V(17.5, 7.2, 13.8), para: V(4.5, 0, 1.5), fov: 60, fovEmPe: 78 }); girarOGlobo(); g.som('assobio'); g.som('avisoDoAeroporto'); g.som('turbina'); const tudo = Promise.all([palhetas(), motor()]);
    for (const [s, n] of [[0.5, 'plimDoCinto'], [0.9, 'cleanMyBelly'], [0.5, 'cacarejo'], [0.4, 'telefoneTocando'], [0.5, 'avisoDoAeroporto'], [0.5, 'gritoDoPibble']] as const) { await cam.tremer(s, 1.3); g.som(n); } await tudo; await t.esperar(0.9);
    cam.cortar(FALANDO); await conversa(g, [[RAMON, '…'], [RAMON, 'Que sinfonia.'], [R, 'Eu perdi um ouvido.'], [A, 'DE NOVO!'], [RAMON, 'Só faltava o telefone. Eu ligo pra ele todo dia, sabiam? Doze anos. Nunca ninguém atendeu.'], [A, 'A gente atendeu.'], [RAMON, '…Atenderam.'], [RAMON, 'Está funcionando. Usem. Um telefone parado é uma pena.']]);
    g.som('clique'); g.setFlag(ATENDEU); await conversa(g, [[R, 'Ele desligou chorando?'], [A, 'Chorando com eco.']]);
    g.unlock({ id: 'viagem-teste-de-som', title: 'Un, dos… probando', place: 'O orelhão do aeroporto', note: 'O Ramón testou o som do aeroporto inteiro. Doze anos ligando, e alguém atendeu.', icon: '🔊' });
    await cam.voltar(); g.releasePlayer(l.x, l.z + 1.1, 0.6); g.freeCompanion(); g.lockPlayer(false);
  };

  let engano = 0;
  const orelha = w.interact({
    id: 'aeroporto:orelhao', x: l.x, z: l.z + 0.95, radius: 1.4, label: 'Ligar do orelhão', icon: '☎️', highlight: l.destaque,
    onInteract: async (g) => {
      g.lockPlayer(true); if (tocando) { tocando = false; await testeDeSom(g); return; }
      noFone(g); await cam.ir(discando(), 1.1);
      if (!g.flag('viagem:usou-o-orelhao')) { await conversa(g, [[A, g.flag(ATENDEU) ? 'Agora sou eu que ligo.' : 'Isso ainda funciona?'], [R, 'Disca aí. Eu tenho uma ficha desde 2009.']]); g.setFlag('viagem:usou-o-orelhao'); }
      g.som('moeda');
      let novo = '';
      for (;;) {
        const digitado = await discarNoOrelhao({ rabiscos: [...NUMEROS.filter((n) => g.flag(achou(n.id))).map((n) => ({ numero: n.numero, texto: n.nota, novo: n.id === novo })), ...(g.flag(DISCOU_O_PROIBIDO) ? [{ numero: NUMERO_PROIBIDO, texto: '(não fomos nós que riscamos)', riscado: true }] : [])], aoTeclar: (k) => g.som('teclaDoOrelhao', ORDEM_DAS_TECLAS.indexOf(k)), aoApagar: () => g.som('chavinha') });
        novo = ''; if (digitado === null) break;
        await cam.ir(FALANDO, 0.8); const n = NUMEROS.find((q) => q.numero === digitado);
        if (n?.id === 'namoro') { await aqueleDia(g); contar(g); g.freeCompanion(); g.lockPlayer(false); return; }
        if (digitado === NUMERO_PROIBIDO) { await proibido(g); await cam.ir(discando(), 0.7); continue; }
        await chamar(g, 1);
        if (n) { await ligacoes[n.id](g); if (!g.flag(achou(n.id))) { novo = n.id; g.som('rabisco'); } g.setFlag(achou(n.id)); g.unlock({ id: 'viagem-orelhao', title: 'Alô, é do orelhão', place: 'Aeroporto', note: 'O último orelhão do Brasil atende em latido, em miado e em saudade.', icon: '☎️' }); contar(g); }
        else { g.som('ocupado'); await t.esperar(0.9); await conversa(g, ENGANOS[engano++ % ENGANOS.length]); }
        await cam.ir(discando(), 0.7);
      }
      g.som('clique'); await cam.voltar(); g.releasePlayer(l.x, l.z + 1.1, 0.6); g.freeCompanion(); g.lockPlayer(false);
    },
  });
  const contar = (g: GameAPI): void => { if (NUMEROS.every((n) => g.flag(achou(n.id)))) g.unlock({ id: 'viagem-lista-telefonica', title: 'Lista telefônica', place: 'O orelhão do aeroporto', note: 'Todos os rabiscos da parede atenderam.', icon: '📒' }); };
}
