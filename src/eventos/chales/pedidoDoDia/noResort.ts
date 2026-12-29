import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { brilhoEmLote } from '../../../core/materials';
import { Castor, FICHA_DO_GRAVETINHO } from '../../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../../palette';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { caixaDeRecados, coisaDoPedido } from '../../../world/chales/pedidoDoDia';
import { CAIXINHA, LOCAIS } from '../../../world/chales/pedidoDoDiaPlanta';
import type { CameraDePerto, Relogio } from '../../aeroporto/ajudantes';
import { conversa } from '../../aeroporto/ajudantes';
import type { TurmaDosCastores } from '../castores';
import { pisoDosChales } from '../colisores';
import { NOME_NA_FALA, achar, aceitar, conversaDoPedido, pagar, pedidoDeHoje, pronto, quantosFaltam, rotuloDe, vezDe } from './estado';
import type { Linha, Morador } from './pedidos';
import { recadoNaTela } from './recados';

/**
 * O PEDIDO DO DIA DO LADO DE FORA: a caixinha de recados na entrada, as coisas perdidas brilhando pelo resort, o esconde-esconde do
 * Gravetinho e o que muda depois (o Seu Toco de óculos, os cones em volta da árvore). Quem conversa com cada morador é a cena dele
 * (`obraDosCastores`, `osPeixes`, `dentroDaCasaGrande`): elas perguntam a este módulo se hoje a conversa é outra.
 */
export interface PedidoNosChales {
  /** o pedido tem a ver com ele agora? Então conversa por aqui, já de perto, e devolve `true` */
  conversar(g: GameAPI, m: Morador, castor: Castor): Promise<boolean>;
  temVez(g: GameAPI, m: Morador): boolean;
  /** ele está escondido (chamar não adianta) */
  escondido(): boolean;
  /** o bom dia da Lurdes: as falas da vez, ou `null` */
  paraALurdes(): readonly Linha[] | null;
  deuBomDia(g: GameAPI): void;
  update(dt: number): void;
}
const DOS_CASTORES: ReadonlyArray<readonly [string, Morador]> = [['chales:toco', 'toco'], ['chales:tora', 'tora'], ['chales:gravetinho', 'gravetinho']];

export function pedidoNosChales(w: WorldBuilder, { cam, t, turma }: { cam: CameraDePerto; t: Relogio; turma: TurmaDosCastores }): PedidoNosChales {
  const g0 = w.game, falar = (g: GameAPI, l: readonly Linha[]): Promise<void> => conversa(g, l.map(([q, f]) => [NOME_NA_FALA(q), f] as const));
  // ------------------------------------------------------------ a caixinha de recados
  const caixa = caixaDeRecados(); w.add(w.place(caixa.group, CAIXINHA.x, 0, CAIXINHA.z, CAIXINHA.giro)); w.blockCircle(CAIXINHA.x, CAIXINHA.z, 0.26);
  const daCaixa = w.interact({
    id: 'chales:recados', x: CAIXINHA.x + Math.sin(CAIXINHA.giro) * 0.9, z: CAIXINHA.z + Math.cos(CAIXINHA.giro) * 0.9, radius: 1.35, label: 'Ler o recado', icon: '📬', highlight: caixa.group,
    onInteract: async (g) => {
      const h = pedidoDeHoje(g); if (!h) return;
      if (h.fase === 'feito') { await falar(g, [['A', 'Vazia. A gente já resolveu o de hoje.'], ['R', 'Amanhã tem outro. Esse povo perde MUITA coisa.']]); return; }
      const novo = h.fase === 'novo'; g.som('clique'); const tela = await recadoNaTela(h); await g.lerCarta(tela);
      if (novo) { aceitar(g, h); g.som('confirma'); refazer(); if (!g.flag('pedido:primeiro')) { g.setFlag('pedido:primeiro'); await falar(g, [['A', 'Um pedido! A gente ajuda, né?'], ['R', 'Claro. E ele paga com uma ficha da roda.'], ['A', 'Você viu isso ANTES de falar claro?'], ['R', 'Talvez.']]); } }
    },
  });

  // ------------------------------------------------------------ as coisas de hoje, no chão
  const chao = new THREE.Group(); chao.name = 'coisas-do-pedido'; w.root.add(chao); let coisas: THREE.Group[] = [], chave = '';
  const brilhos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vagaLume, 0.7), 3), M = new THREE.Matrix4(), cor = new THREE.Color(); brilhos.frustumCulled = false; brilhos.userData.semSombra = true; brilhos.visible = false; w.root.add(brilhos);
  const pegar = [0, 1, 2].map((i) => w.interact({
    id: `chales:pedido-${i}`, x: 0, z: 0, radius: 1.4, label: 'Pegar', icon: '📬', priority: 4,
    onInteract: async (g) => {
      const h = pedidoDeHoje(g); if (!h || h.fase !== 'aceito' || (h.pedido.jeito !== 'achar' && h.pedido.jeito !== 'juntar')) return; const p = h.pedido, ja = h.locais.length - quantosFaltam(h);
      achar(g, i); g.som('pegar'); pegar[i].enabled = false; naMao(g);
      if (p.jeito === 'juntar') { const n = ja + 1; g.toast(n < 3 ? `${n} de 3 ${p.plural}` : `${p.plural === 'cones' || p.plural === 'lenços' ? 'Os três' : 'As três'}!`, '📬'); await falar(g, [p.achou[Math.min(2, ja)]]); } else await falar(g, p.achou);
    },
  }));
  for (const q of pegar) q.enabled = false;
  function refazer(): void {
    const h = pedidoDeHoje(g0), p = h?.pedido, c = h && p ? `${h.data}/${h.indice}` : ''; if (c === chave) return; chave = c; for (const q of coisas) chao.remove(q); coisas = [];
    if (!h || !p || (p.jeito !== 'achar' && p.jeito !== 'juntar')) return;
    h.locais.forEach((l, i) => { const [x, z, giro] = LOCAIS[l], q = coisaDoPedido(p.peca, i); q.position.set(x, pisoDosChales(x, z), z); q.rotation.y = giro; q.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.semSombra) o.castShadow = o.receiveShadow = true; }); chao.add(q); coisas.push(q); pegar[i].moveTo(x, z); pegar[i].label = `Pegar ${p.nome}`; });
  }
  /** o que se leva na mão: a coisa achada, ou o que alguém mandou entregar */
  let naMaoAgora = '';
  function naMao(g: GameAPI): void {
    const h = pedidoDeHoje(g), p = h?.pedido, leva = !!h && !!p && h.fase === 'aceito' && h.achados > 0 && 'peca' in p, qual = leva ? `${p.id}/${h.achados}/${g.playerId()}` : ''; if (qual === naMaoAgora) return; const antes = naMaoAgora; naMaoAgora = qual;
    if (antes) for (const id of [g.playerId(), g.companionId()]) g.segurarNaCena(id, null);
    if (leva) { let i = 0; while (!(h.achados & (1 << i))) i++; g.segurarNaCena(g.playerId(), naPalma(coisaDoPedido(p.peca, i)), 'upright'); }
  }

  // ------------------------------------------------------------ o esconde-esconde
  const filhote = new Castor({ minX: -1, maxX: 1, minZ: -1, maxZ: 1 }, FICHA_DO_GRAVETINHO); filhote.entrarEmServico(); filhote.tarefa = 'escondido'; filhote.group.visible = false; w.add(filhote.group); let achando = false;
  const estaEscondido = (): boolean => { const h = pedidoDeHoje(g0); return !!h && h.pedido.jeito === 'esconde' && h.fase === 'aceito'; };
  const achou = w.interact({
    id: 'chales:achei-o-gravetinho', x: 0, z: 0, radius: 1.75, label: 'Achei você!', icon: '👀', priority: 4,
    onInteract: async (g) => {
      const h = pedidoDeHoje(g); if (!h || !estaEscondido()) return; achando = true; const p = filhote.group.position, a = g.anguloDaCamera(), u = [Math.sin(a), Math.cos(a)], n = [Math.cos(a), -Math.sin(a)]; g.lockPlayer(true); g.som('assobio');
      // os dois param do lado dele, um de cada lado, e a câmera vem de onde já estava: nada fica no meio
      const [ex, ez, rx, rz] = [p.x - n[0] * 0.95 + u[0] * 0.55, p.z - n[1] * 0.95 + u[1] * 0.55, p.x + n[0] * 0.95 + u[0] * 0.55, p.z + n[1] * 0.95 + u[1] * 0.55], olha = (x: number, z: number): number => Math.atan2(p.x + u[0] * 0.9 - x, p.z + u[1] * 0.9 - z);
      g.releasePlayer(ex, ez, olha(ex, ez)); g.releaseCompanion(rx, rz, olha(rx, rz)); g.lockPlayer(true); g.holdCompanion(p.x + u[0] * 0.9, p.z + u[1] * 0.9);
      await cam.ir({ de: new THREE.Vector3(p.x + u[0] * 3.3, p.y + 1.35, p.z + u[1] * 3.3), para: new THREE.Vector3(p.x + u[0] * 0.2, p.y + 0.72, p.z + u[1] * 0.2), fov: 46, fovEmPe: 60 }, 1.3);
      const falas = h.pedido.entrega; await falar(g, falas.slice(0, 3)); filhote.tarefa = 'grande'; filhote.pularOChapeu(); g.som('ploft'); await falar(g, falas.slice(3, 5)); filhote.tarefa = 'emburrado'; await falar(g, falas.slice(5)); filhote.tarefa = 'feliz'; pagar(g); await t.esperar(1.3);
      await g.escurecerTela(true); filhote.group.visible = false; filhote.tarefa = 'escondido'; achando = false; turma.esconder(false); await cam.voltar(0.05); await g.escurecerTela(false); g.freeCompanion(); g.lockPlayer(false);
    },
  }); achou.enabled = false;

  // ------------------------------------------------------------ o que fica até amanhã
  const oculos = coisaDoPedido('oculos'); oculos.position.set(0, -0.032, 0.215); oculos.scale.setScalar(0.46); oculos.visible = false; turma.toco.cabeca.add(oculos);
  const cones = new THREE.Group(); w.root.add(cones); let feitos = '';
  const doDia = (): void => {
    const h = pedidoDeHoje(g0), c = h?.fase === 'feito' ? h.pedido.id : ''; if (c === feitos) return; feitos = c; oculos.visible = c === 'oculos'; cones.clear();
    if (c === 'cones') { const { x, z } = turma.toco; [[-0.2, 1.35], [-1.25, 0.55], [1.7, 1.0]].forEach(([a, b], i) => { const q = coisaDoPedido('cone'); q.position.set(x + a, pisoDosChales(x + a, z + b), z + b); q.rotation.y = i; cones.add(q); }); }
  };

  // ------------------------------------------------------------ os rótulos de quem é a vez
  const rotulos = new Map<string, { label: string; icon: string }>(); let relogio = 0, proxima = 0;
  const rotular = (id: string, novo: { label: string; icon: string } | null): void => { const it = w.interactables.find((q) => q.id === id); if (!it) return; if (!rotulos.has(id)) rotulos.set(id, { label: it.label, icon: it.icon }); const r = novo ?? rotulos.get(id)!; it.label = r.label; it.icon = r.icon; };

  return {
    temVez: (g, m) => vezDe(g, m) !== null,
    escondido: estaEscondido,
    async conversar(g, m, castor) {
      const era = castor.tarefa, v = await conversaDoPedido(g, m, async (linhas) => {
        const oc = vezDe(g, m) === 'entrega' && pedidoDeHoje(g)?.pedido.id === 'oculos'; let ditas = 0;
        for (const [quem, texto, pose] of linhas) {
          if (oc && ditas++ === 1) { oculos.visible = true; for (const id of [g.playerId(), g.companionId()]) g.segurarNaCena(id, null); naMaoAgora = ''; g.som('pegar'); } // (ele põe na cara antes de abrir a boca)
          if (quem === m) { castor.conversando = !pose; if (pose) castor.tarefa = pose as Castor['tarefa']; else castor.tarefa = era; castor.falando = m === 'gravetinho'; }
          await falar(g, [[quem, texto]]); castor.falando = false;
        }
      });
      if (v === 'entrega') { naMao(g); doDia(); castor.conversando = false; castor.tarefa = 'feliz'; await t.esperar(1.4); } castor.tarefa = era; castor.conversando = false; refazer(); naMao(g); return v !== null;
    },
    paraALurdes: () => { const h = pedidoDeHoje(g0); return h && h.fase === 'aceito' && h.pedido.jeito === 'visitar' && !h.achados ? h.pedido.la : null; },
    deuBomDia: (g) => { achar(g, 0); g.toast('A Lurdes já sabe que é dia', '📬'); },
    update(dt) {
      relogio += dt; const h = pedidoDeHoje(g0); caixa.update(dt, h?.fase === 'novo'); daCaixa.enabled = !!h;
      if ((proxima -= dt) <= 0) {
        proxima = 0.4; refazer(); doDia(); naMao(g0); if (h) daCaixa.label = h.fase === 'novo' ? 'Ler o recado' : h.fase === 'aceito' ? 'Reler o recado' : 'Olhar a caixinha';
        for (const [id, m] of DOS_CASTORES) rotular(id, rotuloDe(g0, m)); rotular('chales:fonte', h && h.fase === 'aceito' && h.pedido.jeito === 'visitar' && !h.achados ? { label: h.pedido.label, icon: '📬' } : null);
      }
      const procura = !!h && h.fase === 'aceito' && coisas.length > 0 && !pronto(h); brilhos.visible = procura;
      coisas.forEach((q, i) => { const tem = procura && !(h!.achados & (1 << i)); q.visible = tem; pegar[i].enabled = tem; brilhos.setMatrixAt(i, M.makeScale(0.95, 0.95, 0.95).setPosition(q.position.x, q.position.y + 0.52, q.position.z)); brilhos.setColorAt(i, cor.setScalar(tem ? 0.42 + 0.38 * Math.sin(relogio * 2.6 + i * 1.7) : 0)); });
      if (procura) { brilhos.count = coisas.length; brilhos.instanceMatrix.needsUpdate = true; brilhos.instanceColor!.needsUpdate = true; } else if (!coisas.length) for (const q of pegar) q.enabled = false;
      // ele sai da volta dele e aparece no esconderijo; se uma cena o chama, quem vale é a cena
      const some = estaEscondido() || achando; turma.esconder(some); achou.enabled = some && !achando && turma.solto;
      if (some && h) { const [x, z, giro] = LOCAIS[h.locais[0]]; if (!achando || filhote.group.visible === false) { filhote.group.position.set(x, pisoDosChales(x, z), z); filhote.group.rotation.y = giro; achou.moveTo(x, z); } filhote.group.visible = turma.solto; filhote.update(dt); } else filhote.group.visible = false;
    },
  };
}
/** na mão a coisa vai menor, pendurada pelo meio */
export function naPalma(q: THREE.Group): THREE.Group { const g = new THREE.Group(); q.scale.setScalar(0.72); q.position.y = -0.06; g.add(q); return g; }
