// Cuentas de este aparato: usuario, contraseña y apodo. La contraseña nunca se guarda: solo una huella (PBKDF2 con sal, 210.000 vueltas).
const L='bunch-cuentas',V=210000,hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),de=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
const lee=()=>{try{return JSON.parse(localStorage.getItem(L))||{u:{},ya:''}}catch(e){return{u:{},ya:''}}},pon=d=>{try{localStorage.setItem(L,JSON.stringify(d));return true}catch(e){return false}};
const huella=async(c,sal,n)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(c.normalize('NFKC')),'PBKDF2',false,['deriveBits']);return hx(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:de(sal),iterations:n},k,256))};
// palabras que no van en un apodo o usuario. Se miran sin tildes, sin espacios y con numeros en lugar de letras
const MAL='puta puto mierda concha pija verga choto poronga pelotud bolud forro cojer coger culo culero pendej cabron carajo joder gilipoll maric trolo zorra polla coño fuck shit bitch cunt dick cock pussy whore slut nigg fag rape porn sexo sexy nazi hitler kkk caralho porra buceta viado foder merde putain encul salope scheisse fotze hure cazzo stronz troia vaffan'.split(' '),NUM={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a',$:'s','!':'i'};
const liso=s=>[...s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()].map(c=>NUM[c]||c).join('').replace(/[^a-zñ]/g,'').replace(/(.)\1+/g,'$1'),MALO=MAL.map(liso);
export const feo=s=>{const l=liso(s);return MALO.some(m=>l.includes(m))};
/** apodo que llega de cualquier lado: corto, sin caracteres raros y sin malas palabras */
export const apodo=s=>{s=String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} _.\-!]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);return feo(s)?'':s};
export const reglas={usuario:u=>!/^[A-Za-z0-9_]{3,16}$/.test(u)?'userRule':feo(u)?'badWord':'',clave:c=>c.length<6?'passRule':c.length>64?'passRule':'',apodo:a=>{const b=String(a).trim();return b.length<2||b.length>14||apodo(b)!==b?(feo(b)?'badWord':'nickRule'):''}};
export const hay=()=>{const d=lee();return{ya:d.ya&&d.u[d.ya]?d.u[d.ya]:null,cuantas:Object.keys(d.u).length,nombres:Object.values(d.u).map(x=>x.n)}};
export async function crear(u,c,ap,juego){let e=reglas.usuario(u)||reglas.clave(c)||reglas.apodo(ap);if(e)return e;const d=lee(),k=u.toLowerCase();if(d.u[k])return'userTaken';if(c.toLowerCase().includes(k))return'passUser';const sal=hx(crypto.getRandomValues(new Uint8Array(16)));d.u[k]={n:u,a:ap.trim(),s:sal,h:await huella(c,sal,V),v:V,j:juego,d:Date.now()};d.ya=k;return pon(d)?'':'noSave'}
let malos=0,hasta=0;
export async function entrar(u,c){if(Date.now()<hasta)return'waitLogin';const d=lee(),x=d.u[String(u).toLowerCase()],h=await huella(c||'',x?.s||'00'.repeat(16),x?.v||V);if(!x||h!==x.h){if(++malos>=5){malos=0;hasta=Date.now()+30000}return'badLogin'}malos=0;d.ya=u.toLowerCase();return pon(d)?'':'noSave'}
export const salir=()=>{const d=lee();d.ya='';pon(d)};
/** guarda el juego de quien esta adentro */
export const graba=j=>{const d=lee();if(!d.u[d.ya])return false;d.u[d.ya].j=j;return pon(d)};
export const cambiaApodo=a=>{const e=reglas.apodo(a);if(e)return e;const d=lee();if(!d.u[d.ya])return'noSave';d.u[d.ya].a=a.trim();return pon(d)?'':'noSave'};
export async function cambiaClave(v,n){const e=reglas.clave(n);if(e)return e;const d=lee(),x=d.u[d.ya];if(!x||await huella(v,x.s,x.v)!==x.h)return'badPass';if(n.toLowerCase().includes(d.ya))return'passUser';x.s=hx(crypto.getRandomValues(new Uint8Array(16)));x.v=V;x.h=await huella(n,x.s,V);return pon(d)?'':'noSave'}
export async function borra(c){const d=lee(),x=d.u[d.ya];if(!x||await huella(c,x.s,x.v)!==x.h)return'badPass';delete d.u[d.ya];d.ya='';return pon(d)?'':'noSave'}
