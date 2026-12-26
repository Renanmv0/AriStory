import * as THREE from 'three';
import type { SceneDef } from '../core/types';
import { A, CameraDePerto, conversa, R, relogio, type Fala } from '../eventos/aeroporto/ajudantes';
import { radioDoAeroporto } from '../eventos/aeroporto/radioDoRamon';
import { CONHECEU_A_AMALIA, montarAAmaliaNaPorta } from '../eventos/aeroporto/turmaDoVoo';
import { NA_PORTA_DO_AVIAO } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { fundir } from '../world/fundir';
import { pocaDeLuz } from '../world/furniture';
import { AVIAO } from '../world/aeroporto/aviaoBebito';
import { CORREDOR, lajeDoCorredor, muretaDoCorredor, painelDeComando, paredeDoCorredor, sanfona, tapeteBemVindos } from '../world/aeroporto/corredor';
import { muretaDeVidro } from '../world/aeroporto/estrutura';
import { canteiroDeBambu } from '../world/aeroporto/mobiliario';
import { pisoDePlacas } from '../world/texturasDeChao';
import { CHAO_DO_PATIO, embasamento, PatioDosAvioes } from '../world/aeroporto/patio';

/**
 * =============================================== O AEROPORTO — O CORREDOR QUE ACOPLA NO AVIÃO
 *
 * Um "L" suspenso em cima do pátio: sai do terminal em `+Z`, vai para `−Z`, vira à esquerda e
 * termina na sanfona encostada na porta do avião. As paredes altas (com janela, cartaz e
 * corrimão) ficam do lado de `−X` e de `−Z`; do lado da câmera, mureta baixa — e dá para ver
 * o avião inteiro crescendo enquanto se anda.
 */
const L = CORREDOR.largura, M = L / 2, ZI = 11, ZR = -5, XF = -11.5;
/** a sanfona ocupa 0,84 m; a porta do avião encosta nela */
const AV = { x: XF - 0.84 - 1.8, z: ZR - AVIAO.porta.z } as const;

export const corredorDoAviao: SceneDef = {
  id: 'corredor-do-aviao',
  name: 'O corredor do avião',
  subtitle: 'portão ♥',
  ambient: { sky: P.aeroCeu, fog: P.aeroCeu, fogNear: 95, fogFar: 230, sunColor: 0xfff4de, sunIntensity: 2.1, sunDir: [7, 15, 9], ambientColor: 0xdfeaf0, ambientIntensity: 1.35 },
  spawn: { x: 0, z: ZI - 1.6, facing: Math.PI },
  entries: { terminal: { x: 0, z: ZI - 1.6, facing: Math.PI }, aviao: { x: XF + 1.2, z: ZR, facing: -Math.PI / 2 } },
  build(w) {
    const g0 = w.game, t = relogio(w), cam = new CameraDePerto(g0, t), V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z); const chao = -CHAO_DO_PATIO;
    const patio = new PatioDosAvioes(w, { z0: ZI - 3, frente: ZI + 22, avioes: [AV, { x: AV.x + 30, z: AV.z - 4 }], torre: { x: 30, z: -58 } }); let fora = false; w.onUpdate((dt) => patio.update(dt, fora)); patio.arrumar(2.6);

    // ============================================================ o "L"
    const c1 = ZI - (ZR + M), z1 = (ZI + ZR + M) / 2, c2 = M - XF, x2 = (M + XF) / 2;
    w.add(fundir(w.place(lajeDoCorredor(L, c1, chao, [[0, c1 / 2 - 1.4], [0, -c1 / 2 + 3]]), 0, 0, z1))); w.add(fundir(w.place(lajeDoCorredor(L, c2, chao, [[0, c2 / 2 - 1.6]]), x2, 0, ZR, Math.PI / 2)));
    // o trecho 1: a parede alta em −X (gira para olhar para +X) e a mureta em +X
    const alta1 = ZI - ZR - M, meio1 = (ZI + ZR + M) / 2; w.add(fundir(w.place(paredeDoCorredor(alta1, [-5.2, -1.4, 4.4], [{ x: 1.6, qual: 'janela' }, { x: 6.2, qual: 'mala' }, { x: -3.3, qual: 'saudade' }]), -M, 0, meio1, Math.PI / 2))); w.blockBox(-M - 0.05, meio1, 0.12, alta1 / 2);
    const m1 = ZI - ZR + M; w.add(fundir(w.place(muretaDoCorredor(m1), M, 0, (ZI + ZR - M) / 2, Math.PI / 2))); w.blockBox(M, (ZI + ZR - M) / 2, 0.1, m1 / 2);
    // o trecho 2: a parede alta em −Z e a mureta em +Z
    w.add(fundir(w.place(paredeDoCorredor(c2, [-5.0, -1.4, 4.9], [{ x: -3.2, qual: 'juntos' }, { x: 1.8, qual: 'saudade' }]), x2, 0, ZR - M))); w.blockBox(x2, ZR - M - 0.05, c2 / 2, 0.12);
    const m2 = -M - XF; w.add(fundir(w.place(muretaDoCorredor(m2), (-M + XF) / 2, 0, ZR + M))); w.blockBox((-M + XF) / 2, ZR + M, m2 / 2, 0.1);
    w.add(fundir(w.place(sanfona(6), XF, 0, ZR))); for (const s of [-1, 1]) w.blockBox(XF - 0.45, ZR + s * (M + 0.05), 0.5, 0.14); w.blockBox(XF - 0.92, ZR, 0.12, M);
    const tapete = w.add(w.place(tapeteBemVindos(), XF + 0.95, 0.004, ZR, Math.PI / 2)); void tapete;
    // a volta: o portão do terminal (visto por trás, baixinho: ele fica do lado da câmera)
    w.blockBox(0, ZI + 0.05, M, 0.12);
    // o terraço do terminal, de onde o corredor sai
    const TE = { l: 26, p: 11 }; w.add(fundir(w.place(embasamento(TE.l, TE.p), 0, 0, ZI + TE.p / 2 + 0.1))); w.patch(0, ZI + TE.p / 2 + 0.1, TE.l, TE.p, P.concrete, 0, 0.004, pisoDePlacas(2));
    for (const s of [-1, 1]) { const l = TE.l / 2 - M; w.add(fundir(w.place(muretaDeVidro(l), s * (M + l / 2), 0, ZI + 0.2))); w.add(fundir(w.place(canteiroDeBambu(5.2, 1.1, 1.8, 73 + s * 3), s * 7.2, 0, ZI + 1.4))); }
    w.add(fundir(w.place(muretaDoCorredor(L), 0, 0, ZI)));
    w.door({ x: 0, z: ZI - 0.8, to: 'sala-de-embarque', entry: 'do-corredor', label: 'Voltar pra sala de embarque', icon: '↩️', radius: 1.2 });
    const comando = w.add(fundir(w.place(painelDeComando(), XF + 0.75, 0, ZR - M + 0.36))); w.blockBox(XF + 0.75, ZR - M + 0.36, 0.34, 0.24);
    for (const [x, z] of [[0, 7], [0, 1], [-1, ZR], [-7, ZR]] as const) w.add(w.place(pocaDeLuz(2.2, 0xffe2ae, 0.14), x, 0.012, z));

    // ============================================================ o que se faz no caminho
    let apertou = 0;
    w.interact({
      id: 'corredor:comando', x: XF + 1.0, z: ZR - 0.35, radius: 1.0, label: 'Olhar o painel de comando', icon: '🕹️', highlight: comando,
      onInteract: async (g) => {
        await conversa(g, [[A, 'Tem um botão escrito "não aperte".']]); if (await g.ask('…', ['Não apertar', 'Apertar']) === 0) { await conversa(g, [[R, 'Que orgulho de você.'], [A, 'Doeu.']]); return; }
        g.som('buzina'); await conversa(g, apertou++ === 0 ? [[R, 'ARI!'], [A, 'Foi sem querer com querer.']] : [[R, 'De novo?!'], [A, 'Agora ele está com saudade de mim.']]); g.unlock({ id: 'viagem-botao', title: 'Não aperte', place: 'O corredor do avião', note: 'Ele apertou.', icon: '🔴' });
      },
    });
    w.interact({
      id: 'corredor:janela', x: 0, z: -0.7, radius: 1.5, label: 'Olhar pela janela', icon: '🪟',
      onInteract: async (g) => {
        g.lockPlayer(true); g.releasePlayer(-0.62, 0.55, -1.9); g.releaseCompanion(-0.62, -1.95, -1.2); g.lockPlayer(true); g.holdCompanion(-6, -0.4); fora = true; await cam.ir({ de: V(1.5, 1.95, -0.7), para: V(-M, 1.42, -0.7), fov: 52 }, 1.6);
        const f: readonly Fala[] = [[R, 'A janela é sua. Eu fico no meio.'], [A, 'Você sempre fica no meio.'], [R, 'É que no meio eu encosto em você.']]; await conversa(g, f);
        await cam.voltar(); fora = false; g.freeCompanion(); g.lockPlayer(false);
      },
    });
    w.interact({
      id: 'corredor:cartaz', x: -4.6, z: ZR + 0.3, radius: 1.3, label: 'Ver o cartaz', icon: '🖼️',
      onInteract: async (g) => { g.lockPlayer(true); await cam.ir({ de: V(x2 - 3.2, 1.6, ZR + 0.9), para: V(x2 - 3.2, 1.55, ZR - M), fov: 46 }); await conversa(g, [[A, '"Destino: juntos. O resto é escala."'], [R, 'Quem escreveu isso estava apaixonado.'], [A, 'Ou com sono.'], [R, 'Dá na mesma.']]); await cam.voltar(); g.lockPlayer(false); },
    });
    const { receber } = montarAAmaliaNaPorta(w, t, cam, XF + 0.85, ZR + 0.82); radioDoAeroporto(w, 'corredor');
    w.interact({
      id: 'corredor:aviao', x: XF + 0.5, z: ZR - 0.15, radius: 1.1, label: 'Entrar no avião', icon: '✈️', priority: 1,
      onInteract: async (g) => {
        if (g.flag(NA_PORTA_DO_AVIAO)) { g.goTo('dentro-do-aviao', 'porta'); return; } if (!g.flag(CONHECEU_A_AMALIA)) await receber(g);
        g.lockPlayer(true); g.releasePlayer(XF + 0.75, ZR - 0.02, -Math.PI / 2); g.releaseCompanion(XF + 0.75, ZR - 0.72, -Math.PI / 2); g.lockPlayer(true); fora = true;
        await cam.ir({ de: V(XF + 5.4, 2.5, ZR + 0.5), para: V(XF - 1, 1.25, ZR), fov: 52 }, 1.8);
        await conversa(g, [[A, 'Chegamos na porta.'], [R, 'Pé direito primeiro?'], [A, 'Pé direito, beijo na lataria e tapinha.'], [R, 'Tapinha?'], [A, 'Pra ele saber que é a gente.']]);
        g.som('tocaAqui'); g.soltarCoracoes(4); g.setFlag(NA_PORTA_DO_AVIAO); g.unlock({ id: 'viagem-porta', title: 'Na porta do avião', place: 'O corredor do avião', note: 'Pé direito, beijo na lataria e um tapinha.', icon: '✈️' });
        await conversa(g, [[R, 'E agora, pra onde?'], [A, 'Surpresa. Até pra gente.']]);
        await cam.voltar(0.7); fora = false; g.freeCompanion(); g.lockPlayer(false); g.goTo('dentro-do-aviao', 'porta');
      },
    });
    w.setBounds(XF - 0.5, ZR - M + 0.2, M - 0.2, ZI - 0.3);
  },
};
