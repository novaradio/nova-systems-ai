import React from "react";
export default function Humor(){
  const [items,setItems]=React.useState([]); const [scores,setScores]=React.useState([]); const [avg,setAvg]=React.useState(0); const [msg,setMsg]=React.useState('');
  React.useEffect(()=>{(async()=>{ const r=await fetch('/narrativas/rss'); const j=await r.json(); setItems(j.slice(0,20)); })()},[]);
  async function analizar(){
    const texts=items.map(x=>x.title||''); const r=await fetch('/sentiment/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texts})});
    const j=await r.json(); const arr=j.items||[]; setScores(arr); const a=arr.reduce((s,x)=>s+Number(x||0),0)/(arr.length||1); setAvg(Number(a.toFixed(2))); setMsg(j.demo?'(Demo IA) Falta OPENAI_API_KEY':'' );
  }
  return (<div className="card">
    <h3 style={{marginTop:0}}>🙂 Humor Social (RSS + IA)</h3>
    <div className="hint">Estimación de sentimiento (-1 muy negativo … +1 muy positivo) sobre titulares reales.</div>
    <button className="action" onClick={analizar}>Analizar sentimiento</button> <span className="hint">{msg}</span>
    <div style={{marginTop:10}}><b>Promedio:</b> {avg}</div>
    <div style={{marginTop:10,display:"grid",gap:10}}>
      {items.map((it,i)=>(<div key={i} className="card"><div className="hint">{it.fuente}</div><div>{it.title}</div>
        <div className="bar" style={{marginTop:6}}><i style={{width:Math.min(100,Math.max(0,((scores[i]||0)+1)*50))+'%'}}/></div>
        <div className="hint">score: {scores[i]??'-'}</div></div>))}
    </div>
    <div style={{marginTop:10}}><button className="action" onClick={()=>history.back()}>Volver</button></div>
  </div>);
}