export function setAuth(d){ localStorage.setItem('dami_auth',JSON.stringify(d||{})); if(d&&d.token) localStorage.setItem('dami_token',String(d.token)); if(d&&d.role) localStorage.setItem('dami_role',String(d.role)); }
export function getAuth(){ try{return JSON.parse(localStorage.getItem('dami_auth')||'null')}catch{return null} }
export function clearAuth(){ ['dami_auth','dami_token','dami_role'].forEach(k=>localStorage.removeItem(k)); }
export function role(){ return localStorage.getItem('dami_role')||''; }