/**
 * A CONFIGURAÇÃO DO FIREBASE do jogo (docs/CONTA.md, passo 4).
 *
 * É o projeto `aristory-e877f`, criado pelo Renan em 2026-11-30 (o
 * "firebaseConfig" que o console mostrou, sem o `measurementId`: o jogo não
 * usa o Analytics). Com `null`, a conta some: o jogo volta a ser o de antes,
 * com o save só no aparelho e o backup no menu.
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

export const CONFIG_DO_FIREBASE: ConfigDoFirebase | null = {
  apiKey: 'AIzaSyD_Ti6NJj-le8XKrYQX8cR7_5qOr1myArU',
  authDomain: 'aristory-e877f.firebaseapp.com',
  projectId: 'aristory-e877f',
  storageBucket: 'aristory-e877f.firebasestorage.app',
  messagingSenderId: '753755025040',
  appId: '1:753755025040:web:12bb3e041f849660207215',
};
