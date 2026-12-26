import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import type { Capy } from '../../../entities/bichos/Capy';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { CABINE as CA } from '../../../world/aeroporto/cabineDoAviao';
import { TinaDoCapy, boiaDeUnicornio, camisaDobrada, malaDoCapy } from '../../../world/aeroporto/coisasDoCapy';
import { LUGARES } from '../../../world/chales/planta';
import { fundir } from '../../../world/fundir';
import { VOANDO } from '../../ViagemDosBebitos';
import { mostrarBolsa } from '../../../ui/cartaoDaSorte';
import type { CameraDePerto, Relogio } from '../ajudantes';
import { A, R, conversa, conversa as conversar, emRoda, prosaDePerto, type Fala, type Prosa } from '../prosa';
import { dePosto } from '../turmaDoSaguao';
import { C, MalaPuxada } from './coisas';
import { CAPY_CONVIDOU, CAPY_DE_MOLHO, CAPY_EMBARCOU, FALOU_NA_FILA, FALOU_NO_AVIAO, ondeEstaOCapy } from './fase';
import { NOME_DO_RESORT } from '../../../world/chales/nome';

/**
 * O CAPY PELO CAMINHO (`fase.ts` diz onde ele está): na fila vazia do check-in, que ele anda inteira, em zigue-zague, porque
 * fila é fila; no avião, de boia; e de molho nos chalés, onde a questzinha acaba. As falas são PROVISÓRIAS.
 */

/** a fila de fitas do saguão: as duas raias (o meio de cada uma, em `z`), a ponta da volta e onde se entra e sai */
export interface FilaDoCapy { entrada: number; saida: number; volta: number; ponta: number }
export function oCapyNaFila(w: WorldBuilder, t: Relogio, cam: CameraDePerto, F: FilaDoCapy): void {
  if (ondeEstaOCapy(w.game) !== 'saguao') return;
  const capy = dePosto<Capy>(w, 'capy', F.ponta - 1.6, F.entrada, -Math.PI / 2); capy.vestir('ferias'); capy.pararDeEncarar(); const puxada = new MalaPuxada(w, capy); puxada.mala.abrir(0); puxada.atras();
  // (as curvas são largas: a mala vem na corda, e cortaria as fitas) entra pela ponta, faz a volta, chega na frente, não tem ninguém, e volta para o fim da fila
  const ROTA: ReadonlyArray<readonly [number, number]> = [[F.volta, F.entrada], [F.volta, F.saida], [F.ponta, F.saida], [F.ponta + 1.5, F.saida + 0.25], [F.ponta + 1.5, F.entrada + 0.35], [F.ponta + 0.75, F.entrada + 0.6], [F.ponta - 0.5, F.entrada]];
  let i = 0, espera = 0, falando = false; const p = capy.group.position;
  const prosa: Prosa = { bicho: capy, x: p.x, z: p.z, rosto: 0.46, giro: 0, frente: 0, longe: 1.05, lado: 1 };
  const NA_FILA = emRoda(FALOU_NA_FILA, async () => { await conversa(w.game, [[A, 'CAPY! A gente veio!'], [C, 'Vocês vieram.'], [C, 'Guardei lugar na fila.'], [R, 'Capy… não tem ninguém na fila.'], [C, 'Por isso está andando bem.'], [A, 'Dá pra fazer no totem, ali do lado. É um minutinho.'], [C, 'Fila é fila.'], [R, 'E quando você chega lá na frente?'], [C, 'Não tem ninguém. Aí eu volto pro fim.'], [A, 'Quantas vezes você já fez isso?'], [C, 'Quatro. É muito relaxante.'], [C, 'Façam o de vocês. Eu entro no avião junto.']]); },
    [async () => { await conversa(w.game, [[R, 'Ainda na fila?'], [C, 'Agora eu sou o primeiro.'], [A, 'E o último.'], [C, 'Também.']]); }, async () => { await conversa(w.game, [[A, 'A mala tá aguentando?'], [C, 'Está quieta. Quieta demais.'], [R, 'Melhor ninguém sentar nela.']]); }, async () => { await conversa(w.game, [[C, 'Ninguém correu no saguão até agora.'], [A, 'Você não tava de férias?'], [C, 'Os olhos não.']]); }]);
  const falar = w.interact({
    id: 'aeroporto:capy', x: p.x, z: p.z, radius: 1.75, label: 'Falar com o Capy', icon: '🍊', highlight: capy.group,
    onInteract: async (g) => {
      falando = true; const indo = i === 0 ? -1 : 1; capy.seguir(p.x, p.z); await t.esperar(0.1);
      // os três na raia: ele se vira, e a dupla fica na frente dele, dentro da fila
      Object.assign(prosa, { x: p.x, z: p.z, frente: indo * Math.PI / 2, lado: -indo, giro: indo * Math.PI / 2, tomada: { de: [p.x + indo * 0.8, 1.62, p.z + 3.5], para: [p.x + indo * 0.8, 0.92, p.z], fov: 43, emPe: [-indo * 0.32, 0.5] } });
      await prosaDePerto(g, cam, prosa, () => NA_FILA(g)); capy.pararDeEncarar(); falando = false;
    },
  });
  w.onUpdate((dt) => {
    puxada.update(); falar.moveTo(p.x, p.z); const reto = (i === 0 && p.x > F.volta + 2.6) || (i === 2 && p.x > F.volta + 1); falar.enabled = reto || falando;
    if (falando) return; if (espera > 0) { espera -= dt; return; }
    const [x, z] = ROTA[i]; if (Math.hypot(p.x - x, p.z - z) < 0.09) { if (i === 2) espera = 1.8; i = (i + 1) % ROTA.length; } else capy.seguir(x, z, 0.62);
  });
}

/** no avião: na fileira da frente da dupla, do outro lado do corredor, de boia de unicórnio em volta da barriga */
export function oCapyNoAviao(w: WorldBuilder, cam: CameraDePerto): void {
  const g0 = w.game; if (g0.flag(CAPY_CONVIDOU) && !g0.flag(CAPY_DE_MOLHO) && !g0.flag(CAPY_EMBARCOU)) g0.setFlag(CAPY_EMBARCOU);
  if (ondeEstaOCapy(g0) !== 'aviao') return;
  const x = CA.fileiras[1], z = CA.lugares[0], L = Math.PI / 2, capy = dePosto<Capy>(w, 'capy', x + 0.02, z, L, CA.assento + 0.05); capy.vestir('ferias'); capy.pararDeEncarar(); capy.sentarEm(x + 0.02, z, L, CA.assento + 0.05);
  const boia = fundir(boiaDeUnicornio()); boia.scale.setScalar(0.92); boia.position.set(x + 0.02, CA.assento + 0.27, z); boia.rotation.y = L; w.add(boia); const noAr = (): boolean => g0.flag(VOANDO);
  // a conversa é de poltrona para poltrona: os dois sentam na mesma fileira, do outro lado do corredor (o Ari na ponta)
  const banco = new THREE.Object3D(); banco.position.set(x + 0.03, CA.assento + 0.012 - 0.47, 0); w.root.add(banco);
  const sentar = (g: GameAPI): void => { const ari = g.playerName() === A, lugar = (dele: boolean): THREE.Vector3 => new THREE.Vector3(0, 0, -CA.lugares[dele ? 0 : 1]); g.lockPlayer(true); g.ridePlayer(banco, lugar(ari), 1, L - 0.35); g.rideCompanion(banco, lugar(!ari), 1, L - 0.35); g.setSitting(true); };
  const levantar = (g: GameAPI): void => { g.setSitting(false); g.releasePlayer(x + 0.45, 0, L); g.releaseCompanion(x - 0.45, 0, L); g.freeCompanion(); g.lockPlayer(false); };
  // (no celular em pé os três não cabem lado a lado: a câmera corta para quem fala)
  const TRES = { de: new THREE.Vector3(x + 2.3, 2.1, -0.3), para: new THREE.Vector3(x, 0.92, -0.42), fov: 53, fixa: true }, ELE = { de: new THREE.Vector3(x + 1.75, 1.62, 0.3), para: new THREE.Vector3(x, 0.84, 1.02), fovEmPe: 52, fixa: true }, DOIS = { de: new THREE.Vector3(x + 2.0, 1.95, -0.2), para: new THREE.Vector3(x, 0.98, -1.5), fovEmPe: 64, fixa: true }, emPe = innerWidth / innerHeight < 0.8;
  const conversa = async (g: GameAPI, falas: readonly Fala[]): Promise<void> => { if (!emPe) return conversar(g, falas); for (const f of falas) { cam.cortar(f[0] === C ? ELE : DOIS); await conversar(g, [f]); } };
  const falas = emRoda(FALOU_NO_AVIAO, async () => { await conversa(g0, [[A, 'Capy, por que você tá de boia?'], [C, 'A gente vai passar por cima do rio.'], [R, 'Muito por cima, Capy.'], [C, 'Então é o mais fundo que eu já vi.'], [A, 'Você escolheu a fileira da saída de emergência?'], [C, 'Hábito.'], [R, 'E a laranja? Não te mandaram guardar?'], [C, 'A moça disse que tudo tem que ir debaixo do assento. Eu disse que ela é da família.']]); },
    [async () => { await conversa(g0, noAr() ? [[R, 'Tá gostando de voar?'], [C, 'Olhei pela janela. Ninguém se afogando.'], [A, 'É nuvem, Capy.'], [C, 'Ninguém se afogando na nuvem.']] : [[A, 'Nervoso?'], [C, 'Não.'], [R, 'Você já apertou o cinto três vezes.'], [C, 'Quatro.']]); }, async () => { await conversa(g0, [[A, 'Será que o pato tá bem?'], [C, 'Ele é um profissional.'], [R, 'Ele é um brinquedo, Capy.'], [C, 'Um brinquedo profissional.']]); }]);
  w.interact({ id: 'aviao:capy', x, z: 0.2, radius: 0.72, label: 'Falar com o Capy', icon: '🍊', highlight: capy.group, onInteract: async (g) => { sentar(g); capy.conversando = true; capy.encarar(x + 1.6, -0.9); await cam.ir(emPe ? DOIS : TRES, 1.3); await falas(g); capy.conversando = false; capy.pararDeEncarar(); capy.group.rotation.y = L; await cam.voltar(); levantar(g); } });
}

/** nos chalés: numa tina só dele, do lado do ofurô, de olho fechado e laranja na cabeça */
export function oCapyDeMolho(w: WorldBuilder, cam: CameraDePerto, t: Relogio): { update(dt: number): void; /** os dois entraram no ofurô com ele do lado */ respeitar(g: GameAPI): Promise<void> } {
  if (ondeEstaOCapy(w.game) !== 'chales') return { update: () => undefined, respeitar: async () => undefined };
  const O = LUGARES.ofuro, X = O.x + 0.55, Z = O.z + 2.2, giro = 0.85, tina = new TinaDoCapy(); w.add(w.place(tina.group, X, 0, Z, giro)); w.blockCircle(X, Z, 0.55);
  const no = (f: number, l: number): [number, number] => [X + Math.sin(giro) * f + Math.cos(giro) * l, Z + Math.cos(giro) * f - Math.sin(giro) * l];
  const [cx, cz] = no(-0.06, 0), capy = dePosto<Capy>(w, 'capy', cx, cz, giro, 0.05); capy.vestir('banho'); capy.pararDeEncarar(); capy.relaxando = 1;
  const mala = malaDoCapy(), [mx, mz] = no(-0.35, -0.85); mala.abrir(0); w.add(fundir(w.place(mala.group, mx, 0, mz, giro + 0.5))); w.blockCircle(mx, mz, 0.34); w.add(fundir(w.place(camisaDobrada(), mx, 0.37, mz, giro + 0.75)));
  const boia = boiaDeUnicornio(), [bx, bz] = no(0.28, 0.88); boia.position.set(bx, 0.07, bz); boia.rotation.y = giro - 0.75; w.add(fundir(boia)); w.blockCircle(bx, bz, 0.3); // (descansando na grama, virada para quem chega)
  const [ax, az] = no(1.7, 0.1), [ex, ez] = no(1.02, 1.0), [ox, oz] = no(0.55, -1.5), [dx, dz] = no(2.4, -2.9), [px, pz] = no(0.7, 0.05);
  const prosa: Prosa = { bicho: capy, x: X, z: Z, rosto: 0.5, giro, frente: giro, lado: -1, dupla: [[ax, az], [ex, ez]], olham: [ox, oz], tomada: { de: [dx, 1.5, dz], para: [px, 0.82, pz], fov: 43, emPe: [0, 0] } };
  const falas = emRoda(CAPY_DE_MOLHO, async () => {
    const g = w.game; await conversa(g, [[A, 'CAPY!'], [C, 'Xiu.'], [C, 'Estou fazendo nada.'], [R, 'E tá conseguindo?'], [C, 'Quase. Contei três castores. Foi sem querer.'], [A, 'E a água?']]); await t.esperar(0.8);
    await conversa(g, [[C, 'Quente. Rasa. Ninguém correndo na borda.'], [C, 'Nove anos olhando pra água, e eu nunca tinha entrado.'], [R, 'E aí? Valeu a viagem?'], [C, 'Vocês vieram.'], [C, 'Normalmente eu só vejo as pessoas indo embora, molhadas.'], [A, 'Ai, Capy. Eu vou chorar.'], [C, 'Pode. É água também.']]);
    await conversa(g, [[C, 'Achei isso no fundo do rio. Reflexo.'], [R, 'Você fez um resgate nas férias?'], [C, 'Um rápido.']]); g.ganharFichas(2); mostrarBolsa(g.roda()); g.som('pegar');
    await conversa(g, [[C, 'É da roda d’água, na casa grande. Gastem com juízo.']]);
    g.unlock({ id: 'viagem-capy-de-molho', title: 'As férias do Capy', place: NOME_DO_RESORT, note: 'Nove anos olhando pra água, e ele nunca tinha entrado. Agora entrou: até o queixo, com uma laranja na cabeça.', icon: '🍊' });
  }, [
    async () => { await conversa(w.game, [[A, 'Ainda aí, Capy?'], [C, 'Ainda.'], [R, 'Seus dedos não enrugam?'], [C, 'Eu já vim enrugado.']]); },
    async () => { await conversa(w.game, [[R, 'Notícias do pato?'], [C, 'Liguei pro clube. Ninguém atendeu.'], [A, 'Isso é bom ou ruim?'], [C, 'É a cara dele.']]); },
    async () => { await conversa(w.game, [[A, 'A laranja não cai?'], [C, 'Que laranja?']]); },
  ]);
  w.interact({ id: 'chales:capy', x: ax * 0.5 + ex * 0.5, z: az * 0.5 + ez * 0.5, radius: 1.3, label: 'Falar com o Capy', icon: '🍊', highlight: capy.group, priority: 1, onInteract: async (g) => { await prosaDePerto(g, cam, prosa, () => falas(g)); capy.pararDeEncarar(); capy.group.rotation.y = giro; } });
  let vezes = 0;
  w.onUpdate((dt) => { capy.relaxando += ((capy.conversando ? 0.35 : 1) - capy.relaxando) * Math.min(1, dt * 3); });
  return { update: (dt) => tina.update(dt), respeitar: async (g) => { if (vezes++ === 0) await conversa(g, [[C, 'Podem namorar. Estou de férias de olhar.']]); } };
}
