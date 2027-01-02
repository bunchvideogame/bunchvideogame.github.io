// Cuentas globales: viven en la base de datos (servidor/cuentas.sql), cada usuario existe una sola vez en el mundo. Aca solo queda la sesion y una copia del juego.
// Las cuentas viejas de este aparato (bunch-cuentas) siguen andando hasta que se pasan a internet.
const L='bunch-cuentas',V=210000,hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),de=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
const lee=()=>{try{return JSON.parse(localStorage.getItem(L))||{u:{},ya:''}}catch(e){return{u:{},ya:''}}},pon=d=>{try{localStorage.setItem(L,JSON.stringify(d));return true}catch(e){return false}};
const huella=async(c,sal,n)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(c.normalize('NFKC')),'PBKDF2',false,['deriveBits']);return hx(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:de(sal),iterations:n},k,256))};
// palabras que no van en un apodo o usuario. Se miran sin tildes, sin espacios y con numeros en lugar de letras
const MAL='puta puto mierda concha pija verga choto poronga pelotud bolud forro cojer coger culo culero pendej cabron carajo joder gilipoll maric trolo zorra polla coño fuck shit bitch cunt dick cock pussy whore slut nigg fag rape porn sexo sexy nazi hitler kkk caralho porra buceta viado foder merde putain encul salope scheisse fotze hure cazzo stronz troia vaffan'.split(' '),NUM={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a',$:'s','!':'i'};
const liso=s=>[...s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()].map(c=>NUM[c]||c).join('').replace(/[^a-zñ]/g,'').replace(/(.)\1+/g,'$1'),MALO=MAL.map(liso);
// palabras buenas que tienen adentro una mala: "Computadora" se puede
const BIEN=/computa|disputa|reputa|diputa|amputa|imputa|sputa|tputa|trape|grape|drape|crape|erape|arape|orape|irculo|ticulo|hiculo|alculo|usculo|idiculo|taculo|angulo|minusculo|craculo|scapulo|peacock|hancock|cocktail|cockatiel|cockat|dickens|dickin|pijama|pijam|vergara|vergan|trolog|snigger|recoger|escoger|acoger|encoger|conchal|conchita|porqueso|porax|agorafob|scunthorpe|shitak|mishit|cashit/g;
export const feo=s=>{const l=liso(s).replace(BIEN,'_');return MALO.some(m=>l.includes(m))};
/** apodo que llega de cualquier lado: corto, sin caracteres raros y sin malas palabras */
export const apodo=s=>{s=String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} _.\-!]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);return feo(s)?'':s};
export const reglas={usuario:u=>!/^[A-Za-z0-9_]{3,16}$/.test(u)?'userRule':feo(u)?'badWord':'',clave:c=>c.length<6?'passRule':c.length>64?'passRule':'',apodo:a=>{const b=String(a).trim();return b.length<2||b.length>14||apodo(b)!==b?(feo(b)?'badWord':'nickRule'):''}};
// la clave publica es para que la vea cualquiera: con ella solo se pueden llamar las funciones permitidas
const API=window.BUNCH_API||{u:'https://hpoqwuktmkkhjvbgipxy.supabase.co',k:'sb_publishable_5V8k4X2t0Lq26uALIaG96g_-HrcWTIY'},SE='bunch-sesion';
async function pide(f,b,o={}){const c=new AbortController,t=setTimeout(()=>c.abort(),o.ms||12000);try{const r=await fetch(API.u+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:API.k,'Content-Type':'application/json'},body:JSON.stringify(b),signal:c.signal,keepalive:!!o.ult,cache:'no-store'});if(!r.ok)return{e:'noServer'};return await r.json()}catch(e){return{e:'noServer'}}finally{clearTimeout(t)}}
let S=(()=>{try{const x=JSON.parse(localStorage.getItem(SE)||'null');return x&&/^[0-9a-f]{64}$/.test(x.t)?x:null}catch(e){return null}})(),reloj=0,yendo=null;
const luego=ms=>{reloj||=setTimeout(()=>{reloj=0;empuja()},ms)};
const ponS=()=>{try{S?localStorage.setItem(SE,JSON.stringify(S)):localStorage.removeItem(SE);return true}catch(e){return false}},abre=(r,j)=>{S={t:r.t,n:r.n,a:r.a,v:r.v,o:!!r.o,d:r.d,p:r.p||[],j:r.j??j??{},suc:0};try{localStorage.setItem('bunch-tuvo','1')}catch(e){}return ponS()};
/** avisos para la pagina: alCambiar(j) cuando otro aparato guardo algo mas nuevo, alSalir() cuando la sesion ya no vale */
export const avisa={alCambiar(){},alSalir(){}};
export const hay=()=>{const d=lee(),y=S?{n:S.n,a:S.a,j:S.j,o:S.o,d:S.d,p:S.p||[],on:true}:d.ya&&d.u[d.ya]?d.u[d.ya]:null;return{ya:y,cuantas:Object.keys(d.u).length+(S?1:0),nombres:Object.values(d.u).map(x=>x.n)}};
/** crea la cuenta en internet. k es la clave para reclamar un nombre reservado. Si habia una cuenta vieja en el aparato, queda reemplazada */
export async function crear(u,c,ap,juego,k=null){const e=reglas.usuario(u)||reglas.clave(c)||reglas.apodo(ap);if(e)return e;if(c.toLowerCase().includes(u.toLowerCase()))return'passUser';if(new TextEncoder().encode(c).length>72)return'passRule';const j=JSON.parse(JSON.stringify(juego)),r=await pide('crear_cuenta',{u,c,a:ap.trim(),j,k});if(r.e)return r.e;const d=lee();if(d.ya){delete d.u[d.ya];d.ya='';pon(d)}const l=abre(r,j);await vine();return l?'':'noSave'}
/** entra con una cuenta de internet. Si no existe ahi pero si en este aparato (las viejas), entra a esa para poder pasarla */
export async function entrar(u,c){u=String(u);const r=await pide('entrar_cuenta',{u,c:c||''});if(r.e){if(r.e==='badLogin'){const d=lee(),x=d.u[u.toLowerCase()];if(x&&await huella(c||'',x.s,x.v)===x.h){d.ya=u.toLowerCase();return pon(d)?'':'noSave'}}return r.e}if(r.b){pide('cerrar_sesion',{t:r.t});return'accBanned'}const d=lee();d.ya='';pon(d);return abre(r)?'':'noSave'}
export async function salir(){if(S){const t=S.t;if(S.suc)await empuja();S=null;ponS();pide('cerrar_sesion',{t},{ult:true});return}const d=lee();d.ya='';pon(d)}
/** guarda el juego: enseguida en el aparato, y a los pocos segundos en la cuenta */
export const graba=j=>{if(S){S.j=JSON.parse(JSON.stringify(j));S.suc=(S.suc||0)+1;luego(20000);return ponS()}const d=lee();if(!d.u[d.ya])return false;d.u[d.ya].j=j;return pon(d)};
export function empuja(ult=false){if(!S?.suc)return Promise.resolve();if(yendo)return ult?yendo.then(()=>empuja(true)):yendo;clearTimeout(reloj);reloj=0;const s=S,n=S.suc;const p=(async()=>{const r=await pide('guardar_juego',{t:s.t,j:s.j,v:s.v},{ult});if(S!==s)return;if(r.v&&!r.e){s.v=r.v;s.suc=s.suc===n?0:s.suc-n;ponS();if(s.suc)luego(20000)}else if(r.e==='vieja'){Object.assign(s,{v:r.v,j:r.j,suc:0});ponS();avisa.alCambiar(r.j)}else if(r.e==='noSession'){S=null;ponS();avisa.alSalir()}else luego(30000)})().finally(()=>{if(yendo===p)yendo=null});yendo=p;return p}
document.addEventListener('visibilitychange',()=>{if(document.hidden)empuja(true)});addEventListener('pagehide',()=>empuja(true));addEventListener('online',()=>empuja());
/** al abrir el juego: trae lo ultimo de la cuenta. Devuelve null si no hay sesion, {e} si no se pudo, o {b} con el baneo */
export async function refresca(ms){if(!S){pide('hola',{},{ms:6000});return null}const s=S,r=await pide('ver_cuenta',{t:s.t},{ms});if(S!==s)return null;if(r.e==='noSession'){S=null;ponS();return null}if(r.e)return r;Object.assign(s,{n:r.n,a:r.a,o:!!r.o,d:r.d,p:r.p||s.p||[]});if(s.suc&&r.v===s.v)empuja();else{s.v=r.v;s.j=r.j;s.suc=0}ponS();return{b:r.b||null}}
export async function cambiaApodo(a){const e=reglas.apodo(a);if(e)return e;if(S){const s=S,r=await pide('cambiar_apodo',{t:s.t,a:a.trim()});if(r.e)return r.e;s.a=r.a;return ponS()?'':'noSave'}const d=lee();if(!d.u[d.ya])return'noSave';d.u[d.ya].a=a.trim();return pon(d)?'':'noSave'}
export async function cambiaClave(v,n){const e=reglas.clave(n);if(e)return e;if(!S)return'noSave';if(n.toLowerCase().includes(S.n.toLowerCase()))return'passUser';const r=await pide('cambiar_clave',{t:S.t,vieja:v,nueva:n});return r.e||''}
export async function borra(c){if(!S)return'noSave';const r=await pide('borrar_cuenta',{t:S.t,c});if(r.e)return r.e;S=null;ponS();return''}
/** tira la cuenta vieja de este aparato sin pasarla */
export const olvida=()=>{const d=lee();delete d.u[d.ya];d.ya='';pon(d)};
// ---- invitar amigos: el enlace lleva un codigo (?from=...). Cuenta cuando alguien nuevo crea su cuenta con el
const DE='bunch-de',mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){return''}};
const aparato=()=>{let a=mem('bunch-apar');if(!/^[0-9a-f]{12}$/.test(a||'')){a=hx(crypto.getRandomValues(new Uint8Array(6)));mem('bunch-apar',a)}return a};
/** guarda por que enlace llego, hasta que se haga la cuenta. Si en este aparato ya hubo una cuenta, no cuenta */
export const llego=c=>{c=String(c||'').toLowerCase();if(/^[a-z0-9]{7}$/.test(c)&&!S&&!mem('bunch-tuvo'))mem(DE,c)};
export const invitado=()=>!S&&!!mem(DE);
/** le avisa al servidor. Si no hay internet queda para la proxima */
export async function vine(){const c=mem(DE);if(!c||!S)return;const r=await pide('vine_de',{t:S.t,c,ap:aparato()});if(!['noServer','waitMany'].includes(r.e))mem(DE,null)}
/** {c: mi codigo, n: amigos que ya se sumaron, p: exclusivos que tengo} o {e} */
export async function invitacion(){if(!S)return{e:'noSession'};const s=S;await vine();const r=await pide('mi_invitacion',{t:s.t,ap:aparato()});if(r.e||S!==s)return r.e?r:{e:'noSession'};s.p=r.p;ponS();return r}
export async function eligePremios(l){if(!S)return{e:'noSession'};const s=S,r=await pide('elegir_premios',{t:s.t,l});if(!r.e&&S===s){s.p=r.p;ponS()}return r}
// ---- NOTHING14: solo la cuenta bunch lo puede llamar. El servidor lo comprueba y los demas aparatos le preguntan
const LLAMA='NOTHING#14',sala=async c=>hx(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bunch-'+c)));
export const llamaNada=async()=>S?.o?pide('llamar_fantasma',{t:S.t,sala:await sala(LLAMA),prende:true}):{e:'noOwner'};
export const valeNada=async()=>await pide('hay_fantasma',{sala:await sala(LLAMA)})===true;
// ---- baneos
export const atrapado=(d,m)=>S?pide('atrapado',{t:S.t,d,m},{ult:true}):Promise.resolve(null);
export const perdona=k=>S?pide('perdonar',{t:S.t,k}):Promise.resolve(null);
export const desbanea=u=>S?pide('desbanear',{t:S.t,u}):Promise.resolve({e:'noOwner'});
