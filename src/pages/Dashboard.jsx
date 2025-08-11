import React from "react"; import { Collapsible } from "../components/Collapsible.jsx";
import { getREI, getMapa } from "../api.js"; import { clearAuth } from "../store/auth.js"; import { role } from "../store/auth.js";
export function Dashboard(){
  const [rei,setRei]=React.useState([]), [mapa,setMapa]=React.useState([]); const r=role();
  React.useEffect(()=>{ getREI().then(setRei); getMapa().then(setMapa); },[]);
  const chip=t=><span className="chip">{t}</span>;
  return(<div style={{maxWidth:980,margin:"0 auto"}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
      <h1 style={{fontSize:20,margin:0}}>Centro DAMI 3.0</h1>
      <div style={{display:'flex',gap:8,alignItems:'center'}}><span className="hint">{r||'—'}</span><button className="action" onClick={()=>{clearAuth();location.hash='#/login';}}>Salir</button></div>
    </div>
    <div className="kpi">
      <div className="card">Narrativas (24h)<div className="bar" style={{marginTop:8}}><i style={{width:'68%'}}/></div><div className="hint">68/100</div></div>
      <div className="card">Humor promedio<div className="bar" style={{marginTop:8}}><i style={{width:'54%'}}/></div><div className="hint">0.54</div></div>
      <div className="card">Municipios activos<div className="bar" style={{marginTop:8}}><i style={{width:'42%'}}/></div><div className="hint">33/78</div></div>
      <div className="card">Encuestas cargadas<div className="bar" style={{marginTop:8}}><i style={{width:'75%'}}/></div><div className="hint">75%</div></div>
    </div>
    <div className="stack" style={{marginTop:10}}>
      <div><Collapsible title={<><span>🎯</span><b>Centro Estratégico</b></>}><div className="hint">Resumen táctico con KPIs.</div></Collapsible></div>
      <div><Collapsible title={<><span>🗺️</span><b>Mapa Estratégico</b></>}><div style={{display:"flex",gap:10,flexWrap:"wrap",margin:"6px 0 12px"}}>{chip("Mapa de Misiones")} {mapa.map((m,i)=><span key={i} className="chip">📍 {m.muni} — FR: {m.fr}%</span>)}</div><button className="action" onClick={()=>location.hash='#/mapa'}>Abrir mapa</button></Collapsible></div>
      <div><Collapsible title={<><span>📡</span><b>Radar Narrativas (WAR-IA)</b></>}><button className="action" onClick={()=>location.hash='#/war-ia'}>⚔️ Abrir WAR-IA</button></Collapsible></div>
      <div><Collapsible title={<><span>📊</span><b>Encuestas & KPIs</b></>}><button className="action" onClick={()=>location.hash='#/polls'}>Abrir Encuestas</button></Collapsible></div>
      <div><Collapsible title={<><span>🙂</span><b>Humor Social</b></>}><button className="action" onClick={()=>location.hash='#/humor'}>Abrir Humor Social</button></Collapsible></div>
    </div>
  </div>);
}