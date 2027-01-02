# O calendário de parede (os eventos e as datas dos dois)

## COMECE AQUI

**Ideia guardada para DEPOIS do evento de Natal (decisão do Renan, 2026-12-23), junto com a revisão das telas**
(`REVISAO-DAS-TELAS.md`). **Nada implementado.** Fazer quando ele disser que é a hora, e depois de o estilo da primeira
tela nova estar aprovado: o calendário já nasce nesse estilo.

- **O pedido dele:** alguns jogos têm eventos sazonais e eventos de vez em quando; "sera que seria legal ter uma aba com
  um menu de eventos que nem tem nesses outros jogos?".
- **Em 2026-12-29** ele pediu o menu do que fazer por região, com tarefas diárias; a primeira, a Villa Koi, está feita (a caderneta de
  carimbos, em `CHALES.md`). O calendário fica com os eventos e as datas dos dois.
- **A resposta que ele aprovou guardar:** sim, mas como um objeto da casa, e não como o menu desses jogos.

## A ideia

Um **calendário de parede** na casa do Ari, que também abre pelo menu. Cada mês é uma página ilustrada, com:

1. **O que está acontecendo agora:** o evento do momento e o próximo passo (no Natal, a listinha que hoje mora no diário).
2. **O que os dois já viveram:** o Halloween e o Natal como páginas carimbadas, com a foto e os prêmios, e o botão de
   **reviver** o evento.
3. **As datas dos dois:** no dia certo, uma coisa pequena no jogo (um bilhete na mesa, um bolo).

## As regras

- **Sem pressão nenhuma:** nada de contagem regressiva, de "faltam 2 dias" nem de recompensa que se perde. É um presente,
  e o Ari não pode sentir que perdeu algo por passar uma semana sem jogar.
- **Sem estragar surpresa:** o que ainda vem é uma página em branco, sem dizer o que é. O que acontece por acaso (o Gatito
  lavando o ônibus, os encontros na estrada) fica FORA do calendário: a graça é topar com ele.
- **Reviver não mexe no jogo de verdade:** a revisita roda num save à parte, como o `?halloween` e o `?natal` já fazem
  (`src/core/SaveState.ts`), porque os dois eventos mudam o parque e a casa inteiros.

## As etapas sugeridas

- [ ] 1. O calendário na parede e no menu, com as páginas, o evento de agora e as datas dos dois.
- [ ] 2. As páginas carimbadas do Halloween e do Natal, com a foto e os prêmios.
- [ ] 3. Reviver um evento (a parte que dá mais trabalho: hoje a entrada é só pelo link de teste).

## Perguntar ao Renan antes de começar

- **As datas.** Só uma está confirmada: **15 de agosto, o namoro** (`DATA_DO_NAMORO`, `eventos/aeroporto/orelhao.ts`).
  Faltam os aniversários dos dois, o dia do pedido e outras que ele quiser. Não inventar nenhuma.
- O que acontece no jogo em cada data, e o texto do bilhete (se ele escrever, vai literal).
- Em que parede: a sala, a cozinha ou o quarto do Ari.
- Se o dia passa sem o Ari abrir o jogo, a surpresa espera por ele? (A minha sugestão é que sim.)
