/**
 * AS REGRAS DO FIRESTORE (docs/firestore.rules) rodando no EMULADOR do
 * Firestore, com os dois e-mails de exemplo trocados por e-mails de teste.
 *
 * Não entra no `npm install` do jogo (o emulador é pesado e só serve para
 * isto). Para rodar, numa pasta à parte:
 *
 *   npm i firebase-tools @firebase/rules-unit-testing firebase@12 --legacy-peer-deps
 *   printf '{"emulators":{"firestore":{"port":8080}}}' > firebase.json
 *   cp <AriStory>/scripts/regrasDaConta.mjs teste.mjs
 *   REGRAS=<AriStory>/docs/firestore.rules npx firebase emulators:exec --only firestore --project demo-aristory "node teste.mjs"
 *
 * (precisa de Java). Confere: cada um só lê e grava o próprio save, conta de
 * fora da lista e e-mail não verificado ficam de fora, a revisão nasce em 1 e
 * só sobe de um em um, campo estranho, save grande e "quando" quebrado são
 * recusados, ninguém apaga, e a transação do jogo (a do `firebase.ts`) passa.
 */
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { doc, setDoc, getDoc, deleteDoc, runTransaction } from 'firebase/firestore';

const regras = readFileSync(process.env.REGRAS ?? 'docs/firestore.rules', 'utf8')
  .replace('email-do-renan@gmail.com', 'renan@teste.com')
  .replace('email-do-ari@gmail.com', 'ari@teste.com');
const env = await initializeTestEnvironment({ projectId: 'demo-aristory', firestore: { rules: regras, host: '127.0.0.1', port: 8080 } });
const ctx = (uid, email, verificado = true) => env.authenticatedContext(uid, { email, email_verified: verificado }).firestore();
const renan = ctx('uidRenan', 'Renan@Teste.com');
const ari = ctx('uidAri', 'ari@teste.com');
const estranho = ctx('uidX', 'x@teste.com');
const naoVerificado = ctx('uidRenan', 'renan@teste.com', false);
const anonimo = env.unauthenticatedContext().firestore();
const d = (rev, extra = {}) => ({ save: '{"version":1}', revisao: rev, quando: Date.now(), aparelho: 'Linux · Chrome', ...extra });
let falhas = 0;
const ok = async (p, msg, deve = true) => {
  try { await (deve ? assertSucceeds(p) : assertFails(p)); console.log('✓', msg); }
  catch (e) { falhas++; console.log('✗', msg, e.message?.slice(0, 120)); }
};
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(1)), 'o Renan cria o save dele na revisão 1 (e-mail com maiúscula)');
await ok(setDoc(doc(ari, 'saves/uidAri'), d(2)), 'criar já na revisão 2 é recusado', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(2)), 'gravar a revisão 2 por cima da 1');
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(2)), 'gravar a 2 de novo (sem subir) é recusado', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(4)), 'pular para a 4 é recusado', false);
await ok(getDoc(doc(renan, 'saves/uidRenan')), 'o Renan lê o dele');
await ok(setDoc(doc(ari, 'saves/uidAri'), d(1)), 'o Ari cria o dele');
await ok(getDoc(doc(renan, 'saves/uidAri')), 'o Renan NÃO lê o do Ari', false);
await ok(setDoc(doc(renan, 'saves/uidAri'), d(2)), 'o Renan NÃO grava no do Ari', false);
await ok(setDoc(doc(estranho, 'saves/uidX'), d(1)), 'uma conta de fora da lista não grava', false);
await ok(getDoc(doc(estranho, 'saves/uidRenan')), 'nem lê', false);
await ok(setDoc(doc(naoVerificado, 'saves/uidRenan'), d(3)), 'e-mail não verificado não grava', false);
await ok(getDoc(doc(anonimo, 'saves/uidRenan')), 'sem login não lê', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(3, { outro: 1 })), 'campo estranho é recusado', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(3, { save: 'x'.repeat(900001) })), 'save grande demais é recusado', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(3, { quando: 1.5 })), '"quando" quebrado é recusado', false);
await ok(setDoc(doc(renan, 'saves/uidRenan'), d(3, { anterior: '{"version":1,"x":1}' })), 'com o "anterior" passa');
await ok(deleteDoc(doc(renan, 'saves/uidRenan')), 'apagar é recusado', false);
// a transação do jeito do firebase.ts
await ok(runTransaction(renan, async (t) => {
  const ref = doc(renan, 'saves/uidRenan');
  const snap = await t.get(ref);
  t.set(ref, d(snap.data().revisao + 1, { save: '{"version":1,"memories":[]}' }));
}), 'a transação do jogo (lê a revisão e grava a seguinte)');
const dados = (await getDoc(doc(renan, 'saves/uidRenan'))).data();
console.log(dados.revisao === 4 && Number.isInteger(dados.quando) ? '✓ ficou na revisão 4, com "quando" inteiro' : (falhas++, '✗ revisão/quando ' + JSON.stringify(dados)));
await env.cleanup();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
