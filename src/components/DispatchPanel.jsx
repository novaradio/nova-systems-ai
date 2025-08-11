import React from "react";
export default function DispatchPanel({draft}){
  const [chs,setChs]=React.useState({facebook:true,twitter:true,telegram:false,instagram:false,whatsapp:false});
  const [img,setImg]=React.useState(''); const [status,setStatus]=React.useState('');
  const toggle=k=>setChs(v=>({...v,[k]:!v[k]}));
  async function preview(){ setStatus('Previsualizando...'); const r=await fetch('/dispatch/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:draft,image_url:img,channels:Object.keys(chs).filter(k=>chs[k])})}); const j=await r.json(); setStatus(j.ok?'OK para enviar':'Error: '+(j.reason||j.error||'')); }
  async function send(){ setStatus('Enviando...'); const r=await fetch('/dispatch/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:draft,image_url:img,channels:Object.keys(chs).filter(k=>chs[k])})}); const j=await r.json(); if(!j.ok) return setStatus('Error: '+(j.reason||j.error||'')); const fails=(j.results||[]).filter(x=>!x.ok); setStatus(fails.length?('Fallaron: '+fails.map(f=>f.ch).join(', ')):'Enviado a todos ✅'); }
  return (<div className="card" style={{marginTop:10}}>
    <b>🚀 Envío coordinado</b>
    <div className="hint" style={{margin:'6px 0 10px'}}>Revisá el texto, elegí canales y enviá. (Se registra en <code>dispatch.log</code>)</div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:8}}>
      {Object.keys(chs).map(k=><label key={k} className="war-badge" style={{cursor:'pointer'}}><input type="checkbox" checked={chs[k]} onChange={()=>toggle(k)} style={{marginRight:6}}/>{k}</label>)}
    </div>
    <input className="input" placeholder="(Opcional) URL de imagen para FB/IG" value={img} onChange={e=>setImg(e.target.value)}/>
    <div style={{display:'flex',gap:8,marginTop:10}}>
      <button className="war-btn" onClick={preview}>Previsualizar</button>
      <button className="war-btn" onClick={send}>Enviar</button>
      <div className="hint">{status}</div>
    </div>
  </div>);
}