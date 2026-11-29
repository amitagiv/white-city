// tiny local WebTorrent-style tracker (same message shapes as bittorrent-tracker's websocket server) for testing NET offline
const {WebSocketServer}=require('/opt/npm-tools/node_modules/ws');const port=+process.argv[2]||8765;
const sw=new Map();const wss=new WebSocketServer({port});let n=0;
wss.on('connection',ws=>{ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(m.action!=='announce')return;n++;
  let S=sw.get(m.info_hash);if(!S)sw.set(m.info_hash,S=new Map());S.set(m.peer_id,ws);ws.ids=(ws.ids||new Set()).add(m.info_hash+'|'+m.peer_id);
  if(m.answer&&m.to_peer_id){const t=S.get(m.to_peer_id);if(t&&t.readyState===1)t.send(JSON.stringify({action:'announce',info_hash:m.info_hash,peer_id:m.peer_id,answer:m.answer,offer_id:m.offer_id}));return}
  ws.send(JSON.stringify({action:'announce',info_hash:m.info_hash,interval:120,complete:S.size,incomplete:0}));
  if(m.offers){const others=[...S.entries()].filter(([id,s])=>id!==m.peer_id&&s.readyState===1).sort(()=>Math.random()-.5).slice(0,m.numwant||0);
    others.forEach(([id,s],i)=>{const o=m.offers[i];if(o)s.send(JSON.stringify({action:'announce',info_hash:m.info_hash,peer_id:m.peer_id,offer:o.offer,offer_id:o.offer_id}))})}});
 ws.on('close',()=>{for(const k of ws.ids||[]){const[h,id]=k.split('|');const S=sw.get(h);if(S&&S.get(id)===ws)S.delete(id)}})});
setInterval(()=>{},1e9);console.log('tracker on',port);
