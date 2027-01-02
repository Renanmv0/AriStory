import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { NOME_DO_RESORT, pintarOsPeixes } from '../../world/chales/nome';
import { CONJUNTO_DE_PEIXINHO } from '../../world/itens';
import type { MemoriaPintada } from '../../world/memoriasData';
import { hex } from '../../world/moveisDaBoutique';
import { A, R, conversa, type Relogio } from '../aeroporto/ajudantes';

/**
 * O PRESENTE DO SEU AQUINO (pedido do Renan, 2026-12-28: os roupões "viram roupas de verdade sim, se for mais de uma peça faça
 * virar um conjunto"): abrindo o guarda-roupa de um chalé, os dois acham um bilhete no bolso do roupão. O conjunto de peixinho
 * (`world/roupaoDePeixinho.ts`), o azul e o vermelho, passa a ser dos dois, em todo guarda-roupa do jogo. Uma vez só, no
 * primeiro chalé em que se abrir — também para quem já tinha aberto antes. O bilhete e as falas são PROVISÓRIOS (meus).
 */
export const GANHARAM_OS_ROUPOES = 'chales:roupoes';
export const AZUL = CONJUNTO_DE_PEIXINHO.slice(0, 3), VERMELHO = CONJUNTO_DE_PEIXINHO.slice(3);

/** de que cor é o roupão que alguém está usando AGORA (o que está no corpo sai do gancho) */
export function roupoesNoCorpo(g: GameAPI): { azul: boolean; vermelho: boolean } {
  const no = [...g.wearables(ARI.id), ...g.wearables(RENAN.id)].map((i) => i?.id); return { azul: no.includes(AZUL[0].id), vermelho: no.includes(VERMELHO[0].id) };
}

const BILHETE: MemoriaPintada = {
  id: 'bilhete-do-seu-aquino', titulo: 'Bilhete do Seu Aquino', lugar: NOME_DO_RESORT, legenda: '', proporcao: 0.94,
  pintar(c, w, h) {
    // o papel timbrado, com a dobra no meio e a borda de latão
    const f = c.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#fffaf0'); f.addColorStop(1, '#f4e6cd'); c.fillStyle = f; c.fillRect(0, 0, w, h);
    c.strokeStyle = hex(P.chaleLatao); c.lineWidth = w * 0.007; c.strokeRect(w * 0.035, w * 0.035, w * 0.93, h - w * 0.07); c.fillStyle = 'rgba(120,80,30,0.07)'; c.fillRect(0, h * 0.5, w, h * 0.006);
    pintarOsPeixes(c, w * 0.5, h * 0.155, h * 0.085); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = hex(P.chaleTora); c.font = `800 ${w * 0.034}px Nunito, system-ui, sans-serif`; c.fillText(NOME_DO_RESORT.toUpperCase(), w * 0.5, h * 0.268);
    // a letra dele: grande, pesada e um tico torta (pata de urso)
    c.fillStyle = '#3b3f58'; c.textAlign = 'left'; const linhas: ReadonlyArray<readonly [string, number]> = [['Prezados hóspedes,', 0.355], ['os roupões são de vocês.', 0.445], ['A toalha é pra cabeça.', 0.525], ['Eu testei. Precisei de quatro.', 0.605], ['As pantufas olham pra você.', 0.685], ['É normal.', 0.765]];
    linhas.forEach(([t, y], i) => { c.save(); c.translate(w * 0.1, h * y); c.rotate(Math.sin(i * 2.3) * 0.008); c.font = `700 ${w * 0.056}px Kalam, 'Comic Sans MS', cursive`; c.fillText(t, 0, 0, w * 0.82); c.restore(); });
    c.textAlign = 'right'; c.font = `700 ${w * 0.058}px Kalam, 'Comic Sans MS', cursive`; c.fillText('Com carinho, Aquino', w * 0.9, h * 0.865, w * 0.7);
    // o carimbo da pata molhada
    c.fillStyle = 'rgba(79,134,168,0.3)'; const x = w * 0.17, y = h * 0.88, r = w * 0.042; c.beginPath(); c.ellipse(x, y, r * 1.15, r * 0.95, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.48; c.beginPath(); c.arc(x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.6, r * 0.36, 0, 7); c.fill(); }
  },
};

/** a cena, com a câmera já de perto; `vira` põe os dois de frente para ela. Devolve se eles saíram dali de roupão */
export async function presenteDosRoupoes(g: GameAPI, t: Relogio, vira: () => void): Promise<boolean> {
  await conversa(g, [[A, 'Os roupões têm um bilhete no bolso.'], [R, 'No bolso do peixe?']]);
  g.som('folhear'); await g.lerCarta(BILHETE);
  await conversa(g, [[A, 'SÃO DA GENTE!'], [R, 'Quatro toalhas numa cabeça só.'], [A, 'É uma cabeça de urso, bebito.']]);
  for (const p of CONJUNTO_DE_PEIXINHO) g.ganharPeca(p);
  g.setFlag(GANHARAM_OS_ROUPOES); g.som('pegar'); g.toast('Roupão de peixinho, azul e vermelho: no guarda-roupa, em Conjuntos', '🐟');
  const vestem = await g.ask('Vestir os roupões agora?', ['Vestir', 'Agora não']) === 0;
  if (vestem) {
    await g.escurecerTela(true); g.vestirConjunto(AZUL, ARI.id); g.vestirConjunto(VERMELHO, RENAN.id); vira(); await t.esperar(0.5); await g.escurecerTela(false);
    g.comemorar('jogador'); await t.esperar(0.25); g.comemorar('parceiro'); await t.esperar(0.7);
    await conversa(g, [[A, 'A minha pantufa tá me olhando.'], [R, 'A minha também. As duas.'], [A, 'Você ficou lindo de toalha.'], [R, 'E você tá parecendo um peixe.'], [A, 'Um peixe CHIQUE.']]); g.soltarCoracoes(3);
  }
  g.unlock({ id: 'chales-roupoes', title: 'Oito olhos no chão', place: NOME_DO_RESORT, note: 'Os roupões vieram com um bilhete, e as pantufas vieram com olhos. A gente andou pelo chalé sendo observado.', icon: '🐟' });
  return vestem;
}
