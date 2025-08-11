function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');}
const USERS=[
  { display:"Luis Alberto Otazú", usernames:["luis","luis otazu","luis alberto otazu","luis alberto otazú"], pass:"claveDAMI2025", role:"Administrator" },
  { display:"Carlos Rovira", usernames:["rovira","carlos rovira"], pass:"confidencial123", role:"Administrator" },
  { display:"Raúl Castaño", usernames:["castano","raul castano","raúl castaño"], pass:"tactico456", role:"Analyst" },
  { display:"Ricardo Ignacio Torres", usernames:["torres","ricardo torres","ricardo ignacio torres"], pass:"vision789", role:"Analyst" },
  { display:"Victoria Otazú", usernames:["victoria","victoria otazu","victoria otazú"], pass:"coordinacion321", role:"Operator" }
];
export async function loginReq({user,pass}){ const u=norm(user); const hit=USERS.find(x=>x.usernames.map(norm).includes(u)&&pass===x.pass); if(!hit) throw new Error("Credenciales inválidas"); return {token:"local-"+Date.now(),role:hit.role,user:hit.display}; }
export async function getREI(){ return [{medio:"Radio Nova 89.3",rei:93},{medio:"FM Libertad 99.9",rei:88},{medio:"Canal 9 Norte Misionero",rei:84}]; }
export async function getMapa(){ return [{muni:"Posadas",fr:75},{muni:"Eldorado",fr:68},{muni:"Oberá",fr:63}]; }