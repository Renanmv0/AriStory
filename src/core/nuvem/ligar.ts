/**
 * LIGA A CONTA NA NUVEM nesta página (docs/CONTA.md), ou não.
 *
 * - no link de sempre, com o save de verdade: só quando a configuração do
 *   Firebase existe (`config.ts`). Sem ela, nada aparece;
 * - nas páginas de teste (`?halloween`, `?bebito`, `?portaria`): nunca — o
 *   save delas é de mentira, e não pode ir para a conta;
 * - com `?contaFalsa` (os testes da conta): com o banco falso, num save à
 *   parte (`aristory.save.v1.conta`). `?contaFalsa=ari` entra como outra conta;
 *   `&ritmo=2` guarda a cada 2 s em vez de 30.
 */
import { CHAVE_DO_SAVE, NUVEM_DESTA_PAGINA, SaveState } from '../SaveState';
import { CONFIG_DO_FIREBASE } from './config';
import { Nuvem } from './Nuvem';
import { backendFalso } from './nuvemFalsa';
import type { BackendDaNuvem } from './tipos';

export interface JogoDaNuvem {
  trocarSaveDaNuvem(texto: string, guardarCopia?: boolean): boolean;
  ligarPainelDaConta(nuvem: Nuvem): void;
  /** ninguém no meio de um minigame, de uma cena ou de uma fala */
  horaCalma(): boolean;
}

export function ligarNuvem(jogo: JogoDaNuvem, textoNaAbertura: string | null): Nuvem | null {
  const params = new URLSearchParams(location.search);
  let carregar: (() => Promise<BackendDaNuvem>) | null = null;
  if (NUVEM_DESTA_PAGINA === 'falsa') {
    const quem = params.get('contaFalsa') ?? '';
    carregar = async () => backendFalso(quem);
  } else if (NUVEM_DESTA_PAGINA === 'real' && CONFIG_DO_FIREBASE) {
    const config = CONFIG_DO_FIREBASE;
    carregar = async () => (await import('./firebase')).backendDoFirebase(config);
  }
  if (!carregar) return null;

  const nuvem = new Nuvem(
    {
      chave: CHAVE_DO_SAVE,
      textoNaAbertura,
      trocarSave: (texto, guardarCopia) => jogo.trocarSaveDaNuvem(texto, guardarCopia),
      saveDoZero: () => SaveState.textoDoZero(),
      recarregar: () => location.reload(),
      calmo: () => jogo.horaCalma(),
    },
    carregar,
  );
  try { nuvem.aberto = localStorage.getItem(CHAVE_DO_SAVE); } catch { /* sem storage */ }
  jogo.ligarPainelDaConta(nuvem);
  void nuvem.iniciar();

  // guarda a cada tanto, ao sair da aba, e confere ao voltar
  const ritmo = Math.max(1, Number(params.get('ritmo')) || 30) * 1000;
  setInterval(() => void nuvem.tique(), ritmo);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void nuvem.enviar();
    else void nuvem.conferir();
  });
  addEventListener('pagehide', () => void nuvem.enviar());
  return nuvem;
}
