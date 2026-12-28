const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const server = http.createServer((req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname;
  const file = pathname === '/' ? '/index.html' : pathname;
  const full = path.join(ROOT, path.normalize(file).replace(/^([.][.][/\\])+/, ''));
  if (!full.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(full,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found')}
    const ext=path.extname(full);
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);
  });
});
const wss = new WebSocket.Server({server,maxPayload:4096});
const players = new Map();
function sendAll(data){const text=JSON.stringify(data);for(const client of wss.clients)if(client.readyState===WebSocket.OPEN)client.send(text)}
wss.on('connection',socket=>{
  const id=Math.random().toString(36).slice(2,10);
  const p={id,name:'Driver-'+id.slice(0,4),x:0,z:0,ry:0,car:'coupe'};
  players.set(id,p);
  socket.on('message',raw=>{
    let msg;try{msg=JSON.parse(raw.toString())}catch{return}
    if(msg.type==='hello'){p.name=String(msg.name||p.name).slice(0,18)}
    if(msg.type==='move'){
      p.x=Math.max(-105,Math.min(105,Number(msg.x)||0));
      p.z=Math.max(-105,Math.min(105,Number(msg.z)||0));
      p.ry=Number(msg.ry)||0;
      p.car=/^(coupe|sedan|hatch|rally|muscle|drift|taxi|suv|classic|gt|electric|hyper)$/.test(msg.car)?msg.car:'coupe';
    }
    if(msg.type==='chat'&&typeof msg.text==='string'){
      const text=msg.text.replace(/[<>]/g,'').trim().slice(0,100);
      if(text)sendAll({type:'chat',name:p.name,text});
    }
  });
  socket.on('close',()=>players.delete(id));
  socket.on('error',()=>players.delete(id));
});
setInterval(()=>sendAll({type:'state',players:[...players.values()]}),100);
server.listen(PORT,()=>console.log('STREET DRIVE 3D server listening on '+PORT));
