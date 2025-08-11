import React from "react";
export default function NarrativaCard({item,onOpen}){
  return (<div className="war-item">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
      <div><div className="war-title">🔥 {item.tema}</div>
        <div style={{marginTop:6}}>{(item.tags||[]).map((t,i)=><span key={i} className="war-tag">#{t}</span>)}</div></div>
      <div style={{textAlign:'right'}}><div className="war-badge">Fuerza: {item.fuerza}</div><div className="war-badge" style={{marginTop:6}}>Tendencia: {item.tendencia}</div></div>
    </div>
    <div className="hint" style={{marginTop:6}}>{item.fuente?('Fuente: '+item.fuente):''}</div>
    <div style={{marginTop:10,display:'flex',justifyContent:'space-between',gap:8}}>
      <a className="war-btn" href={item.link} target="_blank" rel="noreferrer">Ver nota</a>
      <button className="war-btn" onClick={()=>onOpen(item)}>Contraatacar</button>
    </div>
  </div>);
}