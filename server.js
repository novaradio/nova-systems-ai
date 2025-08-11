const http=require('http'), https=require('https'), fs=require('fs'), path=require('path'), url=require('url');
const RSSParser=require('rss-parser'); const rssParser=new RSSParser();
const { TwitterApi } = require('twitter-api-v2'); const FormData = require('form-data');

const PORT=process.env.PORT?Number(process.env.PORT):5173, HOST='0.0.0.0';
const API_BASE=process.env.API_BASE || 'http://localhost:8001';
const OPENAI_KEY=process.env.OPENAI_API_KEY || ''; const OPENAI_MODEL=process.env.OPENAI_MODEL || 'gpt-4o-mini';
const DISPATCH_ENABLE = /^true$/i.test(String(process.env.DISPATCH_ENABLE||'true'));

const dist=path.resolve('dist'), pub=path.resolve('public'); const root=fs.existsSync(dist)?dist:pub;
const m={".html":"text/html",".js":"application/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".map":"application/json",".txt":"text/plain"};

function readBody(req){return new Promise((ok,ko)=>{let b='';req.on('data',d=>b+=d);req.on('end',()=>ok(b));req.on('error',ko)});}
function proxyAPI(req,res){ try{ const t=new URL(API_BASE), S=t.protocol==='https:'; const o={hostname:t.hostname,port:t.port||(S?443:80),path:req.url,method:req.method,headers:req.headers};
  const h=(S?https:http).request(o,(pr)=>{res.writeHead(pr.statusCode||502,pr.headers);pr.pipe(res)}); h.on('error',()=>{res.writeHead(502,{"Content-Type":"application/json"});res.end(JSON.stringify({error:"API unreachable"}))}); req.pipe(h);
}catch{res.writeHead(500).end()}}
function callOpenAI(messages, cb){ if(!OPENAI_KEY) return cb(null,JSON.stringify({demo:true,choices:[{message:{content:"(Demo IA) Falta OPENAI_API_KEY"}}]}),200);
  const data=JSON.stringify({model:OPENAI_MODEL,messages,temperature:0.2});
  const opts={hostname:'api.openai.com',port:443,path:'/v1/chat/completions',method:'POST',
    headers:{'Authorization':`Bearer ${OPENAI_KEY}`,'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}};
  const r=https.request(opts,(pr)=>{let body='';pr.on('data',c=>body+=c);pr.on('end',()=>cb(null,body,pr.statusCode))}); r.on('error',(e)=>cb(e)); r.write(data); r.end(); }

let RSS_CACHE={ts:0, items:[]}, FEEDS={feeds:[], keywords:{}};
try{ FEEDS=JSON.parse(fs.readFileSync(path.resolve('feeds.json'),'utf-8')) }catch{}

async function loadFeeds(){ const urls=FEEDS.feeds||[]; const all=[]; for(const u of urls){ try{ const r=await rssParser.parseURL(u); (r.items||[]).forEach(it=>all.push({title:it.title||'',link:it.link||'',isoDate:it.isoDate||it.pubDate||'',contentSnippet:it.contentSnippet||it.content||'',source:(r.title||u).slice(0,120)})); }catch{} } return {items:all, keywords:FEEDS.keywords||{}}}
async function getRSS(req,res){ try{ const now=Date.now(); if(now-RSS_CACHE.ts<5*60*1000 && RSS_CACHE.items.length){res.writeHead(200,{"Content-Type":"application/json"});return res.end(JSON.stringify(RSS_CACHE.items))}
  const {items,keywords}=await loadFeeds(); const out=[]; for(const it of items){ const txt=(it.title+" "+it.contentSnippet).toLowerCase(); const tags=[]; let fx=null; for(const k in keywords){ const arr=keywords[k]||[]; if(arr.some(w=>txt.includes(String(w).toLowerCase()))){fx=k; tags.push(...arr)}} out.push({ id:fx||'fx-000', tema:fx==='fx-001'?'Ficha Limpia':fx==='fx-002'?'Aduana Paralela':fx==='fx-003'?'Ajuste sin fin':'Otra narrativa', tipo:'narrativa_opositora', fuerza:Math.min(99,Math.max(20,Math.round((it.title||'').length%100))), tendencia:['+3','+5','+7','-2'][Math.floor(Math.random()*4)], tags:Array.from(new Set(tags)).slice(0,4), ts:new Date(it.isoDate||Date.now()).getTime(), fuente:it.source, link:it.link, title:it.title }) }
  RSS_CACHE={ts:Date.now(),items:out}; res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify(out));
}catch(ex){ res.writeHead(500,{"Content-Type":"application/json"}); res.end(JSON.stringify({error:String(ex)}))}}

let DB={polls:[], sentiment:[]}; const DBF=path.resolve('data.json'); try{ DB=JSON.parse(fs.readFileSync(DBF,'utf-8')) }catch{}; function saveDB(){ try{ fs.writeFileSync(DBF, JSON.stringify(DB)) }catch{} }

const RATE = { "/bot": {limit:30, win:60_000}, "/narrativas/rss": {limit:180, win:60_000}, "/dispatch": {limit:60, win:60_000} };
const HITS = new Map();
function limited(path, ip){ const key=path+"|"+ip; const now=Date.now(); let b=HITS.get(key)||{count:0,ts:now}; if(now-b.ts>(RATE[path]?.win||60_000)) b={count:0,ts:now}; b.count++; HITS.set(key,b); return b.count>(RATE[path]?.limit||999999); }
function logDispatch(line){ try{ fs.appendFileSync(path.resolve('dispatch.log'), new Date().toISOString()+" "+line+"\n"); }catch{} }
function health(req,res){ res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify({ok:true,time:Date.now()})); }
function ready(req,res){ res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify({ready:true,time:Date.now()})); }

async function sendFacebook(text, imageUrl){
  const PAGE_ID = process.env.FB_PAGE_ID||''; const TOKEN = process.env.FB_PAGE_TOKEN||'';
  if(!PAGE_ID||!TOKEN) return {ok:false, reason:'FB creds faltantes'};
  const url = new URL(`https://graph.facebook.com/${PAGE_ID}/feed`);
  url.searchParams.set('message', text); url.searchParams.set('access_token', TOKEN);
  if(imageUrl) url.searchParams.set('link', imageUrl);
  const r = await fetch(url, {method:'POST'}); const j=await r.json().catch(()=>({})); return {ok:!!j.id, raw:j};
}
async function sendInstagram(text, imageUrl){
  const IG_USER_ID = process.env.IG_USER_ID||''; const TOKEN = process.env.IG_PAGE_TOKEN||process.env.FB_PAGE_TOKEN||'';
  if(!IG_USER_ID||!TOKEN) return {ok:false, reason:'IG creds faltantes'}; if(!imageUrl) return {ok:false, reason:'IG requiere imageUrl'};
  let r = await fetch(`https://graph.facebook.com/${IG_USER_ID}/media?image_url=${encodeURIComponent(imageUrl)}&caption=${encodeURIComponent(text)}&access_token=${TOKEN}`,{method:'POST'});
  let j = await r.json().catch(()=>({})); if(!j.id) return {ok:false, raw:j};
  r = await fetch(`https://graph.facebook.com/${IG_USER_ID}/media_publish?creation_id=${j.id}&access_token=${TOKEN}`,{method:'POST'});
  j = await r.json().catch(()=>({})); return {ok:!!j.id, raw:j};
}
async function sendTwitter(text){
  const {TW_API_KEY,TW_API_SECRET,TW_ACCESS_TOKEN,TW_ACCESS_SECRET} = process.env;
  if(!TW_API_KEY||!TW_API_SECRET||!TW_ACCESS_TOKEN||!TW_ACCESS_SECRET) return {ok:false, reason:'Twitter creds faltantes'};
  const client = new TwitterApi({ appKey:TW_API_KEY, appSecret:TW_API_SECRET, accessToken:TW_ACCESS_TOKEN, accessSecret:TW_ACCESS_SECRET });
  try{ const t=await client.v2.tweet(text); return {ok:!!t?.data?.id, raw:t}; }catch(ex){ return {ok:false, reason:String(ex)} }
}
async function sendTelegram(text){
  const token=process.env.TG_BOT_TOKEN||''; const chatId=process.env.TG_CHAT_ID||'';
  if(!token||!chatId) return {ok:false, reason:'Telegram creds faltantes'};
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chatId,text,parse_mode:'HTML',disable_web_page_preview:false})});
  const j=await r.json().catch(()=>({})); return {ok:!!j.ok, raw:j};
}
async function sendWhatsApp(text){
  const PHONE_ID=process.env.WA_PHONE_ID||''; const TOKEN=process.env.WA_TOKEN||''; const TO=process.env.WA_TO_PHONE||'';
  if(!PHONE_ID||!TOKEN||!TO) return {ok:false, reason:'WhatsApp creds/destino faltantes'};
  const r = await fetch(`https://graph.facebook.com/v20.0/${PHONE_ID}/messages`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+TOKEN},body:JSON.stringify({messaging_product:'whatsapp',to:TO,type:'text',text:{body:text}})});
  const j=await r.json().catch(()=>({})); return {ok:!!j.messages, raw:j};
}
async function readJson(req){ try{ return JSON.parse(await readBody(req)) }catch{ return {} } }

const server=http.createServer(async (req,res)=>{
  try{
    if(req.url.startsWith('/api/')) return proxyAPI(req,res);

    // health/ready
    if(req.method==='GET' && req.url==='/healthz') return health(req,res);
    if(req.method==='GET' && req.url==='/readyz') return ready(req,res);

    // WAR-IA: RSS reales
    if(req.method==='GET' && req.url.startsWith('/narrativas/rss')){
      if(limited('/narrativas/rss', req.socket.remoteAddress||'0')){ res.writeHead(429,{'Content-Type':'application/json'}); return res.end(JSON.stringify([])); }
      return getRSS(req,res);
    }

    // Encuestas (guardar/listar/export CSV)
    if(req.method==='POST' && req.url==='/polls/save'){ const o=await readJson(req); DB.polls=Array.isArray(o?.rows)?o.rows:[]; saveDB(); res.writeHead(200,{"Content-Type":"application/json"}); return res.end(JSON.stringify({ok:true,count:DB.polls.length})) }
    if(req.method==='GET' && req.url==='/polls/list'){ res.writeHead(200,{"Content-Type":"application/json"}); return res.end(JSON.stringify(DB.polls||[])) }
    if(req.method==='GET' && req.url==='/polls/export.csv'){
      const cols=["municipio","candidato","porcentaje"]; const lines=[cols.join(",")].concat((DB.polls||[]).map(r=>cols.map(c=>String(r[c]??"")).join(",")));
      res.writeHead(200,{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=polls.csv"}); return res.end(lines.join("\n"));
    }

    // Humor social (IA sentimiento -1..+1)
    if(req.method==='POST' && req.url==='/sentiment/analyze'){
      const {texts=[]}=await readJson(req);
      if(!OPENAI_KEY){ const fake=texts.map(t=>0); res.writeHead(200,{"Content-Type":"application/json"}); return res.end(JSON.stringify({demo:true,items:fake})) }
      const sys="Sos un clasificador. Devolvé JSON con 'scores': números -1..+1 en la misma cantidad que los textos.";
      const user="Clasificar:\n"+texts.map((t,i)=>`${i+1}. ${t}`).join("\n");
      return callOpenAI([{role:'system',content:sys},{role:'user',content:user}],(err,body,code=500)=>{
        if(err){ res.writeHead(502,{"Content-Type":"application/json"}); return res.end(JSON.stringify({error:String(err)})) }
        try{ const j=JSON.parse(body); const raw=(j.choices?.[0]?.message?.content||'').trim(); let parsed=null; try{ parsed=JSON.parse(raw) }catch{}; const scores=parsed?.scores||texts.map(()=>0);
          DB.sentiment=scores; saveDB(); res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify({items:scores})) }
        catch{ res.writeHead(code,{"Content-Type":"application/json"}); res.end(body) }
      });
    }

    // DAMIBot IA genérico
    if(req.method==='POST' && req.url==='/bot'){
      if(limited('/bot', req.socket.remoteAddress||'0')){ res.writeHead(429,{'Content-Type':'application/json'}); return res.end(JSON.stringify({error:'Too Many Requests'})); }
      const payload=await readJson(req); const msgs=Array.isArray(payload.messages)?payload.messages:[{role:'user',content:String(payload||'')}];
      return callOpenAI(msgs,(err,body,code=500)=>{ if(err){res.writeHead(502,{"Content-Type":"application/json"});return res.end(JSON.stringify({error:String(err)}))} try{const j=JSON.parse(body); const reply=j.choices?.[0]?.message?.content??''; res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify({reply,raw:j}))}catch{res.writeHead(code,{"Content-Type":"application/json"}); res.end(body)} });
    }

    // Dispatch Center (preview/send) — manual, con rate-limit
    if(DISPATCH_ENABLE && req.method==='POST' && req.url==='/dispatch/preview'){
      const { text='', image_url='', channels=[] } = await readJson(req);
      const msg=String(text||'').trim(); if(!msg){ res.writeHead(400,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ok:false,reason:'Mensaje vacío'})) }
      res.writeHead(200,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ok:true,review:{text:msg,image_url,channels}}));
    }
    if(DISPATCH_ENABLE && req.method==='POST' && req.url==='/dispatch/send'){
      if(limited('/dispatch', req.socket.remoteAddress||'0')){ res.writeHead(429,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ok:false,reason:'Too Many Requests'})) }
      const { text='', image_url='', channels=[] } = await readJson(req);
      const tasks=[]; if(channels.includes('facebook')) tasks.push(sendFacebook(text,image_url).then(r=>({ch:'facebook',...r})));
      if(channels.includes('instagram')) tasks.push(sendInstagram(text,image_url).then(r=>({ch:'instagram',...r})));
      if(channels.includes('twitter')) tasks.push(sendTwitter(text).then(r=>({ch:'twitter',...r})));
      if(channels.includes('telegram')) tasks.push(sendTelegram(text).then(r=>({ch:'telegram',...r})));
      if(channels.includes('whatsapp')) tasks.push(sendWhatsApp(text).then(r=>({ch:'whatsapp',...r})));
      const results=await Promise.all(tasks); logDispatch('SEND '+JSON.stringify({text,channels,results}).slice(0,900));
      res.writeHead(200,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ok:true,results}));
    }

    // estáticos
    let p=url.parse(req.url).pathname||'/'; if(p==='/') p='/index.html'; const f=path.join(root, decodeURIComponent(p));
    fs.readFile(f,(e,d)=>{ if(e){ fs.readFile(path.join(root,'index.html'),(e2,d2)=>{ if(e2){res.writeHead(404).end('Not Found')} else {res.writeHead(200,{"Content-Type":"text/html"});res.end(d2)} }) } else { res.writeHead(200,{"Content-Type":m[path.extname(f)]||"application/octet-stream"}); res.end(d) }})
  }catch(ex){ res.writeHead(500,{"Content-Type":"application/json"}); res.end(JSON.stringify({error:String(ex)})) }
});
server.listen(PORT,HOST,()=>console.log(`DAMI 3.0 -> http://${HOST}:${PORT} (PWA) OPENAI_MODEL=${OPENAI_MODEL}`));