import React from "react"; import { setAuth } from "../store/auth.js"; import { loginReq } from "../api.js";
export function Login(){
  const [user,setUser]=React.useState(''),[pass,setPass]=React.useState(''),[err,setErr]=React.useState(''),[loading,setLoading]=React.useState(false);
  async function onSubmit(e){ e.preventDefault(); setErr(''); setLoading(true);
    try{ const r=await loginReq({user,pass}); setAuth(r); location.hash='#/app'; }
    catch(ex){ setErr(ex?.message||'Error de login'); } finally{ setLoading(false); } }
  return(<div style={{maxWidth:420,margin:"8vh auto 0",padding:16}}>
    <h1 style={{fontSize:22,margin:"0 0 8px"}}>Centro DAMI 3.0</h1>
    <div className="hint" style={{marginBottom:12}}>Acceso</div>
    <form onSubmit={onSubmit} className="card" style={{display:"grid",gap:12}}>
      <input className="input" placeholder="Usuario" value={user} onChange={e=>setUser(e.target.value)}/>
      <input className="input" type="password" placeholder="Contraseña" value={pass} onChange={e=>setPass(e.target.value)}/>
      <button className="action" type="submit" disabled={loading}>{loading?"Ingresando...":"Ingresar"}</button>
      {err && <div style={{color:"#ef4444",fontSize:13}}>{err}</div>}
    </form>
    <div className="hint" style={{marginTop:12}}>Demo: luis/claveDAMI2025 · rovira/confidencial123 · castano/tactico456 · torres/vision789 · victoria/coordinacion321</div>
  </div>);
}