const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const TYPES={".html":"text/html; charset=utf-8",".js":"text/javascript",".json":"application/json",".glb":"model/gltf-binary",".wav":"audio/wav",".txt":"text/plain; charset=utf-8"};
const server=http.createServer((q,s)=>{let p;try{p=decodeURIComponent(q.url.split("?")[0])}catch{p=""}
 if(p=="/")p="/index.html";
 // yalnız oyun dosyaları dışarıya açık
 if(!/^\/(index\.html|online\.js|ads\.js|assets\/[\w\-./]+)$/.test(p)||p.includes("..")){s.writeHead(404);return s.end()}
 const f=path.join(__dirname,p);fs.stat(f,(e,st)=>{if(e||!st.isFile()){s.writeHead(404);return s.end()}
  s.writeHead(200,{"Content-Type":TYPES[path.extname(f)]||"application/octet-stream","Content-Length":st.size,"Cache-Control":p.startsWith("/assets/")&&!p.endsWith(".json")?"max-age=86400":"no-cache"});fs.createReadStream(f).pipe(s)})});
const rooms=new Map();let next=1;
const wss=new WebSocketServer({server,maxPayload:1024});
const cast=(room,m,skip)=>{const d=JSON.stringify(m);for(const c of rooms.get(room)||[])if(c!==skip&&c.readyState==1)c.send(d)};
const num=v=>Number.isFinite(v)?v:0;
wss.on("connection",ws=>{ws.id=next++;ws.n=0;ws.on("error",()=>{});
 ws.on("message",d=>{if(++ws.n>60)return;let m;try{m=JSON.parse(d)}catch{return}if(!m)return;
  if(m.t=="join"&&!ws.room){const room=String(m.room).slice(0,24),set=rooms.get(room)||new Set();if(set.size>=12)return ws.send('{"t":"full"}');
   ws.room=room;ws.name=String(m.name).slice(0,16);set.add(ws);rooms.set(room,set);ws.send(JSON.stringify({t:"joined",id:ws.id}))}
  else if(!ws.room)return;
  else if(m.t=="s"&&m.s){const s=m.s;cast(ws.room,{t:"s",id:ws.id,name:ws.name,s:{x:num(s.x),y:num(s.y),z:num(s.z),h:num(s.h),car:num(s.car),col:num(s.col),ext:/^(1\d\d|M0\d)$/.test(s.ext)?s.ext:"",map:["city","endless"].includes(s.map)?s.map:"track"}},ws)}
  else if(m.t=="race")cast(ws.room,{t:"race",laps:2,order:[...rooms.get(ws.room)].map(c=>c.id)});
  else if(m.t=="result")cast(ws.room,{t:"result",name:ws.name,time:num(m.time)})});
 ws.on("close",()=>{const set=rooms.get(ws.room);if(!set)return;set.delete(ws);cast(ws.room,{t:"left",id:ws.id});if(!set.size)rooms.delete(ws.room)})});
setInterval(()=>wss.clients.forEach(c=>c.n=0),1000);
server.listen(process.env.PORT||8000,()=>console.log("Apex Streets: http://localhost:"+(process.env.PORT||8000)));
