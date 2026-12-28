import * as THREE from 'three';

/** a caixa do que aparece, vértice por vértice (a peça está girada: a caixa da caixa sobraria dos lados) */
export function caixaDe(objetos: readonly THREE.Object3D[]): THREE.Box3 {
  const caixa = new THREE.Box3(), v = new THREE.Vector3(), m = new THREE.Matrix4();
  for (const raiz of objetos) raiz.traverseVisible((o) => {
    const malha = o as THREE.Mesh, pos = malha.isMesh ? malha.geometry.getAttribute('position') : null;
    if (!pos) return;
    const lote = (malha as THREE.InstancedMesh).isInstancedMesh ? malha as THREE.InstancedMesh : null, salto = Math.max(1, Math.floor(pos.count / 400));
    for (let c = 0; c < (lote?.count ?? 1); c++) {
      if (lote) { lote.getMatrixAt(c, m); m.premultiply(malha.matrixWorld); } else m.copy(malha.matrixWorld);
      for (let i = 0; i < pos.count; i += lote ? Math.max(1, Math.floor(pos.count / 12)) : salto) caixa.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(m));
    }
  });
  return caixa;
}
