import * as T from 'three';
import { toon } from '../../core/materials';
import { fundir } from '../../world/fundir';

export function biscoitoDaCeia(coracao:boolean){
  const f=new T.Shape();
  if(coracao){
    f.moveTo(0,-.088);f.bezierCurveTo(-.022,-.063,-.106,-.005,-.087,.046);
    f.bezierCurveTo(-.074,.093,-.021,.092,0,.05);f.bezierCurveTo(.028,.094,.081,.094,.091,.046);
    f.bezierCurveTo(.105,0,.036,-.051,0,-.088);
  }else{
    for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2 ? .046 : .093;
      if(i)f.lineTo(r*Math.cos(a),r*Math.sin(a));else f.moveTo(0,r);}
    f.closePath();
  }
  const g=new T.Group();
  const geo=new T.ExtrudeGeometry(f,{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2});
  geo.rotateX(-Math.PI/2);g.add(new T.Mesh(geo,toon(0xca904f)));
  const glac=new T.Mesh(geo.clone(),toon(coracao?0xf4b5ae:0xffdf91));glac.scale.set(.79,.50,.79);glac.position.y=.009;g.add(glac);
  for(const [x,z] of [[-.020,-.015],[.022,-.020],[0,.024]]){
    const acucar=new T.Mesh(new T.SphereGeometry(.005,8,6),toon(0xffeace));acucar.position.set(x,.019,z);g.add(acucar);
  }return fundir(g);
}
