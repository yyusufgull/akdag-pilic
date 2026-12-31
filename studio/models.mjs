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
function disk(c,x,y,z,r,h){
 return mesh(new T.CylinderGeometry(r,r*.96,h,64),c,x,y,z);
}
function plate(){
 disk(jade,0,-.58,0,2.12,.22);
 disk(cream,0,-.45,0,2.08,.08);
 mesh(new T.TorusGeometry(2.06,.034,12,96),gold,0,-.4,0).rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){
  const x=-1.52+i*.25,z=.4+i*.31;
  disk(0xffbb1b,x,-.32+i*.045,z,.39,.12);
  disk(cream,x,-.25+i*.045,z,.36,.025);
  disk(0xffd24c,x,-.23+i*.045,z,.32,.023);
  for(let j=0;j<4;j++)box(cream,x,-.212+i*.045,z,.64,.01,.017,.003).rotation.y=j*.785;
 }
 for(let side of [-1,1])for(let i=0;i<13;i++){
  const a=i*.072+side*1.52;
  oval(i%2?0x456423:0x72943b,1.7*Math.sin(a),-.28+i*.007,1.7*Math.cos(a),.1,.07,.26,a+(i%2?.63:-.63))
 }
}
function roast(){
 oval(0xbc5119,0,.22,-.27,1.05,.83,1.27);
 oval(0xdf7622,0,.46,-.32,.96,.75,1.13);
 for(const s of [-1,1]){
  oval(0xa34212,s*.94,.07,-.59,.4,.44,.74,-s*.27);
  oval(0xcb5b15,s*1.13,.23,-.31,.24,.26,.6,s*.28);
  oval(0xd76a19,s*.78,.19,.63,.54,.57,.76,-s*.37);
  const leg=oval(0xe28129,s*.51,.42,1.1,.31,.31,.64,-s*.55);
  leg.rotation.x=-.3;
  oval(0xcd601a,s*.265,.58,1.46,.22,.21,.23);
  for(const k of [-1,1])oval(cream,s*.21+k*.064,.68,1.6,.092,.09,.14);
 }
 for(let i=0;i<35;i++){
  const a=i*2.4,r=.74*Math.sqrt(i/35),x=r*Math.cos(a),z=r*Math.sin(a);
  oval(i%3?0x733719:0x546823,x,.465+.75*Math.sqrt(1-x*x/.9216-z*z/1.2769),z-.32,.023,.018,i%3?.024:.08,a);
 }
}
function fillets(){
 for(let i=-1;i<=1;i++){
  const m=oval(0xf39167,i*.74,.04+i*.04,0,.54,.38,1.32,.48);
  const p=m.geometry.attributes.position;
  for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)*(1-.4*p.getZ(j))+.26*p.getZ(j)**2);
  m.geometry.computeVertexNormals();
 }
}
function wings(){
 for(let i=0;i<5;i++){
  const a=i*1.257,s=Math.sin(a),c=Math.cos(a);
  oval(0xb8470e,s*.86,.06,c*.86,.38,.4,.81,a+.52);
  oval(0xe17a25,s*1.15,.28,c*1.15,.32,.27,.67,a-.94);
  oval(0x91300b,s*1.23,.39,c*1.23,.13,.14,.44,a-.94)
 }
}
function truck(){
 box(black,0,-.64,0,4,.27,1.48);
 box(cream,-.72,.32,0,2.91,1.87,1.8,.12);
 box(jade,1.48,.08,0,1.37,1.48,1.73,.2);
 box(black,1.51,.36,0,1.33,.69,1.76,.15);
 box(0x517975,2.14,.36,0,.12,.62,1.49);
 box(cream,1.43,.91,0,1,.24,1.55);

 box(0x292c30,2.17,-.48,0,.18,.24,1.78);
 box(0x121921,2.18,-.18,0,.12,.34,.92);
 for(let i=0;i<4;i++)box(0xbcc5bf,2.25,-.29+.075*i,0,.025,.022,.87,.005);
 box(cream,2.27,-.48,0,.025,.12,.48,.008);
 box(cream,1.02,1.08,0,.54,.34,1.34);
 for(let i=0;i<4;i++)box(black,1.3,.99+.055*i,0,.02,.025,1.1,.005);

 for(const side of [-1,1]){
  box(black,1.88,.37,side*.89,.065,.61,.04);
  box(0xa7c4c8,1.48,.36,side*.887,.67,.52,.02,.04);
  box(black,1.99,.33,side*.98,.06,.06,.37);
  box(black,1.99,.4,side*1.14,.16,.31,.12);
  box(0xb0b7b5,1.11,-.105,side*.87,.23,.05,.045);
  box(0xf79a28,2.19,-.21,side*.76,.08,.13,.1);
  box(0xcd2929,-2.18,-.32,.8*side,.05,.16,.12);
  for(const x of [-2.09,.64])box(0xbdbdb7,x,.35,.91*side,.048,1.74,.028);
  box(jade,-.72,-.29,.9*side,2.88,.24,.03);
  box(gold,-.72,-.1,.9*side,2.88,.06,.04);
  box(cream,2.17,-.22,.59*side,.09,.15,.39);
  for(const x of [-1.39,1.45]){
   disk(black,x,-.78,.79*side,.46,.35).rotation.x=Math.PI/2;
   disk(0xa5aeac,x,-.78,.97*side,.26,.04).rotation.x=Math.PI/2;
   disk(black,x,-.78,1*side,.13,.05).rotation.x=Math.PI/2; for(let i=0;i<8;i++)disk(black,x+.19*Math.cos(i*.785),-.78+.19*Math.sin(i*.785),side*.996,.028,.015).rotation.x=Math.PI/2;
  }
  const label=document.createElement('canvas');label.width=768;label.height=192;
  const ctx=label.getContext('2d');ctx.fillStyle='#143d35';ctx.font='bold 94px Arial';ctx.textAlign='center';ctx.fillText('AKDAĞ TAVUK',384,125);
  const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(2.7,.68),new T.MeshBasicMaterial({map,transparent:true}));
  m.position.set(-.72,.56,.91*side);if(side<0)m.rotation.y=Math.PI;root.add(m);
 }
}
function pin(){
 const shape=new T.Shape();shape.moveTo(0,-1.32);shape.bezierCurveTo(-.31,-.89,-1,.03,-1,.6);
 shape.absarc(0,.6,1,Math.PI,0,true);shape.bezierCurveTo(1,.03,.31,-.89,0,-1.32);
 const hole=new T.Path();hole.absarc(0,.6,.41,0,Math.PI*2,false);shape.holes.push(hole);
 mesh(new T.ExtrudeGeometry(shape,{depth:.31,bevelThickness:.09,bevelSize:.08,bevelSegments:6}),jade,0,.04,-.15);
 disk(gold,0,-1.56,0,1.18,.14);disk(cream,0,-1.48,0,.86,.03)
}
export function render(name){
 root.clear();
 if(name==='truck')truck();else if(name==='pin')pin();else{plate();({whole:roast,roast,fillets,wings})[name]()}
 const food=!['truck','pin'].includes(name);
 camera.position.set(0,food?6:2.4,10);camera.lookAt(0,food?.15:0,0);
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 const w=name==='roast'?600:300,h=w*2/3;
 sheet.width=w*6;sheet.height=h*6;
 for(let i=0;i<36;i++){
  root.rotation.y=name==='truck'?-.46+i*.023:Math.PI*2*i/36-.49;
  renderer.render(scene,camera);
  ctx.drawImage(renderer.domElement,i%6*w,Math.floor(i/6)*h,w,h)
 }
 return sheet.toDataURL('image/webp',.88).split(',')[1]
}
