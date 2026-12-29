/**
 * O BANCO FALSO DOS TESTES (`?contaFalsa`): faz de conta que é o Firebase, com
 * tudo guardado no próprio navegador.
 *
 * - a "nuvem" fica em `aristory.nuvemFalsa` (um documento por uid). Para
 *   fazer de conta que são DOIS aparelhos, o teste copia essa chave de um
 *   navegador para o outro;
 * - quem entrou NESTE aparelho fica em `aristory.nuvemFalsa.conta`;
 * - `aristory.nuvemFalsa.semInternet` = '1' faz toda chamada falhar como sem
 *   internet;
 * - `aristory.nuvemFalsa.demora` são os milissegundos de cada chamada.
 *
 * `?contaFalsa=ari` entra como outra conta (o uid é o nome dado).
 */
import { ErroDaNuvem, type BackendDaNuvem, type ContaDaNuvem, type DocDaNuvem } from './tipos';

const NUVEM = 'aristory.nuvemFalsa';
const CONTA = 'aristory.nuvemFalsa.conta';
const SEM_INTERNET = 'aristory.nuvemFalsa.semInternet';

/** a internet do celular na rua: cada conversa com a "nuvem" leva estes milissegundos (o teste escreve; de fábrica, 50) */
const DEMORA = 'aristory.nuvemFalsa.demora';

const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, Number(localStorage.getItem(DEMORA)) || ms));

function nuvem(): Record<string, DocDaNuvem> {
  try {
    return JSON.parse(localStorage.getItem(NUVEM) ?? '{}') as Record<string, DocDaNuvem>;
  } catch {
    return {};
  }
}

function conferirInternet(): void {
  if (localStorage.getItem(SEM_INTERNET) === '1') throw new ErroDaNuvem('sem-internet', 'Sem internet agora.');
}

export function backendFalso(quem: string): BackendDaNuvem {
  const uid = quem || 'teste';
  const aConta: ContaDaNuvem = { uid, nome: `Conta de teste (${uid})`, email: `${uid}@teste` };
  return {
    async pronto() {
      await esperar(50);
      return localStorage.getItem(CONTA) === uid ? aConta : null;
    },
    entrar() {
      return esperar(50).then(() => {
        conferirInternet();
        localStorage.setItem(CONTA, uid);
        return aConta;
      });
    },
    async sair() {
      localStorage.removeItem(CONTA);
    },
    async ler(id) {
      // (o documento é o de quando o pedido chegou lá: a resposta é que demora)
      const doc = nuvem()[id] ?? null;
      await esperar(50);
      conferirInternet();
      return doc;
    },
    async transacao(id, decidir) {
      await esperar(50);
      conferirInternet();
      const todas = nuvem();
      const atual = todas[id] ?? null;
      const novo = decidir(atual ? { ...atual } : null);
      if (novo) {
        todas[id] = novo;
        localStorage.setItem(NUVEM, JSON.stringify(todas));
      }
      return { atual, gravou: !!novo };
    },
  };
}
