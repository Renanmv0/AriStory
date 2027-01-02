/**
 * O BANCO DE VERDADE: o Firebase (login com o Google e o Firestore).
 *
 * É o ÚNICO arquivo do jogo que conhece o Firebase — como o `ChessEngine.ts`
 * é o único que conhece a `chess.js`. Ele entra por `import()` dinâmico (a
 * `ligar.ts` só o carrega quando a configuração existe), então o resto do
 * jogo não fica mais pesado por causa dele.
 *
 * Os saves moram em `saves/{uid}`: um documento por conta Google. As regras
 * de segurança (docs/CONTA.md) só deixam cada conta ler e gravar o PRÓPRIO
 * documento, e só as duas contas da lista.
 */
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider, browserLocalPersistence, browserPopupRedirectResolver, indexedDBLocalPersistence,
  initializeAuth, signInWithPopup, signOut, type User,
} from 'firebase/auth';
import { doc, getDoc, initializeFirestore, memoryLocalCache, runTransaction } from 'firebase/firestore';
import type { ConfigDoFirebase } from './config';
import { ErroDaNuvem, type BackendDaNuvem, type ContaDaNuvem, type DocDaNuvem } from './tipos';

/** a pasta dos saves no Firestore (a mesma das regras) */
const COLECAO = 'saves';

function conta(u: User | null): ContaDaNuvem | null {
  return u ? { uid: u.uid, nome: u.displayName ?? '', email: u.email ?? '' } : null;
}

function doDocumento(dados: Record<string, unknown> | undefined): DocDaNuvem | null {
  if (!dados || typeof dados.save !== 'string' || !Number.isInteger(dados.revisao)) return null;
  return {
    save: dados.save,
    revisao: dados.revisao as number,
    quando: Number(dados.quando) || 0,
    aparelho: typeof dados.aparelho === 'string' ? dados.aparelho : '',
    ...(typeof dados.anterior === 'string' ? { anterior: dados.anterior } : {}),
  };
}

/** o erro do Firebase em palavras de quem joga */
function traduzir(e: unknown): ErroDaNuvem {
  const codigo = (e as { code?: string })?.code ?? '';
  if (codigo === 'auth/popup-closed-by-user' || codigo === 'auth/cancelled-popup-request' || codigo === 'auth/user-cancelled') {
    return new ErroDaNuvem('cancelado', 'Entrada cancelada.');
  }
  if (codigo === 'auth/popup-blocked') {
    return new ErroDaNuvem('bloqueado', 'O navegador bloqueou a janela do Google. Toque em "Entrar" de novo, ou libere as janelas deste site.');
  }
  if (codigo === 'auth/unauthorized-domain') {
    return new ErroDaNuvem('endereco', 'Este endereço do jogo ainda não está autorizado na conta do Firebase.');
  }
  if (codigo === 'auth/operation-not-supported-in-this-environment' || codigo === 'auth/web-storage-unsupported') {
    return new ErroDaNuvem('navegador', 'Este navegador não deixa entrar com o Google. Abra o jogo no Safari ou no Chrome.');
  }
  if (codigo === 'auth/network-request-failed' || codigo === 'unavailable' || codigo === 'deadline-exceeded') {
    return new ErroDaNuvem('sem-internet', 'Sem internet agora.');
  }
  if (codigo === 'permission-denied') {
    return new ErroDaNuvem('proibido', 'Esta conta não está na lista de quem pode guardar o jogo.');
  }
  return new ErroDaNuvem('outro', `Não deu certo (${codigo || 'erro desconhecido'}).`);
}

export function backendDoFirebase(config: ConfigDoFirebase): BackendDaNuvem {
  const app = initializeApp(config);
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  const db = initializeFirestore(app, { localCache: memoryLocalCache() });
  const google = new GoogleAuthProvider();
  // sempre pergunta QUAL conta: num aparelho com as duas, ninguém entra na do outro sem querer
  google.setCustomParameters({ prompt: 'select_account' });

  return {
    async pronto() {
      await auth.authStateReady();
      return conta(auth.currentUser);
    },
    entrar() {
      // sem `await` antes do popup (o Safari)
      return signInWithPopup(auth, google).then(
        (r) => conta(r.user)!,
        (e) => { throw traduzir(e); },
      );
    },
    async sair() {
      await signOut(auth);
    },
    async ler(uid) {
      try {
        const snap = await getDoc(doc(db, COLECAO, uid));
        return snap.exists() ? doDocumento(snap.data()) : null;
      } catch (e) {
        throw traduzir(e);
      }
    },
    async transacao(uid, decidir) {
      const ref = doc(db, COLECAO, uid);
      try {
        return await runTransaction(db, async (t) => {
          const snap = await t.get(ref);
          const atual = snap.exists() ? doDocumento(snap.data()) : null;
          const novo = decidir(atual);
          if (novo) {
            const gravar: Record<string, unknown> = {
              save: novo.save, revisao: novo.revisao, quando: novo.quando, aparelho: novo.aparelho,
            };
            if (novo.anterior !== undefined) gravar.anterior = novo.anterior;
            t.set(ref, gravar);
          }
          return { atual, gravou: !!novo };
        });
      } catch (e) {
        throw traduzir(e);
      }
    },
  };
}
