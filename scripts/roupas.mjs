/**
 * Guarda-roupa modular — a base invisível.
 *
 * O que este teste guarda, na ordem em que importa:
 *
 * 1. ESTABILIDADE DA ANIMAÇÃO. Vestir não pode mexer em pivô: a amplitude e a
 *    cadência da caminhada têm que ser as MESMAS antes e depois, e os pivôs
 *    têm que continuar na mesma posição com a mesma contagem de filhos. É o que
 *    prova que nenhum membro foi recriado.
 * 2. MODO PARALELO. Com peças vestidas, o `setOutfit('banho')` continua
 *    funcionando e o `setOutfit('normal')` devolve a cor da PEÇA, não a da
 *    ficha. É o cenário que quebraria se o guarda-roupa escrevesse material
 *    direto em vez de passar pelo resolvedor.
 * 3. SEM PEÇA, NADA MUDOU. Save de hoje tem que renderizar idêntico ao de
 *    antes do experimento.
 * 4. CONVIVÊNCIA com os patins e o chapéu de campeão, que não passam por aqui.
 * 5. ESTADO POR PESSOA e persistência no localStorage.
 * 6. O VESTIDO nasce no CORPO, não no pescoço — a peça que forçou a liberação
 *    de geometria no tronco, e a que provaria o contrário se o mapa de pais
 *    voltasse a mandar tudo para a cabeça.
 *
 * Uso: node scripts/roupas.mjs /caminho/prefixo
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './roupas';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

const PECAS = ['gorro-la', 'camisa-listrada', 'calca-jeans', 'bota-amarela'];

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
const erros = [];
page.on('pageerror', (e) => erros.push('PAGEERROR: ' + e.message));

await page.goto(`${BASE}/?semNatal&cena=villa-lobos&em=-4,20&olhar=3.14`, { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
await page.evaluate(() => localStorage.removeItem('aristory.save.v1'));

/**
 * As cores dos 7 materiais que a roupa pode pintar, lidas do corpo de verdade.
 * `trocaMaterial` é privado em TS mas existe em runtime — é a lista canônica,
 * e ler dela é justamente o que prova que o resolvedor escreveu certo.
 */
const cores = (quem) =>
  page.evaluate((q) => {
    const j = window.jogo;
    const rig = j.player.rig.spec.id === q ? j.player.rig : j.parceiro.rig;
    const por = {};
    for (const t of rig.trocaMaterial) {
      (por[`${t.slot}:${t.parte}`] ??= []).push('#' + t.mesh.material.color.getHexString());
    }
    // um valor por chave: os dois lados do corpo têm que estar sempre iguais
    const flat = {};
    for (const [k, v] of Object.entries(por)) flat[k] = [...new Set(v)].join('/');
    return flat;
  }, quem);

/** As peças de acervo visíveis no corpo, pela etiqueta userData.roupa. */
const vestindo = (quem) =>
  page.evaluate((q) => {
    const j = window.jogo;
    const rig = j.player.rig.spec.id === q ? j.player.rig : j.parceiro.rig;
    const ids = [];
    rig.group.traverse((o) => {
      if (o.userData?.roupa && o.visible && o.parent?.visible !== false) ids.push(o.userData.roupa);
    });
    return ids.sort();
  }, quem);

/** A forma do esqueleto: se algum destes números mudar, um pivô foi mexido. */
const esqueleto = () =>
  page.evaluate(() => {
    const rig = window.jogo.player.rig;
    const p = (g) => [+g.position.x.toFixed(4), +g.position.y.toFixed(4), +g.position.z.toFixed(4)];
    return {
      legL: p(rig.legL), legR: p(rig.legR),
      armL: p(rig.armL), armR: p(rig.armR),
      // os filhos dos pivôs: perna + pé + patins (+ bota, quando vestida)
      filhos: [rig.legL.children.length, rig.armL.children.length],
    };
  });

/**
 * Amplitude e cadência da caminhada, medidas no corpo.
 *
 * Anda para a frente segurando W e amostra a rotação da perna e do braço. Em
 * headless o desenho é suspenso durante a medida para amostrar a passada
 * inteira. A cadência sai em ciclos por segundo de RELÓGIO — o que importa
 * é ela ser a mesma nas duas medições, não o valor absoluto.
 */
const andar = async () => {
  // A amostragem precisa enxergar ciclos inteiros. Com desenho por software,
  // cinco segundos às vezes contêm menos de uma passada e perdem o pico.
  // Só suspende o desenho durante a medida; mundo, animação e teclado seguem.
  await page.evaluate(() => {
    const r = window.jogo.renderer;
    window.desenhoDaMedida = r.render.bind(r);
    r.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); };
  });
  await page.keyboard.down('KeyW');
  const dados = await page.evaluate(
    () =>
      new Promise((ok) => {
        const rig = window.jogo.player.rig;
        const perna = [];
        const braco = [];
        const t0 = performance.now();
        const passo = () => {
          const t = (performance.now() - t0) / 1000;
          perna.push(rig.legL.rotation.x);
          braco.push(rig.armL.rotation.x);
          if (t > 5) ok({ perna, braco, dur: t });
          else requestAnimationFrame(passo);
        };
        passo();
      }),
  );
  await page.keyboard.up('KeyW');
  await page.evaluate(() => { window.jogo.renderer.render = window.desenhoDaMedida; });
  await page.waitForTimeout(400);

  const medir = (vals) => {
    const alto = Math.max(...vals);
    const baixo = Math.min(...vals);
    const meio = (alto + baixo) / 2;
    let viradas = 0;
    for (let i = 1; i < vals.length; i++) {
      const a = vals[i - 1] - meio;
      const b = vals[i] - meio;
      if ((a <= 0 && b > 0) || (a >= 0 && b < 0)) viradas++;
    }
    return { amplitude: (alto - baixo) / 2, ciclos: viradas / 2 / dados.dur };
  };
  return { perna: medir(dados.perna), braco: medir(dados.braco) };
};

// ---------------------------------------------------------------- 3. sem peça
const semPecaNormal = await cores('ari');
await page.evaluate(() => window.jogo.setOutfit('banho'));
await page.waitForTimeout(400);
const semPecaBanho = await cores('ari');
await page.evaluate(() => window.jogo.setOutfit('normal'));
await page.waitForTimeout(400);
const voltouIgual = JSON.stringify(await cores('ari')) === JSON.stringify(semPecaNormal);
// no banho tudo vira pele: as 4 chaves têm que ter a MESMA cor
const peleUnica = new Set(Object.values(semPecaBanho)).size === 1;

// ------------------------------------------------- 1. animação: antes de vestir
const esqueletoAntes = await esqueleto();
const andarAntes = await andar();

// ----------------------------------------------------------------- vestir tudo
// As peças são ITENS: vestir é pôr na vaga de vestimenta do inventário. Não há
// acervo separado nem `wearClothing` — foi essa unificação que o guarda-roupa
// ganhou quando peça de roupa virou item de verdade.
const vestiu = await page.evaluate((ids) => {
  const j = window.jogo;
  const cat = window.aristoryItens;
  return ids.map((id) => j.equipWearable(cat[id], 'ari'));
}, PECAS);
await page.waitForTimeout(700);

const loadout = await page.evaluate(() => window.jogo.wearables('ari').map((i) => i?.id ?? null));
const comPeca = await cores('ari');
const noCorpo = await vestindo('ari');

// -------------------------------------------------- 1. animação: depois de vestir
const esqueletoDepois = await esqueleto();
const andarDepois = await andar();
await page.screenshot({ path: `${OUT}-vestido.png` });

// -------------------------------------------------------------- 2. modo paralelo
await page.evaluate(() => window.jogo.setOutfit('banho'));
await page.waitForTimeout(500);
const banhoComPeca = await cores('ari');
const banhoNoCorpo = await vestindo('ari');
await page.screenshot({ path: `${OUT}-banho.png` });
await page.evaluate(() => window.jogo.setOutfit('normal'));
await page.waitForTimeout(500);
const voltouComPeca = JSON.stringify(await cores('ari')) === JSON.stringify(comPeca);

// -------------------------------------------------------- 4. convivência: patins
await page.evaluate(() => {
  const j = window.jogo;
  // a bota sai primeiro: patins e bota são os dois do slot dos PÉS, e a vaga é
  // uma só — é justamente essa exclusividade que as vagas tipadas garantem
  j.removeItem('bota-amarela', 'ari');
  j.equipWearable(window.aristoryItens['patins'], 'ari');
});
await page.waitForTimeout(600);
const comPatins = await vestindo('ari');
await page.evaluate(() => {
  const j = window.jogo;
  j.removeItem('patins', 'ari');
  j.equipWearable(window.aristoryItens['bota-amarela'], 'ari');
});
await page.waitForTimeout(600);
const semPatins = await vestindo('ari');

// -------------------------------------------------- 5. estado por pessoa e save
const doRenanAntes = await vestindo('renan');
await page.keyboard.press('KeyT');
await page.waitForTimeout(1200);
const depoisDoT = { ari: await vestindo('ari'), renan: await vestindo('renan') };

await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
const depoisDoReload = await page.evaluate(() => ({
  ari: window.jogo.wearables('ari').map((i) => i?.id ?? null),
  renan: window.jogo.wearables('renan').map((i) => i?.id ?? null),
}));

// ------------------------------------------- 6. o vestido: geometria no TRONCO
//
// A peça que forçou a liberação de geometria no tronco. O que se guarda aqui é
// que ela nasceu no lugar certo do esqueleto: antes, o mapa de pais era um
// ternário de duas vias e TUDO que não fosse `pes` caía na cabeça — um vestido
// teria nascido no pescoço e ninguém veria até a foto.
await page.evaluate(() => {
  const j = window.jogo;
  const cat = window.aristoryItens;
  // tira o que está nas vagas de cabeça e tronco para o vestido caber. E a
  // CALÇA também: "perna nua" quer dizer que o vestido não cobre a perna, não
  // que nada possa cobrir — com a calça vestida é ela que aparece, e é essa
  // regra que faz a meia sobreviver por baixo do vestido.
  j.removeItem('gorro-la', 'ari');
  j.removeItem('camisa-listrada', 'ari');
  j.removeItem('calca-jeans', 'ari');
  j.equipWearable(cat['vestido-rosa'], 'ari');
  j.equipWearable(cat['gargantilha-laco'], 'ari');
});
await page.waitForTimeout(900);

const vestido = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  const conta = (raiz, id) => {
    let n = 0;
    raiz.traverse((o) => { if (o.userData?.roupa === id) n++; });
    return n;
  };
  const cor = (slot, parte) => [...new Set(
    rig.trocaMaterial.filter((t) => t.slot === slot && t.parte === parte)
      .map((t) => '#' + t.mesh.material.color.getHexString()),
  )].join('/');
  return {
    // a cabeça é filha do corpo, então a saia contada no corpo desconta a cabeça
    saiaNoCorpo: conta(rig.body, 'vestido-rosa') - conta(rig.head, 'vestido-rosa'),
    saiaNaCabeca: conta(rig.head, 'vestido-rosa'),
    gargantilhaNaCabeca: conta(rig.head, 'gargantilha-laco'),
    pele: '#' + rig.spec.skin.toString(16),
    torso: cor('tronco', 'principal'),
    manga: cor('tronco', 'detalhe'),
    pernas: cor('pernas', 'principal'),
    // o laço e o cinto da ficha do Ari não podem flutuar sobre o vestido
    fichaVisivel: rig.sobreTronco.filter((o) => o.visible).length,
  };
});
await page.screenshot({ path: `${OUT}-o-vestido.png` });

// E agora a regra ao contrário: com uma peça de PERNAS vestida, ela ganha do
// "perna nua" do vestido. É o que deixa a meia de coxa aparecer por baixo do
// maid japonês, em vez de o vestido apagar a meia do próprio conjunto.
await page.evaluate(() => {
  const j = window.jogo;
  j.equipWearable(window.aristoryItens['meia-de-coxa'], 'ari');
});
await page.waitForTimeout(700);
const comMeia = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  return [...new Set(
    rig.trocaMaterial.filter((t) => t.slot === 'pernas')
      .map((t) => '#' + t.mesh.material.color.getHexString()),
  )].join('/');
});
await page.evaluate(() => window.jogo.removeItem('meia-de-coxa', 'ari'));
await page.waitForTimeout(600);

// no banho o vestido some e a gargantilha fica, a mesma regra do gorro
await page.evaluate(() => window.jogo.setOutfit('banho'));
await page.waitForTimeout(600);
const vestidoNoBanho = await vestindo('ari');
await page.evaluate(() => window.jogo.setOutfit('normal'));
await page.waitForTimeout(600);

// ------------------------------------- 7. o que vai nos DOIS membros e espelhado
//
// A manga de quimono se desloca para FORA do corpo, e a mesma geometria vai nos
// dois bracos. Sem multiplicar pelo lado, a copia da esquerda empurra para +X —
// ou seja, para dentro — e um dos bracos fica torto. E a mesma pegadinha de
// sinal do frisbee e dos bracos sentados, e por isso ela vira teste.
await page.evaluate(() => {
  const j = window.jogo;
  j.removeItem('vestido-rosa', 'ari');
  j.equipWearable(window.aristoryItens['maid-japones'], 'ari');
});
await page.waitForTimeout(900);
const mangas = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  // No referencial LOCAL do braço, e não em coordenada de mundo: o X de mundo
  // depende de para onde o personagem está virado, e o sinal inverte sozinho
  // quando a cena muda o facing. Dentro do pivô, o deslocamento é o próprio
  // `paraFora` da peça.
  const centro = (pivo) => {
    const manga = pivo.children.find((o) => o.userData?.roupa === 'maid-japones');
    if (!manga) return null;
    const xs = manga.children.map((o) => o.position.x);
    return xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(3) : null;
  };
  return { esquerda: centro(rig.armL), direita: centro(rig.armR) };
});

// ---------------------------------- 8. o moletom: casca por cima, sem tapar a cara
//
// A peça que o Renan pediu como CASCA e não como repintura: casco no corpo,
// manga em cada braço. Duas coisas medidas aqui que a foto de frente não pega:
//
// - a peça não sobe até o rosto. A gola e o capuz nascem perto de uma cabeça que
//   é MAIOR que o tronco (raio 0.17·h contra 0.105·h), e é fácil um capuz alto
//   demais nascer por cima do queixo — então o ponto mais alto da peça tem que
//   ficar abaixo dos olhos;
// - a barra para ACIMA DA MÃO. O braço deste rig é curto e fica colado no
//   corpo: uma barra mais comprida passa por fora da mão, e a mão vira um
//   calombo cor de pele no meio do pano — foi assim que a primeira versão saiu,
//   e só a foto de trás mostrou;
// - a perna continua vestida. Ele não declara `pernasNuas`: quem veste um
//   moletom não fica sem calça, e a perna tem que manter a cor da ficha em vez
//   de virar pele como acontece por baixo do vestido.
await page.evaluate(() => {
  const j = window.jogo;
  j.removeItem('maid-japones', 'ari');
  j.equipWearable(window.aristoryItens['moletom-preto'], 'ari');
});
await page.waitForTimeout(900);

const moletom = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  const ID = 'moletom-preto';
  const dele = (pai) => pai.children.filter((o) => o.userData?.roupa === ID);

  // O ponto mais alto e mais baixo da peça, em altura de VERDADE: percorre os
  // vértices e leva cada um para o mundo. Ler a `position` do objeto daria só o
  // centro dele, e o que interessa aqui é justamente a borda.
  const v = rig.group.position.clone();
  const chao = rig.group.position.clone();
  rig.group.getWorldPosition(chao);
  let topo = -Infinity;
  let base = Infinity;
  for (const peca of dele(rig.body)) {
    peca.traverse((n) => {
      if (!n.isMesh) return;
      const pos = n.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
        n.localToWorld(v);
        if (v.y > topo) topo = v.y;
        if (v.y < base) base = v.y;
      }
    });
  }
  const olhos = rig.group.position.clone();
  rig.head.getWorldPosition(olhos);
  // a MÃO, que é a medida que dita o comprimento da peça
  const mao = rig.group.position.clone();
  rig.maoDir.getWorldPosition(mao);

  // o centro em X da manga dentro do PIVÔ do braço: simétrica, tem que ser ~0
  // nos dois lados — ver a nota de `mangaDeMoletom`
  const centro = (pivo) => {
    const manga = dele(pivo)[0];
    if (!manga) return null;
    const xs = manga.children.map((o) => o.position.x);
    return xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(3) : null;
  };
  const cor = (slot, parte) => [...new Set(
    rig.trocaMaterial.filter((t) => t.slot === slot && t.parte === parte)
      .map((t) => '#' + t.mesh.material.color.getHexString()),
  )].join('/');

  return {
    noCorpo: dele(rig.body).length,
    naCabeca: dele(rig.head).length,
    mangas: [dele(rig.armL).length, dele(rig.armR).length],
    centroEsq: centro(rig.armL),
    centroDir: centro(rig.armR),
    topo: +(topo - chao.y).toFixed(3),
    base: +(base - chao.y).toFixed(3),
    olhos: +(olhos.y - chao.y).toFixed(3),
    mao: +(mao.y - chao.y).toFixed(3),
    pernas: cor('pernas', 'principal'),
    calcaDaFicha: '#' + rig.spec.pants.toString(16),
    pele: '#' + rig.spec.skin.toString(16),
    fichaVisivel: rig.sobreTronco.filter((o) => o.visible).length,
  };
});
await page.screenshot({ path: `${OUT}-moletom.png` });

// ------------------------------------------ 9. os quatro prêmios da arena
//
// Peça de prêmio passa pelo MESMO caminho de qualquer roupa — é justamente por
// isso que ela pode ser testada aqui, com o catálogo, sem ganhar partida
// nenhuma. O que se guarda:
//
// - a jaqueta do Jean-Luc é casca no CORPO com uma manga em cada braço, e não
//   sobe até o rosto nem engole a mão (a mesma régua do moletom, que é a peça
//   de onde ela herdou as cotas);
// - o quepe do Cookie nasce na CABEÇA e POUSA em cima da juba, sem escondê-la
//   — e o gorro de lã, que era justo e sumia com o cabelo, segue a mesma régua
//   agora: nenhuma peça de cabeça pode nascer na linha do rosto;
// - o conjunto da Estella ocupa as QUATRO vagas ao mesmo tempo, e as peças de
//   perna nascem uma em cada perna (é o que prova que o mapa de pais continua
//   mandando `pernas`/`pes` para os dois pivôs);
// - os patins do Mano SUBSTITUEM o pé como os da lojinha e saem na cor da
//   ficha deles, e não na do sapato do personagem — era o caso que não existia
//   enquanto havia um par só, e o que faria o prêmio ser invisível.
await page.evaluate(() => {
  const j = window.jogo;
  const cat = window.aristoryItens;
  j.removeItem('moletom-preto', 'ari');
  // a vaga da cabeça está com a gargantilha desde o vestido, e vaga ocupada
  // RECUSA a peça nova em vez de sobrescrever — é a regra do inventário
  j.removeItem('gargantilha-laco', 'ari');
  j.equipWearable(cat['jaqueta-jean-luc'], 'ari');
  j.equipWearable(cat['quepe-cookie'], 'ari');
});
await page.waitForTimeout(900);

const medirPeca = (id) =>
  page.evaluate((peca) => {
    const rig = window.jogo.player.rig;
    const dele = (pai) => pai.children.filter((o) => o.userData?.roupa === peca);
    const chao = rig.group.position.clone();
    rig.group.getWorldPosition(chao);
    const v = rig.group.position.clone();
    let topo = -Infinity;
    let base = Infinity;
    for (const p of [...dele(rig.body), ...dele(rig.head)]) {
      p.traverse((n) => {
        if (!n.isMesh) return;
        const pos = n.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
          n.localToWorld(v);
          if (v.y > topo) topo = v.y;
          if (v.y < base) base = v.y;
        }
      });
    }
    const olhos = rig.group.position.clone();
    rig.head.getWorldPosition(olhos);
    const mao = rig.group.position.clone();
    rig.maoDir.getWorldPosition(mao);
    return {
      noCorpo: dele(rig.body).length,
      naCabeca: dele(rig.head).length,
      mangas: [dele(rig.armL).length, dele(rig.armR).length],
      pernas: [dele(rig.legL).length, dele(rig.legR).length],
      topo: Number.isFinite(topo) ? +(topo - chao.y).toFixed(3) : null,
      base: Number.isFinite(base) ? +(base - chao.y).toFixed(3) : null,
      olhos: +(olhos.y - chao.y).toFixed(3),
      mao: +(mao.y - chao.y).toFixed(3),
      cabeloVisivel: rig.cabelo.filter((o) => o.visible).length,
    };
  }, id);

const jaqueta = await medirPeca('jaqueta-jean-luc');
const quepe = await medirPeca('quepe-cookie');
await page.screenshot({ path: `${OUT}-premio-jean-luc.png` });

// e o GORRO DE LÃ, pela mesma régua: ele deixou de ser justo e passou a pousar
// em cima da juba, como o quepe. Medido pelo crânio (a versão antiga, com
// `cobreCabelo`), ele sumia com o cabelo e a barra caía na linha dos olhos.
await page.evaluate(() => {
  const j = window.jogo;
  j.removeItem('quepe-cookie', 'ari');
  j.equipWearable(window.aristoryItens['gorro-la'], 'ari');
});
await page.waitForTimeout(900);
const gorro = await medirPeca('gorro-la');

// o conjunto inteiro da Estella, as quatro vagas de uma vez
await page.evaluate(() => {
  const j = window.jogo;
  const cat = window.aristoryItens;
  j.removeItem('jaqueta-jean-luc', 'ari');
  j.removeItem('quepe-cookie', 'ari');
  // e o gorro, que ficou na vaga da cabeça na medição logo acima: vaga
  // ocupada RECUSA a peça nova, e a coroa não entraria
  j.removeItem('gorro-la', 'ari');
  j.removeItem('bota-amarela', 'ari');
  for (const id of ['blazer-xadrez', 'calca-xadrez', 'coroa-dama', 'bota-xadrez']) {
    j.equipWearable(cat[id], 'ari');
  }
});
await page.waitForTimeout(1000);
const conjunto = {
  vagas: await page.evaluate(() => window.jogo.wearables('ari').map((i) => i?.id ?? null)),
  blazer: await medirPeca('blazer-xadrez'),
  calca: await medirPeca('calca-xadrez'),
  coroa: await medirPeca('coroa-dama'),
  bota: await medirPeca('bota-xadrez'),
  noCorpo: await vestindo('ari'),
};
await page.screenshot({ path: `${OUT}-premio-estella.png` });
// de perfil, para a coroa e a lapela aparecerem
await page.keyboard.down('KeyD');
await page.waitForTimeout(700);
await page.keyboard.up('KeyD');
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}-premio-estella-andando.png` });

// e os patins do Mano, que não são `extra` nenhum: são o modelo do rig
await page.evaluate(() => {
  const j = window.jogo;
  for (const id of ['blazer-xadrez', 'calca-xadrez', 'coroa-dama', 'bota-xadrez']) {
    j.removeItem(id, 'ari');
  }
  j.equipWearable(window.aristoryItens['patins-mano'], 'ari');
});
await page.waitForTimeout(900);
const patinsDoMano = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  const pares = [];
  for (const pivo of [rig.legL, rig.legR]) {
    const p = pivo.children.find((o) => o.userData?.patins);
    if (!p) continue;
    const cores = [];
    let casquinha = null;
    p.traverse((n) => {
      if (!n.isMesh) return;
      cores.push('#' + n.material.color.getHexString());
    });
    // o enfeite é um grupo, e é o x dele que diz para que lado a casquinha
    // aponta — tem que ser espelhado entre as duas pernas
    const grupo = p.children.find((o) => o.isGroup);
    if (grupo) casquinha = +grupo.position.x.toFixed(3);
    pares.push({ visivel: p.visible, cores: [...new Set(cores)], casquinha });
  }
  return {
    pares,
    patinando: rig.patinandoAgora,
    peVisivel: rig.pes.filter((o) => o.visible).length,
    sapatoDaFicha: '#' + rig.spec.shoes.toString(16),
  };
});
await page.screenshot({ path: `${OUT}-premio-mano.png` });

// e trocar de volta para o patins da lojinha devolve a cor da ficha: os dois
// pares dividem a mesma vaga, e o modelo tem que acompanhar quem está calçado
await page.evaluate(() => {
  const j = window.jogo;
  j.removeItem('patins-mano', 'ari');
  j.equipWearable(window.aristoryItens['patins'], 'ari');
});
await page.waitForTimeout(900);
const patinsDaLoja = await page.evaluate(() => {
  const rig = window.jogo.player.rig;
  const p = rig.legR.children.find((o) => o.userData?.patins);
  const cores = [];
  p?.traverse((n) => { if (n.isMesh) cores.push('#' + n.material.color.getHexString()); });
  return {
    visivel: p?.visible ?? false,
    temCasquinha: (p?.children ?? []).some((o) => o.isGroup),
    cores: [...new Set(cores)],
  };
});

// ------------------------------------------------------------------- relatório
const perto = (a, b, tol) => Math.abs(a - b) <= tol;
/**
 * A AMPLITUDE é o sinal; a cadência é quase só ruído.
 *
 * A amplitude sai de máximo menos mínimo e é estável em duas casas (0.611 vs
 * 0.612 numa rodada real). A cadência conta cruzamentos de zero em ~5 s de
 * relógio a uns 7 fps irregulares, então ela varia sozinha de rodada para
 * rodada — uma tolerância apertada aqui reprova o teste por casa decimal, não
 * por regressão. Ela vira uma banda larga, que ainda pega o que importa: a
 * passada dobrar ou cair pela metade, que foi o bug real dos patins.
 */
const mesmaAnim =
  perto(andarAntes.perna.amplitude, andarDepois.perna.amplitude, 0.03) &&
  perto(andarAntes.braco.amplitude, andarDepois.braco.amplitude, 0.03) &&
  andarDepois.perna.ciclos > andarAntes.perna.ciclos * 0.5 &&
  andarDepois.perna.ciclos < andarAntes.perna.ciclos * 2;
const mesmoEsqueleto =
  JSON.stringify(esqueletoAntes.legL) === JSON.stringify(esqueletoDepois.legL) &&
  JSON.stringify(esqueletoAntes.legR) === JSON.stringify(esqueletoDepois.legR) &&
  JSON.stringify(esqueletoAntes.armL) === JSON.stringify(esqueletoDepois.armL) &&
  JSON.stringify(esqueletoAntes.armR) === JSON.stringify(esqueletoDepois.armR);

console.log('— sem peça nenhuma');
console.log('  normal:', JSON.stringify(semPecaNormal));
console.log('  banho vira pele única:', peleUnica, '· voltou igual:', voltouIgual);
console.log('— vestindo');
console.log('  equipWearable:', JSON.stringify(vestiu), '· vagas:', JSON.stringify(loadout));
console.log('  cores:', JSON.stringify(comPeca));
console.log('  geometria no corpo:', JSON.stringify(noCorpo));
console.log('— animação (o ponto)');
console.log('  perna antes:', andarAntes.perna.amplitude.toFixed(3), 'rad ·',
  andarAntes.perna.ciclos.toFixed(2), 'ciclos/s');
console.log('  perna depois:', andarDepois.perna.amplitude.toFixed(3), 'rad ·',
  andarDepois.perna.ciclos.toFixed(2), 'ciclos/s');
console.log('  braço antes:', andarAntes.braco.amplitude.toFixed(3),
  '· depois:', andarDepois.braco.amplitude.toFixed(3));
console.log('  pivôs intactos:', mesmoEsqueleto,
  '· filhos', JSON.stringify(esqueletoAntes.filhos), '→', JSON.stringify(esqueletoDepois.filhos));
console.log('— modo paralelo');
console.log('  no banho:', JSON.stringify(banhoComPeca));
console.log('  no banho, no corpo:', JSON.stringify(banhoNoCorpo), '(só o gorro)');
console.log('  voltou para a peça, não para a ficha:', voltouComPeca);
console.log('— convivência');
console.log('  com patins:', JSON.stringify(comPatins), '· de bota de novo:', JSON.stringify(semPatins));
console.log('— por pessoa e save');
console.log('  Renan antes:', JSON.stringify(doRenanAntes), '· depois do T:', JSON.stringify(depoisDoT));
console.log('  depois do reload:', JSON.stringify(depoisDoReload));
console.log('— o vestido');
console.log('  saia no corpo:', vestido.saiaNoCorpo, '· na cabeça:', vestido.saiaNaCabeca, '(tem que ser 0)');
console.log('  gargantilha na cabeça:', vestido.gargantilhaNaCabeca);
console.log('  torso:', vestido.torso, '· manga:', vestido.manga, '· pernas:', vestido.pernas,
  '· pele:', vestido.pele);
console.log('  laço/cinto da ficha visíveis:', vestido.fichaVisivel, '(tem que ser 0)');
console.log('  no banho, no corpo:', JSON.stringify(vestidoNoBanho), '(só a gargantilha)');
console.log('  com a meia por baixo, a perna fica:', comMeia, '(a meia ganha do "perna nua")');
console.log('— manga de quimono, um lado em cada braço');
console.log('  centro em X · esquerda:', mangas.esquerda, '· direita:', mangas.direita,
  '(têm que ser opostos)');
console.log('— o moletom preto');
console.log('  casco no corpo:', moletom.noCorpo, '· na cabeça:', moletom.naCabeca, '(tem que ser 0)',
  '· mangas:', JSON.stringify(moletom.mangas));
console.log('  manga centrada no braço · esquerda:', moletom.centroEsq, '· direita:', moletom.centroDir);
console.log('  do chão: base', moletom.base, '· topo', moletom.topo,
  '· olhos', moletom.olhos, '(o topo tem que ficar abaixo dos olhos)');
console.log('  a mão pende em', moletom.mao, '— a barra tem que parar acima dela');
console.log('  perna:', moletom.pernas, '(a calça da ficha,', moletom.calcaDaFicha,
  '— não a pele,', moletom.pele + ')');
console.log('  laço/cinto da ficha visíveis:', moletom.fichaVisivel, '(tem que ser 0)');
console.log('— os prêmios da arena');
console.log('  jaqueta da França · corpo:', jaqueta.noCorpo, '· cabeça:', jaqueta.naCabeca,
  '· mangas:', JSON.stringify(jaqueta.mangas));
console.log('    base', jaqueta.base, '· topo', jaqueta.topo, '· olhos', jaqueta.olhos,
  '· mão', jaqueta.mao, '(topo abaixo dos olhos, base acima da mão)');
console.log('  gorro de lã · cabeça:', gorro.naCabeca, '· cabelo visível:', gorro.cabeloVisivel,
  '· pousa em', gorro.base, '(a cabeça está em', gorro.olhos + ')');
console.log('  quepe da bilheteria · cabeça:', quepe.naCabeca, '· corpo:', quepe.noCorpo,
  '· cabelo visível:', quepe.cabeloVisivel, '(ele POUSA: o cabelo fica)');
console.log('    ele pousa em', quepe.base, '· a cabeça está em', quepe.olhos);
console.log('  conjunto de xadrez · vagas:', JSON.stringify(conjunto.vagas));
console.log('    blazer no corpo:', conjunto.blazer.noCorpo,
  '· mangas:', JSON.stringify(conjunto.blazer.mangas),
  '· calça nas pernas:', JSON.stringify(conjunto.calca.pernas),
  '· bota nas pernas:', JSON.stringify(conjunto.bota.pernas),
  '· coroa na cabeça:', conjunto.coroa.naCabeca);
console.log('    a coroa pousa em', conjunto.coroa.base, 'e o cabelo fica:',
  conjunto.coroa.cabeloVisivel, '(ela não cobre)');
console.log('  patins do Mano · patinando:', patinsDoMano.patinando,
  '· pé visível:', patinsDoMano.peVisivel, '(tem que ser 0)');
for (const [i, p] of patinsDoMano.pares.entries()) {
  console.log(`    pé ${i}:`, p.visivel ? 'calçado' : 'SUMIU',
    '· casquinha em x', p.casquinha, '· cores', JSON.stringify(p.cores));
}
console.log('  de volta ao patins da lojinha:', JSON.stringify(patinsDaLoja.cores),
  '· sem casquinha:', !patinsDaLoja.temCasquinha,
  '(o sapato da ficha é', patinsDoMano.sapatoDaFicha + ')');
console.log(erros.length ? 'ERROS:\n' + erros.join('\n') : 'sem erros');

const ok =
  !erros.length &&
  // 3. sem peça, nada mudou
  peleUnica && voltouIgual &&
  // vestir funcionou
  vestiu.every(Boolean) &&
  loadout.filter(Boolean).length === 4 &&
  noCorpo.join() === 'bota-amarela,bota-amarela,gorro-la' &&
  comPeca['tronco:principal'] === '#4a7fe0' &&
  comPeca['tronco:detalhe'] === '#f3f1ec' &&
  comPeca['pernas:principal'] === '#3f5a86' &&
  comPeca['pes:principal'] === '#ffc94d' &&
  // 1. animação intacta
  mesmaAnim && mesmoEsqueleto &&
  // 2. modo paralelo: banho vence no corpo, gorro fica
  new Set(Object.values(banhoComPeca)).size === 1 &&
  banhoNoCorpo.join() === 'gorro-la' &&
  voltouComPeca &&
  // 4. patins engolem a bota e devolvem depois
  comPatins.join() === 'gorro-la' &&
  // 5. a roupa é do CORPO, não de "o jogador": depois do T o Ari continua
  // vestido mesmo tendo virado o parceiro, e o Renan continua sem nada
  doRenanAntes.length === 0 &&
  depoisDoT.ari.join() === 'bota-amarela,bota-amarela,gorro-la' &&
  depoisDoT.renan.length === 0 &&
  // a bota virou patins lá em cima, então voltam 3 peças + patins
  depoisDoReload.ari.filter(Boolean).length === 4 &&
  depoisDoReload.renan.filter(Boolean).length === 0 &&
  // 6. o vestido nasceu no CORPO, não no pescoço — é o que prova o mapa de
  // pais de 3 vias; a gargantilha continua na cabeça
  vestido.saiaNoCorpo === 1 && vestido.saiaNaCabeca === 0 &&
  vestido.gargantilhaNaCabeca === 1 &&
  // vestido sem manga e de perna de fora: as duas viram PELE, o torso fica rosa
  vestido.torso === '#f6d3d8' &&
  vestido.manga === vestido.pele &&
  vestido.pernas === vestido.pele &&
  // e o laço preto e o cinto de estrela do Ari somem por baixo dele
  vestido.fichaVisivel === 0 &&
  // no banho o vestido some e a gargantilha fica
  vestidoNoBanho.join() === 'gargantilha-laco' &&
  // a peça de pernas ganha do "perna nua" do vestido
  comMeia === '#fdfaf5' &&
  // 7. espelhadas: mesma distância do eixo, sinais opostos
  mangas.esquerda < -0.05 && mangas.direita > 0.05 &&
  Math.abs(mangas.esquerda + mangas.direita) < 0.02 &&
  // 8. o moletom: casca no corpo e uma manga em cada braço
  moletom.noCorpo === 1 && moletom.naCabeca === 0 &&
  moletom.mangas.join() === '1,1' &&
  // simétrica: nenhum dos dois lados desloca em X
  Math.abs(moletom.centroEsq) < 0.005 && Math.abs(moletom.centroDir) < 0.005 &&
  // não sobe até a cara, e a barra para acima da mão em vez de engoli-la
  moletom.topo < moletom.olhos && moletom.base > moletom.mao &&
  // a perna continua com a calça da ficha: ele não deixa perna nua
  moletom.pernas === moletom.calcaDaFicha &&
  // e o laço e o cinto do Ari somem por baixo dele, como por baixo do vestido
  moletom.fichaVisivel === 0 &&
  // 9. os prêmios da arena
  // a jaqueta: casca no corpo, uma manga em cada braço, e as mesmas cotas do
  // moletom — não sobe até a cara nem passa da mão
  jaqueta.noCorpo === 1 && jaqueta.naCabeca === 0 && jaqueta.mangas.join() === '1,1' &&
  jaqueta.topo < jaqueta.olhos && jaqueta.base > jaqueta.mao &&
  /*
   * o quepe: na cabeça, e o cabelo CONTINUA aparecendo por baixo dele.
   *
   * Ele não declara `cobreCabelo` — um boné pousa em cima da juba, ao
   * contrário do gorro de lã, que é justo e some com ela. E a peça tem que
   * nascer ACIMA DOS OLHOS: medida pelo crânio (a primeira versão), a aba
   * caía na linha do rosto e, na câmera isométrica, tapava a cara inteira.
   */
  quepe.naCabeca === 1 && quepe.noCorpo === 0 && quepe.cabeloVisivel > 0 &&
  quepe.base > quepe.olhos &&
  // o gorro de lã segue a MESMA régua desde que deixou de ser justo
  gorro.naCabeca === 1 && gorro.cabeloVisivel > 0 && gorro.base > gorro.olhos &&
  // o conjunto: as quatro vagas ocupadas ao mesmo tempo
  conjunto.vagas.filter(Boolean).length === 4 &&
  conjunto.blazer.noCorpo === 1 && conjunto.blazer.mangas.join() === '1,1' &&
  conjunto.calca.pernas.join() === '1,1' && conjunto.bota.pernas.join() === '1,1' &&
  conjunto.coroa.naCabeca === 1 &&
  // a coroa POUSA por cima: o cabelo continua aparecendo por baixo dela
  conjunto.coroa.cabeloVisivel > 0 &&
  // os patins do prêmio: dois pés calçados, pé escondido, e a casquinha
  // espelhada — o sinal do lado, de novo
  patinsDoMano.patinando && patinsDoMano.peVisivel === 0 &&
  patinsDoMano.pares.length === 2 &&
  patinsDoMano.pares.every((p) => p.visivel && p.casquinha !== null) &&
  patinsDoMano.pares[0].casquinha === -patinsDoMano.pares[1].casquinha &&
  // a bota sai na cor da FICHA da peça, e não na do sapato do personagem
  patinsDoMano.pares.every((p) => p.cores.includes('#f7fbfd')) &&
  // e o par da lojinha volta sem casquinha e com o sapato da ficha
  patinsDaLoja.visivel && !patinsDaLoja.temCasquinha &&
  patinsDaLoja.cores.includes(patinsDoMano.sapatoDaFicha);

await browser.close();
process.exit(ok ? 0 : 1);
