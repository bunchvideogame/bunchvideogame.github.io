// Salas privadas con codigo de 6 numeros. Usan el canal en vivo de la pagina: solo entran personas que pueden abrirla.
import*as T from'three';import{animal,poner,DE_EMOTE,GESTOS}from'./mundo.js';import{vestir,datos}from'./tienda.js';import{pinta,limpia}from'./pintura.js';import{apodo}from'./cuenta.js';import{Parlante}from'./voz.js';
const tiene=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
export const MAX=8;const ALTO={Pompom:1.52,Taffy:1.3,Sherbet:1.3,Pip:1.32,Gumdrop:1.28,Tumble:1.22,Nubbin:1.15,Hoopla:1.0};const espera=s=>new Promise(r=>setTimeout(r,s*1000)),num=(x,a,b,d=0)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):d;
/** cartelito con el apodo, arriba de la cabeza. Se agranda un poco cuando habla */
export function cartel(W){const c=document.createElement('canvas');c.width=512;c.height=112;const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));m.center.set(.5,0);m.renderOrder=8;let f='';m.userData.pon=(n,habla,mudo)=>{const g=n+habla+mudo;if(g===f)return;f=g;k.clearRect(0,0,512,112);if(!n)return;k.font='700 54px Rubik,system-ui,sans-serif';const an=Math.min(440,k.measureText(n).width),ic=habla||mudo?54:0,w=an+ic+56,x=(512-w)/2;k.fillStyle=habla?'#1f9c86':'rgba(43,32,48,.80)';k.beginPath();k.roundRect(x,12,w,84,30);k.fill();k.fillStyle='#fbf1da';k.textBaseline='middle';k.fillText(n,x+28+ic,56,440);if(ic){k.save();k.translate(x+46,55);k.beginPath();k.moveTo(-17,-8);k.lineTo(-7,-8);k.lineTo(5,-19);k.lineTo(5,19);k.lineTo(-7,8);k.lineTo(-17,8);k.fill();k.strokeStyle='#fbf1da';k.lineWidth=5;k.lineCap='round';k.beginPath();if(mudo){k.moveTo(13,-9);k.lineTo(25,9);k.moveTo(25,-9);k.lineTo(13,9)}else{k.arc(6,0,14,-.8,.8)}k.stroke();k.restore()}t.needsUpdate=true};return m}
export function salas(W,{nombres,cambio,aviso,yo=()=>({}),A={}}){let R=null,S=null,env=0,firma='',calla=0,vozT=[];const mudos=new Set;
 // bloqueados: se recuerdan en este aparato, por el numero al azar del aparato del otro
 const LB='bunch-bloq',leeB=()=>{try{const b=JSON.parse(localStorage.getItem(LB)||'[]');return Array.isArray(b)?b.filter(x=>x&&typeof x.u==='string'):[]}catch(e){return[]}},ponB=b=>{try{localStorage.setItem(LB,JSON.stringify(b.slice(-200)))}catch(e){}};let bloq=leeB();
 const APAR=(()=>{try{let a=localStorage.getItem('bunch-apar');if(!/^[0-9a-f]{12}$/.test(a||'')){a=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('bunch-apar',a)}return a}catch(e){return''}})();
 const malo=o=>!!o.u&&bloq.some(b=>b.u===o.u);const G={t0:0,codigo:'',gente:1,estado:'',lista:new Map,
  /** null mientras no se sabe; false si esta vista no puede conectarse */
  async hay(){if(R)return true;try{R=await window.claude?.use?.('room')||null}catch(e){R=null}return!!R},
  async crear(){if(!await G.hay())return'roomOff';for(let i=0;i<4;i++){const c=String(Math.floor(1e5+Math.random()*9e5)),r=await entra(c,true);if(r!=='ocupada')return r}return'roomOff'},
  async unir(c){if(!/^\d{6}$/.test(c))return'sixDigits';if(c===G.codigo)return'';if(!await G.hay())return'roomOff';return entra(c,false)},
  /** la sala publica del Arcade: la primera con lugar */
  publica:false,async unirPublica(){if(G.publica)return'';if(!await G.hay())return'roomOff';for(let i=1;i<=6;i++){const r=await entra('arcade-'+i,null);if(!r){G.publica=true;cambio();return''}if(r!=='roomFull')return r}return'roomFull'},
  /** lo mejor de cada uno, para la pizarra */
  amigos:()=>[...G.lista.values()].filter(o=>o.a).map(o=>o.a),
  marcas:()=>[...G.lista.values()].filter(o=>o.n&&Array.isArray(o.d?.q)).map(o=>[o.n,o.d.q.slice(0,6).map(x=>num(x,0,99999))]),
  salir(){G.publica=false;const s=S;S=null;G.codigo='';G.gente=1;G.t0=0;for(const o of G.lista.values())quita(o);G.lista.clear();try{s?.leave()}catch(e){}cambio()},
  /** lo que sale del microfono: van los tres ultimos trozos, por si se pierde alguno */
  habla(t,n){if(!S)return;vozT=[t,...vozT].slice(0,4);calla=.6;S.presence({z:[n,...vozT]}).catch(()=>{})},
  /** la gente de la sala, para la lista: apodo, personaje, si habla y si la silenciaste */
  gentes:()=>[...G.lista].filter(([,o])=>o.n&&!malo(o)).map(([k,o])=>({k,a:o.ap||o.n,n:o.n,habla:o.habla>0,mudo:mudos.has(k)})),
  bloqueados:()=>bloq.map(b=>({u:b.u,a:apodo(b.a)||'?'})),
  bloquea(k){const o=G.lista.get(k);if(!o?.u)return false;if(!malo(o)){bloq.push({u:o.u,a:o.ap||o.n});ponB(bloq)}o.par?.cierra();o.par=null;cambio();return true},
  desbloquea(u){bloq=bloq.filter(b=>b.u!==u);ponB(bloq);cambio()},
  /** datos para una denuncia por correo */
  datosDe(k){const o=G.lista.get(k);return o?{apodo:o.ap||o.n,personaje:o.n,aparato:o.u||'',sala:G.publica?'public arcade':G.codigo}:null},
  silencia(k){mudos.has(k)?mudos.delete(k):mudos.add(k);const o=G.lista.get(k);if(o&&mudos.has(k)){o.par?.cierra();o.par=null}cambio()},
  paso};
 W.amigos=G.amigos;   // los ojos siguen al amigo que tenes cerca
 async function entra(c,nueva){G.salir();let s;try{s=await R.join('bunch-'+c)}catch(e){return'roomOff'}
  const t0=G.t0=Date.now()+Math.random();s.presence({v:1,t:t0});for(let i=0;i<(nueva?6:window.BUNCH_WEB?72:14)&&!otros(s).length;i++)await espera(.25);await espera(.35);const o=otros(s);
  if(nueva===true&&o.length){s.leave();return'ocupada'}if(nueva===false&&!o.length){s.leave();return window.BUNCH_FALLO?'noLink':'noRoom'}if(o.filter(p=>+p.presence.t<t0).length>=MAX){s.leave();return'roomFull'}
  S=s;G.codigo=c;firma='';s.onPeers(q=>{if(S===s)gente(q)},()=>{if(S===s){G.salir();aviso('roomLost')}});cambio();W.son?.('entra');return''}
 const otros=s=>s.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence?.v===1);
 function gente(q){const vivos=new Set;for(const p of otros(S).sort((a,b)=>a.presence.t-b.presence.t).slice(0,MAX)){vivos.add(p.peer);const d=p.presence,n=nombres.includes(d.c)?d.c:null;if(!n)continue;let o=G.lista.get(p.peer);if(!o){o={n:null,a:null,pos:new T.Vector3,ya:false,yaw:0,e:null};G.lista.set(p.peer,o);aviso('cameIn',apodo(d.n)||n);W.son?.('entra')}
   o.d=d;o.u=typeof d.u==='string'&&/^[0-9a-f]{12}$/.test(d.u)?d.u:'';if(Array.isArray(d.p))o.pos.set(num(d.p[0],-40,100),num(d.p[1],-6,30),num(d.p[2],-40,40));o.yaw=num(d.y,-99,99);const ap=apodo(d.n);if(ap!==o.ap){o.ap=ap;o.ca&&=(W.s.remove(o.ca),null)}if(d.z&&!mudos.has(p.peer)&&!malo(o)&&W.ac&&A.voces>0){o.par??=new Parlante(W.ac,W.sale||W.ac.destination);o.par.llega(d.z)}
   if(o.n!==n){o.n=n;const pide=o.pide={};animal(W,n).then(a=>{if(o.pide!==pide||o.fuera){W.s.remove(a.m);return}if(o.a)W.s.remove(o.a.m);o.a=a;a.m.userData.otro=true;a.m.position.copy(o.pos);a.m.rotation.y=o.yaw;o.e=null;o.k=null;aplica(o)}).catch(()=>{o.n=null})}else aplica(o)}
  for(const[k,o]of G.lista)if(!vivos.has(k)){G.lista.delete(k);quita(o);if(o.n){aviso('wentOut',o.ap||o.n);W.son?.('sale')}}const c=G.lista.size+1;if(c!==G.gente){G.gente=c;cambio()}}
 function quita(o){o.fuera=true;o.par?.cierra();o.par=null;if(o.ca)W.s.remove(o.ca);if(o.a)W.s.remove(o.a.m)}
 function aplica(o){const a=o.a,d=o.d;if(!a)return;const k=JSON.stringify(d.k||{});if(k!==o.k){o.k=k;const q={};for(const l of['head','eyes','neck','back']){const i=d.k?.[l];if(typeof i==='string'&&tiene(datos().info,i))q[l]=i}vestir(W,a,q)}const cs=limpia(d.o);pinta(a,cs).catch(()=>{});if(tiene(a.A,d.a)&&(d.a!==a.an||d.e!==o.e)){poner(a,d.a,.12,true)}o.e=d.e;if(tiene(GESTOS,d.g))a.vida.gesto(d.g);a.A[a.an].timeScale=num(d.s,.1,3,1)}
 function paso(dt){if(!S)return;if(calla>0&&(calla-=dt)<=0){vozT=[];S.presence({z:null}).catch(()=>{})}if((env-=dt)<=0&&W.P){env=.085;const P=W.P,r=x=>Math.round(x*100)/100;P.cuenta??=0;if(P.ultA!==P.an||P.ultN!==P.anN){P.ultA=P.an;P.ultN=P.anN;P.cuenta++}const d={c:P.n,u:APAR,p:[r(W.pos.x),r(W.pos.y),r(W.pos.z)],y:r(W.yaw),a:P.an,e:P.cuenta,s:r(P.A[P.an].timeScale),g:P.vida.g,b:r(W.voz||0),k:P.que||{},q:W.ar?.marca()||[],...yo()},f=JSON.stringify(d);if(f!==firma){firma=f;S.presence(d).catch(()=>{})}}
  for(const o of G.lista.values()){const a=o.a;if(!a)continue;a.m.visible=(o.d.zn||'')===(W.zona||'')&&!malo(o);{const e=num(o.d.h,.5,1,1),x=a.m.scale.x;if(Math.abs(x-e)>.001)a.m.scale.setScalar(x+(e-x)*Math.min(1,dt*7))}if(W.zona==='arcade'&&o.d.so)W.ar?.oyeCancion(o.d.so);if(W.zona)a.mat.userData.u.uLuz.value.set(.32,1);else a.mat.userData.u.uLuz.value.set(1,1);a.vida.antes();const m=a.m;if(m.position.distanceToSquared(o.pos)>9)m.position.copy(o.pos);else m.position.lerp(o.pos,1-Math.exp(-dt*12));let y=o.yaw-m.rotation.y;y=Math.atan2(Math.sin(y),Math.cos(y));m.rotation.y+=y*(1-Math.exp(-dt*14));a.mx.update(dt);m.updateMatrixWorld(true);const di=m.position.distanceTo(W.pos);let bo=num(o.d.b,0,1);if(o.par){const dx=m.position.x-W.pos.x,dz=m.position.z-W.pos.z,v=o.par.paso(a.m.visible?di:99,(dx*Math.cos(W.az)-dz*Math.sin(W.az))/Math.max(1,di),A.voces);if(v>0){bo=Math.max(bo,v);o.habla=.4}}o.habla=Math.max(0,(o.habla||0)-dt);a.vida.tick(dt,di<5?W.pos.clone().setY(W.pos.y+.7):null,bo);
   if(A.nombres){if(!o.ca){o.ca=cartel(W);W.s.add(o.ca)}const k=[...G.lista].find(q=>q[1]===o)[0];o.ca.userData.pon(o.ap||o.n,o.habla>0,mudos.has(k));o.ca.visible=m.visible&&di<22&&W.pj?.m?.g!=='hide';const e=Math.min(2.2,Math.max(1,di/5));o.ca.scale.set(1.15*e,.252*e,1);o.ca.position.set(m.position.x,m.position.y+(ALTO[a.n]||1.15),m.position.z)}else if(o.ca)o.ca.visible=false}}
 return G}
