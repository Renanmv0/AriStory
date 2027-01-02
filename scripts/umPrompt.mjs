/**
 * UM PROMPT POR PERSONAGEM NO NATAL (`eventos/umPromptPorPersonagem.ts`, `eventos/natal/umPromptNoNatal.ts`):
 * em cada etapa, a dupla é posta em dezenas de pontos em volta de quem tem ponto do Natal no mesmo lugar dos de
 * sempre (o Mano, o Cookie, o Noel, o Capy, a Estella e a janela do Pelusa), e o teste lê qual prompt o HUD escolheu:
 *
 *   - com o passo do Natal esperando, só aparece o do Natal (nunca o carinho, o sorvete, o bar);
 *   - com tudo feito, aparece UM prompt só, sempre o mesmo, e o E abre a escolha com o resto dentro;
 *   - sem o ?natal e acabado o Natal, os de sempre voltam (o carinho e o sorvete do Mano, cada um no seu lugar).
 *
 *   node scripts/umPrompt.mjs /tmp/up     (SO=mano,cookie,noel,capy,estella,pelusa,sem,fim roda uma parte)
 */
import { chromium } from 'playwright';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const OUT = process.argv[2] ?? '/tmp/up';
const SO = process.env.SO ?? '';
const parte = (n) => !SO || SO.split(',').includes(n);

// (os avisos dos presentinhos do parque já dados: a fala deles cai sozinha e engole o E do teste)
const NEVE = ['natal:2026:presentinhos:dica', 'natal:2026:presentes-dourados:dica', 'natal:2026:casa-montada', 'natal:2026:luzes-acesas', 'natal:2026:abriu-a-cortina', 'natal:2026:ouviu-a-campainha',
  'natal:2026:recebeu-do-tata', 'natal:2026:vestiram-os-presentes', 'natal:2026:convite-da-gina', 'natal:2026:toalha-da-ceia'];
const ATE_A_VEZ = [...NEVE, 'natal:2026:globo-do-mano', 'natal:2026:maquina-desembrulhada', 'natal:2026:a-nossa-vez'];
const PRES = ['cookie', 'mano', 'estella', 'josefina', 'noel', 'capy', 'walter', 'jean-luc', 'gina', 'pelusa'].map((n) => `natal:2026:presente-${n}`);
const presentes = (n) => [...ATE_A_VEZ, ...PRES.slice(0, n)];

/** cada caso: a etapa (as flags), a cena, os pontos do grupo e o que se espera */
const CASOS = [
  { parte: 'mano', nome: 'Mano: a surpresa da ceia esperando', cena: 'villa-lobos', flags: NEVE, grupo: ['natal:sobremesa', 'natal:colher-do-mano', 'parque:sorveteria', 'parque:mano'], espera: ['natal:sobremesa'] },
  { parte: 'mano', nome: 'Mano: a colher esperando', cena: 'villa-lobos', flags: presentes(1), grupo: ['natal:sobremesa', 'natal:colher-do-mano', 'parque:sorveteria', 'parque:mano'], espera: ['natal:colher-do-mano'] },
  { parte: 'mano', nome: 'Mano: tudo feito', cena: 'villa-lobos', flags: presentes(10), grupo: ['natal:sobremesa', 'natal:colher-do-mano', 'parque:sorveteria', 'parque:mano'], um: 'parque:sorveteria', escolhas: 4 },
  { parte: 'cookie', nome: 'Cookie: o presente esperando', cena: 'villa-lobos', flags: ATE_A_VEZ, grupo: ['parque:bilheteria', 'parque:cookie'], espera: ['parque:bilheteria'] },
  { parte: 'cookie', nome: 'Cookie: tudo feito', cena: 'villa-lobos', flags: presentes(10), grupo: ['parque:bilheteria', 'parque:cookie'], um: 'parque:cookie', escolhas: 2 },
  { parte: 'estella', nome: 'Estella: o porta-agulhas esperando', cena: 'lojinha', flags: presentes(2), grupo: ['natal:porta-agulhas', 'lojinha:caixa'], espera: ['natal:porta-agulhas'] },
  { parte: 'estella', nome: 'Estella: tudo feito', cena: 'lojinha', flags: presentes(10), grupo: ['natal:porta-agulhas', 'lojinha:caixa'], um: 'natal:porta-agulhas', escolhas: 2 },
  { parte: 'noel', nome: 'Noel: o presente esperando', cena: 'clube', flags: presentes(4), grupo: ['natal:coqueteleira', 'clube:bar', 'clube:noel'], espera: ['natal:coqueteleira'] },
  { parte: 'noel', nome: 'Noel: tudo feito', cena: 'clube', flags: presentes(10), grupo: ['natal:coqueteleira', 'clube:bar', 'clube:noel'], um: '*', escolhas: 3 },
  { parte: 'capy', nome: 'Capy: a boia esperando', cena: 'clube', flags: presentes(5), grupo: ['natal:boia-do-capy', 'clube:salva-vidas'], espera: ['natal:boia-do-capy'] },
  { parte: 'capy', nome: 'Capy: tudo feito', cena: 'clube', flags: presentes(10), grupo: ['natal:boia-do-capy', 'clube:salva-vidas'], um: 'clube:salva-vidas', escolhas: 2 },
  { parte: 'pelusa', nome: 'Pelusa: o floco esperando', cena: 'casa', flags: presentes(9), grupo: ['natal:cortina', 'casa:janela'], espera: ['natal:cortina'] },
  // bordado e não dado: "Dar o floco ao Pelusa" ainda é o passo do Natal (o natalToalha pegou o E abrindo um menu aqui)
  { parte: 'pelusa', nome: 'Pelusa: o floco bordado esperando', cena: 'casa', flags: [...presentes(9), 'natal:2026:floco-bordado'], grupo: ['natal:cortina', 'casa:janela'], espera: ['natal:cortina'] },
  { parte: 'pelusa', nome: 'Pelusa: tudo feito', cena: 'casa', flags: presentes(10), grupo: ['natal:cortina', 'casa:janela'], um: 'natal:cortina', escolhas: 2 },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const problemas = [];
const erros = [];
const ok = (cond, msg) => { console.log(`  ${cond ? 'ok  ' : 'FALHA'} ${msg}`); if (!cond) problemas.push(msg); };

async function abrir(q) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(`${BASE}/?semNatal&${q}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.jogo?.current?.world, null, { timeout: 120000 });
  await p.waitForTimeout(1500);
  return p;
}
const irPara = async (p, cena) => {
  await p.evaluate((c) => window.jogo.goTo(c), cena);
  await p.waitForFunction((c) => window.jogo.current?.def?.id === c, cena, { timeout: 60000 });
  await p.waitForTimeout(2500);
};

/** a dupla em pontos em volta de cada ponto do grupo: o que o HUD escolheu em cada um */
async function varrer(p, grupo) {
  const pontos = await p.evaluate((ids) => {
    const its = window.jogo.current.world.interactables.filter((i) => ids.includes(i.id));
    const lista = [];
    for (const it of its) {
      for (let r = 0.25; r <= it.radius + 0.01; r += 0.45) {
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) lista.push([it.x + Math.cos(a) * r, it.z + Math.sin(a) * r]);
      }
    }
    return lista;
  }, grupo);
  const vistos = new Map();
  for (const [x, z] of pontos) {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), [x, z]);
    await p.waitForTimeout(60);
    const hot = await p.evaluate(() => window.jogo.hot?.id ?? null);
    if (hot && grupo.includes(hot)) vistos.set(hot, (vistos.get(hot) ?? 0) + 1);
  }
  return { vistos, n: pontos.length };
}

for (const c of CASOS) {
  if (!parte(c.parte)) continue;
  console.log(`\n${c.nome}`);
  const p = await abrir('natal&ate=caixa&cena=quarto');
  await p.evaluate((fs) => { for (const f of fs) window.jogo.setFlag(f); }, c.flags);
  await irPara(p, c.cena);
  const { vistos, n } = await varrer(p, c.grupo);
  const lista = [...vistos.entries()].map(([id, k]) => `${id}×${k}`).join(', ') || 'nenhum';
  if (c.espera) {
    ok(vistos.size > 0 && [...vistos.keys()].every((id) => c.espera.includes(id)), `só o do Natal aparece em ${n} pontos (${lista})`);
  } else {
    const ids = [...vistos.keys()];
    ok(ids.length === 1 && (c.um === '*' || ids[0] === c.um), `um prompt só, sempre o mesmo (${lista})`);
    // o E nele abre a escolha com o resto dentro
    const onde = await p.evaluate((id) => { const it = window.jogo.current.world.interactables.find((i) => i.id === id); return it && [it.x, it.z]; }, ids[0]);
    if (onde) {
      await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), onde);
      await p.waitForTimeout(150);
      await p.keyboard.press('KeyE');
      await p.waitForTimeout(900);
      const botoes = await p.evaluate(() => [...document.querySelectorAll('.escolhas button')].map((b) => b.textContent));
      ok(botoes.length === c.escolhas, `o E abre a escolha com ${c.escolhas} (${botoes.join(' | ')})`);
      await p.screenshot({ path: `${OUT}-${c.parte}-escolha.png` });
    }
  }
  await p.close();
}

if (parte('sem')) {
  console.log('\nsem o ?natal: o Mano de sempre');
  const p = await abrir('cena=villa-lobos');
  const { vistos } = await varrer(p, ['parque:sorveteria', 'parque:mano']);
  ok(vistos.has('parque:sorveteria') && vistos.has('parque:mano'), `o carinho e o sorvete, cada um no seu lugar (${[...vistos.keys()].join(', ')})`);
  await p.close();
}
if (parte('fim')) {
  console.log('\nacabado o Natal: o Mano e o Cookie de sempre');
  const p = await abrir('natal&ate=fim&cena=villa-lobos');
  const { vistos } = await varrer(p, ['parque:sorveteria', 'parque:mano', 'parque:cookie', 'natal:sobremesa', 'natal:colher-do-mano']);
  ok(vistos.has('parque:sorveteria') && vistos.has('parque:mano') && vistos.has('parque:cookie') && !vistos.has('natal:sobremesa'), `os de sempre voltam (${[...vistos.keys()].join(', ')})`);
  await p.close();
}

await browser.close();
ok(erros.length === 0, `sem erros na página${erros.length ? `: ${erros.slice(0, 3).join(' | ')}` : ''}`);
console.log(problemas.length ? `\n${problemas.length} problema(s)` : '\ntudo certo');
process.exit(problemas.length ? 1 : 0);
