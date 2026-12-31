import * as T from './three.mjs';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,2,-2,.1,50);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setSize(600,400);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.add(new T.HemisphereLight(0xfff9ed,0xd6a381,1.65));
const sun=new T.DirectionalLight(0xfff5dd,2.55);
sun.position.set(-4,7,4);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;
scene.add(sun);
const rim=new T.DirectionalLight(0xffdfab,2.1);
rim.position.set(2,4,-4);scene.add(rim);
const root=new T.Group();scene.add(root);
const jade=0x135248,gold=0xeeb257,cream=0xfff5da,black=0x152527;
function mesh(geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.49}));
 m.position.set(x,y,z); m.castShadow=m.receiveShadow=true;root.add(m);return m;
}
function oval(c,x,y,z,a,b,d,angle=0){
 const m=mesh(new T.SphereGeometry(1,40,28),c,x,y,z);
 m.scale.set(a,b,d);m.rotation.y=angle;return m;
}
function box(c,x,y,z,a,b,d,r=.06){
 return mesh(new RoundedBoxGeometry(a,b,d,3,r),c,x,y,z);
}
export function render(name){
  const W=3.55,D=2.5,H=1.65;
  const base=0x12453c, detail=0x266052, brass=0xe2ab50;
  const lid=new T.Group(); root.add(lid);
  function top(m){lid.add(m);return m}
  box(base,0,-.83,0,W,.18,D);
  for(const s of [-1,1]){
    box(base,0,0,s*1.21,W,H,.12);
    box(base,s*1.71,0,0,.13,H,D);
    for(const x of [-1.65,-1.49,1.49,1.65])box(detail,x,0,s*1.28,.075,H,.09,.018);
    for(const z of [-1.1,-.94,-.78,.78,.94,1.1])box(detail,1.79*s,0,z,.095,H,.075,.015);
    box(0x081815,1.79*s,.34,0,.055,.28,1.14,.026);
    box(detail,1.82*s,.52,0,.14,.12,1.24,.034);
    for(let i=0;i<4;i++)box(detail,1.78*s,-.13-i*.12,0,.04,.044,1.13,.014);
    for(const x of [-1.14,1.14]){
      box(0x142021,x,.65,s*1.32,.32,.42,.09,.034);
      box(brass,x,.7,s*1.38,.24,.26,.065,.024);
      box(0x725638,x,.68,s*1.42,.16,.054,.025,.008)
    }
  }
  for(const y of [-.8,-.69])box(detail,0,y,0,W+.14,.092,D+.19,.025);
  for(const edge of [-1,1]){
    box(detail,0,.77,edge*1.25,W+.14,.11,.19,.02);
    box(detail,edge*1.75,.77,0,.18,.11,D+.12,.02);
  }
  top(box(base,0,.91,0,W+.21,.22,D+.25,.074));
  top(box(brass,0,.824,0,W+.19,.043,D+.22,.016));
  top(box(detail,0,1.012,0,W+.037,.08,D+.05,.034));
  top(box(base,0,1.05,0,W-.13,.045,D-.12,.018));
  for(const x of [-1.35,1.35])for(let i=-2;i<=2;i++)top(box(detail,x+i*.091,1.08,0,.046,.045,2.16,.009));
  // Label plates are drawn at print resolution before the offline render.
  function print(front){
    const c=document.createElement('canvas');c.width=1024;c.height=412;
    const ctx=c.getContext('2d');ctx.textAlign='center';ctx.fillStyle='#f6d18c';
    ctx.font='bold 113px Arial';ctx.fillText('AKDAĞ TAVUK',512,219);
    ctx.fillRect(142,254,740,4);
    ctx.font='bold 38px Arial';ctx.fillText(front?'O R H A N G A Z İ    /    B U R S A':'0 °C    —    +4 °C',512,322);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(2.63,1.07),new T.MeshBasicMaterial({map,transparent:true}));
    if(front){mesh.position.set(0,-.08,1.285);root.add(mesh)}
    else{mesh.position.set(0,1.09,0);mesh.rotation.x=-Math.PI/2;lid.add(mesh)}
  }
  print(true);print(false);
  for(const x of [-.8,.8]){
    box(cream,x,.56,0,1.51,.17,2.1);
    for(let k=-1;k<=1;k++)oval(0xe1967b,x,.68,k*.61,.65,.13,.28,.08);
  }
  camera.top=2.35;camera.bottom=-2.35;camera.updateProjectionMatrix();
  renderer.setSize(1200,940);
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  const w=name==='case-sm'?360:600,h=Math.round(w*47/60);
  sheet.width=w*6;sheet.height=h*6;
  for(let i=0;i<36;i++){
    const t=i/35, open=Math.sin(Math.PI*Math.min(1,t*1.55))**2;
    camera.position.set(0,5.4+open*3,10);camera.lookAt(0,open*.57,0);
    root.rotation.y=-.62+1.42*t;
    lid.position.y=open*1.55;lid.position.z=-open*.64;
    lid.rotation.x=-open*.22;
    renderer.render(scene,camera);
    ctx.drawImage(renderer.domElement,i%6*w,Math.floor(i/6)*h,w,h);
  }
  return sheet.toDataURL('image/webp',.92).split(',')[1]
}
