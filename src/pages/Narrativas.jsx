import React from "react";
import { fetchStreamNarrativas, fetchClaims, generarContraMensajeIA } from "../api_narrativas.js";
import NarrativaCard from "../components/NarrativaCard.jsx";
import DispatchPanel from "../components/DispatchPanel.jsx";
export default function Narrativas(){
  const [key,setKey]=React.useState(''); const [radar,setRadar]=React.useState([]); const [focus,setFocus]=React.useState(null);
  const [claims,setClaims]=React.useState([]); const [ia,setIa]=React.useState(''); const [busy,setBusy]=React.useState(false);
  React.useEffect(()=>{(async()=>setRadar(await fetchStreamNarrativas({municipio:key})))()},[key]);
  async function openItem(it){ setFocus(it); setClaims(await fetchClaims(it.id)); setIa(''); }
  async function gen(){ setBusy(true); setIa(await generarContraMensajeIA({tema:focus.tema,claims})); setBusy(false); }
  return (<div className="war-wrap">
    <div className="war-title">⚔️ WAR-IA · Narrativas</div>
    <div className="card" style={{margin:'10px 0'}}><input className="input" value={key} onChange={e=>setKey(e.target.value)} placeholder="Palabra clave (ej: Ficha, Aduana, Ajuste)"/></div>
    <div className="war-grid">
      <div><div className="war-title" style={{marginBottom:8}}>📡 Radar</div>{radar.map(x=><NarrativaCard key={x.link||x.title} item={x} onOpen={openItem}/>)}</div>
      <div><div className="war-title" style={{marginBottom:8}}>🎯 Contraataque</div>
        {!focus? <div className="war-item">Elegí una narrativa del radar.</div> :
        <div className="war-item">
          <div className="war-badge" style={{marginBottom:8}}>Tema: {focus.tema}</div>
          <div style={{marginBottom:8}}>{claims.map(c=><div key={c.id} className="msg me">[{c.fuente}] {c.texto}</div>)}</div>
          <button className="war-btn" onClick={gen} disabled={busy}>{busy?'Generando…':'Generar contramensaje (IA)'}</button>
          {ia && <div className="msg ai" style={{marginTop:8,whiteSpace:'pre-wrap'}}>{ia}</div>}
          {ia && <DispatchPanel draft={ia}/>}
        </div>}
      </div>
    </div>
    <div style={{marginTop:10}}><button className="war-btn" onClick={()=>history.back()}>Volver</button></div>
  </div>);
}