import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { circuloEncosta } from '../../world/collision';
import { fundir } from '../../world/fundir';
import { decoracaoPorId } from '../../world/decoracoes';
import { PresentinhoDoParque, TOPO_DO_PRESENTINHO, type PapelDoPresentinho } from '../../world/natal/presentinhoDoParque';

/*
 * OS PRESENTINHOS DO PARQUE (pedido do Renan, 2026-12-10): "alguns presentinhos espalhados pelo mapa que quando
 * interagíssemos com eles, alguma decoração apareceria e ganharíamos 30 moedas. E essas decorações vão para a lista
 * de decorações que conseguimos colocar no quintal".
 *
 * Seis caixas de papel estampado escondidas pelo Villa-Lobos nevado, desde a PRIMEIRA NEVE do quintal até o fim do
 * Natal (são montadas junto com a árvore grande e os enfeites da beira, em `montarNatalNoParque`). Abrir uma: a dupla
 * abaixa, a tampa voa, a DECORAÇÃO sobe de dentro da caixa já se mexendo (a neve do globo rodando, a pirâmide girando,
 * o quebra-nozes batendo o queixo), quem acompanha comenta, e ela vai para o BAÚ DO QUINTAL (`posta: null`, as fichas
 * em `world/natal/decoracoesDeNatal.ts`), com R$ 30 na carteira. A moeda do jogo é o real: "30 moedas" virou R$ 30.
 *
 * O que vale (a decoração no baú, os reais, a flag) é gravado ANTES da animação: fechar a página no meio não perde
 * nada, nem paga duas vezes. E o que sobrar fechado quando o Natal acabar vai para o baú do mesmo jeito, sem os reais
 * (`decoracoesDosPresentinhosFechados`, chamada por `guardarOsEnfeitesDeNatal`).
 *
 * Os lugares foram escolhidos pela foto da câmera de sempre: na neve, longe das conversas, do campinho, da alameda da
 * foto da turma e de trás das peças altas.
 */

export interface Presentinho {
  readonly n: number;
  readonly x: number;
  readonly z: number;
  readonly papel: PapelDoPresentinho;
  /** o id da ficha da decoração em `DECORACOES_DOS_PRESENTINHOS` */
  readonly decoracao: string;
  /** o que quem acompanha diz quando a decoração aparece (provisório: o Renan pode trocar) */
  readonly fala: string;
}

export const PRESENTINHOS: readonly Presentinho[] = [
  { n: 1, x: -10.6, z: 13.8, papel: 'listras', decoracao: 'quintal-presente-estrela', fala: 'Uma estrela de papel para pendurar! Já sei onde ela vai ficar no quintal.' },
  { n: 2, x: -16.5, z: -11.5, papel: 'bolinhas', decoracao: 'quintal-presente-globo-roda', fala: 'É a roda gigante daqui, dentro de um globo de neve! E ela gira!' },
  { n: 3, x: -27.5, z: -11.0, papel: 'coracoes', decoracao: 'quintal-presente-quebra-nozes-rei', fala: 'O rei dos quebra-nozes, de coroa e capa. Que chique!' },
  { n: 4, x: 28.0, z: 17.0, papel: 'flocos', decoracao: 'quintal-presente-quebra-nozes-soldado', fala: 'Um quebra-nozes! Olha o bigodão dele, e ele mexe a boca!' },
  { n: 5, x: -32.0, z: 3.5, papel: 'estrelas', decoracao: 'quintal-presente-globo-casinha', fala: 'Um globo de neve com uma casinha dentro, de janelinha acesa!' },
  { n: 6, x: 20.5, z: -24.0, papel: 'xadrez', decoracao: 'quintal-presente-piramide', fala: 'Uma pirâmide de Natal! As velinhas fazem o carrossel girar.' },
];

export const REAIS_DO_PRESENTINHO = 30;

interface Tomada { de: THREE.Vector3; para: THREE.Vector3 }
export const flagDoPresentinho = (n: number): string => `natal:2026:presentinho:${n}`;
/** a memória de quando acharam os seis */
export const MEMORIA_DOS_PRESENTINHOS = 'natal:2026:presentinhos';
/** o aviso de que existem (uma vez só) */
const DICA = 'natal:2026:presentinhos:dica';

export const presentinhosAbertos = (g: GameAPI): number => PRESENTINHOS.filter((p) => g.flag(flagDoPresentinho(p.n))).length;

/** põe a decoração no baú do quintal (uma peça a mais na lista, sem lugar) */
function guardarNoBau(g: GameAPI, ids: readonly string[]): void {
  if (!ids.length) return;
  const lista = g.decoracoes();
  let uid = lista.reduce((m, d) => Math.max(m, d.uid), 0);
  g.salvarDecoracoes([...lista, ...ids.map((id) => ({ uid: ++uid, id, posta: null }))]);
}

/**
 * O FIM DO NATAL: o que ficou fechado no parque vai para o baú mesmo assim (sem os reais), e as caixas contam como
 * abertas. Devolve os ids que entraram no baú.
 */
export function decoracoesDosPresentinhosFechados(g: GameAPI): string[] {
  const fechados = PRESENTINHOS.filter((p) => !g.flag(flagDoPresentinho(p.n)));
  for (const p of fechados) g.setFlag(flagDoPresentinho(p.n));
  const ids = fechados.map((p) => p.decoracao);
  guardarNoBau(g, ids);
  return ids;
}

export function montarPresentinhos(w: WorldBuilder): void {
  const g0 = w.game;
  const fechados = PRESENTINHOS.filter((p) => !g0.flag(flagDoPresentinho(p.n)));
  if (!fechados.length) return;

  // ------------------------------------------------- o relógio do jogo
  let agora = 0;
  const esperas: Array<{ quando: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ quando: agora + s, pronto }));
  const quadro: Array<(dt: number) => void> = [];
  w.onUpdate((dt) => {
    agora += dt;
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].quando <= agora) { const e = esperas[i]; esperas.splice(i, 1); e.pronto(); }
    }
    for (const f of [...quadro]) f(dt);
  });
  /** anima `f(u)` de 0 a 1 em `s` segundos, no relógio do jogo */
  const durante = (s: number, f: (u: number) => void): Promise<void> => new Promise((pronto) => {
    let t = 0;
    const passo = (dt: number): void => {
      t = Math.min(s, t + dt);
      f(t / s);
      if (t >= s) { quadro.splice(quadro.indexOf(passo), 1); pronto(); }
    };
    quadro.push(passo);
  });
  const suave = (u: number): number => u * u * (3 - 2 * u);
  /** a lente da câmera de cena: 58° deitado; no celular em pé, abre até a dupla caber dos dois lados da caixa */
  const lente = (): number => THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.554, 0.36 * innerHeight / innerWidth)));

  for (const p of fechados) {
    const caixa = new PresentinhoDoParque(p.papel);
    caixa.group.name = `presentinho-${p.n}`;
    caixa.group.position.set(p.x, 0, p.z);
    // a frente (o laço e a etiqueta) virada para a câmera de sempre, um pouco torta
    caixa.group.rotation.y = 0.25 + (p.n % 3) * 0.3;
    // a caixa numa malha por material; a tampa e o laço são grupos com nome (voam e balançam), o brilho é lote
    w.add(fundir(caixa.group));
    w.blockCircle(p.x, p.z, 0.3);
    const colisor = w.colliders[w.colliders.length - 1];
    const vivo = (dt: number): void => caixa.update(dt);
    quadro.push(vivo);

    const ficha = decoracaoPorId(p.decoracao);
    const it = w.interact({
      id: `natal:presentinho:${p.n}`,
      x: p.x, z: p.z, radius: 1.6,
      label: 'Abrir o presentinho', icon: '🎁',
      highlight: caixa.group,
      // ganha das bolinhas de neve (−6) e do que é do chão em volta
      priority: 3,
      onInteract: async (g) => {
        if (g.flag(flagDoPresentinho(p.n))) return;
        it.enabled = false;
        // o que vale é gravado ANTES da animação
        g.setFlag(flagDoPresentinho(p.n));
        guardarNoBau(g, [p.decoracao]);
        g.ganhar(REAIS_DO_PRESENTINHO);
        const quantos = presentinhosAbertos(g);
        const par = g.companionName();

        g.lockPlayer(true);
        /*
         * a dupla vai para TRÁS da caixa (do lado oposto ao da câmera), um de cada lado, olhando para ela: a caixa
         * tem 46 cm, e com quem joga na frente a foto era as costas dele e a caixa sumia atrás
         */
        const giro = g.anguloDaCamera();
        const tras = { x: -Math.sin(giro), z: -Math.cos(giro) }, lado = { x: Math.cos(giro), z: -Math.sin(giro) };
        const ondeEu = { x: p.x + tras.x * 0.72 + lado.x * 0.5, z: p.z + tras.z * 0.72 + lado.z * 0.5 };
        const ondeEle = { x: p.x + tras.x * 0.8 - lado.x * 0.62, z: p.z + tras.z * 0.8 - lado.z * 0.62 };
        g.releasePlayer(ondeEu.x, ondeEu.z, Math.atan2(p.x - ondeEu.x, p.z - ondeEu.z));
        g.releaseCompanion(ondeEle.x, ondeEle.z, Math.atan2(p.x - ondeEle.x, p.z - ondeEle.z));
        g.holdCompanion(p.x, p.z);
        g.abaixarParaPegar('jogador');
        g.som('caixa');
        /*
         * A CÂMERA DE CENA desliza da isométrica até a caixa, de três-quartos e um pouco de cima. Zoom da isométrica
         * não servia: perto da roda gigante a zona dela manda no enquadramento a cada quadro.
         */
        const iso = (): Tomada => {
          const eu = g.playerPosition(), inclina = THREE.MathUtils.degToRad(34), d = 11.7;
          return {
            para: new THREE.Vector3(eu.x, 1, eu.z),
            de: new THREE.Vector3(eu.x + Math.sin(giro) * Math.cos(inclina) * d, 1 + Math.sin(inclina) * d, eu.z + Math.cos(giro) * Math.cos(inclina) * d),
          };
        };
        // de que lado: o primeiro três-quartos sem árvore, poste ou banco entre a câmera e a caixa
        const outros = w.colliders.filter((c) => c !== colisor);
        const limpo = (a: number): boolean => {
          for (let d = 0.7; d <= 3.1; d += 0.3) if (circuloEncosta(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, 0.18, outros)) return false;
          return true;
        };
        const deOnde = [0.28, -0.28, 0.65, -0.65, 1.0, -1.0].map((k) => giro + k).find(limpo) ?? giro + 0.28;
        const perto: Tomada = {
          para: new THREE.Vector3(p.x, 0.82, p.z),
          de: new THREE.Vector3(p.x + Math.sin(deOnde) * 2.45, 1.5, p.z + Math.cos(deOnde) * 2.45),
        };
        const camera: Tomada = iso();
        const deslizar = (de: Tomada, ate: Tomada, s: number): Promise<void> => durante(s, (u) => {
          const k = suave(u);
          // num arco por cima (em linha reta, a câmera atravessava a copa de quem estivesse no caminho)
          camera.de.lerpVectors(de.de, ate.de, k).y += Math.sin(k * Math.PI) * 1.6;
          camera.para.lerpVectors(de.para, ate.para, k);
          g.setCameraOmbro(camera.de, camera.para, lente());
        });
        // o que roda a cada quadro e precisa sair dele no fim, aconteça o que acontecer
        const suporte = new THREE.Group();
        let animarPeca: ((dt: number) => void) | null = null;
        const tirar = (f: ((dt: number) => void) | null): void => { const i = f ? quadro.indexOf(f) : -1; if (i >= 0) quadro.splice(i, 1); };
        try {
          g.setCameraOmbro(camera.de, camera.para, lente());
          await deslizar(iso(), perto, 0.8);

          // a tampa voa
          g.som('estouro');
          await durante(0.75, (u) => caixa.abrir(u));

          // a decoração sobe de dentro da caixa, já se mexendo
          suporte.position.set(p.x, TOPO_DO_PRESENTINHO - 0.2, p.z);
          suporte.rotation.y = giro;
          const peca = ficha ? ficha.monta() : new THREE.Group();
          const medida = new THREE.Box3().setFromObject(peca);
          // a base da peça no fundo do suporte (a estrela pendurada tem a origem no gancho, em cima)
          peca.position.y = medida.isEmpty() ? 0 : -medida.min.y;
          suporte.add(peca);
          suporte.scale.setScalar(0.001);
          w.add(suporte);
          let tPeca = 0;
          animarPeca = (dt: number): void => { tPeca += dt; ficha?.anima?.(peca, tPeca); };
          quadro.push(animarPeca);
          g.som('surpresa');
          g.comemorar('parceiro');
          await durante(1.1, (u) => {
            const k = suave(u);
            // sobe com um pulinho no fim e dá uma volta inteira
            suporte.position.y = TOPO_DO_PRESENTINHO - 0.2 + k * 0.32 + Math.sin(u * Math.PI) * 0.12;
            suporte.scale.setScalar(Math.max(0.001, k * (1 + Math.sin(u * Math.PI) * 0.12)));
            suporte.rotation.y = giro + (1 - k) * Math.PI * 2;
          });
          g.som('moeda');
          g.toast(`${ficha?.nome ?? 'Decoração'} foi para o baú do quintal`, ficha?.icone ?? '🎁');
          g.toast(`+R$ ${REAIS_DO_PRESENTINHO} · presentinho ${quantos} de ${PRESENTINHOS.length}`, '💰');
          await g.say([p.fala], par);
          if (quantos >= PRESENTINHOS.length && !g.flag(MEMORIA_DOS_PRESENTINHOS)) {
            g.setFlag(MEMORIA_DOS_PRESENTINHOS);
            await g.say(['Achamos os seis! O quintal vai ficar o mais enfeitado da rua.'], par);
            g.unlock({
              id: MEMORIA_DOS_PRESENTINHOS, title: 'Presentinhos na neve', place: 'Parque Villa Lobos', icon: '🎁',
              note: 'Pelo parque nevado, seis caixinhas de papel estampado escondidas: dois globos de neve, dois quebra-nozes, uma pirâmide de velinhas e uma estrela de papel, tudo para enfeitar o quintal.',
            });
          }

          // a caixa e a decoração encolhem e somem (ela já está no baú)
          g.som('brotar');
          await durante(0.5, (u) => {
            const k = 1 - suave(u);
            suporte.scale.setScalar(Math.max(0.001, k));
            caixa.group.scale.setScalar(Math.max(0.001, k));
          });
          await deslizar(perto, iso(), 0.7);
        } finally {
          // a caixa e a decoração saem do mundo (a decoração já está no baú), e a dupla fica livre
          tirar(animarPeca);
          tirar(vivo);
          w.root.remove(suporte);
          w.root.remove(caixa.group);
          const k = w.colliders.indexOf(colisor);
          if (k >= 0) w.colliders.splice(k, 1);
          g.setCameraOmbro(null);
          g.freeCompanion();
          g.lockPlayer(false);
        }
      },
    });
  }

  // o aviso de que existem, uma vez só, na primeira visita com neve
  if (!g0.flag(DICA) && presentinhosAbertos(g0) === 0) {
    void esperar(3.5).then(() => {
      if (g0.flag(DICA)) return;
      g0.setFlag(DICA);
      g0.toast('Tem presentinhos escondidos pelo parque nevado. Achem os seis!', '🎁');
    });
  }
}
