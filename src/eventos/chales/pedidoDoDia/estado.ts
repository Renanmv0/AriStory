import type { GameAPI } from '../../../core/types';
import { hoje } from '../../../minigames/rodaDagua';
import { A, R } from '../../aeroporto/ajudantes';
import { Aquino } from '../../../entities/bichos/chales/Aquino';
import { Nemesio } from '../../../world/chales/peixeSecretario';
import { mostrarBolsaUmPouco } from '../../../ui/cartaoDaSorte';
import type { LembreteDoDiario } from '../../../ui/Ui';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import { CHALES } from '../../../world/chales/planta';
import { Koinobori } from '../../../world/chales/peixesDoAquino';
import { RODA } from '../../../world/chales/cantinhos';
import { CONHECEU_O_DONO, RECEBIDOS } from '../acesso';
import { CHAMADO, DO, MORADORES, PRO, indiceDoDia, montarOPedido, numeroDoDia, type Contar, type Linha, type Morador, type PedidoDeHoje } from './pedidos';

/**
 * EM QUE PÉ ESTÁ O PEDIDO DO DIA. Mora nas contas do save (`g.stat`), sempre crescendo — o dia na frente do número —, porque é assim
 * que os dois aparelhos se juntam sem perder nada (`core/nuvem/juntar.ts` fica com o maior): o qual, a fase e o que já foi achado.
 */
const QUAL = 'pedido:qual', FASE = 'pedido:fase', ACHADOS = 'pedido:achados', FEITOS = 'pedido:feitos';
export type Fase = 'novo' | 'aceito' | 'feito'; const FASES: readonly Fase[] = ['novo', 'aceito', 'feito'];
/** o que o teste mexe: o dia do calendário e qual dos quinze */
export const depuracaoDoPedido = { dia: null as string | null, indice: null as number | null, /** o teste das outras conversas do resort o cala */ desligado: false };

type Contas = Pick<GameAPI, 'stat' | 'bump' | 'flag'>;
const subirAte = (g: Contas, k: string, v: number): void => { const d = v - g.stat(k); if (d > 0) g.bump(k, d); };
export interface Hoje extends PedidoDeHoje { data: number; fase: Fase; achados: number }
let guardado: { chave: string; p: PedidoDeHoje } | null = null;

/** o pedido de hoje (`null` antes de o Gravetinho receber os dois) */
export function pedidoDeHoje(g: Pick<GameAPI, 'stat' | 'flag'>): Hoje | null {
  if (depuracaoDoPedido.desligado || !g.flag(RECEBIDOS)) return null;
  const q = g.stat(QUAL), f = g.stat(FASE), m = g.stat(ACHADOS); let dia = depuracaoDoPedido.dia ?? hoje(), data = Number(dia.replace(/-/g, ''));
  // (o relógio deste aparelho está atrás do outro, ou voltou: vale o último dia que o save viu, senão o pedido nunca seria aceito)
  const visto = Math.floor(f / 10); if (visto > data) { data = visto; const t = String(visto); dia = `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6)}`; }
  const n = numeroDoDia(dia);
  const indice = depuracaoDoPedido.indice ?? (Math.floor(q / 100) === data ? q % 100 : indiceDoDia(n, g.flag(CONHECEU_O_DONO))), chave = `${dia}/${indice}`;
  if (guardado?.chave !== chave) guardado = { chave, p: montarOPedido(n, indice) };
  return { ...guardado.p, data, fase: visto === data ? FASES[f % 10] : 'novo', achados: Math.floor(m / 100) === data ? m % 100 : 0 };
}
export const quantosFaltam = (h: Hoje): number => h.locais.filter((_l, i) => !(h.achados & (1 << i))).length;
/** já dá para entregar? (o censo não tem o que juntar: é só voltar com o número) */
export const pronto = (h: Hoje): boolean => { const p = h.pedido; return p.jeito === 'achar' || p.jeito === 'juntar' ? quantosFaltam(h) === 0 : p.jeito === 'levar' || p.jeito === 'visitar' ? h.achados > 0 : p.jeito === 'contar'; };
export function aceitar(g: GameAPI, h: Hoje): void { subirAte(g, QUAL, h.data * 100 + h.indice); subirAte(g, FASE, h.data * 10 + 1); }
export function achar(g: GameAPI, i: number): void { const h = pedidoDeHoje(g); if (h) subirAte(g, ACHADOS, h.data * 100 + (h.achados | (1 << i))); }

/** a ficha: uma só por dia, gravada antes de qualquer festa */
export function pagar(g: GameAPI): void {
  const h = pedidoDeHoje(g); if (!h || h.fase !== 'aceito') return;
  subirAte(g, FASE, h.data * 10 + 2); g.bump(FEITOS); g.setFlag(`pedido:de-${h.pedido.de}`); g.ganharFichas(1); mostrarBolsaUmPouco(g.roda()); g.som('fichaDaSubida'); g.soltarCoracoes(3);
  if (g.stat(FEITOS) === 1) g.unlock({ id: 'chales-pedido', title: 'Boa vizinhança', place: NOME_DO_RESORT, note: 'Alguém deixou um recado na caixinha da entrada, e os dois resolveram. Amanhã tem outro.', icon: '📬' });
  else if (MORADORES.every((m) => g.flag(`pedido:de-${m}`))) g.unlock({ id: 'chales-pedidos-todos', title: 'Já são de casa', place: NOME_DO_RESORT, note: 'Os castores, o peixe e o urso: todo mundo do condomínio já pediu um favor pra eles dois.', icon: '🏡' });
}

// ------------------------------------------------------------------ quem fala
/** quem é quem numa linha: o nome na etiqueta */
export const NOME_NA_FALA = (q: Linha[0]): string => (q === 'A' ? A : q === 'R' ? R : q === 'toco' ? 'Seu Toco' : q === 'tora' ? 'Dona Tora' : q === 'gravetinho' ? 'Gravetinho' : q === 'nemesio' ? Nemesio.voz.nome : Aquino.voz.nome);

/** o que esta pessoa tem a ver com o pedido AGORA (`null`: a conversa de sempre) */
export type Vez = 'pede' | 'pega' | 'entrega' | 'conta' | null;
/** quem nunca conversou com ele ouve primeiro a apresentação de sempre: ninguém pede favor a quem não conhece */
export const APRESENTADO: Readonly<Record<Morador, string>> = { toco: 'chales:conheceu-o-toco', tora: 'chales:obra-pedida', gravetinho: 'chales:conheceu-o-gravetinho', nemesio: CONHECEU_O_DONO, aquino: CONHECEU_O_DONO };
export function vezDe(g: GameAPI, m: Morador): Vez {
  if (!g.flag(APRESENTADO[m])) return null;
  const h = pedidoDeHoje(g); if (!h || h.fase === 'feito') return null; const p = h.pedido;
  if (h.fase === 'novo') return p.de === m ? 'pede' : null;
  if (p.jeito === 'levar') return !h.achados ? (p.origem === m ? 'pega' : null) : p.destino === m ? 'entrega' : null;
  if (p.de !== m || p.jeito === 'esconde') return null;
  return p.jeito === 'contar' ? 'conta' : pronto(h) ? 'entrega' : null;
}
/** o rótulo do prompt dele, quando é a vez do pedido */
export function rotuloDe(g: GameAPI, m: Morador): { label: string; icon: string } | null {
  const v = vezDe(g, m), h = v && pedidoDeHoje(g); if (!h) return null; const p = h.pedido;
  if (v === 'pede') return { label: `O pedido ${DO[m]}`, icon: '📬' };
  if (v === 'conta') return { label: 'Responder o Nemésio', icon: '📬' };
  if (v === 'pega') return { label: `Pegar ${p.jeito === 'levar' ? p.nome : ''}`, icon: '📬' };
  return { label: p.jeito === 'visitar' ? 'Contar da Lurdes' : p.jeito === 'juntar' ? `Entregar ${p.plural === 'cones' || p.plural === 'lenços' ? 'os' : 'as'} ${p.plural}` : `Entregar ${'nome' in p ? p.nome : ''}`, icon: '📬' };
}

export const numeroCerto = (h: Hoje | null): number => (h?.pedido.jeito === 'contar' ? certo(h) : 0);
const certo = (h: Hoje): number => { const o = (h.pedido as Contar).oQue[h.questao].id; return o === 'carpas' ? Koinobori.QUANTAS : o === 'assentos' ? RODA.length : CHALES.length; };

/**
 * A CONVERSA DO PEDIDO, seja com quem for: quem monta a cena (a barragem, a árvore, o escritório) só empresta o `dizer`, que sabe as
 * poses e as câmeras dela. Devolve o que aconteceu, para a cena pôr os óculos no Seu Toco e coisas assim.
 */
export async function conversaDoPedido(g: GameAPI, m: Morador, dizer: (linhas: readonly Linha[]) => Promise<void>): Promise<Vez> {
  const v = vezDe(g, m), h = pedidoDeHoje(g); if (!v || !h) return null; const p = h.pedido;
  if (v === 'pede') {
    await dizer([...p.pede, ...(h.dica ? [[p.de, h.dica] as Linha] : [])]); aceitar(g, h); g.som('confirma');
    if (p.jeito === 'levar' && p.origem === m) { await dizer(p.pega); achar(g, 0); g.som('pegar'); }
  } else if (v === 'pega' && p.jeito === 'levar') { await dizer(p.pega); achar(g, 0); g.som('pegar'); } else if (v === 'conta' && p.jeito === 'contar') {
    const c = certo(h), ops = [...new Set([c, c + 1 + (h.data % 2), c - 1])].sort((a, b) => a - b), q = await g.ask(p.oQue[h.questao].pergunta, [...ops.map(String), 'A gente ainda vai contar']);
    if (q >= ops.length || q < 0) return null; if (ops[q] !== c) { g.som('gota'); await dizer(p.errou); return 'conta'; }
    g.som('confirma'); await dizer(p.entrega); pagar(g);
  } else { await dizer(p.entrega); pagar(g); }
  return v;
}

// ------------------------------------------------------------------ o lembrete (o diário e o cartãozinho do canto)
const LUGAR: Readonly<Record<Morador, string>> = { toco: 'na árvore dele, do outro lado do rio', tora: 'em cima da barragem', gravetinho: 'na prainha, é só chamar', nemesio: 'na casa grande', aquino: 'na casa grande' };
export function proximoPassoDoPedido(g: Pick<GameAPI, 'stat' | 'flag'>, cena: string): LembreteDoDiario | null {
  if (cena !== 'chales' && cena !== 'casa-grande') return null; const h = pedidoDeHoje(g); if (!h || h.fase === 'feito') return null; const p = h.pedido;
  const passo = (texto: string, curto: string): LembreteDoDiario => ({ icone: '📬', titulo: 'O pedido do dia', texto, curto }), volta = (m: Morador): string => `${CHAMADO[m][0].toUpperCase()}${CHAMADO[m].slice(1)} fica ${LUGAR[m]}.`;
  if (h.fase === 'novo') return passo('Tem um recado na caixinha da entrada.', 'Recado na caixinha');
  if (p.jeito === 'esconde') return passo('O Gravetinho está escondido em algum canto do resort. Procurem a folha.', 'Achar o Gravetinho');
  if (p.jeito === 'levar') return !h.achados ? passo(`Pegar ${p.nome} com ${CHAMADO[p.origem]}. ${volta(p.origem)}`, `Pegar ${p.nome}`) : passo(`Levar ${p.nome} ${PRO[p.destino]}. ${volta(p.destino)}`, `Levar ${PRO[p.destino]}`);
  if (p.jeito === 'contar') return passo(`Contem ${p.oQue[h.questao].dica}, e digam o número pro Nemésio, na casa grande.`, 'O censo do Nemésio');
  if (p.jeito === 'visitar') return !h.achados ? passo('Dar bom dia pra Lurdes, a carpa da fonte, do outro lado do rio.', 'Bom dia pra Lurdes') : passo(`Contar pro Seu Aquino como foi. ${volta('aquino')}`, 'Contar pro Seu Aquino');
  if (pronto(h)) return passo(`${p.jeito === 'achar' ? `Levar ${p.nome}` : `Levar ${p.plural === 'cones' || p.plural === 'lenços' ? 'os três' : 'as três'} ${p.plural}`} ${PRO[p.de]}. ${volta(p.de)}`, `Entregar ${PRO[p.de]}`);
  return p.jeito === 'achar' ? passo(`Achar ${p.nome} ${DO[p.de]}. “${h.dica}”`, `Achar ${p.nome}`) : passo(`Achar ${p.plural === 'cones' || p.plural === 'lenços' ? 'os' : 'as'} ${p.plural} ${DO[p.de]}: ${3 - quantosFaltam(h)} de 3. Elas brilham.`.replace('Elas', p.plural === 'cones' || p.plural === 'lenços' ? 'Eles' : 'Elas'), `${p.plural[0].toUpperCase()}${p.plural.slice(1)}: ${3 - quantosFaltam(h)} de 3`);
}
