import React from "react";
export default function Polls(){
  const [text,setText]=React.useState('municipio,candidato,porcentaje\nPosadas,A,32\nPosadas,B,28\nOberá,A,35\nOberá,B,30');
  const [rows,setRows]=React.useState([]); const [ok,setOk]=React.useState('');
  function parseCSV(t){ const [h,...ls]=t.trim().split(/\r?\n/); const cols=h.split(','); return ls.map(l=>{const c=l.split(','); const o={}; cols.forEach((k,i)=>o[k.trim()]=c[i]?.trim()); o.porcentaje=Number(o.porcentaje||0); return o;});}
  async function save(){ const r=parseCSV(text); setRows(r); const res=await fetch('/polls/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rows:r})}); const j=await res.json(); setOk('Guardado: '+(j.count||0)+' filas'); }
  function groupBy(arr,key){ return arr.reduce((a,x)=>((a[x[key]]=a[x[key]]||[]).push(x),a),{}) }
  const byMun=groupBy(rows,'municipio');
  return (<div className="card">
    <h3 style={{marginTop:0}}>📊 Encuestas & KPIs</h3>
    <div className="hint">Pega CSV (municipio,candidato,porcentaje). Guardá y ves barras por municipio. <a href="/polls/export.csv">Exportar CSV</a></div>
    <textarea className="input" rows="7" value={text} onChange={e=>setText(e.target.value)}></textarea>
    <div style={{marginTop:8,display:'flex',gap:8}}><button className="action" onClick={save}>Guardar datos</button><div className="hint">{ok}</div></div>
    <div style={{marginTop:12,display:'grid',gap:10}}>
      {Object.keys(byMun).map(k=>{
        const tot=Math.max(1,byMun[k].reduce((m,x)=>Math.max(m,x.porcentaje),0));
        return (<div key={k} className="card"><b>{k}</b>{byMun[k].map((x,i)=>
          <div key={i} style={{marginTop:6}}>
            <div className="hint">{x.candidato} — {x.porcentaje}%</div>
            <div className="bar"><i style={{width:Math.max(1,Math.min(100,(x.porcentaje/tot*100)))+'%'}}/></div>
          </div>)}</div>)
      })}
    </div>
    <div style={{marginTop:10}}><button className="action" onClick={()=>history.back()}>Volver</button></div>
  </div>);
}