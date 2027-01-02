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
> **Estado:** LIGADA desde 2026-11-30, no projeto `aristory-e877f` que o
> Renan criou (`src/core/nuvem/config.ts`). O motor está testado
> (`scripts/conta.mjs`, com um banco de mentira), as regras passaram no
> emulador (`scripts/regrasDaConta.mjs`), e de fora se conferiu o projeto
> real: o `renanmv0.github.io` autorizado, o login com o Google ligado e o
> Firestore recusando quem não entrou. O primeiro login de verdade é o do
> Renan (ver "A primeira vez de cada um").

## Como funciona para quem joga

- Menu → **☁️ Entrar na conta** → **Entrar com o Google**. Cada um entra com
  a sua conta Google, no seu aparelho.
- Dali em diante o jogo guarda sozinho: a cada 30 s se algo mudou, ao trocar
  de aba ou fechar, e no "Sair da conta". O botão do menu diz
  "☁️ Conta — guardado".
- Em outro aparelho, é só entrar com a mesma conta: o progresso vem, e o jogo
  recomeça já com ele.
- **Jogou em dois aparelhos? O jogo JUNTA os dois** (desde 2026-12-29,
  `core/nuvem/juntar.ts`): as fichas, o dinheiro e os chaveiros somam o que
  cada um ganhou e gastou, as memórias e as compras são as dos dois, recorde
  é o maior, e a roupa do corpo é a do aparelho na mão. Ele parte da BASE, o
  save da última vez em que os dois estavam iguais (`…nuvem.base`).
- **O jogo só pergunta quando não sabe juntar**: o aparelho encontra a conta
  pela primeira vez com um progresso diferente; não há base; ou um dos lados
  tem MENOS (o "Recomeçar", um save estragado). A pergunta abre o menu
  sozinha, mostra os dois lados (memórias, carteira, fichas e chaveiros, de
  que aparelho e quando) e quem perde fica guardado: o do aparelho na cópia
  `…antes` (a mesma do backup), o da conta no campo `anterior` do documento.
- **Nada disso acontece no meio de um minigame, de uma cena ou de uma fala**
  (`Game.horaCalma`): o jogo espera a dupla parar, e só então recarrega ou
  pergunta.
- **Aparelho emprestado**: se uma conta NOVA (sem save) entra num aparelho
  que estava com outra conta, o jogo pergunta se o progresso é dela ("é meu:
  levar para a minha conta" ou "não é: começar do zero"). Assim o celular do
  Ari, emprestado para o Renan entrar, não vira o save do Renan sem querer.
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

### A primeira vez de cada um (para não arriscar o progresso de verdade)

1. **Antes de entrar**, cada um copia o backup do progresso (menu → 💾 Backup
   do progresso → Copiar) e guarda numa conversa consigo mesmo.
2. **O Renan entra primeiro**, no aparelho dele. O progresso dele vira o save
   da conta dele.
3. Conferir no console do Firebase (Firestore Database → Dados) que apareceu
   um documento em `saves`, e abrir o jogo num SEGUNDO aparelho com a mesma
   conta: o progresso tem que chegar igual. (O Claude também confere o tamanho
   do save de verdade — o dos testes é pequeno.)
4. **Só então o Ari entra**, no aparelho dele, com a conta dele.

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
| `src/core/nuvem/juntar.ts` | junta dois progressos que saíram do mesmo ponto (teste: `scripts/juntar.mjs`) |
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
- **Nunca nas páginas de teste** (`?halloween`, `?bebito`, `?portaria`, `?natal`, `?aeroporto`): o
  `NUVEM_DESTA_PAGINA` do `SaveState` só liga no save de verdade, e o
  `?contaFalsa` usa o save à parte `aristory.save.v1.conta` com o banco falso.
- **O envio que ficou sem resposta** (a aba fecha depois de a conta guardar e
  antes de o jogo saber): antes de cada envio fica anotado o que vai
  (`…nuvem.indo`). Se o save da conta é esse mesmo, fui eu: a marca se acerta
  sem pergunta (antes, o jogo achava que era outro aparelho e parava de guardar
  até alguém responder).
- **O DEFEITO DAS FICHAS QUE SUMIAM** (o Ari na Cachoeira Acima, 2026-12-29):
  ao abrir o jogo e ao voltar para a aba, ele perguntava à conta e, quando a
  resposta chegava, decidia com o save de ANTES da pergunta. Se outro aparelho
  tinha jogado e a internet demorava, o progresso da conta entrava por cima do
  que se ganhou no meio-tempo, sem aviso. Regra: depois de qualquer conversa
  com a conta, o save do aparelho é lido DE NOVO.
- **A TRILHA**: o campo `aparelho` do documento leva, depois de um `#`, o fim
  do hash dos últimos oito saves (as regras do Firestore não aceitam campo
  novo). Por ela o aparelho sabe que um envio sem resposta chegou, mesmo que
  outro já tenha gravado depois — senão as mesmas fichas contariam duas vezes.
- **Duas abas no MESMO aparelho** (`SaveState.outraAbaGravou`): elas dividem o
  save do navegador, e a antiga apagava o que se jogou na nova. Agora a que
  ficou para trás para de gravar, e recarrega com o progresso novo no primeiro
  gesto de quem volta a ela. Teste: `scripts/duasAbas.mjs`.
- **Aparelho de outra conta**: a marca deixa o DONO (`…nuvem.dono`, a
  última conta que usou o aparelho, que fica depois do "Sair"). Conta nova
  sem save num aparelho de outro dono pergunta (`outra-conta`).
- **As cópias de quem perde**: o `anterior` do documento passa adiante a cada
  gravação (o documento é regravado inteiro), e a cópia `…antes` do aparelho
  só é trocada quando o save de agora PERDE algo (trazer da conta um save
  igual ao que já estava aqui não apaga a cópia).
- O teste é `node scripts/conta.mjs /tmp/ct`; o das regras,
  `scripts/regrasDaConta.mjs` (no emulador, ver o cabeçalho dele).
