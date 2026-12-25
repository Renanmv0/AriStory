/**
 * OS FIGURINOS DA TURMA (`eventos/figurinos.ts`, `docs/NATAL.md` §3), pelo
 * provador (`?provador=x,z`: a turma do caderno em fila, cada um parado):
 *
 * - IDA E VOLTA: cada look de cada personagem muda o bicho, e "De sempre"
 *   deixa o bicho IGUALZINHO (a impressão digital: cada objeto, o nome, se
 *   aparece, a matriz, o material e o gatilho de animação). A Valentina, que
 *   se troca pelo guarda-roupa dela, é comparada sem a ordem dos filhos;
 * - SEM O CADERNO NADA MUDA: num save sem a flag, as cenas de todo dia não
 *   ganham nenhum objeto (o parque, com a flag de um look guardada de propósito);
 * - a GALERIA: o rosto de cada um em cada look, numa folha de contato.
 *
 * - as CENAS: com o caderno e o Natal guardado para todos, quem se veste em cada
 *   cena de passeio (o Pelusa no quarto, o Mano no parque, a Gina no clube…).
 *
 * Uso: node scripts/figurinos.mjs /tmp/fg   (QUEM=noel,luna  LOOKS=natal  LADOS=frente,corpo,costas,lado  SO=volta|sem|cenas|galeria  FOTOS=1)
 */
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/fg';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const QUEM = process.env.QUEM?.split(',');
const LOOKS = process.env.LOOKS?.split(',');
const SO = process.env.SO;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage({ viewport: { width: 520, height: 520 } });
p.setDefaultTimeout(120000);
p.on('pageerror', (e) => erros.push(e.message));

if (!SO || SO === 'volta' || SO === 'galeria') {
  // a chegada do Capy de moto já vista (senão ela toca sozinha e prende a dupla)
  await p.goto(`${BASE}/?natal&cena=quarto`);
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.evaluate(() => window.jogo.setFlag('natal:2026:chegada-do-capy'));
  await p.goto(`${BASE}/?natal&cena=ceia-de-natal&provador=-12,-3`);
  await p.waitForFunction(() => window.provador && window.jogo?.current);
  await p.waitForTimeout(1500);
}

if (!SO || SO === 'volta') {
  const r = await p.evaluate(() => {
    const pv = window.provador, falhas = [], n = { looks: 0 };
    for (const et of pv.etiquetas) {
      const base = pv.digital(et);
      for (const look of pv.looks[et]) {
        if (look === 'de-sempre') continue;
        n.looks++;
        pv.vestir(et, look);
        if (pv.digital(et) === base) falhas.push(`${et}/${look}: nada mudou`);
        pv.vestir(et, 'de-sempre');
        let d = pv.digital(et), b = base;
        // a Valentina se troca pelo guarda-roupa dela: as peças voltam, numa ordem de filhos que pode mudar
        // (o que balança — a bolsinha, as pontas do lenço — nasce de novo parado: o giro do balanço não conta)
        const norm = (t) => t.split('\n').map((l) => { const f = l.split('|'); if (f[0].startsWith('balanca:')) f.splice(7, 4, 'q'); return f.join('|'); }).sort().join('\n');
        if (et === 'valentina') { d = norm(d); b = norm(base); }
        if (d !== b) {
          const a = b.split('\n'), c = d.split('\n');
          const i = a.findIndex((l, k) => l !== c[k]);
          falhas.push(`${et}/${look}: ${a[i]} || ${c[i]}`);
        }
      }
    }
    return { falhas, n };
  });
  r.falhas.forEach((f) => console.log('   ' + f));
  ok(r.falhas.length === 0, `ida e volta: ${r.n.looks} looks mudam o bicho, e tirar deixa ele igualzinho`);
}

if (!SO || SO === 'galeria') {
  await p.evaluate(() => window.jogo.debugPlace(14, 14));
  const ets = QUEM ?? await p.evaluate(() => window.provador.etiquetas);
  for (const et of ets) {
    const looks = await p.evaluate((et) => window.provador.looks[et], et);
    for (const look of looks) {
      if (LOOKS && !LOOKS.some((l) => look.endsWith(l))) continue;
      for (const lado of (process.env.LADOS ?? 'frente').split(',')) {
        await p.evaluate(([et, look, lado]) => {
          const pv = window.provador;
          pv.vestir(et, look);
          const b = pv.bichos.get(et), c = b.cabeca, V = c.position.constructor;
          c.updateWorldMatrix(true, true);
          const alvo = c.getWorldPosition(new V());
          let raio = 0.05;
          c.traverse((m) => {
            if (!m.isMesh || m.getWorldPosition(new V()).distanceTo(alvo) > 0.09) return;
            m.geometry.computeBoundingSphere();
            raio = Math.max(raio, m.geometry.boundingSphere.radius * m.getWorldScale(new V()).x);
          });
          const h = Math.min(0.5, raio) * 4.2;
          const d = { frente: [0.35, 0.3, 1.2], costas: [-0.5, 0.35, -1.2], lado: [1.25, 0.2, 0.2], corpo: [0.5, 0.45, 1.5] }[lado];
          const k = lado === 'corpo' ? Math.max(2.2, alvo.y * 2.2 / h) : 1;
          if (lado === 'corpo') alvo.y *= 0.6;
          window.jogo.setCameraOmbro(new V(alvo.x + d[0] * h * k, alvo.y + d[1] * h * k, alvo.z + d[2] * h * k), alvo, 40);
        }, [et, look, lado]);
        await p.waitForTimeout(600);
        await p.screenshot({ path: `${OUT}/${et}--${look.replace(':', '_')}--${lado}.png` });
      }
    }
    await p.evaluate((et) => window.provador.vestir(et, 'de-sempre'), et);
  }
  const fotos = readdirSync(OUT).filter((f) => f.includes('--')).map((f) => `${OUT}/${f}`);
  if (fotos.length) execSync(`montage ${fotos.join(' ')} -tile 6x -geometry 260x260+2+2 ${OUT}/_folha.png`);
  console.log(`   ${fotos.length} fotos; a folha de contato em ${OUT}/_folha.png`);
}

const abrirCena = async (q) => {
  await p.goto(`${BASE}/${q}`);
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(800);
};
const contar = () => p.evaluate(() => { let n = 0; window.jogo.current.world.root.traverse(() => n++); return n; });

if (!SO || SO === 'sem') {
  // num save comum (sem ?natal, sem o caderno), com a flag de um look de cada um guardada: nenhuma cena de passeio muda
  await abrirCena('?semNatal&cena=casa');
  const cenas = await p.evaluate(() => Object.values(window.jogo.scenes).filter((d) => d.figurinos).map((d) => d.id));
  const etiquetas = ['noel', 'estella', 'mano', 'cookie', 'jean-luc', 'girafa', 'capy', 'josefina', 'garcom-canino', 'gatito', 'tia-liz', 'luna', 'sol', 'estrella', 'flynn', 'rocco', 'pietro', 'pelusa'];
  const mudou = [];
  for (const cena of cenas) {
    await p.evaluate((ets) => ets.forEach((e) => window.jogo.setFlag(`figurino:${e}:natal`, false)), etiquetas);
    await abrirCena(`?semNatal&cena=${cena}`);
    const antes = await contar();
    await p.evaluate((ets) => ets.forEach((e) => window.jogo.setFlag(`figurino:${e}:natal`)), etiquetas);
    await abrirCena(`?semNatal&cena=${cena}`);
    const depois = await contar();
    if (depois !== antes) mudou.push(`${cena}: ${antes} → ${depois}`);
  }
  await p.evaluate((ets) => ets.forEach((e) => window.jogo.setFlag(`figurino:${e}:natal`, false)), etiquetas);
  ok(mudou.length === 0, `sem o caderno, nenhuma das ${cenas.length} cenas de passeio ganha objeto (${cenas.join(', ')})${mudou.length ? ': ' + mudou.join('; ') : ''}`);
}

if (!SO || SO === 'cenas') {
  // com o caderno (no save de teste do Natal) e o Natal guardado para todos: quem se veste em cada cena
  await abrirCena('?natal&cena=quarto');
  await p.evaluate(() => {
    window.jogo.setFlag('natal:2026:caderno-de-figurinos');
    for (const e of ['noel', 'estella', 'mano', 'cookie', 'jean-luc', 'girafa', 'capy', 'josefina', 'garcom-canino', 'gatito', 'tia-liz', 'luna', 'sol', 'estrella', 'flynn', 'rocco', 'pietro', 'pelusa']) window.jogo.setFlag(`figurino:${e}:natal`);
  });
  const cenas = await p.evaluate(() => Object.values(window.jogo.scenes).filter((d) => d.figurinos && d.id !== 'ceia-de-natal').map((d) => d.id));
  const vestidos = new Set();
  for (const cena of cenas) {
    await abrirCena(`?natal&cena=${cena}`);
    const r = await p.evaluate(() => {
      const achados = [];
      const visitar = (o) => {
        if (o.userData?.fundo) return;
        if (o.userData?.bicho?.group === o && o.userData.peca) achados.push(`${o.userData.peca}${o.userData.figurino ? '✓' : '·'}`);
        o.children.forEach(visitar);
      };
      visitar(window.jogo.current.world.root);
      return achados;
    });
    console.log(`   ${cena}: ${r.join(' ') || '(ninguém)'}`);
    r.filter((x) => x.endsWith('✓')).forEach((x) => vestidos.add(x.slice(0, -1)));
    if (process.env.FOTOS) {
      await p.evaluate(() => window.jogo.debugPlace?.(window.jogo.playerPosition().x, window.jogo.playerPosition().z));
      await p.screenshot({ path: `${OUT}/cena--${cena}.png` });
    }
  }
  for (const e of ['mano', 'cookie', 'jean-luc', 'estella', 'girafa', 'capy', 'noel', 'josefina', 'gatito', 'pelusa']) {
    ok(vestidos.has(e), `${e} se veste na cena de casa dele`);
  }
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
}

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
