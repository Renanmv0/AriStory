import * as T from 'three';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { embrulho, sacoDePresentes } from '../../world/natal/papaiNoel';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundirComoFundo } from '../../world/fundir';
import { CHEGADA_DO_CAPY, PRESENTE_PELUSA, SACO_DA_ESCOLA, natalAtivo } from '../Natal';
import { lenteEmPe } from './lenteEmPe';

/*
 * O SACO DA TURMA DA ESCOLA (docs/NATAL.md §1.8 e §2.2). A lista da bilheteria termina com "+ a turma da escola: o
 * saco da ceia!", e na ceia o Noel chega de Papai Noel com o saco "de vocês dois" — mas a dupla nunca enchia o saco:
 * quem jogava não sabia de onde ele tinha saído. Agora, riscado o último nome (o floco do Pelusa), os dois enchem o
 * saco ali mesmo, ao lado da árvore da sala: os oito embrulhos da turma da escola pulam um a um para dentro, a corda
 * fecha a boca, e o Noel "passa para buscar" (ele quer chegar de Papai Noel). O saco fica na sala, fechado, até a
 * primeira ida à ceia.
 *
 * Quem recarrega no meio (o floco já dado e o saco não) acha o saco aberto do lado da árvore, com o "Encher o saco da
 * turma da escola", e o lembrete aponta para ele. As falas são minhas.
 */

const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);

/*
 * Onde: do lado da árvore (em 2,55; 2,52), para o lado da mesa de jantar, longe do caminho da porta. O saco fica do
 * lado de DENTRO da sala e a dupla atrás dele, entre o saco e a parede da rua, olhando para ele — e para a câmera, que
 * vem do meio da sala (com a dupla entre a câmera e a parede, os dois apareciam de costas e a árvore enchia o quadro).
 */
const SACO = { x: 3.72, z: 1.78 };
/** a dupla, atrás do saco, um de cada lado, olhando para ele */
const EU = { x: 3.28, z: 2.36 }, ELE = { x: 4.22, z: 2.32 };
/** a pilha dos embrulhos, no chão do lado do saco, na frente do Ari (fora da linha da câmera, que o saco tapava): os dois se abaixam, pegam e jogam no saco */
const PILHA = { x: 3.3, z: 1.98 };

/** as cores de papel e fita (as mesmas da noite dos presentes) */
const PAPEIS: Array<[number, number]> = [
  [P.papaiNoelVeludo, P.fivelaDourada], [P.cachecolPinho, P.peluciaBranca], [P.fivelaDourada, P.papaiNoelVeludo], [P.capaDeLua, P.luaDourada],
];

export interface SacoDaEscola {
  /** a cena inteira: os embrulhos pulando para o saco, as falas, e o aviso do Mano no fim */
  encher(g: GameAPI): Promise<void>;
}

export function montarSacoDaEscola(w: WorldBuilder): SacoDaEscola | null {
  const g0 = w.game;
  if (!natalAtivo(g0) || g0.flag(CHEGADA_DO_CAPY)) return null;
  const cheio = g0.flag(SACO_DA_ESCOLA);
  // antes do floco do Pelusa, o saco e a pilha existem mas não aparecem (nem colidem): o floco é dado com a sala já
  // montada, e a cena do saco emenda nele — é por baixo da tela escura do começo dela que os dois aparecem
  let aVista = g0.flag(PRESENTE_PELUSA);

  // o saco: aberto (vazio, sem os embrulhos espiando) até ser enchido; depois, fechado e cheio
  const saco = sacoDePresentes(0.62);
  const espiando = saco.children.filter((o) => o.name === 'embrulho');
  const boca = saco.getObjectByName('boca-do-saco')!;
  for (const e of espiando) e.visible = cheio;
  w.add(w.place(saco, SACO.x, 0, SACO.z, -0.4));
  saco.visible = aVista;
  if (aVista) w.blockCircle(SACO.x, SACO.z, 0.28);

  // os oito embrulhos da turma da escola, empilhados no pé da árvore
  const pilha = Array.from({ length: 8 }, (_x, i) => {
    const [papel, fita] = PAPEIS[i % PAPEIS.length];
    const e = embrulho(0.13 + (i % 3) * 0.015, papel, fita);
    const camada = Math.floor(i / 4), k = i % 4;
    e.position.set(PILHA.x + ((k % 2) - 0.5) * 0.17 + camada * 0.05, camada * 0.12, PILHA.z + (Math.floor(k / 2) - 0.5) * 0.15 - camada * 0.04);
    e.rotation.y = i * 0.9;
    e.visible = aVista && !cheio;
    w.add(e);
    return e;
  });

  // ------------------------------------------------- o relógio da cena (o do jogo, e não o de parede)
  let viva = true;
  w.aoDesmontar(() => { viva = false; });
  let agora = 0;
  const esperas: Array<{ quando: number; pronto: () => void }> = [];
  const quadro: Array<(dt: number) => void> = [];
  w.onUpdate((dt) => {
    agora += dt;
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].quando <= agora) { const e = esperas[i]; esperas.splice(i, 1); e.pronto(); }
    }
    for (const f of [...quadro]) f(dt);
  });
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ quando: agora + s, pronto }));
  const durante = (s: number, f: (u: number) => void): Promise<void> => new Promise((pronto) => {
    let t = 0;
    const passo = (dt: number): void => {
      t = Math.min(s, t + dt);
      f(t / s);
      if (t >= s) { quadro.splice(quadro.indexOf(passo), 1); pronto(); }
    };
    quadro.push(passo);
  });

  const fechar = (): void => {
    for (const e of pilha) e.visible = false;
    for (const e of espiando) e.visible = true;
    ponto.enabled = false;
    // fechado, o saco não se mexe mais e ninguém o procura pelo nome (a boca já foi achada): uma malha por material,
    // com a mesma imagem (a aniagem, a corda e os três embrulhos espiando eram ~30 desenhos por quadro)
    fundirComoFundo(saco);
  };

  // a câmera: do meio da sala, de frente para os dois, com o saco na frente e a árvore atrás, do lado esquerdo
  const DE = v(3.85, 1.95, -0.62), PARA = v(3.6, 0.6, 2.2);
  const filmar = (): void => {
    const { de, fov } = lenteEmPe(DE, PARA, 46, 1.15);
    g0.setCameraOmbro(de, PARA, fov);
  };

  const dizer = async (g: GameAPI, falas: ReadonlyArray<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) { if (!viva) return; await g.say([texto], quem); }
  };

  const mostrar = (): void => {
    if (aVista) return;
    aVista = true;
    saco.visible = true;
    for (const e of pilha) e.visible = true;
    w.blockCircle(SACO.x, SACO.z, 0.28);
  };

  async function encher(g: GameAPI): Promise<void> {
    if (!viva || g.flag(SACO_DA_ESCOLA)) return;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    try {
      await g.escurecerTela(true);
      if (!viva) return;
      mostrar();
      g.releasePlayer(EU.x, EU.z, Math.atan2(SACO.x - EU.x, SACO.z - EU.z));
      g.releaseCompanion(ELE.x, ELE.z, Math.atan2(SACO.x - ELE.x, SACO.z - ELE.z));
      g.holdCompanion(SACO.x, SACO.z);
      // (o `releasePlayer` destrava quem joga: travado de novo, nenhum prompt da sala aparece no meio da cena)
      g.lockPlayer(true);
      g.setPlayerVisible(true);
      g.setCompanionVisible(true);
      filmar();
      await g.escurecerTela(false);
      if (!viva) return;
      await dizer(g, [
        [ARI.name, 'Pera… a lista tem mais uma linha. "Mais a turma da escola: o saco da ceia!"'],
        [RENAN.name, 'Os embrulhos já tão prontos, olha a pilha aqui. Bora encher o saco?'],
      ]);
      if (!viva) return;

      // um a um, os embrulhos pulam da pilha para a boca do saco (quem joga e o par se revezando para pegar)
      const alvo = boca.getWorldPosition(v(0, 0, 0));
      for (let i = 0; i < pilha.length; i++) {
        const e = pilha[pilha.length - 1 - i];
        g.abaixarParaPegar(i % 2 ? 'parceiro' : 'jogador');
        // o embrulho sai quando a mão chega embaixo
        await esperar(0.3);
        if (!viva) return;
        const de = e.position.clone();
        const giro = e.rotation.y;
        g.som('pegar');
        await durante(0.55, (u) => {
          const k = suave(u);
          e.position.lerpVectors(de, alvo, k);
          e.position.y += 0.45 * Math.sin(Math.PI * u);
          e.rotation.y = giro + u * 2.4;
          e.scale.setScalar(1 - 0.35 * k);
        });
        if (!viva) return;
        e.visible = false;
        // o saco pula de leve a cada embrulho que cai
        void durante(0.25, (u) => saco.scale.set(1 + 0.05 * Math.sin(Math.PI * u), 1 - 0.04 * Math.sin(Math.PI * u), 1 + 0.05 * Math.sin(Math.PI * u)));
        if (i === 3) {
          await dizer(g, [[ARI.name, 'A colher da Tia Liz, o caderninho da Luna, a fita da Sol, a varinha da Estrella…']]);
          if (!viva) return;
        }
        await esperar(0.12);
        if (!viva) return;
      }
      await dizer(g, [[RENAN.name, '…a bola do Flynn, os óculos da Valentina, as luvas do Pietro e a munhequeira do Rocco. Oito!']]);
      if (!viva) return;
      // a corda fecha a boca, e os de cima ficam espiando
      saco.scale.setScalar(1);
      for (const e of espiando) e.visible = true;
      g.som('caixa');
      await durante(0.4, (u) => { const s = 1 + 0.06 * Math.sin(Math.PI * u); saco.scale.set(1, s, 1); });
      if (!viva) return;
      g.setFlag(SACO_DA_ESCOLA);
      fechar();
      g.soltarCoracoes(2);
      await dizer(g, [
        [RENAN.name, 'O Noel disse que passa aqui pra buscar. Ele quer chegar de Papai Noel na ceia, com o saco nas costas.'],
        [ARI.name, 'E a gente finge que não sabe de nada.'],
        [RENAN.name, 'O Mano mandou avisar que já está todo mundo no Villa-Lobos. Vamos até a mesa de piquenique? Ele guardou dois lugares.'],
      ]);
    } finally {
      if (viva) {
        g.setCameraOmbro(null);
        g.freeCompanion();
        g.bloquearTroca(false);
        g.lockPlayer(false);
      }
    }
  }

  // quem recarregou com o floco dado e o saco por encher: o ponto do lado do saco
  const ponto = w.interact({
    id: 'natal:saco-da-escola',
    x: SACO.x - 0.2, z: SACO.z - 0.55, radius: 1.3, priority: 2,
    label: 'Encher o saco da turma da escola', icon: '🎁',
    highlight: saco,
    onInteract: async (g) => { await encher(g); },
  });
  ponto.enabled = aVista && !cheio;
  if (cheio) fechar();

  return { encher };
}
