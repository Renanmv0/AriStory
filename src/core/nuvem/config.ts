/**
 * A CONFIGURAÇÃO DO FIREBASE do jogo (docs/CONTA.md, passo 4).
 *
 * Enquanto for `null`, a conta não aparece: o jogo é o de sempre, com o save
 * só no aparelho e o backup no menu. Quando o Renan criar o projeto no
 * Firebase, o "firebaseConfig" que o console mostra entra aqui, inteiro.
 *
 * Isto NÃO é senha: o Firebase foi feito para esta configuração ficar no
 * código do site. Quem protege os saves são as REGRAS do Firestore (só a
 * própria conta lê e grava o próprio save, e só as duas contas da lista).
 */
export interface ConfigDoFirebase {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  [outra: string]: string;
}

export const CONFIG_DO_FIREBASE: ConfigDoFirebase | null = null;
