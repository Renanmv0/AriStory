/**
 * A CONTA NA NUVEM — os tipos que o motor de sincronização (`Nuvem.ts`) e os
 * dois "bancos" (o Firebase de verdade, `firebase.ts`, e o falso dos testes,
 * `nuvemFalsa.ts`) dividem.
 *
 * Cada conta Google tem UM save na nuvem (o do Renan é dele, o do Ari é do
 * Ari): um documento com o save em texto e uma REVISÃO que sobe de um em um a
 * cada gravação. É a revisão, e não o relógio dos aparelhos, que diz quem é
 * mais novo.
 */

/** o documento de uma conta na nuvem */
export interface DocDaNuvem {
  /** o save inteiro, em texto (`SaveState.emTexto`) */
  save: string;
  /** sobe de um em um a cada gravação; o primeiro é 1 */
  revisao: number;
  /** quando foi gravado (ms) — só para mostrar na pergunta */
  quando: number;
  /**
   * em que aparelho foi gravado ("iPhone · Safari"), e depois de um `#` a TRILHA: o fim do hash dos últimos saves que passaram
   * pela conta, do mais novo ao mais velho. Mora aqui porque as regras do Firestore não aceitam campo novo.
   */
  aparelho: string;
  /** o save que estava na nuvem antes de uma escolha "ficar com o deste aparelho" */
  anterior?: string;
}

/** quem entrou */
export interface ContaDaNuvem {
  uid: string;
  nome: string;
  email: string;
}

/** o que o motor precisa de um banco */
export interface BackendDaNuvem {
  /** espera o login guardado do aparelho voltar; `null` se ninguém entrou */
  pronto(): Promise<ContaDaNuvem | null>;
  /**
   * Entrar com o Google. TEM que ser chamado direto no toque do botão, sem
   * nenhum `await` antes: o Safari só deixa abrir a janela do Google dentro do
   * gesto.
   */
  entrar(): Promise<ContaDaNuvem>;
  sair(): Promise<void>;
  ler(uid: string): Promise<DocDaNuvem | null>;
  /**
   * Lê e grava de uma vez (transação): `decidir` vê o documento de agora e
   * devolve o novo, ou `null` para não gravar nada. Pode ser chamado mais de
   * uma vez (o Firebase repete a transação quando alguém grava no meio).
   */
  transacao(
    uid: string,
    decidir: (atual: DocDaNuvem | null) => DocDaNuvem | null,
  ): Promise<{ atual: DocDaNuvem | null; gravou: boolean }>;
}

/** um erro do banco já traduzido para quem joga */
export class ErroDaNuvem extends Error {
  constructor(
    readonly tipo: 'cancelado' | 'bloqueado' | 'sem-internet' | 'endereco' | 'navegador' | 'proibido' | 'outro',
    mensagem: string,
  ) {
    super(mensagem);
  }
}
