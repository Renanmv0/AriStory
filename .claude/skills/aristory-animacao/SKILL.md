---
name: aristory-animacao
description: Animar ou melhorar animações no AriStory sem mudar o estilo — caminhada, parado, sentar, deitar, beijo, dança, gestos, pulo, bichos, NPCs e coreografias. Use sempre que o pedido envolver movimento, pose, gesto, transição, "deixar mais fluido", "mais vivo" ou "mais fofo".
---

# Animação no AriStory

Esta é a regra do jogo para movimento. A `threejs-animation` é a técnica
genérica; **quando as duas discordarem, vale esta**.

## A regra principal: melhorar sem mudar o estilo

As animações de hoje são o estilo do jogo. Melhorar é tirar o que está duro e
acrescentar vida, **não** trocar o jeito de se mexer.

O que define o estilo (preserve):

- **Chibi de membro reto.** Braço e perna têm UM pivô: sem cotovelo, sem
  joelho. Não acrescente articulação para "melhorar".
- **Tudo em código**, por seno e curvas suaves. Sem `.glb`, sem
  `AnimationMixer` de arquivo, sem biblioteca de animação ou de física.
- **Movimento pequeno e calmo.** Parado, sentado e deitado quase não se mexem:
  descansar tem que parecer descanso. Os comentários do `CharacterRig` explicam
  as frequências escolhidas; leia antes de acelerar qualquer uma.
- **Fofo, não elástico.** Nada de esticar e achatar de desenho maluco.

Se a mudança altera a amplitude, o ritmo ou a pose final de uma animação que já
existe, **pergunte antes** e mostre antes e depois. Mecânica nova ou gesto novo
segue o pedido; animação antiga só muda se o pedido falar dela.

## Onde cada coisa mora

| o quê | arquivo |
|---|---|
| poses e ciclo da dupla e de quem usa o rig | `characters/CharacterRig.ts` (`update`) |
| corpo inteiro escrito pela cena (coreografia) | `characters/poseLivre.ts` + `setPoseLivre` |
| beijo, beijo deitado, dança lenta, mãos dadas | `entities/Beijo.ts`, `BeijoDeitado.ts`, `DancaLenta.ts`, `MaosDadas.ts` |
| bichos e NPCs | `entities/bichos/*.ts` (`animar`), base em `Bicho.ts` |
| dança longa como função pura do relógio | `eventos/natal/coreografiaDasCoelhas.ts` |

Já existem bons moldes no jogo. Copie deles antes de inventar:

- **Pesos de mistura** — `Pelusa.ts` (`aproximar`, com `1 - Math.exp(-dt * k)`):
  cada pose tem um peso que caminha até o alvo, e o quadro é a soma.
- **Entrada e saída de gesto** — `lavagemPeso` no `CharacterRig`.
- **Curva suave** — `suave(x) = x * x * (3 - 2 * x)` (`Beijo.ts`).
- **Atraso de orelha e pompom sem estado** — a mesma conta lida 0,09 s antes
  (as coelhinhas; ver `aristory-bicho`).

## Regras que já custaram bug

- **Braço e perna esquerdos nascem em `x` negativo**: `rotation.z` positivo
  neles vai para DENTRO. Na `PoseLivre` os ângulos já são simétricos.
- No braço, `rotation.x` negativo leva para a FRENTE, positivo para TRÁS.
- **A ordem no `update` importa.** Pose livre, beijo, dança, deitado, carro,
  sentado e nadando saem com `return`; depois vem a caminhada, e os gestos
  entram por cima dela. Gesto novo vai no lugar certo dessa fila, e a lavagem
  continua por último.
- Quem escreve uma junta que ninguém mais zera tem que **devolvê-la** no fim
  (ver `setPoseLivre(null)` e `setDanca(0)`).
- O olho aberto é `scale.y = 1.25`, não 1.
- **Perna sem joelho não dobra na borda.** Quem senta na beira de um tablado, muro ou cais com o quadril para dentro e a
  perna caindo atravessa a tábua (a pescaria dos chalés, que o Renan viu na foto). O quadril fica a uns 15 cm da borda,
  na altura da almofada, e a coxa sai por cima dela (`frente` perto de 1,2), ou o quadril fica em cima da borda com a perna
  caindo (a ponta do trapiche). Olhe de LADO e meça: `scripts/pescariaCena.mjs` confere o lado de baixo da perna.
- **São sempre dois em cena.** Animação de um pede pensar no outro, e vale com
  o `T` (quem é controlado troca).
- Altura do corpo se escreve com `poeAltura` (soma o patins), não direto em
  `body.position.y`.

## Como melhorar (em ordem de ganho)

### 1. Trocas sem estalo
Começar e parar de andar, sentar e levantar hoje escrevem a pose quase de uma
vez. Use um peso por estado, como no Pelusa:

```ts
// 0 parado, 1 andando; igual em 30 ou 120 quadros por segundo
this.marcha += ((walking ? 1 : 0) - this.marcha) * (1 - Math.exp(-dt * 10));
```

Só multiplicar a amplitude por `marcha` **não basta** no `CharacterRig`: ao
parar, o seno troca de `phase * 2` para `phase`, o `swing` cai e as juntas são
zeradas no mesmo quadro. O certo é:

- calcular a passada sempre com `sin(phase * 2)` e guardar a última amplitude
  de quando andava;
- misturar a pose andando com a parada usando `marcha` (também o `bob` e a
  inclinação do tronco e da cabeça), sem `walking ?` direto nas juntas;
- para sentar e levantar (ramos que saem com `return`), guardar a pose das
  juntas na troca e misturar dela para a nova.

A pose final fica igual; só a chegada muda.

### 2. Antecipação e assentamento
Todo gesto com intenção tem três tempos: um recuo pequeno, a ação, e um
assentar. O `arremesso` já faz isso. No pulo de comemoração (`bounce`), um
agachar curto antes e um achatar leve ao tocar o chão dão peso.

Se achatar: no máximo uns 6%, só no impacto, compensando o volume
(`y = 1 - a`, `x = z = 1 + a / 2`), no `body` (que tem a origem nos pés) e
nunca no `group` (levaria a sombra junto). Devolva a escala a 1 no fim. Confira
o que mede o corpo (`darAsMaos`, `cocurutoNoMundo`).

### 3. Atraso (o que vem pendurado chega depois)
Cabeça, mochila, rabo, orelha, laço e saia seguem o corpo um instante depois,
com amplitude menor. Prefira a mesma conta com atraso de fase:

```ts
rabo[i].rotation.z = Math.sin(fase * 2.4 - i * 0.7) * amplitude;
```

É como o Cookie e a Estella já fazem. Sem estado, e fotografável.

### 4. Mola (só quando o atraso de fase não der)
Para reação a algo imprevisível (parar de repente, levar um toque):

```ts
// h fixo e pequeno: a mola não explode quando um quadro engasga
for (let resta = dt; resta > 0; resta -= 1 / 120) {
  const h = Math.min(resta, 1 / 120);
  v += (-w * w * (x - alvo) - 2 * z * w * v) * h;
  x += v * h;
}
```

`w` é a rapidez (10 a 20), `z` o amortecimento (1 não balança; 0,4 a 0,7
balança um pouco).

### 5. Vida no parado
Piscar, olhar para o lado de vez em quando e respirar, em tempos desencontrados
para a dupla não se mexer em espelho. O Pelusa já pisca, olha e tem tique de
orelha; use o mesmo jeito, com sorteio próprio para não mudar o passeio.

## Leve no celular

- Não crie `Vector3`, `Quaternion` nem material dentro do `update`; guarde no
  objeto e reaproveite.
- Animar é girar e mover grupos. Não refaça geometria a cada quadro.
- O que se mexe junto pode ser fundido dentro do próprio grupo (ver o
  `CLAUDE.md`); o que se mexe separado continua separado.
- Cutscene com muito movimento ou flash respeita
  `prefers-reduced-motion` (ver `eventos/natal/dancaNoGelo.ts`).

## Validar

Foto parada não mostra movimento.

1. `npm run typecheck`.
2. Tire uma **sequência** de fotos do gesto (o molde é o `FILME=` do `scripts/aeroporto.mjs`: o teste segura o relógio e anda a cena
   de décimo em décimo; e, na mesma corrida, a medida do estalo: quanto cada pose muda de um passo para o outro), antes e depois, na mesma posição
   (`aristory-testar`), e olhe de frente, de lado e de costas, nos dois.
3. Teste a interrupção: andar e parar no meio, apertar `T`, sentar durante o
   gesto, trocar de cena. Nada pode ficar torto.
4. Rode o teste da mecânica tocada (`scripts/`, lista no `CLAUDE.md`). Vários
   medem tempos e ângulos: se um reprovar, a animação mudou o que não devia.

## Referências

Ideias adaptadas, sem copiar código, de: os princípios clássicos de animação
(`disney-animation-rule-skill`, em github.com/vibe-motion/skills), juice de
jogo (`threejs-gameplay-systems`, em
github.com/majidmanzarpour/threejs-game-skills) e molas independentes do
quadro (`spring-dynamics`, em github.com/Amon20044/threejs-skills).
