// El fantasma: Rascal todo negro, con los brazos en cruz. Sin efectos: flota y nada mas. Solo lo llama la cuenta bunch. Atraviesa todo, va por un jugador y despues por otro.
// En una sala lo mueve quien lo llamo; si se va, sigue el que entro primero. Los demas preguntan al servidor si esa sala tiene permiso antes de creerlo.
// A quien toca lo decide el aparato del tocado.
import*as T from'three';import{HORA}from'./cara.js?v=5c0acd0b';
const V3=T.Vector3,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),num=(x,a,b)=>Number.isFinite(x)?cl(x,a,b):0,ZO=['','arcade','laberinto','cocina','esmalte','laboratorio'];
/** que parte de los colores se queda sin textura mientras esta */
export const BLANCAS=.55;
export const TOCA=.78,GRACIA=6;
/** cuanto dura el baneo, en dias (nunca menos de 3). -1 es para siempre */
export const CASTIGO=r=>r<.60?3:r<.85?7:r<.97?30:-1;
export function fantasma(W,{SA,PA,alTocar,volumen=()=>1,jugando=()=>true,duenio=()=>false,permiso=async()=>false}){let per={c:'',ok:false,t:-1e9,va:false};
 const deja=()=>{const c=SA?.codigo;if(!c)return false;if(per.c!==c)per={c,ok:false,t:-1e9,va:false};if(per.ok)return true;const t=performance.now();if(!per.va&&t-per.t>12000){const p=per;p.va=true;p.t=t;permiso(c).then(x=>{p.ok=x}).catch(()=>{}).finally(()=>{p.va=false})}return false};
 let m=null,cargando=null,bu=null,so=null,F=null,fin=0,vis=0,sin=0;const u={t:{value:0}},v=new V3,q=new V3,net=new V3;
 const trae=()=>cargando??=Promise.all([fetch('sombra.json').then(r=>r.json()),fetch('sombra.mp3').then(r=>r.arrayBuffer())]).then(async([J,a])=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(J.p.map(x=>x/1000),3));g.setIndex(J.i);
  m=new T.Group;m.userData.otro=m.userData.siempre=true;m.visible=false;const c=new T.Mesh(g,new T.MeshBasicMaterial({color:0,fog:false,side:T.DoubleSide}));c.frustumCulled=false;m.add(c);W.s.add(m);
  try{if(W.ac)bu=await W.ac.decodeAudioData(a);else G.crudo=a}catch(e){}return m}).catch(e=>{cargando=null;throw e});
 // ---- quien esta
 const yo=()=>PA?.yo,todos=()=>{const L=[{id:yo(),t:SA?.t0||0,z:W.zona||'',p:W.pos,yo:true}];if(SA?.codigo)for(const o of SA.lista.values())if(o.n&&typeof o.d?.id==='string')L.push({id:o.d.id.slice(0,6),t:+o.d.t||0,z:ZO.includes(o.d.zn||'')?o.d.zn||'':'?',p:o.pos,o});return L},
  jefe=L=>{const a=L[0];return!L.some(x=>!x.yo&&x.t<a.t)};
 const presas=()=>{const L=todos().filter(x=>x.z!=='?');return L},azar=()=>{const L=presas();return L[Math.floor(Math.random()*L.length)]};
 /** un lugar cualquiera del mapa, pero nunca encima de alguien */
 const donde=(z,p)=>{for(let i=0;i<40;i++){const a=Math.random()*6.283,r=z?8+Math.random()*7:Math.sqrt(Math.random())*21;if(z)v.set(p.x+Math.cos(a)*r,p.y+.6,p.z+Math.sin(a)*r);else v.set(Math.cos(a)*r,.9+Math.random()*2.2,Math.sin(a)*r);if(Math.hypot(v.x-p.x,v.z-p.z)>(z?7.5:10))break}return v.clone()};
 const suena=()=>{if(!W.ac||!bu||so)return;const A=W.ac,s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?.();s.buffer=bu;s.loop=true;s.loopStart=.12;s.loopEnd=Math.min(bu.duration,7.95);g.gain.value=0;s.connect(g);if(p)g.connect(p).connect(W.sale||A.destination);else g.connect(W.sale||A.destination);s.start(0,.12);so={s,g,p}},
  calla=()=>{if(!so)return;const x=so;so=null;try{x.g.gain.setTargetAtTime(0,W.ac.currentTime,.06);x.s.stop(W.ac.currentTime+.4)}catch(e){}W.volumen?.()};
 const empieza=(z,p,a,t=0,demo=false)=>{F={z,p:p.clone(),a,t,demo,esp:0,visto:performance.now(),sq:0,mudo:false};vis=0;sin=0;trae().catch(()=>{F=null})};
 const termina=()=>{if(!F)return;F=null;fin=5;per.ok=false;per.t=performance.now();calla();if(m)m.visible=false;HORA.uBl.value=0};
 const G={get hay(){return!!F},get estado(){return F&&{z:F.z,p:F.p.toArray(),a:F.a,t:F.t,vis}},trae,termina,
  /** lo llama a proposito. demo: para mirarlo sin castigo, solo para vos */
  llama(demo=false,p=null){const o=demo?{id:yo(),z:W.zona||'',p:W.pos}:azar();empieza(o.z,p||donde(o.z,o.p),o.id,0,demo);F.mio=true;return F},
  paquete(){if(F&&!F.demo&&F.jefe)return[ZO.indexOf(F.z),...F.p.toArray().map(x=>Math.round(x*100)/100),F.a||'',Math.round(F.t*10)/10];return fin>0?0:undefined},
  paso(dt){u.t.value+=dt;if(fin>0)fin-=dt;const L=todos(),mando=jefe(L);
   if(!F){// ---- ¿otro lo esta viendo?
    for(const x of L){const g=x.o?.d?.gh;if(Array.isArray(g)&&g.length===6&&Number.isInteger(g[0])&&ZO[g[0]]!==undefined&&fin<=0&&deja()){empieza(ZO[g[0]],v.set(num(g[1],-60,140),num(g[2],-8,30),num(g[3],-60,60)),String(g[4]).slice(0,6),num(g[5],0,900));break}}
    return}
   const solo=!SA?.codigo;if(F.demo&&!solo){termina();return}
   // ---- lo que dice quien lo mueve
   F.jefe=F.mio||F.demo||mando&&!L.some(x=>Array.isArray(x.o?.d?.gh));let hay=F.jefe;for(const x of L){const g=x.o?.d?.gh;if(g===0&&x.id===F.de){termina();return}if(!Array.isArray(g)||g.length!==6)continue;hay=true;if(F.jefe||!Number.isInteger(g[0])||ZO[g[0]]===undefined)continue;const k=g.join();if(k!==F.k){F.k=k;F.de=x.id;F.a=String(g[4]).slice(0,6);F.t=Math.max(F.t,num(g[5],0,900));net.set(num(g[1],-60,140),num(g[2],-8,30),num(g[3],-60,60));if(F.z!==ZO[g[0]]){F.z=ZO[g[0]];F.p.copy(net);vis=0}else if(F.p.distanceTo(net)>6)F.p.copy(net);else F.p.lerp(net,.25)}}
   sin=hay?0:sin+dt;if(sin>7){termina();return}
   if(solo&&!jugando()){if(so)so.g.gain.setTargetAtTime(0,W.ac.currentTime,.1);return}
   F.t+=dt;let a=L.find(x=>x.id===F.a);
   if(F.jefe){if(F.t>(F.demo?90:240)){termina();return}if(!a){const o=presas();if(!o.length){termina();return}a=o[Math.floor(Math.random()*o.length)];F.a=a.id;F.t=Math.max(0,F.t-60)}
    // si su presa se fue a otro lugar, la va a buscar ahi
    if(a.z!==F.z&&a.z!=='?'){if((F.esp+=dt)>3){F.esp=0;F.z=a.z;F.p.copy(donde(a.z,a.p));vis=0}}else F.esp=0}
   else if(!a){let c=1e9;for(const x of L)if(x.z===F.z){const d=x.p.distanceTo(F.p);if(d<c){c=d;a=x}}}
   // ---- se acerca sin apuro y sin parar; cada vez un poco mas rapido. Corriendo te escapas, caminando no
   const va=Math.min(3.9,2.35+F.t*.011);if(a&&a.z===F.z){q.copy(a.p);q.y+=.12;const d=q.sub(F.p),l=d.length();/* recien aparecido se queda mirando */if(l>(vis<GRACIA&&F.z===(W.zona||'')?2.8:.05))F.p.addScaledVector(d,Math.min(1,va*dt/l))}
   const aca=F.z===(W.zona||'');if(!m){return}m.visible=aca;/* mientras esta, muchas texturas se ven blancas */HORA.uBl.value=aca?BLANCAS:0;const d=aca?Math.hypot(F.p.x-W.pos.x,F.p.z-W.pos.z):99,dy=Math.abs(F.p.y-W.pos.y-.12);
   if(aca){vis+=dt;m.position.copy(F.p);m.position.y+=.55+Math.sin(u.t.value*1.5)*.13;const y=a&&a.z===F.z?Math.atan2(a.p.x-F.p.x,a.p.z-F.p.z):m.rotation.y;let g=y-m.rotation.y;g=Math.atan2(Math.sin(g),Math.cos(g));m.rotation.y+=g*Math.min(1,dt*4);}
   // ---- su voz, sin parar
   if(G.crudo&&W.ac&&!bu){const c=G.crudo;G.crudo=null;W.ac.decodeAudioData(c).then(b=>bu=b).catch(()=>{})}suena();if(so){const t=W.ac.currentTime,n=aca?cl(1-d/24,0,1):0;so.g.gain.setTargetAtTime(aca&&W.on!==false?volumen()*(.16+1.9*n*n*n):0,t,.12);if(so.p&&d>.01){const dx=F.p.x-W.pos.x,dz=F.p.z-W.pos.z;so.p.pan.setTargetAtTime(cl((dx*Math.cos(W.az)-dz*Math.sin(W.az))/Math.max(1.5,d),-1,1)*.75,t,.1)}}
   // ---- te toca
   if(aca&&vis>GRACIA&&d<TOCA&&dy<1.5&&W.P){const demo=F.demo;F.mudo=true;alTocar(demo?0:CASTIGO(Math.random()));if(solo)termina();else{calla();m.visible=false}}}};
 return G}
