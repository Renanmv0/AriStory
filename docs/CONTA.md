# A conta na nuvem

> **COMECE AQUI.** O progresso do AriStory mora no navegador de cada aparelho
> (`localStorage`), e o navegador pode apagar sozinho (o Safari do iPhone
> limpa o que um site guardou depois de 7 dias sem abrir). A conta leva o save
> para a nuvem, na conta Google de quem joga, e traz de volta em qualquer
> aparelho. **Decisões do Renan (2026-11-30):** Firebase no plano grátis
> (Spark); entrar com a conta Google; **um save por pessoa** — o Renan tem o
> dele e o Ari tem o dele (a carteira única é dos dois PERSONAGENS dentro de
> cada save, não das duas pessoas de verdade).
>
> **Estado:** o código está pronto e testado (`scripts/conta.mjs`, com um
> banco de mentira). Ele fica **escondido** enquanto `CONFIG_DO_FIREBASE` for
> `null` (`src/core/nuvem/config.ts`): falta o Renan criar o projeto no
> Firebase (passo a passo abaixo) e mandar a configuração.

## Como funciona para quem joga

- Menu → **☁️ Entrar na conta** → **Entrar com o Google**. Cada um entra com
  a sua conta Google, no seu aparelho.
- Dali em diante o jogo guarda sozinho: a cada 30 s se algo mudou, ao trocar
  de aba ou fechar, e no "Sair da conta". O botão do menu diz
  "☁️ Conta — guardado".
- Em outro aparelho, é só entrar com a mesma conta: o progresso vem, e o jogo
  recomeça já com ele.
- **O jogo nunca troca um progresso por outro sem perguntar** quando os dois
  lados têm coisa nova: jogou no celular sem internet e no computador; o
  aparelho encontra a conta pela primeira vez com um progresso diferente; ou
  o aparelho tem MENOS que a conta (o "Recomeçar", um save estragado). A
  pergunta abre o menu sozinha, mostra os dois lados (memórias, carteira, de
  que aparelho e quando) e quem perde fica guardado: o do aparelho na cópia
  `…antes` (a mesma do backup), o da conta no campo `anterior` do documento.
- Sem internet, o jogo continua normal e guarda quando a internet voltar.
- O backup por código (menu → 💾) continua existindo, com ou sem conta.

## Passo a passo do Firebase (o Renan faz, uma vez)

Leva uns 10 minutos, no computador. Nada disso pede cartão de crédito.

1. Entre em **console.firebase.google.com** com a sua conta Google e clique
   em **Criar um projeto** (ou "Adicionar projeto"). Nome: `aristory`. Pode
   **desligar** o Google Analytics. Espere criar.
2. No menu da esquerda: **Criação → Authentication → Vamos começar**. Na aba
   **Método de login**, escolha **Google**, ative, escolha o seu e-mail como
   "e-mail de suporte" e **Salvar**.
3. Ainda em Authentication: aba **Configurações → Domínios autorizados →
   Adicionar domínio** → `renanmv0.github.io` → Adicionar.
4. No menu da esquerda: **Criação → Firestore Database → Criar banco de
   dados**. Local: **southamerica-east1 (São Paulo)**. Modo: **produção**.
   Criar.
5. No Firestore, aba **Regras**: apague o que estiver lá, cole o arquivo
   `docs/firestore.rules` inteiro, **troque os dois e-mails de exemplo pelos
   e-mails Google de vocês dois** (os que vão entrar no jogo), e
   **Publicar**. Os e-mails de verdade ficam só ali no console, nunca no
   código.
6. Na engrenagem ⚙️ ao lado de "Visão geral do projeto" → **Configurações do
   projeto** → lá embaixo, em "Seus apps", clique no ícone **`</>`** (Web).
   Apelido: `AriStory`. **Não** marque o Firebase Hosting. **Registrar app**.
   Ele mostra um bloco `const firebaseConfig = { apiKey: …, authDomain: …,
   projectId: …, … }`. **Copie esse bloco e mande para o Claude** — isso não é
   senha (o Firebase foi feito para esse bloco ficar no site; quem protege os
   saves são as regras do passo 5).

Depois disso o Claude põe a configuração em `src/core/nuvem/config.ts`,
publica, e vocês testam entrando cada um no seu aparelho.

### Para testar depois de publicado

- Entrar no **Safari** (iPhone) e no **Chrome** — e conferir que o progresso
  aparece no outro aparelho.
- **Link aberto de dentro do WhatsApp ou do Instagram** abre no navegador
  interno deles, e o Google NÃO deixa entrar por ali. Use "Abrir no Safari" /
  "Abrir no navegador".
- Se o jogo estiver salvo como ícone na **Tela de Início** do iPhone, testar
  entrar por lá também (o iPhone guarda o ícone separado do Safari).

### Quanto custa

Nada, no plano Spark: ele dá 50 mil leituras e 20 mil gravações **por dia**
e 1 GB guardado. O jogo grava no máximo uma vez a cada 30 s de jogo (só se
algo mudou) e lê ao abrir e ao voltar para a aba — dois jogadores ficam
muito longe do limite. Se um dia passar, o Firebase só recusa até o dia
seguinte (o jogo continua salvando no aparelho); ele não cobra sem você
trocar de plano.

## Por dentro (para quem mexe no código)

| arquivo | o quê |
|---|---|
| `src/core/nuvem/Nuvem.ts` | o motor: quando vai, quando vem, quando pergunta |
| `src/core/nuvem/tipos.ts` | o documento, a conta e o que o motor pede de um banco |
| `src/core/nuvem/firebase.ts` | o banco de verdade — o ÚNICO arquivo que importa o Firebase (entra por `import()` dinâmico; sem configuração, nem entra no build) |
| `src/core/nuvem/nuvemFalsa.ts` | o banco de mentira dos testes (`?contaFalsa`) |
| `src/core/nuvem/config.ts` | a configuração do Firebase (`null` = conta escondida) |
| `src/core/nuvem/ligar.ts` | liga (ou não) nesta página, e o relógio de 30 s |
| `src/ui/painelDaConta.ts` | o "☁️ Conta" do menu e a pergunta |
| `docs/firestore.rules` | as regras do Firestore (com e-mails de exemplo) |

- **Um documento por conta**: `saves/{uid}` = `{ save, revisao, quando,
  aparelho, anterior? }`. O `save` é o texto do `localStorage`, igualzinho.
- **Quem é mais novo é a REVISÃO**, nunca o relógio: cada gravação é uma
  transação que confere a revisão que o aparelho viu e sobe um. O aparelho
  guarda a MARCA (`aristory.save.v1.nuvem`: o uid, a revisão e o hash do save
  da última vez que os dois estavam iguais). Mudou aqui = o save não bate com
  o hash (medido no texto de ANTES do jogo abrir, que o jogo regrava ao abrir);
  mudou lá = a revisão subiu.
- **Trazer o save da conta troca e recarrega a página** (`substituirPor`,
  como o backup restaurado): o jogo nunca troca o save com a cena rodando.
- **Menos progresso** (nunca sobe sozinho): menos memórias, ou o do aparelho
  vazio e o da conta não, ou mais de 2 flags a menos.
- **Nunca nas páginas de teste** (`?halloween`, `?bebito`, `?portaria`): o
  `NUVEM_DESTA_PAGINA` do `SaveState` só liga no save de verdade, e o
  `?contaFalsa` usa o save à parte `aristory.save.v1.conta` com o banco falso.
- O teste é `node scripts/conta.mjs /tmp/ct`.
