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
 city=root;city.visible=false;scene.add(city);findSpawn()}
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
function join(name,room,note){note.textContent=tl("Bağlanıyor…","Connecting…");leave();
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
setInterval(()=>{if(online&&me&&run)send({t:"s",s:{x:+me.x.toFixed(2),y:+(CITY?me.y:0).toFixed(2),z:+me.z.toFixed(2),h:+me.h.toFixed(3),car:S.car,ext:S.car>3?S.ext:"",col:S.col,map:CITY?"city":"track"}})},66);
(function smooth(){requestAnimationFrame(smooth);for(const o of others.values()){const c=o.c,s=o.s;if(!c)continue;
 c.g.visible=run&&(s.map=="city")==CITY;const k=Math.hypot(s.x-c.x,s.z-c.z)>25?1:.2,dh=Math.atan2(Math.sin(s.h-c.h),Math.cos(s.h-c.h));
 c.vx=(s.x-c.x)*3;c.vz=(s.z-c.z)*3;c.x+=(s.x-c.x)*k;c.z+=(s.z-c.z)*k;c.y=s.y;c.h+=dh*k;c.g.position.set(c.x,s.y,c.z);c.g.rotation.y=c.h}})();
const finish0=finish;finish=()=>{if(!online)return finish0();over=true;send({t:"result",time:clock});const m=$("menu");page(tl("Yarış bitti","Race finished"));m.insertAdjacentHTML("beforeend",'<ol id="results"></ol>');show($("results"));btn(tl("Serbest sürüşe dön","Back to free drive"),()=>{S.mode="free";start()},true);btn(tl("Ana menü","Main menu"),main)};
const pause0=pauseMenu;pauseMenu=()=>{pause0();if(online&&S.map!="city")btn(tl("Odadaki herkesle yarış başlat (2 tur)","Start a race for the room (2 laps)"),()=>send({t:"race"}))};
const main0=main;main=()=>{leave();world(false);main0();const m=$("menu");
 head(tl("Harita","Map"));for(const[v,l]of[["track",tl("Pist","Track")],["city",tl("Şehir (yalnız serbest sürüş)","City (free drive only)")]])btn(l,async()=>{S.map=v;save();if(v=="city"){S.mode="free";page(tl("Şehir yükleniyor…","Loading city…"));try{await loadCity()}catch(e){S.map="track"}}main()},(S.map||"track")==v);
 head(tl("Çevrim içi oyna","Play online"));const n=document.createElement("input"),r=document.createElement("input"),note=document.createElement("p");
 n.placeholder=tl("Takma adın","Nickname");n.maxLength=16;n.value=S.nick||"";r.placeholder=tl("Oda adı","Room name");r.maxLength=24;r.value="herkes";m.append(n,r);
 btn(tl("Odaya katıl","Join room"),()=>{S.nick=n.value.trim()||tl("Sürücü","Driver");save();join(S.nick,r.value.trim()||"herkes",note)},true);m.append(note);
 m.insertAdjacentHTML("beforeend","<p><small>City model: City map(not a scan), Pasha, CC BY 4.0</small></p>")};
