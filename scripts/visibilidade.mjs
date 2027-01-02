// QUANTO DE UMA PEÇA SE VÊ na câmera isométrica de sempre:
// - `vista`: os pixels que mudam quando a peça some, na cena inteira (o que dela está à vista);
// - `area`: os pixels que ela ocupa desenhada SOZINHA (todo o resto escondido);
// a fração é `vista / area`. Uma peça escondida atrás de parede ou muro dá perto de 0.
// Uso, dentro de um teste com o Playwright:
//   import { fracaoVisivel } from './visibilidade.mjs';
//   const f = await fracaoVisivel(p, (jogo) => objeto3D);   // a função roda na página e devolve o Object3D
export async function fracaoVisivel(p, achar) {
  return p.evaluate((codigo) => {
    const jogo = window.jogo;
    const alvo = new Function('jogo', `return (${codigo})(jogo)`)(jogo);
    if (!alvo) throw Error('peça não encontrada');
    const r = jogo.renderer, cena = jogo.scene, cam = jogo.iso.camera;
    // os testes trocam o `render` por um que não desenha (o swiftshader é lento): aqui vale o de verdade
    const desenhar = window.renderReal || window.desenho || r.render.bind(r);
    const larg = r.domElement.width, alt = r.domElement.height;
    const tela = document.createElement('canvas'); tela.width = larg; tela.height = alt;
    const ctx = tela.getContext('2d', { willReadFrequently: true });
    const foto = () => { desenhar(cena, cam); ctx.clearRect(0, 0, larg, alt); ctx.drawImage(r.domElement, 0, 0); return ctx.getImageData(0, 0, larg, alt).data; };
    const diferentes = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18) n++; return n; };
    const dentro = (o) => { for (let q = o; q; q = q.parent) if (q === alvo) return true; return false; };
    // a sombra dela no chão sumiria junto e contaria como peça à vista: ela não faz sombra durante a medida
    const sombras = []; alvo.traverse((o) => { if (o.castShadow) { o.castShadow = false; sombras.push(o); } });
    const visivelAntes = alvo.visible; alvo.visible = true;
    const comEla = foto();
    alvo.visible = false; const semEla = foto(); alvo.visible = true;
    const escondidos = [];
    cena.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible && !dentro(o)) { o.visible = false; escondidos.push(o); } });
    const sozinha = foto();
    alvo.visible = false; const vazia = foto();
    for (const o of escondidos) o.visible = true;
    alvo.visible = visivelAntes;
    for (const o of sombras) o.castShadow = true;
    const area = diferentes(sozinha, vazia), vista = diferentes(comEla, semEla);
    return { area, vista, fracao: area ? vista / area : 0 };
  }, achar.toString());
}
