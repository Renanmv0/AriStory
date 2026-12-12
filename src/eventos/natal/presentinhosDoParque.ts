import { ARI, RENAN } from '../../characters/cast';
import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { circuloEncosta } from '../../world/collision';
import { fundir } from '../../world/fundir';
import { decoracaoPorId } from '../../world/decoracoes';
import { PresentinhoDoParque, TOPO_DO_PRESENTINHO, type PapelDoPresentinho } from '../../world/natal/presentinhoDoParque';
import { FUNDO_DO_PRESENTE_DOURADO, PresenteDourado } from '../../world/natal/presenteDourado';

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
 *
 * E os dois PRESENTES DOURADOS (pedido do Renan, 2026-12-11: "o trenó e o carrossel de cavalinhos maiores, e a
 * animação do presentinho deles diferente, como se fossem presentes de uma raridade maior"): caixas maiores, roxas com
 * o damasco de ouro e a aura acesa (`world/natal/presenteDourado.ts`), em dois campos abertos na neve. Abrir uma é outra
 * coisa: a dupla fica mais para trás, a caixa TREME e pula duas vezes, ESTOURA (a tampa voa, as quatro paredes caem
 * como pétalas, o confete sobe), e a decoração GRANDE (o carrossel e o trenó, `world/natal/decoracoesRaras.ts`) sobe
 * crescendo e girando e fica flutuando, dando voltas devagar, enquanto a câmera recua para caber ela inteira. As
 * mesmas regras dos presentinhos (R$ 30, o baú, a flag antes da animação, o fim do Natal), com flags e memória à parte.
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

export interface PresenteDouradoDoParque {
  readonly n: number;
  readonly x: number;
  readonly z: number;
  /** o id da ficha da decoração em `DECORACOES_RARAS` */
  readonly decoracao: string;
  /** o que quem acompanha diz quando a decoração aparece (provisório: o Renan pode trocar) */
  readonly fala: string;
}

/** os dois raros: num campo aberto entre a boutique e a roda gigante, e no campo da pista de gelo */
export const PRESENTES_DOURADOS: readonly PresenteDouradoDoParque[] = [
  { n: 1, x: -19.0, z: -25.0, decoracao: 'quintal-presente-carrossel', fala: 'Um carrossel de cavalinhos! Olha eles subindo e descendo, e as luzinhas correndo em volta… é o mais lindo de todos!' },
  { n: 2, x: 24.0, z: 29.0, decoracao: 'quintal-presente-treno', fala: 'O trenó do Papai Noel, com o saco de presentes e as lanternas acesas! Esse vai ser o xodó do quintal.' },
];
export const flagDoPresenteDourado = (n: number): string => `natal:2026:presente-dourado:${n}`;
/** a memória de quando acharam os dois dourados */
export const MEMORIA_DOS_DOURADOS = 'natal:2026:presentes-dourados';
/** o aviso de que existem (uma vez só) */
const DICA_DOS_DOURADOS = 'natal:2026:presentes-dourados:dica';
export const presentesDouradosAbertos = (g: GameAPI): number => PRESENTES_DOURADOS.filter((p) => g.flag(flagDoPresenteDourado(p.n))).length;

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
  // os dourados também (cada um com a sua flag: vale para o save que acabou o Natal antes de eles existirem)
  const dourados = PRESENTES_DOURADOS.filter((p) => !g.flag(flagDoPresenteDourado(p.n)));
  for (const p of dourados) g.setFlag(flagDoPresenteDourado(p.n));
  const ids = [...fechados.map((p) => p.decoracao), ...dourados.map((p) => p.decoracao)];
  guardarNoBau(g, ids);
  return ids;
}

export function montarPresentinhos(w: WorldBuilder): void {
  const g0 = w.game;
  const fechados = PRESENTINHOS.filter((p) => !g0.flag(flagDoPresentinho(p.n)));
  const douradosFechados = PRESENTES_DOURADOS.filter((p) => !g0.flag(flagDoPresenteDourado(p.n)));
  if (!fechados.length && !douradosFechados.length) return;

  let viva = true;
  w.aoDesmontar(() => { viva = false; });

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
        const par = RENAN.name;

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

  // ------------------------------------------------- os presentes DOURADOS
  for (const p of douradosFechados) {
    const caixa = new PresenteDourado();
    caixa.group.name = `presente-dourado-${p.n}`;
    caixa.group.position.set(p.x, 0, p.z);
    // a frente torta para a câmera de sempre: as duas fitas e o laço em diagonal leem melhor
    caixa.group.rotation.y = 0.4;
    // a caixa numa malha por material; a tampa, as paredes e o laço são grupos com nome, a aura é lote
    w.add(fundir(caixa.group));
    w.blockCircle(p.x, p.z, 0.44);
    const colisor = w.colliders[w.colliders.length - 1];
    const vivo = (dt: number): void => caixa.update(dt);
    quadro.push(vivo);

    const ficha = decoracaoPorId(p.decoracao);
    const it = w.interact({
      id: `natal:presente-dourado:${p.n}`,
      x: p.x, z: p.z, radius: 1.9,
      label: 'Abrir o presente dourado', icon: '✨',
      highlight: caixa.group,
      priority: 3,
      onInteract: async (g) => {
        if (g.flag(flagDoPresenteDourado(p.n))) return;
        it.enabled = false;
        // o que vale é gravado ANTES da animação
        g.setFlag(flagDoPresenteDourado(p.n));
        guardarNoBau(g, [p.decoracao]);
        g.ganhar(REAIS_DO_PRESENTINHO);
        const quantos = presentesDouradosAbertos(g);
        const par = RENAN.name;
        g.lockPlayer(true);

        /*
         * A PEÇA é montada já agora (e fundida, como o decorador faz no quintal), escondida dentro da caixa: o
         * carrossel e o trenó são as peças mais pesadas do jogo, e montar no meio do estouro engasgava o quadro.
         */
        const suporte = new THREE.Group();
        const peca = ficha ? ficha.monta() : new THREE.Group();
        if (ficha?.fundirComAnima || !ficha?.anima) fundir(peca);
        const medida = new THREE.Box3().setFromObject(peca);
        const tam = medida.isEmpty() ? new THREE.Vector3(1, 1, 1) : medida.getSize(new THREE.Vector3());
        peca.position.y = medida.isEmpty() ? 0 : -medida.min.y;
        suporte.add(peca);
        suporte.position.set(p.x, FUNDO_DO_PRESENTE_DOURADO, p.z);
        suporte.scale.setScalar(0.001);
        w.add(suporte);
        /** onde ela flutua depois de sair */
        const NO_AR = 0.3;

        /*
         * a dupla fica mais para TRÁS e mais aberta que nos presentinhos: o que sai daqui tem quase dois metros, e
         * os dois de cada lado, atrás dela, olhando, emolduram a peça na foto
         */
        const giro = g.anguloDaCamera();
        const tras = { x: -Math.sin(giro), z: -Math.cos(giro) }, lado = { x: Math.cos(giro), z: -Math.sin(giro) };
        const ondeEu = { x: p.x + tras.x * 1.7 + lado.x * 1.2, z: p.z + tras.z * 1.7 + lado.z * 1.2 };
        const ondeEle = { x: p.x + tras.x * 1.8 - lado.x * 1.3, z: p.z + tras.z * 1.8 - lado.z * 1.3 };
        g.releasePlayer(ondeEu.x, ondeEu.z, Math.atan2(p.x - ondeEu.x, p.z - ondeEu.z));
        g.releaseCompanion(ondeEle.x, ondeEle.z, Math.atan2(p.x - ondeEle.x, p.z - ondeEle.z));
        g.holdCompanion(p.x, p.z);
        g.som('caixa');
        // a tampa voa por cima e pousa ATRÁS da peça, entre os dois (na frente, ela tapava a vitrine)
        caixa.pousarATampaEm(p.x + tras.x * 1.25, p.z + tras.z * 1.25);

        const iso = (): Tomada => {
          const eu = g.playerPosition(), inclina = THREE.MathUtils.degToRad(34), d = 11.7;
          return {
            para: new THREE.Vector3(eu.x, 1, eu.z),
            de: new THREE.Vector3(eu.x + Math.sin(giro) * Math.cos(inclina) * d, 1 + Math.sin(inclina) * d, eu.z + Math.cos(giro) * Math.cos(inclina) * d),
          };
        };
        /*
         * A distância que cabe a peça inteira na lente (e um pouco de céu em volta), de três-quartos e um pouco de
         * cima; o lado é o primeiro sem árvore, poste ou banco no caminho — e sem nada no arco que a câmera dá
         * enquanto ela gira
         */
        const lado0 = Math.max(tam.x, tam.z), alto0 = tam.y;
        const longe = (): number => {
          // a altura pela lente em pé, a largura pela lente deitada (no celular em pé, é a largura que manda)
          const tanV = Math.tan(THREE.MathUtils.degToRad(lente()) / 2), tanH = (tanV * innerWidth) / innerHeight;
          return Math.max(2.2, (0.6 * (alto0 + NO_AR + 0.2)) / tanV, (0.6 * lado0) / tanH) + 0.45 * lado0;
        };
        const outros = w.colliders.filter((c) => c !== colisor);
        const limpo = (a: number): boolean => {
          for (const da of [-0.22, 0, 0.22]) {
            for (let d = 0.9; d <= longe() + 0.3; d += 0.3) if (circuloEncosta(p.x + Math.sin(a + da) * d, p.z + Math.cos(a + da) * d, 0.2, outros)) return false;
          }
          return true;
        };
        const deOnde = [0.32, -0.32, 0.7, -0.7, 1.05, -1.05].map((k) => giro + k).find(limpo) ?? giro + 0.32;
        /** de perto, a caixa tremendo */
        const caixaDePerto: Tomada = {
          para: new THREE.Vector3(p.x, 0.42, p.z),
          de: new THREE.Vector3(p.x + Math.sin(deOnde) * 2.5, 1.35, p.z + Math.cos(deOnde) * 2.5),
        };
        /** a peça inteira, flutuando; `a` é o quanto a câmera já girou em volta dela */
        const vitrine = (a = 0): Tomada => {
          const d = longe(), alvo = NO_AR + alto0 * 0.5, ang = deOnde + a, eleva = THREE.MathUtils.degToRad(17);
          return {
            para: new THREE.Vector3(p.x, alvo, p.z),
            de: new THREE.Vector3(p.x + Math.sin(ang) * Math.cos(eleva) * d, alvo + Math.sin(eleva) * d, p.z + Math.cos(ang) * Math.cos(eleva) * d),
          };
        };
        const camera: Tomada = iso();
        const deslizar = (de: Tomada, ate: Tomada, s: number, arco = 1.6): Promise<void> => durante(s, (u) => {
          const k = suave(u);
          camera.de.lerpVectors(de.de, ate.de, k).y += Math.sin(k * Math.PI) * arco;
          camera.para.lerpVectors(de.para, ate.para, k);
          g.setCameraOmbro(camera.de, camera.para, lente());
        });
        // o que roda a cada quadro e precisa sair dele no fim, aconteça o que acontecer
        let animarPeca: ((dt: number) => void) | null = null;
        let rodar: ((dt: number) => void) | null = null;
        const tirar = (f: ((dt: number) => void) | null): void => { const i = f ? quadro.indexOf(f) : -1; if (i >= 0) quadro.splice(i, 1); };
        try {
          g.setCameraOmbro(camera.de, camera.para, lente());
          await deslizar(iso(), caixaDePerto, 0.9);

          // ---- a ESPERA: a caixa treme cada vez mais e pula duas vezes (achata antes, estica no ar, achata ao cair)
          g.som('tampaTremendo');
          let pulos = 0;
          await durante(2.3, (u) => {
            caixa.tremer(Math.min(1, 0.25 + u * 0.9));
            const pulo = (c: number, w0: number, alto: number): [number, number] => {
              const v = (u - c) / w0;
              if (v < -0.35 || v > 1.3) return [0, 0];
              if (v < 0) return [0, 0.16 * Math.sin((-v / 0.35) * Math.PI)];
              if (v > 1) return [0, 0.12 * Math.sin(((v - 1) / 0.3) * Math.PI)];
              return [alto * Math.sin(v * Math.PI), -0.1 * Math.sin(v * Math.PI)];
            };
            const [y1, a1] = pulo(0.38, 0.14, 0.13), [y2, a2] = pulo(0.72, 0.17, 0.22);
            caixa.pose(y1 + y2, a1 + a2);
            const agoraPulo = u > 0.38 ? (u > 0.72 ? 2 : 1) : 0;
            if (agoraPulo > pulos) { pulos = agoraPulo; g.som(pulos === 1 ? 'quique' : 'tampaTremendo'); }
          });

          // ---- o ESTOURO: a tampa voa, as paredes caem, o confete sobe; a peça sai crescendo e girando
          caixa.tremer(0);
          caixa.pose(0, 0);
          caixa.estourar();
          g.som('estouro');
          g.comemorar('parceiro');
          let tPeca = 0;
          animarPeca = (dt: number): void => { tPeca += dt; ficha?.anima?.(peca, tPeca); };
          quadro.push(animarPeca);
          animarPeca(0);
          await Promise.all([
            durante(1.35, (u) => caixa.abrir(u)),
            deslizar(caixaDePerto, vitrine(-0.25), 1.9, 0.5),
            esperar(0.22).then(() => {
              g.som('estrelaCadente');
              return durante(1.75, (u) => {
                // sai do fundo pequenininha e cresce passando um tiquinho do tamanho (o "voilà"), girando uma volta e um quarto
                const k = suave(u), passa = 1 + Math.sin(u * Math.PI) * 0.07;
                suporte.position.y = FUNDO_DO_PRESENTE_DOURADO + k * (NO_AR - FUNDO_DO_PRESENTE_DOURADO) + Math.sin(u * Math.PI) * 0.18;
                suporte.scale.setScalar(Math.max(0.001, (0.12 + 0.88 * k) * passa));
                suporte.rotation.y = giro + (1 - k) * Math.PI * 2.5;
              });
            }),
          ]);
          g.som('surpresa');
          g.comemorar('jogador');

          // ---- a VITRINE: ela flutua dando voltas devagar e a câmera gira um pouco em volta (até o fim da conversa)
          let tVitrine = 0;
          rodar = (dt: number): void => {
            tVitrine += dt;
            suporte.position.y = NO_AR + Math.sin(tVitrine * 1.7) * 0.035;
            suporte.rotation.y = giro + tVitrine * 0.38;
            const t = vitrine(-0.25 + Math.min(0.5, tVitrine * 0.045));
            camera.de.copy(t.de);
            camera.para.copy(t.para);
            g.setCameraOmbro(camera.de, camera.para, lente());
          };
          quadro.push(rodar);
          await esperar(0.9);
          g.som('moeda');
          g.toast(`${ficha?.nome ?? 'Decoração'} foi para o baú do quintal`, ficha?.icone ?? '🎁');
          g.toast(`+R$ ${REAIS_DO_PRESENTINHO} · presente dourado ${quantos} de ${PRESENTES_DOURADOS.length}`, '💰');
          await g.say([p.fala], par);
          if (quantos >= PRESENTES_DOURADOS.length && !g.flag(MEMORIA_DOS_DOURADOS)) {
            g.setFlag(MEMORIA_DOS_DOURADOS);
            await g.say(['Os dois dourados! Um carrossel e um trenó no quintal… a rua inteira vai querer ver.'], par);
            g.unlock({
              id: MEMORIA_DOS_DOURADOS, title: 'Os presentes dourados', place: 'Parque Villa Lobos', icon: '✨',
              note: 'Duas caixas roxas de laço dourado, maiores que as outras, brilhando na neve do parque: de uma saiu um carrossel de cavalinhos, da outra o trenó do Papai Noel, os dois para o quintal.',
            });
          }

          // ---- a peça sobe girando e some (já está no baú); a caixa encolhe e a aura apaga
          tirar(rodar);
          rodar = null;
          g.som('brotar');
          const y0 = suporte.position.y, r0 = suporte.rotation.y;
          await durante(0.85, (u) => {
            const k = suave(u);
            suporte.position.y = y0 + k * 0.9;
            suporte.rotation.y = r0 + k * Math.PI * 1.5;
            suporte.scale.setScalar(Math.max(0.001, 1 - k));
            caixa.group.scale.setScalar(Math.max(0.001, 1 - k));
            caixa.apagarAura(1 - k);
          });
          await deslizar({ de: camera.de.clone(), para: camera.para.clone() }, iso(), 0.8);
        } finally {
          // a caixa e a decoração saem do mundo (a decoração já está no baú), e a dupla fica livre
          tirar(rodar);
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

  /*
   * O AVISO de que existem, uma vez só, na primeira visita com neve. Quando a dupla chega perto de uma caixa, os DOIS
   * reparam nela (uma fala de cada, o rótulo fixo do Natal) — só o aviso no alto da tela passava sem ser lido. Andando
   * solta um tempo sem chegar perto de nenhuma, fica só o aviso no alto (uma fala do nada, no meio do caminho de outra
   * coisa, atrapalhava). Sempre com a dupla solta e sem fala na tela (o aviso caía por cima das cenas: a bilheteria, a
   * virada da história).
   */
  const perto = (lista: ReadonlyArray<{ x: number; z: number }>, raio: number): boolean => {
    const eu = g0.playerPosition();
    return lista.some((c) => Math.hypot(c.x - eu.x, c.z - eu.z) < raio);
  };
  /** espera a dupla solta; devolve true se foi por chegar perto (e não pelo tempo) */
  const esperarAVez = async (lista: ReadonlyArray<{ x: number; z: number }>, raio: number, paciencia: number): Promise<boolean | null> => {
    let solto = 0;
    for (let i = 0; i < 4800; i++) {
      await esperar(0.5);
      if (!viva) return null;
      // (nem com um painel aberto, o diário ou a mochila: a fala abriria por cima dele)
      if (g0.emDialogo() || !g0.andandoLivre('jogador') || document.body.classList.contains('tela-aberta')) continue;
      if (perto(lista, raio)) return true;
      if ((solto += 0.5) >= paciencia) return false;
    }
    return null;
  };
  const dizer = async (falas: ReadonlyArray<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) { if (!viva) return; await g0.say([texto], quem); }
  };
  void (async () => {
    if (!g0.flag(DICA) && presentinhosAbertos(g0) === 0) {
      const viu = await esperarAVez(fechados, 6.5, 18);
      if (viu === null || g0.flag(DICA)) return;
      g0.setFlag(DICA);
      if (viu) await dizer([[RENAN.name, 'Olha ali, uma caixinha de presente na neve! Será que é pra gente?'], [ARI.name, 'Se tem uma, tem mais. Bora procurar pelo parque!']]);
      if (!viva) return;
      g0.toast('Presentinhos escondidos pelo parque nevado: achem os seis!', '🎁');
    }
    // e o dos dourados (depois; num save que já viu o primeiro aviso, sozinho)
    if (!g0.flag(DICA_DOS_DOURADOS) && douradosFechados.length === PRESENTES_DOURADOS.length) {
      const viu = await esperarAVez(douradosFechados, 7, 14);
      if (viu === null || g0.flag(DICA_DOS_DOURADOS)) return;
      g0.setFlag(DICA_DOS_DOURADOS);
      if (viu) await dizer([[ARI.name, 'Aquela ali tá brilhando… é DOURADA!'], [RENAN.name, 'E bem maior que as outras. Aposto que tem mais uma dessas por aí.']]);
      if (!viva) return;
      g0.toast('E dois presentes DOURADOS, maiores que os outros, brilhando na neve…', '✨');
    }
  })();
}
