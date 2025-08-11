import React from "react"; import { getMapa } from "../api.js";
export default function Mapa(){
  const [mapa,setMapa]=React.useState([]); React.useEffect(()=>{ getMapa().then(setMapa); },[]);
  return (<div className="card"><h3 style={{marginTop:0}}>🗺️ Mapa Estratégico</h3>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:8}}>{mapa.map((m,i)=><span key={i} className="chip">📍 {m.muni} — FR: {m.fr}%</span>)}</div>
    <div style={{marginTop:10}}><button className="action" onClick={()=>history.back()}>Volver</button></div>
  </div>);
}