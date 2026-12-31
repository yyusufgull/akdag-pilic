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
    xyz.push(...position.array);normals.push(...normal.array);
    const c=part.material.color;
    for(let i=0;i<position.count;i++)rgb.push(c.r,c.g,c.b);
    g.remove(part);geom.dispose();part.geometry.dispose();
  }
  const geom=new T.BufferGeometry();
  for(const [name,data] of [['position',xyz],['normal',normals],['color',rgb]])
    geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
  g.add(new T.Mesh(geom,enamel));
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
function crate(world,photos) {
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
    photos[i].repeat.set(.68,.41);
    photos[i].offset.set(.16,.065);
    const x=(i-1)*1.055;
    box(body,0xd9843d,x,.49,0,1.03,.34,2.09,.07);
    panel(body,photos[i],x,.662,0,.97,1.99,-PI/2);
  }
  for(let i=0;i<6;i++){
    const x=-1.4+i*.56;
    box(lid,iron,x,-.079,.245,.06,.006,.06);
    box(lid,iron,x,-.079,2.33,.06,.006,.06);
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
  bake(truck);
  for(const side of [-1,1]){
    const lamp=box(truck,0xffdb99,2.354,-.206,.69*side,.015,.1,.215);
    lamp.material=new T.MeshBasicMaterial({color:0xffe7bf});
    const glint=box(truck,0x344451,1.574,.65,side*.873,.646,.569,.01);
    glint.material=new T.MeshPhongMaterial({color:0x263b49,shininess:100});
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
  const photos=await Promise.all(['Dejb3GeNFBQ.jpg','DejbfiBtG-o.jpg','DejbB_CtPCa.jpg','magaza.png','roast-sm.webp'].map(async name=>{
    const tex=await loader.loadAsync('assets/'+name);tex.colorSpace=T.SRGBColorSpace;return tex;
  }));
  const env=await loader.loadAsync('assets/hills1728.webp');
  env.colorSpace=T.SRGBColorSpace;
  const sky=new T.Mesh(new T.SphereGeometry(43,40,24),new T.MeshBasicMaterial({map:env,side:T.BackSide,fog:false}));
  sky.rotation.y=-2.2;scene.add(sky);
  const reflection=env.clone();
  reflection.mapping=T.EquirectangularReflectionMapping;
  reflection.needsUpdate=true;
  const {body,lid}=crate(scene,photos);
  const {truck,wheels,doors}=van(scene);
  truck.children.forEach(mesh=>{
    if(mesh.material?.color?.getHex()===0x263b49){
      mesh.material.envMap=reflection;mesh.material.reflectivity=.68;
      mesh.material.combine=T.MixOperation;mesh.material.needsUpdate=true;
    }
  });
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
  bake(street);
  const shop=group(scene,18,0,-4);
  box(shop,0x2f3936,0,.607,-.15,3.02,3.82,.25,.04);
  panel(shop,photos[3],0,.62,.01,2.83,3.78);
  for(const side of [-1,1]){
    box(shop,brass,1.46*side,.615,.02,.035,3.81,.064);
    box(shop,0x353531,side*3.54,.338,-.33,4,3.28,.48);
    for(let i=0;i<12;i++)box(shop,0x655441,side*(1.66+i*.29),.279,-.06,.058,3.12,.06);
  }
  bake(shop);
  const table=dinnerTable(scene,photos[4]);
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
    renderer.render(scene,camera);
    return true;
  }
  return draw;
}
