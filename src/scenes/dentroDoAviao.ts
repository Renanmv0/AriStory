import * as THREE from 'three';
import type { GameAPI, SceneDef } from '../core/types';
import { ARI } from '../characters/cast';
import { A, CameraDePerto, conversa, R, relogio, ritmoDoAeroporto, type Fala } from '../eventos/aeroporto/ajudantes';
import { decolar, pousar, TOMADAS, type Palco } from '../eventos/aeroporto/decolagem';
import { CONHECEU_OS_PILOTOS, JA_VOOU, montarTurmaDoVoo, SOUBE_DA_PROMESSA } from '../eventos/aeroporto/turmaDoVoo';
import { oCapyNoAviao } from '../eventos/aeroporto/feriasDoCapy/naViagem';
import { EMBARCADOS, VOANDO } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { fundir } from '../world/fundir';
import { pocaDeLuz } from '../world/furniture';
import { bagageiros, banheiroDoAviao, CABINE as C, carrinhoDeBordo, cascaDoAviao, copaDoFundo, cozinhaDeBordo, divisoria, poltronasDoAviao, portaDoAviao } from '../world/aeroporto/cabineDoAviao';
import { cartaoDeSeguranca } from '../world/aeroporto/cartaoDeSeguranca';
import { Cockpit } from '../world/aeroporto/cockpit';
import { ForaDoAviao } from '../world/aeroporto/foraDoAviao';

/**
 * =============================================== O AEROPORTO — DENTRO DO AVIÃO DA WMB AIRLINES
 *
 * O avião cortado como casinha de boneca, com o nariz em `+X`: a cabine dos pilotos, a entrada (a porta, a cozinha de
 * bordo), as cinco fileiras (a 12 é a dos dois) e, no fundo, o banheiro e a copa. A cena vale parada no portão e
 * voando (`VOANDO`): o que muda é o mundo lá fora (`ForaDoAviao`) e onde a Amália está. A decolagem mora em
 * `eventos/aeroporto/decolagem.ts`.
 */
export const dentroDoAviao: SceneDef = {
  id: 'dentro-do-aviao',
  name: 'Voo A+R 1212',
  subtitle: 'fileira 12, os dois do lado esquerdo',
  ambient: { sky: P.aeroCeu, fog: P.aeroCeu, fogNear: 95, fogFar: 230, sunColor: 0xfff4de, sunIntensity: 1.9, sunDir: [5, 15, 11], ambientColor: 0xe6eef2, ambientIntensity: 1.5 },
  musica: (g) => (g.flag(VOANDO) ? 'nas-nuvens' : undefined),
  spawn: { x: C.porta.x, z: -1.15, facing: 0 },
  entries: { porta: { x: C.porta.x, z: -1.15, facing: 0 }, poltrona: { x: C.nossa + 0.4, z: 0, facing: Math.PI / 2 }, fundo: { x: -3.4, z: 0, facing: -Math.PI / 2 }, pilotos: { x: 7.4, z: 0, facing: Math.PI / 2 } },
  build(w) {
    const g0 = w.game, t = relogio(w), cam = new CameraDePerto(g0, t), noAr = g0.flag(VOANDO); if (!g0.flag(EMBARCADOS)) g0.setFlag(EMBARCADOS);

    // ============================================================ o avião
    w.add(fundir(cascaDoAviao())); for (const l of poltronasDoAviao()) w.add(l); w.add(fundir(bagageiros()));
    w.add(fundir(w.place(divisoria(), 5.32, 0, 0))); w.add(fundir(w.place(divisoria(false), C.anteparo, 0, 0)));
    w.add(fundir(w.place(cozinhaDeBordo(), 6.6, 0, 1.96)));
    const banheiro = w.add(fundir(w.place(banheiroDoAviao(), C.banheiro.x, 0, C.banheiro.z))); w.add(fundir(w.place(copaDoFundo(), C.fundo + 0.42, 0, 0.72, Math.PI / 2))); w.add(fundir(w.place(carrinhoDeBordo(), -3.35, 0, 1.62)));
    const cockpit = new Cockpit(); w.add(fundir(cockpit.group)); cockpit.deUmaVez(noAr); w.onUpdate((dt) => cockpit.update(dt * ritmoDoAeroporto.vezes)); const folha = w.add(fundir(portaDoAviao()));
    const porta = (k: number): void => { folha.position.set(C.porta.x + 1.22 * Math.min(1, k * 1.4), 0, -0.24 * Math.min(1, k * 4)); }; porta(noAr ? 0 : 1);
    const fora = new ForaDoAviao(w); fora.ir(noAr ? 'voo' : 'chao'); w.onUpdate((dt) => fora.update(dt * ritmoDoAeroporto.vezes)); w.root.userData.foraDoAviao = fora; // (o teste olha por aqui)
    for (const [x, z, r] of [[C.nossa, -1.5, 1.6], [6.6, -0.2, 1.7], [-4.6, 0.4, 1.7]] as const) w.add(w.place(pocaDeLuz(r, 0xffe2ae, 0.16), x, 0.014, z));

    // ---- os colisores: as paredes, os dois blocos de poltronas, as divisórias e os móveis
    w.blockBox(2, -2.62, 9, 0.12); w.blockBox(2, 2.62, 9, 0.12); w.blockBox(C.fundo - 0.1, 0, 0.14, 2.7);
    for (const s of [-1, 1]) { w.blockBox(1.1, s * 1.63, 3.66, 0.94); for (const x of [5.32, C.anteparo]) w.blockBox(x, s * 1.62, 0.08, 0.96); }
    w.blockBox(6.6, 1.96, 0.98, 0.4); w.blockBox(C.banheiro.x, C.banheiro.z, 0.85, 0.75); w.blockBox(C.fundo + 0.36, 0.72, 0.36, 1.55); w.blockBox(-3.35, 1.62, 0.44, 0.27); w.blockBox(10.0, 0, 1.12, 2.2);
    w.setBounds(C.fundo + 0.4, -2.4, 8.4, 2.4);

    // ============================================================ a turma
    const turma = montarTurmaDoVoo(w, t, cam, fora);
    oCapyNoAviao(w, cam);

    // ============================================================ sentar na 12
    const banco = new THREE.Object3D(); banco.position.set(C.nossa + 0.03, 0, 0); w.root.add(banco); const y = C.assento + 0.012 - 0.53 + 0.06;
    const sentar = (g: GameAPI): void => { const ariJoga = g.playerId() === ARI.id, z = (ari: boolean): number => (ari ? -C.lugares[1] : -C.lugares[0]); g.ridePlayer(banco, new THREE.Vector3(0, y, z(ariJoga)), 1, Math.PI / 2); g.rideCompanion(banco, new THREE.Vector3(0, y, z(!ariJoga)), 1, Math.PI / 2); g.setSitting(true); };
    const levantar = (g: GameAPI): void => { g.setSitting(false); g.releasePlayer(C.nossa + 0.45, 0, Math.PI / 2); g.releaseCompanion(C.nossa - 0.45, 0, Math.PI / 2); g.lockPlayer(false); };
    const palco: Palco = { w, t, cam, fora, turma, cockpit, sentar, porta }; turma.pousar.fazer = (g) => pousar(g, palco); w.root.userData.decolar = (desde: Parameters<typeof decolar>[2]) => { sentar(g0); return decolar(g0, palco, desde); }; w.root.userData.palco = palco; // (o teste começa daqui)
    const NO_CHAO: ReadonlyArray<readonly Fala[]> = [
      [[A, 'A janela é minha!'], [R, 'Está no cartão.'], [A, 'Eu sei. Eu gosto de falar.']],
      [[R, 'O encosto deita.'], [A, 'Dois centímetros.'], [R, 'Os dois centímetros mais caros do mundo.']],
      [[A, 'Se eu dormir, me acorda na hora do lanche.'], [R, 'Você sempre acorda na hora do lanche.']],
    ];
    const NO_CEU: ReadonlyArray<readonly Fala[]> = [
      [[A, 'Aquela nuvem é um gato deitado.'], [R, 'Zangado?'], [A, 'É o Pelusa. Ele veio.']],
      [[R, 'Me empresta o ombro?'], [A, 'Ele é seu. Eu que uso emprestado.']],
      [[A, 'Lá embaixo tem alguém olhando pra cima agora.'], [R, 'A Dona Preguiça.'], [A, 'Tchau, Dona Preguiça!'], [R, 'Até ela terminar o aceno, a gente já voltou.']],
      [[R, 'Dá pra andar nessa nuvem?'], [A, 'Dá. Uma vez só.']],
    ];
    let vez = 0;
    w.interact({
      id: 'aviao:sentar', x: C.nossa, z: -0.2, radius: 0.72, label: 'Sentar na fileira 12', icon: '💺',
      onInteract: async (g) => {
        g.lockPlayer(true); sentar(g); await cam.ir(TOMADAS.dois, 1.3); const falas = noAr ? NO_CEU : NO_CHAO; await conversa(g, falas[vez++ % falas.length]);
        for (;;) {
          const i = await g.ask(noAr ? 'As nuvens passam devagarinho.' : 'Os cintos estão abraçados.', noAr ? ['Olhar pela janela', 'Encostar a cabeça', 'Levantar'] : ['Olhar pela janela', 'Ler o cartão de segurança', 'Pronto pra decolar!', 'Levantar']);
          if (i === 0) { await cam.ir(TOMADAS.janela, 1.3); await t.esperar(1.2); await conversa(g, noAr ? [[A, 'Parece algodão.'], [R, 'Parece chantilly.'], [A, 'Você está com fome.']] : [[A, 'Dá pra ver a asa! E o portão seis!'], [R, 'As nossas malas já estão aqui embaixo.'], [A, 'Oi, malas.']]); if (noAr) { await t.esperar(2.5); g.unlock({ id: 'viagem-nuvens', title: 'Algodão ou chantilly', place: 'Nas nuvens', note: 'Da janela da 12A.', icon: '🪟' }); } await cam.ir(TOMADAS.dois, 1.1); }
          else if (noAr && i === 1) { g.soltarCoracoes(3); g.som('beijo'); await conversa(g, [[A, 'Está confortável?'], [R, 'Mais ou menos.'], [A, 'Quer que eu saia?'], [R, 'Se você sair eu grito.']]); await t.esperar(1.6); }
          else if (!noAr && i === 1) { g.som('folhear'); await g.lerCarta(cartaoDeSeguranca()); await conversa(g, [[A, '"Leia abraçado."'], [R, 'Regra é regra.']]); }
          else if (!noAr && i === 2) {
            if (!g.flag(CONHECEU_OS_PILOTOS)) { await conversa(g, [[R, 'Antes eu queria dar um oi pros pilotos.'], [A, 'Pode?'], [R, 'A porta está aberta. Lá na frente.']]); continue; }
            if (!g.flag(SOUBE_DA_PROMESSA) && !g.flag(JA_VOOU)) { await conversa(g, [[A, 'Você viu que tem uma foto no painel deles?'], [R, 'Vi. Quer perguntar?'], [A, 'Quero. Antes de subir.']]); continue; }
            await decolar(g, palco); return;
          } else break;
        }
        await cam.voltar(); levantar(g);
      },
    });

    // ============================================================ a porta, os rebuçados e o banheiro
    if (noAr) w.interact({ id: 'aviao:porta', x: C.porta.x, z: -1.7, radius: 0.9, label: 'Olhar a porta', icon: '🚪', onInteract: async (g) => { await conversa(g, [[A, 'Tem uma alavanca escrito "não agora".'], [R, 'Obedece essa.'], [A, 'Essa eu obedeço.']]); } });
    else w.door({ x: C.porta.x, z: -1.95, to: 'corredor-do-aviao', entry: 'aviao', label: 'Voltar pro corredor', icon: '↩️', radius: 0.8 });
    let pegou = 0;
    w.interact({ id: 'aviao:rebucados', x: 6.95, z: 1.1, radius: 0.75, label: 'Pegar um rebuçado', icon: '🍬', onInteract: async (g) => { g.som('pegar'); const f: ReadonlyArray<readonly Fala[]> = [[[A, 'Só um.'], [R, 'Isso é um?'], [A, 'É um punhado. Um.']], [[R, 'Morango ou limão?'], [A, 'Você escolhe e eu troco.']]]; await conversa(g, f[pegou++ % 2]); } });
    const pb = banheiro.getObjectByName('porta-do-banheiro')!; let foi = 0;
    w.interact({
      id: 'aviao:banheiro', x: C.banheiro.x, z: -0.42, radius: 0.75, label: 'Entrar no banheiro', icon: '🚻', highlight: banheiro,
      onInteract: async (g) => {
        g.lockPlayer(true); g.releasePlayer(C.banheiro.x + 0.78, -0.32, -1.75); g.releaseCompanion(C.banheiro.x + 1.55, -0.2, -1.4); g.lockPlayer(true); g.holdCompanion(C.banheiro.x - 1, 0.25); await cam.ir({ de: new THREE.Vector3(C.banheiro.x + 0.75, 1.9, 2.85), para: new THREE.Vector3(C.banheiro.x + 0.5, 0.86, -0.9), fov: 52 });
        g.som('portaDoBebito'); await t.durante(0.6, (k) => { pb.scale.x = 1 - suaveDaPorta(k) * 0.86; });
        if (foi++ === 0) { await conversa(g, [[A, 'Cabe um.'], [R, 'Cabe meio.'], [A, 'Como que lava a mão aí dentro?'], [R, 'Uma de cada vez.']]); g.som('ploc'); await conversa(g, [[A, 'Eu apertei e fez FUUUUP.'], [R, 'É assim mesmo.'], [A, 'Eu achei que tinha ligado o avião.']]); g.unlock({ id: 'viagem-banheiro', title: 'Fuuuup', place: 'Dentro do avião', note: 'Casa de banho para meio bebito.', icon: '🚻' }); }
        else await conversa(g, [[R, 'De novo?'], [A, 'Só pra apertar o botão.'], [R, '…'], [R, 'Posso apertar também?']]);
        g.som('portaDoBebito'); await t.durante(0.5, (k) => { pb.scale.x = 0.14 + suaveDaPorta(k) * 0.86; }); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
      },
    });

    // o sopro da cabine, só voando
    if (noAr) { let falta = 0; w.onUpdate((dt) => { falta -= dt; if (falta <= 0) { falta = 3.4; g0.som('ventoDaCabine'); } }); }
  },
};
function suaveDaPorta(k: number): number { return k * k * (3 - 2 * k); }
