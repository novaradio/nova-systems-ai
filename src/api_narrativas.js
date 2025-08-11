export async function fetchStreamNarrativas(q={}){ const r=await fetch('/narrativas/rss'); const all=await r.json(); const key=String(q.municipio||'').trim().toLowerCase();
  return all.filter(x=>!key || (x.tema||'').toLowerCase().includes(key) || (x.tags||[]).join(' ').toLowerCase().includes(key) || (x.title||'').toLowerCase().includes(key) || (x.fuente||'').toLowerCase().includes(key)); }
export async function fetchClaims(temaId){ return [{id:'c-1',fuente:'RSS',texto:'Nota vinculada a '+temaId,link:'#'}]; }
export async function generarContraMensajeIA({tema,claims,tono='firme'}){
  const system=['Sos DAMI · WAR-IA. Trabajá narrativas (no personas).','Objetivo: neutralizar con datos y gestión.','Formato: 1) Titular 2) Copy (100-140) 3) 3 bullets 4) CTA.'].join(' ');
  const user=`Tema: ${tema}\nClaims: ${claims.map(c=>`[${c.fuente}] ${c.texto}`).join(' | ')}\nTono: ${tono}`;
  const r=await fetch('/bot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:system},{role:'user',content:user}]})});
  const j=await r.json(); if(j.demo) return '(Demo IA) Configurá OPENAI_API_KEY.'; return j.reply||'(IA sin respuesta)';
}