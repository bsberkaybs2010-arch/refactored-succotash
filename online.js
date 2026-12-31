// Şehir haritası + çevrim içi oyun
let city=null,grid=new Map(),safe=null,spawn=null,ws=null,myId=0,online=false,keep=null,hidden_=[],results=[];
const others=new Map(),CELL=10,key=(x,z)=>Math.floor(x/CELL)+","+Math.floor(z/CELL);
const cell=k=>grid.get(k)||grid.set(k,{f:[],w:[]}).get(k);
async function loadCity(){if(city)return;
 const g=await new Promise((ok,no)=>new T.GLTFLoader().load("assets/maps/city.glb",ok,undefined,no)),root=g.scene;
 root.scale.setScalar(.022);root.updateMatrixWorld(true);
 const c=new T.Box3().setFromObject(root).getCenter(new T.Vector3());root.position.set(-c.x-25,0,-c.z);root.updateMatrixWorld(true);
 natural(root);
 root.traverse(n=>{if(!n.isMesh)return;n.castShadow=n.receiveShadow=true;n.material.side=T.DoubleSide;
  const p=n.geometry.attributes.position,I=n.geometry.index,N=I?I.count:p.count;
  for(let i=0;i<N;i+=3){const v=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(n.matrixWorld));
   const nr=new T.Triangle(...v).getNormal(new T.Vector3()),floor=Math.abs(nr.y)>.6;
   let item=v;
   if(!floor){const e=[[0,1],[1,2],[2,0]].map(([a,b])=>[v[a],v[b]]).sort((a,b)=>Math.hypot(b[0].x-b[1].x,b[0].z-b[1].z)-Math.hypot(a[0].x-a[1].x,a[0].z-a[1].z))[0];
    item={a:e[0],b:e[1],lo:Math.min(v[0].y,v[1].y,v[2].y),hi:Math.max(v[0].y,v[1].y,v[2].y)}}
   const xs=v.map(q=>q.x),zs=v.map(q=>q.z);
   for(let x=Math.floor(Math.min(...xs)/CELL);x<=Math.floor(Math.max(...xs)/CELL);x++)for(let z=Math.floor(Math.min(...zs)/CELL);z<=Math.floor(Math.max(...zs)/CELL);z++)cell(x+","+z)[floor?"f":"w"].push(item)}});
 city=new T.Group();city.add(root);pave(root);city.visible=false;scene.add(city);findSpawn()}
function floorAt(x,z,y){let best=null;for(const[a,b,c]of(grid.get(key(x,z))||{f:[]}).f){
 const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-6)continue;
 const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d,v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;
 const h=u*a.y+v*b.y+w*c.y;if(h<=y+1.2&&(best===null||h>best))best=h}return best}
// Aracı duvarlardan dışarı iter; çarpma hızını döndürür
function walls(c,r){let impact=0;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const g=grid.get(key(c.x+dx*CELL,c.z+dz*CELL));if(!g)continue;
 for(const s of g.w){if(s.lo>c.y+1.4||s.hi<c.y+.45)continue;const ex=s.b.x-s.a.x,ez=s.b.z-s.a.z,t=cl(((c.x-s.a.x)*ex+(c.z-s.a.z)*ez)/(ex*ex+ez*ez||1),0,1);
  const px=c.x-s.a.x-ex*t,pz=c.z-s.a.z-ez*t,d=Math.hypot(px,pz);if(d>=r||d<1e-4)continue;const nx=px/d,nz=pz/d,v=c.vx*nx+c.vz*nz;
  c.x+=nx*(r-d);c.z+=nz*(r-d);if(v<0){impact=Math.max(impact,-v);c.vx-=nx*v*1.3;c.vz-=nz*v*1.3}}}return impact}
function findSpawn(){let list=[];for(let x=-200;x<=150;x+=5)for(let z=-200;z<=200;z+=5){const y=floorAt(x,z,1);if(y===null||Math.abs(y)>1)continue;
 const c={x,z,y,vx:0,vz:0};walls(c,9);if(c.x==x&&c.z==z)list.push(c)}
 list.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));const s=list[0]||{x:0,z:0,y:0};
 let far=-1,h=0;for(let k=0;k<16;k++){const a=k*Math.PI/8;let d=0;while(d<150){const c={x:s.x+Math.sin(a)*d,z:s.z+Math.cos(a)*d,y:s.y,vx:0,vz:0},x=c.x;walls(c,3);if(c.x!=x||floorAt(x,c.z,s.y)===null)break;d+=3}if(d>far){far=d;h=a}}
 spawn={x:s.x,z:s.z,y:s.y,h}}
function toSpawn(c){const o=((myId%5)-2)*3;Object.assign(c,{x:spawn.x+Math.cos(spawn.h)*o,z:spawn.z-Math.sin(spawn.h)*o,y:spawn.y,h:spawn.h,vx:0,vz:0,idx:0});safe={...c};draw(c)}
const draw0=draw;draw=c=>{draw0(c);c.g.position.y=CITY?c.y||0:0};
const reset0=reset;reset=c=>{if(!CITY)return reset0(c);Object.assign(c,{x:safe.x,z:safe.z,y:safe.y,vx:0,vz:0});draw(c)};
const drive0=drive;drive=(c,dt,...a)=>{drive0(c,dt,...a);if(!CITY)return;
 const v=walls(c,1.5);if(v){hit(c,v)}const y=floorAt(c.x,c.z,c.y);
 if(y===null||y<-3){reset(c);return}c.y+=(y-c.y)*Math.min(1,dt*15);if(Math.abs(y-c.y)<.3&&(c.t=(c.t||0)+dt)>1){c.t=0;safe={x:c.x,z:c.z,y}}draw(c)};
const camera0=camera;camera=dt=>{camera0(dt);if(!CITY||view==1||view==2)return;
 // kamera binanın içine girmesin
 for(let i=0;i<8;i++){const p={x:cam.position.x,z:cam.position.z,y:me.y,vx:0,vz:0};walls(p,.6);if(p.x==cam.position.x&&p.z==cam.position.z)break;cam.position.x+=(me.x-cam.position.x)*.15;cam.position.z+=(me.z-cam.position.z)*.15}cam.lookAt(ct)};
function world(on){hidden_.forEach(o=>scene.add(o));hidden_=[];CITY=on;if(city)city.visible=on;if(!on)return;
 hidden_=scene.children.filter(o=>o.isMesh&&o!==sky);hidden_.forEach(o=>scene.remove(o))}
const start0=start;start=()=>{world(false);const city_=S.map=="city"&&S.mode=="free";if(city_&&!city){page(tl("Şehir yükleniyor…","Loading city…"));loadCity().then(start,()=>{S.map="track";main()});return}start0();
 if(online){ai.forEach(c=>scene.remove(c.g));ai=[];traffic.forEach(c=>c.g.visible=false)}
 if(city_){world(true);traffic.forEach(c=>c.g.visible=false);toSpawn(me);cp.set(me.x,me.y+5,me.z)}};
const hud0=hud;hud=()=>{hud0();if(online)$("info").textContent+=tl(`\nÇevrim içi: ${others.size+1} oyuncu`,`\nOnline: ${others.size+1} players`);
 const m=CITY?(x,z)=>[90+(x+25)*.17,90+z*.15]:(x,z)=>[90-(x-160)*.2,90+z*.2];
 if(CITY){mc.clearRect(0,0,180,180);mc.fillStyle="#ff5a1f";mc.beginPath();mc.arc(...m(me.x,me.z),6,0,7);mc.fill()}
 mc.fillStyle="#7dff8a";for(const o of others.values())if(o.c){mc.beginPath();mc.arc(...m(o.c.x,o.c.z),4,0,7);mc.fill()}};
const update0=update;update=dt=>{update0(dt);if(online&&me)for(const o of others.values())if(o.c&&o.c.g.visible)bump(me,o.c,true)};
// --- ağ ---
const send=m=>ws&&ws.readyState==1&&ws.send(JSON.stringify(m));
async function makeRemote(o,s){o.busy=true;let type=s.car|0;
 if(s.ext){const a=S.car,b=S.ext;await pickCar(s.ext);type=S.car;S.car=a;S.ext=b;save()}
 const c=makeCar(COL[s.col%6]||COL[0],CARS[type]?type:0);
 const t=document.createElement("canvas");t.width=256;t.height=64;const x=t.getContext("2d");x.font="bold 34px sans-serif";x.textAlign="center";x.lineWidth=6;x.strokeText(o.name,128,44);x.fillStyle="#fff";x.fillText(o.name,128,44);
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(t)}));tag.position.y=2.8;tag.scale.set(5,1.25,1);c.g.add(tag);
 if(o.gone){scene.remove(c.g);return}Object.assign(c,{x:s.x,z:s.z,y:s.y,h:s.h});o.c=c}
function drop(id){const o=others.get(id);if(!o)return;o.gone=true;o.c&&scene.remove(o.c.g);others.delete(id)}
function leave(){online=false;const w=ws;ws=null;w&&w.close();[...others.keys()].forEach(drop);if(keep){Object.assign(S,keep);keep=null;save()}}
function join(name,room,note){note.textContent=tl("Bağlanıyor…","Connecting…");roomName=room;leave();
 const w=ws=new WebSocket(/onrender\.com$|^localhost$/.test(location.hostname)?(location.protocol=="https:"?"wss://":"ws://")+location.host:"wss://refactored-succotash-cd3f.onrender.com");
 w.onopen=()=>send({t:"join",name,room});
 w.onerror=()=>note.textContent=tl("Sunucuya bağlanılamadı. Oyunu server.js üzerinden aç.","Could not reach the server.");
 w.onclose=()=>{if(ws===w){leave();main();$("menu").insertAdjacentHTML("beforeend",tl("<p>Sunucu bağlantısı koptu.</p>","<p>Connection lost.</p>"))}};
 w.onmessage=async e=>{const m=JSON.parse(e.data);
  if(m.t=="joined"){myId=m.id;keep={mode:S.mode};S.mode="free";if(S.map=="city")await loadCity();online=true;start()}
  else if(m.t=="full")note.textContent=tl("Oda dolu, başka bir oda adı yaz.","Room is full, try another name.");
  else if(m.t=="s"){let o=others.get(m.id);if(!o)others.set(m.id,o={name:m.name});o.s=m.s;if(!o.c&&!o.busy)makeRemote(o,m.s)}
  else if(m.t=="left")drop(m.id);
  else if(m.t=="race"){results=[];S.mode="circuit";S.laps=m.laps;start();const k=m.order.indexOf(myId);place(me,N-2-Math.floor(k/2)*3,k%2?4:-4);me.dist=-2-Math.floor(k/2)*3}
  else if(m.t=="result"){results.push(m);const el=$("results");el&&show(el)}}}
const show=el=>{el.textContent="";results.forEach(r=>{const li=document.createElement("li");li.textContent=`${r.name}  ${fmt(r.time)}`;el.append(li)})};
setInterval(()=>{if(online&&me&&run)send({t:"s",s:{x:+me.x.toFixed(2),y:+(CITY?me.y:0).toFixed(2),z:+me.z.toFixed(2),h:+me.h.toFixed(3),car:S.car,ext:S.car>3?S.ext:"",col:S.col,map:mapNow()}})},66);
(function smooth(){requestAnimationFrame(smooth);for(const o of others.values()){const c=o.c,s=o.s;if(!c)continue;
 c.g.visible=run&&s.map==mapNow();const k=Math.hypot(s.x-c.x,s.z-c.z)>25?1:.2,dh=Math.atan2(Math.sin(s.h-c.h),Math.cos(s.h-c.h));
 c.vx=(s.x-c.x)*3;c.vz=(s.z-c.z)*3;c.x+=(s.x-c.x)*k;c.z+=(s.z-c.z)*k;c.y=s.y;c.h+=dh*k;c.g.position.set(c.x,s.y,c.z);c.g.rotation.y=c.h}})();
const finish0=finish;finish=()=>{if(!online)return finish0();over=true;send({t:"result",time:clock});const m=$("menu");page(tl("Yarış bitti","Race finished"));m.insertAdjacentHTML("beforeend",'<ol id="results"></ol>');show($("results"));btn(tl("Serbest sürüşe dön","Back to free drive"),()=>{S.mode="free";start()},true);btn(tl("Ana menü","Main menu"),main)};
const pause0=pauseMenu;pauseMenu=()=>{pause0();if(online&&(!S.map||S.map=="track"))btn(tl("Odadaki herkesle yarış başlat (2 tur)","Start a race for the room (2 laps)"),()=>send({t:"race"}))};
const main0=main;main=()=>{leave();world(false);main0();const m=$("menu");
 head(tl("Harita","Map"));for(const[v,l]of[["track",tl("Pist","Track")],["city",tl("Şehir (yalnız serbest sürüş)","City (free drive only)")],["endless",tl("Sonsuz yol","Endless road")]])btn(l,async()=>{S.map=v;save();if(v=="endless")S.mode="free";if(v=="city"){S.mode="free";page(tl("Şehir yükleniyor…","Loading city…"));try{await loadCity()}catch(e){S.map="track"}}main()},(S.map||"track")==v);
 head(tl("Çevrim içi oyna","Play online"));const n=document.createElement("input"),r=document.createElement("input"),note=document.createElement("p");
 n.placeholder=tl("Takma adın","Nickname");n.maxLength=16;n.value=S.nick||"";r.placeholder=tl("Oda adı","Room name");r.maxLength=24;r.value="herkes";m.append(n,r);
 btn(tl("Odaya katıl","Join room"),()=>{S.nick=n.value.trim()||tl("Sürücü","Driver");save();join(S.nick,r.value.trim()||"herkes",note)},true);m.append(note);
 m.insertAdjacentHTML("beforeend","<p><small>City model: City map(not a scan), Pasha, CC BY 4.0</small></p>")};
// Şehir grafikleri: prosedürel gürültü, normal, pürüzlülük ve ortam gölgelemesi (AO)
function pave(root){const land=[],water=[],v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],box=new T.Box3().setFromObject(root);
 // zemin üçgenlerini modelden ayır
 root.traverse(n=>{if(!n.isMesh)return;const g=n.geometry.index?n.geometry.toNonIndexed():n.geometry,p=g.attributes.position,keep=[];
  for(let i=0;i<p.count;i+=3){v.forEach((q,j)=>q.fromBufferAttribute(p,i+j).applyMatrix4(n.matrixWorld));const ys=v.map(q=>q.y),lo=Math.min(...ys),hi=Math.max(...ys),
    flat=Math.abs(new T.Triangle(...v).getNormal(new T.Vector3()).y)>.8;
   if(flat&&hi<.7){const list=hi<-2?water:land;v.forEach(q=>list.push(q.x,q.y,q.z))}else keep.push(i,i+1,i+2)}
  const out=new T.BufferGeometry();for(const[k,a]of Object.entries(g.attributes)){const d=[];for(const i of keep)for(let j=0;j<a.itemSize;j++)d.push([a.getX(i),a.getY(i),a.getZ(i),a.itemSize>3?a.getW(i):0][j]);out.setAttribute(k,new T.Float32BufferAttribute(d,a.itemSize))}
  n.geometry=out;dress(n.material)});
 const W=box.max.x-box.min.x,D=box.max.z-box.min.z,PX=2048,k=PX/Math.max(W,D),X=x=>(x-box.min.x)*k,Z=z=>(z-box.min.z)*k;
 // bina diplerine kaldırım ve temas gölgesi çiz
 const walls_=[...new Set([...grid.values()].flatMap(c=>c.w))].filter(w=>w.hi>2&&w.lo<1.5);
 const paint=(base,layers)=>{const c=document.createElement("canvas");c.width=c.height=PX;const x=c.getContext("2d");x.fillStyle=base;x.fillRect(0,0,PX,PX);x.lineCap="round";
  for(const[col,m]of layers){x.strokeStyle=col;x.lineWidth=m*k;x.beginPath();for(const w of walls_){x.moveTo(X(w.a.x),Z(w.a.z));x.lineTo(X(w.b.x),Z(w.b.z))}x.stroke()}
  const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t};
 const color=paint("#101114",[["#2a2825",9],["#3d3933",7.4],["#46423b",5]]),ao=paint("#fff",[["#d8d8d8",6],["#aaa",3],["#6c6c6c",1.2]]);
 const surface=(list,mat,tile,y)=>{const g=new T.BufferGeometry(),uv=[],uv2=[];for(let i=0;i<list.length;i+=3){uv.push(list[i]/tile,list[i+2]/tile);uv2.push(X(list[i])/PX,Z(list[i+2])/PX)}
  g.setAttribute("position",new T.Float32BufferAttribute(list,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("uv2",new T.Float32BufferAttribute(uv2,2));g.computeVertexNormals();
  const m=new T.Mesh(g,mat);m.position.y=y;m.receiveShadow=true;city.add(m)};
 const grain=pixels((u,w)=>{const a=.72+.5*fbm(u,w)*.6+.25*vn(u,w,128);return[a,a,a]},1,1),
  rough=pixels((u,w)=>{const a=cl(.55+fbm(u,w)*.55,.6,1);return[a,a,a]},1,1),nm=bumps(.55,1);
 for(const t of[grain,rough,nm]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
 const road=new T.MeshStandardMaterial({map:grain,normalMap:nm,roughnessMap:rough,roughness:1,metalness:0,aoMap:ao,aoMapIntensity:1,envMapIntensity:.2,side:T.DoubleSide});
 road.onBeforeCompile=sh=>{sh.uniforms.cityColor={value:color};sh.fragmentShader="uniform sampler2D cityColor;\n"+sh.fragmentShader.replace("#include <map_fragment>",
  "#include <map_fragment>\n diffuseColor.rgb*=texture2D(cityColor,vUv2).rgb*(.4+.6*texture2D(aoMap,vUv2).r)*(.85+.3*texture2D(map,vUv*.07).r);")};
 surface(land,road,6,.01);
 surface(water,new T.MeshStandardMaterial({color:0x1d3a44,roughness:.12,metalness:.3,normalMap:nm,side:T.DoubleSide}),18,0)}
const dressed=new Set();let wallNormal=null;
function dress(m){if(dressed.has(m))return;dressed.add(m);if(!wallNormal){wallNormal=bumps(.12,1);wallNormal.wrapS=wallNormal.wrapT=T.RepeatWrapping}
 m.roughness=.85;m.metalness=0;m.envMapIntensity=.3;if(m.map){m.map.anisotropy=8;if(!m.normalMap)m.normalMap=wallNormal}
 // duvar diplerinde AO ve gürültülü yüzey tonu
 m.onBeforeCompile=sh=>{sh.vertexShader="varying vec3 wp;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n wp=(modelMatrix*vec4(transformed,1.)).xyz;");
  sh.fragmentShader="varying vec3 wp;\n"+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n float gr=fract(sin(dot(floor(wp*7.),vec3(12.9,78.2,37.7)))*43758.5);diffuseColor.rgb*=mix(.45,1.,smoothstep(0.,5.,wp.y))*(.93+.14*gr);")};m.needsUpdate=true}
// --- Sonsuz yol: parçalar rastgele üretilir; aynı odadakiler aynı yolu görür ---
let END=false,roomName="",seed=1,pts=[],road=null,endMat=null;const chunks=new Map(),HALF=11,STEPL=8,LEN=32;
const mapNow=()=>END?"endless":CITY?"city":"track";
const rng=n=>{let a=(seed^Math.imul(n+7,2654435761))>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function grow(n){while(pts.length<=(n+1)*LEN){const i=pts.length,p=pts[i-1];if(!p){pts.push({x:0,z:0,h:0,c:0});continue}
 const r=rng(Math.floor(i/14)+9000),c=(r()<.3?0:(r()-.5)*.09)-p.h*.012,h=cl(p.h+c,-1.2,1.2);pts.push({x:p.x+Math.sin(h)*STEPL,z:p.z+Math.cos(h)*STEPL,h,c})}}
// bölge: zemin rengi ve nesne türü; art arda aynı bölge gelmez
const ZONES=[[0x24262b,"city"],[0x2f4a24,"forest"],[0xa8824e,"desert"],[0xcfd8e0,"snow"],[0x55504a,"rock"],[0x4c6b2c,"meadow"]];
const zone=k=>{const g=Math.floor(k/3);let z=0;for(let i=0;i<=g;i++)z=(z+1+Math.floor(rng(i+500)()*5))%6;return ZONES[z]};
const G={},geo=(k,f)=>G[k]||(G[k]=f());
const MATS={},mat=c=>MATS[c]||(MATS[c]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear().lerp(new T.Color(c),.35),roughness:.9,side:T.DoubleSide}));
function strip(k,a,b,y,m){const p=[],uv=[],ix=[];for(let j=0;j<=LEN;j++){const q=pts[k*LEN+j],nx=Math.cos(q.h),nz=-Math.sin(q.h);p.push(q.x+nx*a,y,q.z+nz*a,q.x+nx*b,y,q.z+nz*b);uv.push(0,j/2,1,j/2);
  if(j<LEN){const i=j*2;ix.push(i,i+1,i+2,i+1,i+3,i+2)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;o.userData.own=1;return o}
function prop(grp,type,r,x,z){const add=(g,c,sx,sy,sz,y)=>{const o=new T.Mesh(g,mat(c));o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.rotation.y=r()*6.3;o.castShadow=o.receiveShadow=true;grp.add(o)},
 pick=a=>a[Math.floor(r()*a.length)],box=geo("b",()=>new T.BoxGeometry(1,1,1)),cone=geo("c",()=>new T.ConeGeometry(1,1,7)),cyl=geo("y",()=>new T.CylinderGeometry(1,1,1,7)),ball=geo("s",()=>new T.IcosahedronGeometry(1,0)),s=.6+r();
 if(type=="city"){const h=8+r()*34,w=7+r()*7,c=pick([0x8a5a44,0x9a8f7d,0x4d5b6e,0xb0754f,0x6d6a72,0x7c4a4a,0x5f7a70]);add(box,c,w,h,w,h/2);add(box,0x2b2d33,w*.7,1+r()*3,w*.7,h+1);for(let f=3;f<h-2;f+=4)add(box,pick([0xffd98a,0x8fb4d9,0x20242c]),w+.15,1.3,w+.15,f)}
 else if(type=="forest"||type=="snow"){add(cyl,0x5b3d28,.35*s,3*s,.35*s,1.5*s);add(cone,type=="snow"?pick([0xe8eef2,0x9fb8a8]):pick([0x1f5a2a,0x2f6b2c,0x3d7a35]),2.4*s,6*s,2.4*s,5*s)}
 else if(type=="desert"){if(r()<.5){add(cyl,0x3f7a3a,.45*s,5*s,.45*s,2.5*s);const h=(2+r())*s,d=r()<.5?-1:1,arm=(w,h2,dx,y)=>{add(box,0x3f7a3a,w,h2,.5*s,y);const o=grp.children[grp.children.length-1];o.position.x+=dx;o.rotation.y=0};arm(1.4*s,.5*s,d*.9*s,h);arm(.55*s,1.8*s,d*1.6*s,h+.9*s)}else add(ball,pick([0xb06a3c,0xc48a55]),2*s,1.4*s,2*s,s)}
 else if(type=="rock"){const h=2+r()*r()*22;add(cone,pick([0x6b625a,0x7d7268,0x57514c]),h*.7,h,h*.7,h/2)}
 else{if(r()<.3){add(box,pick([0xd9c7a5,0xa34a3a,0xe8e2d0]),6,4,5,2);add(cone,0x6b2f28,5,3,5,5.5)}else{add(cyl,0x5b3d28,.3*s,3*s,.3*s,1.5*s);add(ball,pick([0x4f8a2e,0x6b9a30,0xc77b2a]),2.2*s,2.4*s,2.2*s,4*s)}}}
function build(k){grow(k+1);const g=new T.Group(),r=rng(k),[col,type]=zone(k);
 g.add(strip(k,-90,90,-.06,mat(col)),strip(k,-HALF,HALF,.02,endMat),strip(k,-HALF-.6,-HALF,.35,mat(0xc9c4ba)),strip(k,HALF,HALF+.6,.35,mat(0xc9c4ba)));
 for(let j=1;j<LEN;j+=type=="city"?3:2)for(const side of[-1,1]){const q=pts[k*LEN+j],d=side*(HALF+(type=="city"?10:5)+r()*(type=="city"?5:28));prop(g,type,r,q.x+Math.cos(q.h)*d,q.z-Math.sin(q.h)*d)}
 road.add(g);chunks.set(k,g)}
const drop_=k=>{const g=chunks.get(k);road.remove(g);g.children.forEach(o=>o.userData.own&&o.geometry.dispose());chunks.delete(k)};
function nearest(c){let i=c.idx||0;const d=j=>(pts[j].x-c.x)**2+(pts[j].z-c.z)**2;grow(Math.floor(i/LEN)+1);while(i+1<pts.length&&d(i+1)<d(i))i++;while(i>0&&d(i-1)<d(i))i--;return c.idx=i}
function stream(c){const k=Math.floor(nearest(c)/LEN);for(const n of[...chunks.keys()])if(n<k-2||n>k+5)drop_(n);for(let n=Math.max(0,k-2);n<=k+5;n++)if(!chunks.has(n)){build(n);if(n>k+1)break}}
function initRoad(){if(!endMat){const t=tex(256,256,g=>{noise(g,256,256,"#111215",5000);g.fillStyle="#ddd";g.fillRect(8,0,4,256);g.fillRect(244,0,4,256);g.fillStyle="#ffc62e";g.fillRect(126,0,5,130)});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
  const n=bumps(.5,1);n.wrapS=n.wrapT=T.RepeatWrapping;endMat=new T.MeshStandardMaterial({map:t,normalMap:n,roughness:.85,side:T.DoubleSide})}
 if(road){[...chunks.keys()].forEach(drop_);scene.remove(road)}road=new T.Group();scene.add(road);pts=[];
 seed=online?[...roomName].reduce((a,ch)=>Math.imul(a,31)+ch.charCodeAt(0)|0,7):Math.random()*1e9|0;for(let n=0;n<4;n++)build(n)}
function toRoad(c,i){const q=pts[i],o=((myId%5)-2)*3;Object.assign(c,{x:q.x+Math.cos(q.h)*o,z:q.z-Math.sin(q.h)*o,h:q.h,y:0,vx:0,vz:0,idx:i});draw(c)}
const startE=start;start=()=>{END=false;if(road)road.visible=false;startE();if(S.map!="endless"||S.mode!="free")return;
 world(true);if(city)city.visible=false;traffic.forEach(c=>c.g.visible=false);initRoad();END=true;toRoad(me,3);cp.set(me.x,5,me.z-9)};
const driveE=drive;drive=(c,dt,...a)=>{if(!END)return driveE(c,dt,...a);const i=c.idx;drive0(c,dt,...a);c.idx=i;stream(c);
 const q=pts[c.idx],nx=Math.cos(q.h),nz=-Math.sin(q.h),off=(c.x-q.x)*nx+(c.z-q.z)*nz,lim=HALF-1.3;
 if(Math.abs(off)>lim){const s=Math.sign(off),v=(c.vx*nx+c.vz*nz)*s;c.x-=nx*(off-s*lim);c.z-=nz*(off-s*lim);if(v>0){hit(c,v);c.vx-=nx*s*v*1.2;c.vz-=nz*s*v*1.2}}c.y=0;draw(c)};
const cameraE=camera;camera=dt=>{if(!END)return cameraE(dt);CITY=false;const i=me.idx;camera0(dt);me.idx=i;CITY=true};
const resetE=reset;reset=c=>END?toRoad(c,nearest(c)):resetE(c);
const mainE=main;main=()=>{END=false;if(road)road.visible=false;mainE()};
const hudE=hud;hud=()=>{hudE();if(!END)return;mc.clearRect(0,0,180,180);mc.strokeStyle="#fff";mc.lineWidth=4;mc.beginPath();
 const m=p=>[90-(p.x-me.x)*.22,130+(p.z-me.z)*-.22];for(let i=Math.max(0,me.idx-20);i<Math.min(pts.length,me.idx+70);i++)mc.lineTo(...m(pts[i]));mc.stroke();
 mc.fillStyle="#ff5a1f";mc.beginPath();mc.arc(90,130,6,0,7);mc.fill();$("info").textContent+=`\n${(me.idx*STEPL/1000).toFixed(1)} km`};
