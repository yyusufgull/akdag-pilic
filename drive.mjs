import * as T from './three.mjs';
import {RoundedBoxGeometry} from './rounded.mjs';

const PI=Math.PI;
const blend=T.MathUtils.lerp;
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();
  g.position.set(x,y,z); parent.add(g);return g;
};
const green=0x103c31, rim=0x235843, brass=0xcb9e59, iron=0x949fa3;
const rubber=0x101418, glass=0x17313e, ivory=0xf0ebdc;
const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x292929});
const colors=new Map();
function solid(obj,geo,tint,x,y,z) {
  let mat=colors.get(tint);
  if(!mat){mat=new T.MeshPhongMaterial({color:tint});colors.set(tint,mat)}
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,y,z);obj.add(mesh);return mesh;
}
function box(g,c,x,y,z,w,h,d,r=0){
  return solid(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
}
function axle(g,c,x,y,z,r,length,segments=16){
  const m=solid(g,new T.CylinderGeometry(r,r,length,segments),c,x,y,z);
  m.rotation.x=PI/2;return m;
}
// Collapse fixed components into one draw call per articulated part.
function bake(g) {
  const xyz=[],normals=[],rgb=[];
  for(const part of [...g.children]){
    if(!part.isMesh || part.material.map)continue;
    part.updateMatrix();
    const geom=part.geometry.index?part.geometry.toNonIndexed():part.geometry;
    geom.applyMatrix4(part.matrix);
    const {position,normal}=geom.attributes;
    for(const v of position.array)xyz.push(v);for(const v of normal.array)normals.push(v);
    const c=part.material.color;
    for(let i=0;i<position.count;i++)rgb.push(c.r,c.g,c.b);
    g.remove(part);geom.dispose();part.geometry.dispose();
  }
  const geom=new T.BufferGeometry();
  for(const [name,data] of [['position',xyz],['normal',normals],['color',rgb]])
    geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
  const mesh=new T.Mesh(geom,enamel);
  mesh.castShadow=mesh.receiveShadow=true;
  g.add(mesh);
}
function label(text,sub,color){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d');
  ctx.textAlign='center';ctx.fillStyle=color;ctx.font='900 121px Arial';
  ctx.fillText(text,512,139,995);
  ctx.font='bold 40px Arial';ctx.fillText(sub,512,213);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return map;
}
function panel(g,map,x,y,z,w,h,rx=0,ry=0){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  m.position.set(x,y,z);m.rotation.set(rx,ry,0);g.add(m);return m;
}
function tray(g,x,y,z,scale,type){
  const pack=group(g,x,y,z);
  pack.scale.setScalar(scale);
  box(pack,0xa74618,0,0,0,.98,.13,2,.06);
  box(pack,0xffad57,0,.068,0,1,.045,2.03,.022);
  box(pack,0xf6dfbe,0,.095,0,.91,.02,1.93);
  for(let i=0;i<4;i++){
    const sign=i%2?1:-1;
    const piece=group(pack,0,.21,(i-1.5)*.46);
    piece.rotation.y=sign===1?.13:PI+.13;
    const meat=new T.SphereGeometry(1,16,10),p=meat.attributes.position;
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j),w=p.getZ(j);
      const taper=type===0?1.1-.56*u:type===1?1-.22*u:1-.36*Math.cos(u*4);
      p.setXYZ(j,.406*u,.124*v*taper+.026*u*u,.177*w*taper+.039*Math.sin(u*3));
    }
    meat.computeVertexNormals();
    solid(piece,meat,[0xeaa585,0xbf5323,0xe18d55][type],0,0,0);
    if(!type)solid(piece,new T.SphereGeometry(.073,8,6),0xffe1b2,.366,.024,0);
    else for(let k=0;k<6;k++)box(piece,k%2?0x713517:0x4b5421,(k-3)*.068,.118,.05*Math.sin(k),.024,.013,.044).rotation.y=k;
    piece.updateMatrix();
    for(const m of [...piece.children]){m.applyMatrix4(piece.matrix);pack.add(m)}
    piece.removeFromParent();
  }
  return pack;
}
function crate(world) {
  const body=group(world), lid=group(body,0,.816,-1.295);
  body.scale.setScalar(.335);
  box(body,green,0,-.8,0,3.58,.22,2.56,.06);
  for(const s of [-1,1]){
    box(body,green,0,0,s*1.21,3.58,1.6,.14,.06);
    box(body,green,s*1.72,0,0,.14,1.6,2.53,.05);
    box(body,rim,0,.7,s*1.262,3.65,.18,.155,.03);
    box(body,rim,1.75*s,.7,0,.15,.18,2.64,.03);
    for(const x of [-1.65,1.65])box(body,rim,x,-.04,1.28*s,.21,1.55,.11,.045);
    for(const z of [-1.12,-.96,.96,1.12])box(body,rim,1.8*s,-.05,z,.074,1.44,.08,.018);
    box(body,rubber,1.796*s,.28,0,.035,.32,1.07,.015);
    box(body,rim,1.83*s,.47,0,.125,.11,1.2,.03);
    for(let i=0;i<5;i++)box(body,rim,1.79*s,-.16-i*.113,0,.052,.046,1.38);
    box(body,rubber,1.18*s,.48,1.352,.25,.57,.074,.03);
    box(body,iron,1.18*s,.48,1.402,.17,.43,.052,.02);
    box(body,brass,1.18*s,.6,1.44,.205,.085,.045,.012);
    box(lid,iron,1.18*s,.105,2.678,.25,.135,.06,.02);
    box(body,rubber,1.12*s,.8,-1.3,.55,.16,.16,.05);
  }
  box(body,rubber,0,.56,1.349,.79,.34,.045,.014);
  box(body,iron,0,.63,1.39,.61,.045,.052);
  box(lid,green,0,.128,1.295,3.69,.256,2.71,.084);
  box(lid,rim,0,.25,1.295,3.51,.065,2.51,.03);
  box(lid,green,0,.284,1.295,3.36,.04,2.33,.018);
  box(lid,0x10231d,0,-.018,1.295,3.32,.053,2.24,.024);
  box(lid,0x416052,0,-.05,1.295,3.16,.05,2.09,.024);
  for(const s of [-1,1])for(let i=0;i<4;i++)box(lid,rim,s*(1.26+i*.103),.315,1.295,.062,.053,2.13,.018);
  const logo=label('AKDAĞ TAVUK','O R H A N G A Z İ   /   B U R S A','#ecd09a');
  panel(body,logo,0,-.18,1.287,2.42,.66);
  panel(body,logo,0,-.13,-1.287,2.16,.59,0,PI);
  panel(lid,logo,0,.31,1.29,2.16,.59,-PI/2);
  panel(lid,label('0 °C   —   +4 °C','S O Ğ U K   Z İ N C İ R','#f1dfb3'),0,-.09,1.3,1.9,.5,PI/2);

  for(let i=0;i<3;i++){
    const pack=tray(body,(i-1)*1.055,.405,0,1,i);
    pack.updateMatrix();
    for(const m of [...pack.children]){m.applyMatrix4(pack.matrix);body.add(m)}
    pack.removeFromParent();
  }
  for(let i=0;i<6;i++){
    const x=-1.4+i*.56;
    box(lid,iron,x,-.079,.245,.06,.006,.06);
    box(lid,iron,x,-.079,2.33,.06,.006,.06);
  }
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const x=side*(1.39+j*.068);
      box(body,rim,x,-.08,1.295,.033,1.29,.043,.01);
    }
    for(const y of [-.64,.39])box(body,rim,0,y,side*1.294,2.74,.037,.025);
    for(const y of [.315,.51,.73])axle(body,rubber,side*1.18,y,1.441,.023,.02,10);
    for(let i=0;i<10;i++)box(lid,0x173b32,side*(.15+.14*i),.312,.284,.056,.023,.114,.01);
  }
  bake(body);bake(lid);return {body,lid};
}
function van(world){
  const truck=group(world),wheels=[],doors=[];
  const paint=0xe3e7e5;
  box(truck,rubber,0,-.62,0,4.42,.24,1.48);
  box(truck,iron,-.76,-.41,0,3.22,.13,1.85);
  box(truck,paint,-.76,1.53,0,3.22,.1,1.85,.035);
  box(truck,paint,.8,.57,0,.085,1.91,1.8);
  const mark=label('AKDAĞ TAVUK','O R H A N G A Z İ    /    B U R S A','#11372f');
  for(const side of [-1,1]){
    box(truck,paint,-.76,.57,.897*side,3.2,1.88,.07);
    box(truck,green,-.76,-.14,.936*side,3.19,.26,.013);
    box(truck,brass,-.76,.035,.938*side,3.18,.033,.013);
    panel(truck,mark,-.75,.75,.94*side,2.81,.75,0,side===1?0:PI);
    for(const x of [-2.33,.79])box(truck,iron,x,.57,.943*side,.06,1.98,.032);
    const door=group(truck,-2.38,.57,.925*side);
    box(door,paint,0,0,-side*.46,.075,1.88,.91,.018);
    box(door,iron,-.06,0,-side*.68,.045,1.76,.045);
    box(door,rubber,-.07,-.35,-side*.58,.065,.085,.29);
    for(const y of [-.73,0,.73])box(door,iron,-.055,y,-side*.1,.04,.072,.17);
    panel(door,mark,-.044,.41,-side*.44,.71,.2,0,-PI/2);
    bake(door);doors.push({side,door});
    box(truck,0xdb2e15,-2.41,-.53,.68*side,.08,.15,.36);
    box(truck,0xd59b41,-2.46,-.53,.813*side,.026,.15,.085);
    for(const x of [-1.58,1.61]){
      const wheel=group(truck,x,-.85,.801*side);
      axle(wheel,0x15171b,0,0,0,.433,.282,36);
      axle(wheel,0x383838,0,0,.142*side,.347,.022,32);
      axle(wheel,0xb7b8b3,0,0,.162*side,.269,.026,32);
      axle(wheel,0x4e5355,0,0,.18*side,.126,.06);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        axle(wheel,rubber,.196*Math.cos(a),.196*Math.sin(a),.179*side,.039,.012,8);
        axle(wheel,iron,.091*Math.cos(a),.091*Math.sin(a),.215*side,.016,.012,6);
      }
      for(const z of [-.092,-.031,.031,.092])axle(wheel,0x222328,0,0,z,.439,.048,32);
      for(let k=0;k<24;k++){
        const a=k*PI/12;
        box(wheel,0x212326,.43*Math.cos(a),.43*Math.sin(a),0,.018,.058,.272).rotation.z=a;
      }
      bake(wheel);wheels.push(wheel);
    }
  }
  // Sloped windscreen and door glazing share the rake of the A pillars.
  box(truck,paint,1.607,-.045,0,1.42,.73,1.827,.108);
  box(truck,glass,1.51,.61,0,1.15,.76,1.727,.085);
  box(truck,paint,1.435,1.025,0,1.19,.125,1.79,.058);
  for(const s of [-1,1]){
    for(let i=0;i<10;i++)box(truck,0xd4d4cd,-.718,.279+i*.119,s*.934,3.03,.009,.003);
    box(truck,iron,-.71,1.508,s*.94,3.15,.035,.016);
    box(truck,rubber,1.923,.641,s*.868,.033,.685,.033);
    box(truck,rubber,1.097,-.147,s*.918,.015,.5,.008);
    box(truck,0xf2941c,1.9,-.073,s*.917,.145,.061,.02);
    box(truck,0x212124,1.247,-.567,s*.833,.58,.07,.25);
    for(const x of [-1.58,1.61]){
      solid(truck,new T.TorusGeometry(.482,.048,6,24,PI),0x242628,x,-.85,s*.885);
      box(truck,0x141416,x-.483,-.948,s*.812,.043,.301,.22);
    }
  }
  box(truck,glass,2.088,.622,0,.105,.866,1.65,.04).rotation.z=.31;
  box(truck,ivory,1.127,1.277,0,.72,.36,1.54,.09);
  for(let i=0;i<5;i++)box(truck,rubber,1.49,1.18+i*.048,0,.01,.025,1.21);
  box(truck,rubber,2.317,-.115,0,.071,.438,1.02,.029);
  for(let i=0;i<4;i++)box(truck,iron,2.36,-.26+i*.087,0,.024,.023,.95);
  box(truck,0x292d30,2.314,-.478,0,.184,.22,1.86,.055);
  box(truck,ivory,2.413,-.45,0,.019,.13,.56);
  for(const s of [-1,1]){
    box(truck,paint,1.062,.63,s*.863,.258,.796,.082,.03);
    box(truck,paint,2.086,.63,s*.836,.091,.844,.095,.032).rotation.z=.31;
    box(truck,0x516573,1.57,.65,s*.864,.661,.575,.012);
    box(truck,rubber,1.19,.126,.923*s,.206,.05,.016);
    box(truck,rubber,2.025,.518,s*.996,.056,.06,.392);
    box(truck,rubber,2.035,.61,s*1.148,.131,.344,.173,.04);
    box(truck,0xffefc5,2.307,-.206,.69*s,.08,.168,.308,.032);
    box(truck,0xff9a29,2.285,-.204,.853*s,.078,.14,.04);
    box(truck,iron,-.145,-.79,s*.717,1.06,.31,.31,.045);
  }
  for(const side of [-1,1]){
    for(const x of [-2.31,.79])for(let j=0;j<9;j++)axle(truck,0x464e52,x,-.26+j*.212,side*.966,.012,.018,6);
    for(let j=0;j<8;j++)box(truck,j%2?0xeeb64b:0xeee8cc,-2.13+.386*j,-.366,side*.951,.33,.034,.014);
    for(const x of [-.59,.18])box(truck,0x565b5b,x,-.78,.88*side,.064,.302,.02);
    box(truck,rubber,1.88,-.043,side*.915,.014,.45,.009);
    box(truck,iron,1.21,.126,side*.939,.117,.025,.014);
    box(truck,0x242528,2.214,.283,side*.38,.027,.024,.71).rotation.x=.13;
    box(truck,0x26282a,2.224,.231,side*.29,.023,.021,.35).rotation.x=-.34;
    box(truck,0x151d20,2.306,-.449,side*.706,.23,.128,.202,.035);
    box(truck,0xd9e2ea,2.427,-.449,side*.706,.022,.064,.124);
    box(truck,0x36393b,-2.38,-.85,side*.62,.098,.091,.073);
  }
  box(truck,iron,-2.39,-.922,0,.081,.085,1.75);
  bake(truck);
  const glazing=new T.ShaderMaterial({
    vertexShader:'varying vec3 ray;void main(){vec4 w=modelMatrix*vec4(position,1.);ray=reflect(normalize(w.xyz-cameraPosition),normalize(mat3(modelMatrix)*normal));gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 ray;void main(){
      vec3 r=normalize(ray);
      float hills=.08+.065*sin(r.x*15.)+.023*cos(r.z*37.);
      float sky=smoothstep(hills-.025,hills+.01,r.y);
      vec3 c=mix(vec3(.052,.092,.103),mix(vec3(.67,.53,.35),vec3(.16,.29,.395),smoothstep(.06,.35,r.y)),sky);
      gl_FragColor=vec4(c*.78,1.);
    }`
  });
  const wind=box(truck,glass,2.145,.641,0,.008,.765,1.56);
  wind.rotation.z=.31;wind.material=glazing;
  for(const side of [-1,1]){
    const lamp=box(truck,0xffdb99,2.354,-.206,.69*side,.015,.1,.215);
    lamp.material=new T.MeshBasicMaterial({color:0xffe7bf});
    const glint=box(truck,0x344451,1.574,.65,side*.873,.646,.569,.01);
    glint.material=glazing;
  }
  return {truck,wheels,doors};
}

function shadow(g,x,y,z,w,h){
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
  grad.addColorStop(0,'#000e');grad.addColorStop(.54,'#0009');grad.addColorStop(1,'#0000');
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
  return panel(g,new T.CanvasTexture(c),x,y,z,w,h,-PI/2);
}
function dinnerTable(world,photo){
  const table=group(world,21.53,-.16,-2.59);
  solid(table,new T.CylinderGeometry(1.42,1.36,.085,56),0x492d1b,0,-.09,0);
  solid(table,new T.CylinderGeometry(.12,.22,1.15,16),0x231e1c,0,-.66,0);
  solid(table,new T.CylinderGeometry(.8,.76,.07,64),brass,0,0,0);
  bake(table);
  const wood=document.createElement('canvas');wood.width=wood.height=512;
  const ctx=wood.getContext('2d');ctx.fillStyle='#39251b';ctx.fillRect(0,0,512,512);
  for(let i=0;i<1800;i++){
    ctx.strokeStyle=i%2?'#160c0577':'#a4724433';ctx.lineWidth=.45+Math.random();
    const y=Math.random()*512;
    ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(214,y+8,290,y-13,512,y);ctx.stroke()
  }
  for(const r of [242,246]){ctx.strokeStyle='#b6834f';ctx.lineWidth=1;ctx.beginPath();ctx.arc(256,256,r,0,PI*2);ctx.stroke()}
  const tex=new T.CanvasTexture(wood);tex.colorSpace=T.SRGBColorSpace;
  const top=new T.Mesh(new T.CircleGeometry(1.42,88),new T.MeshBasicMaterial({map:tex}));
  top.rotation.x=-PI/2;top.position.y=-.043;table.add(top);

  const plane=new T.PlaneGeometry(1.6,1.6,88,88);
  const {position,uv}=plane.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)/.8,y=position.getY(i)/.8;
    const dome=(u,v,a,b,h)=>h*Math.sqrt(Math.max(0,1-((Math.abs(x)-u)/a)**2-((y-v)/b)**2));
    position.setZ(i,Math.max(0,dome(0,.16,.4,.64,.3),dome(.43,.39,.12,.28,.17),dome(.33,-.19,.21,.34,.205),dome(.15,-.57,.105,.3,.12)));
    uv.setXY(i,.496+.477*x,.504+.484*y);
  }
  const idx=[];
  for(let j=0;j<plane.index.count;j+=3){
    const face=[0,1,2].map(k=>plane.index.getX(j+k));
    if(face.every(i=>Math.hypot(position.getX(i),position.getY(i))<.79)) idx.push(...face);
  }
  plane.setIndex(idx);
  const dish=new T.Mesh(plane,new T.MeshBasicMaterial({map:photo}));
  dish.rotation.x=-PI/2;dish.position.y=.037;table.add(dish);

  return table;
}
export async function start(stage){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,powerPreference:'low-power',antialias:innerWidth>760});
  if(!context)throw Error('WebGL2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.045,55);
  const loader=new T.TextureLoader();
  const roast=await loader.loadAsync('assets/roast-sm.webp');
  roast.colorSpace=T.SRGBColorSpace;
  // Direction-based sky: no panorama seam or flat image behind the road.
  const sky=new T.Mesh(new T.SphereGeometry(46,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;
    void main(){
      vec3 d=normalize(ray);
      float glow=max(dot(d,normalize(vec3(.63,.16,-.76))),0.);
      vec3 c=mix(vec3(.77,.55,.38),vec3(.13,.28,.49),smoothstep(.0,.28,d.y));
      c=mix(c,vec3(.012,.035,.1),smoothstep(.22,.84,d.y));
      c+=vec3(.8,.4,.14)*pow(glow,22.)+vec3(1.)*smoothstep(.9992,.9999,glow);
      gl_FragColor=vec4(c,1.);
    }`
  }));
  sky.renderOrder=-10;scene.add(sky);
  for(let ring=0;ring<3;ring++){
    const geo=new T.CylinderGeometry(36-ring*5,36-ring*5,1,160,1,true);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const a=Math.atan2(pos.getX(i),pos.getZ(i));
      pos.setY(i,pos.getY(i)<0?-7:4.7-ring*1.72+1.2*Math.sin(5*a+ring)+.54*Math.sin(13*a)+.22*Math.cos(37*a+ring));
    }
    const ridge=new T.Mesh(geo,new T.MeshBasicMaterial({color:[0x606477,0x394953,0x23393a][ring],side:T.DoubleSide,fog:false}));
    sky.add(ridge);
  }
  const {body,lid}=crate(scene);
  const {truck,wheels,doors}=van(scene);
  const street=group(scene);
  const ground=-1.283;
  // Road markings, bollards and shop are fixed in world space.
  const noise=new Uint8Array(256*256*4);
  for(let i=0;i<noise.length;i+=4){
    const n=23+Math.random()*32;noise.set([n,n+3,n+6,255],i);
  }
  const asphalt=new T.DataTexture(noise,256,256);
  asphalt.colorSpace=T.SRGBColorSpace;
  asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
  asphalt.repeat.set(25,2);asphalt.generateMipmaps=true;
  asphalt.minFilter=T.LinearMipmapLinearFilter;asphalt.magFilter=T.LinearFilter;asphalt.needsUpdate=true;
  const grain=asphalt.clone();
  grain.repeat.set(1,1);grain.colorSpace=T.NoColorSpace;grain.needsUpdate=true;
  enamel.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:grain};
    shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
    shader.fragmentShader='uniform sampler2D grain; varying vec3 localP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float n=texture2D(grain,localP.xy+localP.z*vec2(.53,.86)).r-.15;
      diffuseColor.rgb*=1.+n*.92;
      diffuseColor.rgb*=.89+.11*smoothstep(-.8,.8,localP.y);
    `);
  };
  const road=new T.Mesh(new T.PlaneGeometry(100,8),new T.MeshPhongMaterial({map:asphalt,shininess:8,specular:0x12151a}));
  road.rotation.x=-PI/2;road.position.set(8,ground,0);street.add(road);
  box(street,0x1b241f,8,ground-.125,0,100,.2,65);
  box(street,0x554b43,18,ground+.007,-2.66,10.5,.047,2.66);
  for(let i=0;i<10;i++)box(street,0x1f2221,13+i,ground+.034,-2.66,.018,.01,2.66);
  for(const x of [-2,2]){
    box(street,0x68675e,18+x,-.99,-2.77,.68,.58,.68,.045);
    for(let i=0;i<4;i++)solid(street,new T.IcosahedronGeometry(.37-i*.04,1),0x254635,18+x,-.52+i*.29,-2.77);
  }
  for(let i=-9;i<24;i++)box(street,0xede5cb,i*2,ground+.003,2.12,1.08,.005,.043);
  for(const s of [-1,1])box(street,0xd1b587,8,ground+.002,s*3.52,64,.006,.042);
  for(let i=0;i<15;i++){
    box(street,0x626d70,i*1.52-10,-.99,-3.63,.063,.59,.067);
    box(street,0xffb74a,i*1.52-10,-.804,-3.625,.073,.09,.073);
  }
  box(street,iron,1.1,-.934,-3.63,23,.114,.07);
  for(let j=0;j<68;j++){
    const x=-15+j*.72,z=-10.2-3.3*(1+Math.sin(j*73.3));
    const h=.79+.49*Math.cos(j*57.12);
    box(street,0x453b29,x,-.93,z,.084,1,.084);
    for(let k=0;k<4;k++){
      const crown=new T.IcosahedronGeometry(h*.65,1);
      const pts=crown.attributes.position;
      for(let l=0;l<pts.count;l++){
        const a=pts.getX(l),b=pts.getY(l),c=pts.getZ(l);
        const r=1+.17*Math.sin(a*54+b*12+c*50);
        pts.setXYZ(l,a*r,b*r*.76,c*r);
      }
      solid(street,crown,[0x263e2d,0x27372e,0x394633][(k+j)%3],x+.43*Math.cos(k*2),h*.46-.75+k*.093,z+.37*Math.sin(k*2));
    }
  }
  bake(street);
  const shop=group(scene,18,0,-4);
  // Recessed butcher shop, chilled display and framed entrance.
  box(shop,0x46342a,0,.42,-1.26,3.1,3.58,.12);
  box(shop,0x13372f,0,1.99,0,3.23,1.08,.32,.035);
  panel(shop,label('AKDAĞ TAVUK','T A N Z İ M   S A T I Ş   N O K T A S I','#ffdb91'),0,2,.174,2.87,.86);
  for(const y of [1.48,2.49])box(shop,brass,0,y,.18,3.24,.04,.043);
  box(shop,0x172326,0,1.39,.08,3.31,.116,.85);
  box(shop,ivory,0,-1.23,-.45,3,.084,1.63);
  for(const x of [-1.39,.32,1.39])box(shop,0x202b2a,x,.09,.1,.092,2.65,.14);
  for(let i=0;i<9;i++)box(shop,0x866241,-1.33+i*.33,.126,-1.18,.048,2.64,.075);
  for(const y of [.19,.81,1.24]){
    box(shop,0x785038,0,y,-.9,2.84,.06,.52);
    for(let i=0;i<7;i++)box(shop,i%2?green:0xa05832,-1.19+i*.39,y+.14,-.81,.3,.21,.24,.018);
  }
  box(shop,0x19392e,-.54,-.84,-.22,1.7,.8,.88,.04);
  for(let i=0;i<3;i++){
    const pack=tray(shop,-1.06+i*.51,-.41,-.17,.455,i);
    pack.rotation.x=.23;bake(pack);
  }
  for(const y of [-.46,.04])box(shop,iron,-.54,y,.25,1.73,.044,.055);
  box(shop,iron,.54,-.23,.23,.042,.52,.055);
  for(const y of [-1.16,.98])box(shop,iron,.85,y,.115,1.02,.046,.04);
  const windowMat=new T.MeshBasicMaterial({color:0x8ac3d5,transparent:true,opacity:.16,depthWrite:false});
  for(const [x,y,w,h] of [[.85,.1,1,2.48],[-.54,-.2,1.67,.46]]){
    const pane=new T.Mesh(new T.PlaneGeometry(w,h),windowMat);pane.position.set(x,y,.283);shop.add(pane);
  }
  for(const y of [.064,1.318]){
    const strip=box(shop,ivory,-.54,y,.24,1.68,.032,.1);
    strip.material=new T.MeshBasicMaterial({color:0xffe1a0});
  }
  for(const side of [-1,1]){
    box(shop,brass,1.46*side,.615,.02,.035,3.81,.064);
    box(shop,0x353531,side*3.54,.338,-.33,4,3.28,.48);
    for(let i=0;i<12;i++)box(shop,0x655441,side*(1.66+i*.29),.279,-.06,.058,3.12,.06);
  }
  const panes=shop.children.filter(m=>m.material===windowMat||m.material?.isMeshBasicMaterial);
  panes.forEach(m=>shop.remove(m));bake(shop);shop.add(...panes);
  const table=dinnerTable(scene,roast);
  const loading=group(scene,-3.52,-.365,0);
  box(loading,0x293c3b,0,-.115,0,2.26,.197,1.94,.04);
  box(loading,0x414e4c,0,-.031,0,2.26,.062,1.96,.016);
  for(const x of [-.96,.96])for(const z of [-.78,.78])box(loading,rubber,x,-.54,z,.12,.76,.12);
  bake(loading);
  const shade=shadow(scene,-3.52,-.363,0,2.11,1.65);
  shadow(truck,0,ground+.009,0,7.25,3.3);
  scene.add(new T.HemisphereLight(0xfff6ee,0xb8b8ba,1.22));
  const key=new T.DirectionalLight(0xffe0b2,2.05);key.position.set(3,6,4);scene.add(key);
  const edge=new T.DirectionalLight(0xffca86,2.4);edge.position.set(-4,2,-3);scene.add(edge);
  scene.fog=new T.FogExp2(0x15212f,.019);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  key.castShadow=true;key.shadow.mapSize.set(512,512);
  key.shadow.normalBias=.009;key.shadow.bias=-.00035;
  scene.add(key.target);road.receiveShadow=true;
  const eye=new T.Vector3(), focus=new T.Vector3();
  let width,height,mobile,scale=1,previous=-1,slow=0,prevTime=0;
  function size(){
    width=stage.clientWidth;height=stage.clientHeight;mobile=width<=760;
    camera.aspect=width/height;camera.updateProjectionMatrix();
    const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt((mobile?470000:1180000)/(width*height)))*scale;
    renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
    previous=-1;
  }
  size();
  const observer=new ResizeObserver(()=>{const saved=previous;size();if(saved>=0)draw(saved)});
  observer.observe(stage);
  canvas.className='world';
  canvas.setAttribute('aria-hidden','true');
  stage.querySelector('.scene').append(canvas);
  let lost=false;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stage.classList.remove('rendered')});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;const saved=previous;previous=-1;draw(saved)});
  function draw(p){
    if(lost)return false;
    if(p===previous)return true;
    previous=p;
    const now=performance.now(),gap=now-prevTime;prevTime=now;
    slow=gap>32&&gap<110?slow+1:Math.max(0,slow-1);
    if(slow>7 && scale>.7){scale*=.8;slow=0;size()}
    const phase=(a,b)=>smooth(a,b,p);
    const open=phase(.127,.21)-phase(.235,.306);
    const pull=phase(.255,.385), load=phase(.322,.404);
    const latch=phase(.398,.448);
    const drive=phase(.435,.728), arrival=phase(.594,.753);
    const dinner=phase(.754,.955);
    const distance=drive*27;
    truck.position.x=7*(1-phase(.247,.325))+distance;
    wheels.forEach(w=>{w.rotation.z=-truck.position.x/.433});
    doors.forEach(({door,side})=>{door.rotation.y=side*(1-latch)*1.76});
    body.position.set(blend(-3.52,-1.61,load)+distance,-.057+.022*load+.105*Math.sin(PI*load),0);
    body.rotation.y=-.23+5.95*phase(0,.17)-1.00761*phase(.218,.326);
    lid.rotation.x=-open*1.91;
    shade.material.opacity=1-load;
    body.visible=p<.45;
    loading.visible=p<.56;
    truck.visible=p<.762;

    const orbit=phase(.363,.557), pickup=phase(.552,.674);
    const tilt=.37+.6*open-.13*pull-.153*orbit+.055*arrival+1.23*dinner;
    const yaw=.36-.74*phase(0,.207)-.81*pull+1.73*orbit-.54*pickup-.34*phase(.81,1)-.59*Math.sin(dinner*PI);
    // Frame the same physical width on portrait and landscape screens.
    const aspect=camera.aspect;
    const fit=(h,w)=>Math.max(h*(mobile?1.35:1),w/aspect);
    const close=fit(3.45,2.96)+.27*Math.sin(PI*phase(0,.17))+open*fit(.89,.52);
    let radius=blend(close,fit(8.18,9.85),pull);
    radius=blend(radius,fit(10.8,10.72),orbit);
    radius=blend(radius,fit(9.4,5.47),arrival);
    radius=blend(radius,fit(4.54,3.89),dinner);
    focus.set(blend(-3.52,-1.93,pull)+1.93*orbit+distance,.105+.18*open+.16*pull,0);
    focus.x=blend(focus.x,18,arrival);
    focus.y=blend(focus.y,.62,arrival);
    focus.z=-4*arrival;
    focus.x=blend(focus.x,21.53,dinner);
    focus.y=blend(focus.y,-.1,dinner);
    focus.z=blend(focus.z,-2.59,dinner);
    eye.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt));
    camera.position.copy(focus).addScaledVector(eye,radius);
    camera.lookAt(focus);
    sky.position.copy(camera.position);
    key.intensity=2.05+.45*open+.6*dinner;
    edge.intensity=2.4+1.5*pull-1.4*arrival;
    const range=blend(1.55,5,pull)-2*dinner;
    key.shadow.camera.left=key.shadow.camera.bottom=-range;
    key.shadow.camera.right=key.shadow.camera.top=range;
    key.shadow.camera.updateProjectionMatrix();
    key.target.position.copy(focus);key.position.copy(focus).add(new T.Vector3(-3,6,4));
    renderer.render(scene,camera);
    return true;
  }
  return draw;
}
