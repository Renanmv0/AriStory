# Os códigos do computador do quarto (`nao_abra.exe`)

Pedido do Renan (2026-12-28): "como se fosse um site ou um aplicativo secreto, que pudéssemos colocar códigos que fizéssemos
coisas específicas para facilitar nossa vida. Mas nem dá para descobrir os códigos de forma certa, é só para nós não termos que
repetir coisas."

## COMECE AQUI

- **A regra que não se quebra: o repositório é público, e o código em si nunca entra nele.** Aqui fica só o embaralho
  (PBKDF2, `src/eventos/codigos/conferir.ts`). Quem sabe os códigos é o Renan. Nos testes eles vêm do ambiente
  (`CODIGO_NATAL`, `CODIGO_HALLOWEEN`), e o `scripts/codigos.mjs` reprova se achar um deles escrito em algum arquivo.
- Código perdido não se recupera: escolhe-se outro e troca-se o embaralho.
- Na tela, maiúscula, acento, espaço, traço e ponto não contam.

| onde | o quê |
|---|---|
| `src/eventos/codigos/index.ts` | a lista `CODIGOS`: o que cada um conta que vai fazer e o que faz |
| `src/eventos/codigos/conferir.ts` | o embaralho |
| `src/eventos/codigos/memoriasDoNatal.ts` | as 42 memórias do Natal, iguais às das cenas (o teste confere) |
| `src/ui/appSecreto.ts` e `.css` | a tela: o cadeado de coração, o terminal, a lista, o desfazer |
| `src/core/SaveState.ts` | o ponto de volta (`guardarPonto`, `voltarAoPonto`) |

## O que cada um faz

- **O Natal de 2026**: acaba o evento como se a dupla tivesse jogado (o cartão da missão some, os lugares voltam ao normal, o
  Capy arruma a mala), dá as roupas todas aos dois, as memórias, os enfeites no baú da garagem, os reais dos presentinhos que
  estavam fechados e o caderno de figurinos completo. Serve também para quem parou no meio.
- **As fantasias do Halloween**: as fantasias e as duas coroas nos dois. O evento continua fora do jogo.

Só entra o que falta, e a tela conta antes de fazer. Cada código vale uma vez por conta. Antes de mexer, o jogo guarda uma
cópia do progresso no aparelho: o "desfazer o último código" volta a ela (o que foi jogado depois se perde, e a tela avisa).

## Um código novo

1. Escolha umas quatro palavras sem graça de adivinhar e rode `node scripts/embaralharCodigo.mjs "as palavras"`.
2. Uma ficha em `CODIGOS`: `id`, `embaralho`, `icone`, `nome`, `frase`, `entregas(g)` (uma linha por coisa que FALTA; lista
   vazia quer dizer "já foi") e `aplicar(g)`.
3. Um pedaço no `scripts/codigos.mjs`, com o código vindo do ambiente. O código vai para o Renan na conversa, e em nenhum
   outro lugar.

As respostas de quando se erra (`ERROS` em `appSecreto.ts`) e as frases da tela são provisórias.
