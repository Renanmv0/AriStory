import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import type { FichaDoQuintal } from '../decoracoesDoQuintal';
import { catenaria } from '../decoracoesDeParede';
import { arvoreDaSala, type ArvoreDaSala } from './arvoreDaSala';
import { bicoDePapagaioNoVaso, casinhaDeBiscoito, festaoDeCasa, meiaDeNatal, piscaPelaCasa, type PiscaPelaCasa } from './casaDeNatal';
import { centroDeMesa, guirlandaDaPorta, type CentroDeMesa } from './enfeitesDaSala';

/*
 * OS ENFEITES DE NATAL NO QUINTAL (pedido do Renan, 2026-12-09: "depois do fim de tudo a casa volta ao normal, mas
 * as decorações de natal aparecem como opções de decoração no jardim").
 *
 * Acabado o Natal (`FIM_DO_NATAL`), a casa desmonta: a árvore, as meias, os piscas e o resto saem da sala — e vão
 * para o BAÚ DA GARAGEM, uma peça de cada (`guardarOsEnfeitesDeNatal`, em `eventos/quintal.ts`), para a dupla pôr no
 * quintal pelas ferramentas de sempre. Não estão à venda no Papita (`naLoja: false`): são os da casa, os mesmos
 * modelos (`world/natal/arvoreDaSala.ts`, `casaDeNatal.ts`, `enfeitesDaSala.ts`), adaptados ao contrato do
 * decorador (`world/decoracoes.ts`):
 *
 * - a ÁRVORE da sala, inteira e acesa no colorido, piscando (a `anima` chama o `update` dela);
 * - o BICO-DE-PAPAGAIO no vaso laminado (planta: rega-se);
 * - a CASINHA DE BISCOITO, em cima do muro ou do pilar;
 * - a MEIA e a GUIRLANDA, na parede (o meio da peça na altura escolhida, as costas na parede);
 * - o PISCA-PISCA e o FESTÃO, de ponta a ponta (o festão com o pisca enrolado, como o da cozinha);
 * - o CENTRO DE MESA com as três velas acesas, em cima do muro (ou da mesinha bistrô).
 *
 * O que se mexe (o pisca, as velas, as luzes da árvore) guarda a peça viva em `userData.vivo`, e a `anima` (que
 * recebe o tempo total) tira o `dt` da diferença com o quadro anterior. A mancha de luz do pisca, que na casa é
 * pintada na parede atrás do fio, sai no quintal: entre dois pontos no ar não há parede, e ela flutuaria.
 */

type Vivo = { update(dt: number): void };

/** a `anima` de uma peça viva: o `dt` sai do tempo total do decorador */
function animarVivo(peca: THREE.Object3D, t: number): void {
  let vivo: Vivo | undefined;
  peca.traverse((o) => { if (!vivo && o.userData.vivo) vivo = o.userData.vivo as Vivo; });
  if (!vivo) return;
  const raiz = peca as THREE.Object3D & { userData: { tAnterior?: number } };
  const antes = raiz.userData.tAnterior ?? t;
  raiz.userData.tAnterior = t;
  vivo.update(Math.min(0.1, Math.max(0, t - antes)));
}

/** na parede: as costas em `z = 0` e o meio da peça em `y = 0` (o contrato do encaixe `parede`) */
function naParede(peca: THREE.Object3D, nome: string): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = nome;
  g.add(peca);
  const caixa = new THREE.Box3().setFromObject(peca);
  peca.position.set(-(caixa.min.x + caixa.max.x) / 2, -(caixa.min.y + caixa.max.y) / 2, -caixa.min.z + 0.005);
  return g;
}

/** de lado para o fio que vai de `a` a `b`, virado para o lado da câmera (`+X +Z`) */
function foraDoFio(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 {
  const d = new THREE.Vector3(b.x - a.x, 0, b.z - a.z);
  const fora = d.lengthSq() < 1e-6 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(d.z, 0, -d.x).normalize();
  return fora.x + fora.z < 0 ? fora.negate() : fora;
}

/** o pisca acende colorido (a escolha mais alegre para o lado de fora) e perde a mancha de luz de parede */
function piscaDeFora(trechos: Parameters<typeof piscaPelaCasa>[0]): PiscaPelaCasa {
  const pisca = piscaPelaCasa(trechos);
  const mancha = pisca.group.getObjectByName('luz-do-pisca-na-parede');
  if (mancha) mancha.visible = false;
  pisca.acender(1, true);
  pisca.group.userData.vivo = pisca;
  return pisca;
}

function arvoreDeNatal(): THREE.Group {
  const arvore: ArvoreDaSala = arvoreDaSala({ montada: true });
  arvore.acender(1, true);
  arvore.fundirParado();
  arvore.group.userData.vivo = arvore;
  return arvore.group;
}

function bicoDePapagaio(): THREE.Group {
  const g = bicoDePapagaioNoVaso(5);
  g.userData.peca = 'quintal-natal-bico-de-papagaio';
  return g;
}

function casinha(): THREE.Group {
  const g = casinhaDeBiscoito();
  g.userData.peca = 'quintal-natal-casinha-de-biscoito';
  return g;
}

function meia(): THREE.Group {
  return naParede(meiaDeNatal(P.meiaDeNatalVermelha, P.meiaDeNatalVerde, 'A', 1), 'quintal-natal-meia');
}

function guirlanda(): THREE.Group {
  return naParede(guirlandaDaPorta(), 'quintal-natal-guirlanda');
}

function centro(): THREE.Group {
  const c: CentroDeMesa = centroDeMesa();
  c.etapa(1);
  c.acender(3);
  c.group.userData.vivo = c;
  c.group.userData.peca = 'quintal-natal-centro-de-mesa';
  return c.group;
}

/** O PISCA-PISCA de ponta a ponta: o fio caindo em barriga e as lâmpadas coloridas correndo. */
export function piscaDeNatalEntre(a: THREE.Vector3, b: THREE.Vector3): THREE.Group {
  const pisca = piscaDeFora([{ pregos: [a.clone(), b.clone()], fora: foraDoFio(a, b), caida: 0.16, cada: 0.12 }]);
  pisca.group.userData.peca = 'quintal-natal-pisca';
  return pisca.group;
}

/** O FESTÃO de ponta a ponta: o pinheiro em barriga com os laços e as pinhas, e o pisca enrolado nele. */
export function festaoDeNatalEntre(a: THREE.Vector3, b: THREE.Vector3): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'quintal-natal-festao';
  const fora = foraDoFio(a, b);
  const caminho = catenaria(a, b, 48);
  g.add(festaoDeCasa(caminho, fora, 0.6));
  const pisca = piscaDeFora([{
    pregos: caminho.map((p, i) => p.clone().add(new THREE.Vector3(0, 0.012 * Math.sin(i * 1.9), 0)).addScaledVector(fora, 0.03)),
    fora, pronto: true, cada: 0.09,
  }]);
  g.add(pisca.group);
  return g;
}

const amostra = (entre: (a: THREE.Vector3, b: THREE.Vector3) => THREE.Group) => (): THREE.Group =>
  entre(new THREE.Vector3(-1.2, 1.6, 0), new THREE.Vector3(1.2, 1.6, 0));

/** as fichas (o resto da ficha — girassóis, onda, cenas, regável — sai do `map` de `DECORACOES_DO_QUINTAL`) */
export const ENFEITES_DE_NATAL_NO_QUINTAL: Array<Omit<FichaDoQuintal, 'girassois' | 'onda' | 'cenas'>> = [
  {
    id: 'quintal-natal-arvore', nome: 'Nossa árvore de Natal', icone: '🎄', categoria: 'moveis', reais: 0, artigo: 'a', raio: 0.5,
    naLoja: false,
    descricao: 'A árvore da sala, com as bolas, as pelúcias e a estrela — piscando colorida no quintal.',
    monta: arvoreDeNatal, anima: animarVivo,
  },
  {
    id: 'quintal-natal-bico-de-papagaio', nome: 'Bico-de-papagaio', icone: '🌺', categoria: 'plantas', reais: 0, artigo: 'o', raio: 0.3,
    naLoja: false,
    descricao: 'O vaso de papel laminado com a fita de veludo, que enfeitou a sala no Natal.',
    monta: bicoDePapagaio,
  },
  {
    id: 'quintal-natal-casinha-de-biscoito', nome: 'Casinha de biscoito', icone: '🏠', categoria: 'alto', reais: 0, artigo: 'a', raio: 0.2,
    naLoja: false, encaixe: 'emCima',
    descricao: 'A casinha de gengibre da cozinha, de glacê e balinha. Fica linda em cima do muro.',
    monta: casinha,
  },
  {
    id: 'quintal-natal-meia', nome: 'Meia de Natal', icone: '🧦', categoria: 'alto', reais: 0, artigo: 'a', raio: 0.12,
    naLoja: false, encaixe: 'parede', alturaPadrao: 1.5,
    descricao: 'A meia vermelha com o A bordado no punho, para pendurar na parede.',
    monta: meia,
  },
  {
    id: 'quintal-natal-guirlanda', nome: 'Guirlanda de Natal', icone: '💚', categoria: 'alto', reais: 0, artigo: 'a', raio: 0.2,
    naLoja: false, encaixe: 'parede', alturaPadrao: 1.7,
    descricao: 'A guirlanda da porta da sala, com as pinhas, as bolinhas e o laço de veludo.',
    monta: guirlanda,
  },
  {
    id: 'quintal-natal-pisca', nome: 'Pisca-pisca de Natal', icone: '💡', categoria: 'alto', reais: 0, artigo: 'o', raio: 0.2,
    naLoja: false, encaixe: 'pontaAPonta',
    descricao: 'O pisca da casa, de ponta a ponta, com as quatro cores correndo.',
    monta: amostra(piscaDeNatalEntre), montaEntre: piscaDeNatalEntre, anima: animarVivo,
  },
  {
    id: 'quintal-natal-festao', nome: 'Festão de Natal', icone: '🎀', categoria: 'alto', reais: 0, artigo: 'o', raio: 0.2,
    naLoja: false, encaixe: 'pontaAPonta',
    descricao: 'O festão de pinheiro da cozinha, com os laços, as pinhas e o pisca enrolado.',
    monta: amostra(festaoDeNatalEntre), montaEntre: festaoDeNatalEntre, anima: animarVivo,
    // (o fio, as lâmpadas e os tufos têm nome ou são lote: a `fundir()` junta só o miolo, os laços e as pinhas)
    fundirComAnima: true,
  },
  {
    id: 'quintal-natal-centro-de-mesa', nome: 'Centro de mesa de Natal', icone: '🕯️', categoria: 'alto', reais: 0, artigo: 'o', raio: 0.36,
    naLoja: false, encaixe: 'emCima',
    descricao: 'A coroa de galhos com as pinhas e as três velas acesas, da mesa de jantar.',
    monta: centro, anima: animarVivo,
    // (as chamas e os halos têm `userData`: ficam fora da junção, e a `anima` continua achando cada um)
    fundirComAnima: true,
  },
];

/** os ids, na ordem em que vão para o baú */
export const IDS_DE_NATAL_NO_QUINTAL: readonly string[] = ENFEITES_DE_NATAL_NO_QUINTAL.map((f) => f.id);
