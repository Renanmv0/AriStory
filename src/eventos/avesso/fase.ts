import type { GameAPI } from '../../core/types';
import type { LembreteDoDiario } from '../../ui/Ui';
import { FOI_AO_AVESSO } from '../Avesso';

/**
 * EM QUE PÉ ESTÁ A PRIMEIRA VISITA (`docs/O-AVESSO.md`, §8, "a roda saiu andando"). Os cogumelos da roda criaram perna e fugiram: dez
 * voltam de curiosos, quatro são teimosos, e um, o décimo quinto, foi levado por alguém. Tudo no save, cogumelo por cogumelo: dá
 * para sair no meio, recarregar e continuar.
 *
 * Dali se sai SEMPRE: com a roda incompleta, o Senhor Graveto ensina a saída de piscar.
 */
type Save = Pick<GameAPI, 'flag' | 'stat'>;
export const CENA_DO_AVESSO = 'villa-do-avesso', CENA_DO_ESCRITORIO = 'escritorio-do-avesso', CENA_DO_VAZIO = 'ofuro-vazio', CENA_DO_ESCURO = 'cachoeira-no-escuro', CENA_DA_DANCA = 'pescaria-que-danca';
export const RODA_FUGIU = 'avesso:a-roda-fugiu', RODA_FECHADA = 'avesso:a-roda-fechada', CURIOSOS = 'avesso:curiosos', FALOU_COM_O_GRAVETO = 'avesso:graveto', ASSINADO = 'avesso:importante-assinado', CONHECEU_O_DOUTOR = 'avesso:doutor';
export const DE_CURIOSOS = 10;
export const TEIMOSOS = ['timido', 'dorminhoco', 'importante', 'medroso'] as const;
export type Teimoso = (typeof TEIMOSOS)[number];
/** a marca de quem já se plantou de volta */
export const marcaDe = (t: Teimoso): string => `avesso:voltou-${t}`;
export const voltou = (g: Save, t: Teimoso): boolean => g.flag(marcaDe(t));
export const curiosos = (g: Save): number => Math.min(DE_CURIOSOS, g.stat(CURIOSOS));
export const naRoda = (g: Save): number => curiosos(g) + TEIMOSOS.filter((t) => voltou(g, t)).length;
/** a roda já fugiu e ainda não fechou: a história está no ar */
export const procurando = (g: Save): boolean => g.flag(RODA_FUGIU) && !g.flag(RODA_FECHADA);
export const rodaInteira = (g: Save): boolean => g.flag(RODA_FECHADA);

const ONDE: Readonly<Record<Teimoso, string>> = { timido: 'um na ponte', dorminhoco: 'um debaixo de um lampião', importante: 'um na mesa do Doutor, na casa grande', medroso: 'um no alto da água que sobe' };
export const osQueFaltam = (g: Save): Teimoso[] => TEIMOSOS.filter((t) => !voltou(g, t));
/** o lembrete do diário e do cartãozinho: sem entregar o jeito de cada um */
export function proximoPassoDoAvesso(g: Save, cena: string): LembreteDoDiario | null {
  if ((cena !== CENA_DO_AVESSO && cena !== CENA_DO_ESCRITORIO) || !g.flag(FOI_AO_AVESSO) || !procurando(g)) return null;
  const n = naRoda(g), passo = (texto: string, curto: string): LembreteDoDiario => ({ icone: '🍄', titulo: 'A roda saiu andando', texto, curto });
  if (!g.flag(FALOU_COM_O_GRAVETO)) return passo('Os cogumelos da roda fugiram. Alguém na recepção deve saber o que fazer.', 'Perguntar na recepção');
  if (n >= 14) return passo('Voltaram todos, e a roda continua aberta. Olhem de perto.', 'Olhar a roda de perto');
  const c = DE_CURIOSOS - curiosos(g), f = osQueFaltam(g), t: string[] = []; if (c) t.push(`${c === 1 ? 'Um curioso vem atrás' : `${c} curiosos vêm atrás`} se ninguém olhar: é só passar pela roda com ${c === 1 ? 'ele' : 'eles'} na fila.`); if (f.length) t.push(`${f.length === 1 ? 'Falta um teimoso' : `Faltam ${f.length} teimosos`}: ${f.map((q) => ONDE[q]).join(', ')}.`);
  return passo(t.join(' '), `Na roda: ${n} de 15`);
}
