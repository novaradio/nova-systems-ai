import React from "react";
import { Login } from "./pages/Login.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import Narrativas from "./pages/Narrativas.jsx";
import Polls from "./pages/Polls.jsx";
import Humor from "./pages/Humor.jsx";
import Mapa from "./pages/Mapa.jsx";
import { getAuth, role as getRole } from "./store/auth.js";
export default function App(){
  const [route,setRoute]=React.useState(location.hash||"#/login");
  React.useEffect(()=>{ const on=()=>setRoute(location.hash||"#/login"); addEventListener("hashchange",on); return ()=>removeEventListener("hashchange",on);},[]);
  const authed=!!getAuth()?.token; const role=getRole();
  const guard=(roles,view)=>(roles.includes(role)?view:<div className="card"><b>Acceso denegado</b><div className="hint">No tenés permisos para esta sección.</div></div>);
  if(route.startsWith("#/war-ia")) return guard(['Administrator','Analyst'], <Narrativas/>);
  if(route.startsWith("#/polls")) return guard(['Administrator','Analyst'], <Polls/>);
  if(route.startsWith("#/humor")) return guard(['Administrator','Analyst','Operator'], <Humor/>);
  if(route.startsWith("#/mapa")) return <Mapa/>;
  if(route.startsWith("#/app")) return <Dashboard/>;
  if(authed) location.hash="#/app";
  return <Login/>;
}