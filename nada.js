// NOTHING14: un jugador que no es nadie. Solo existe en la sala NOTHING, y solo a veces: una de cada cinco. Se sortea una vez, cuando la sala empieza, y vale para todos. Es Pompom pintado de gris con los colores de siempre.
// Mientras habla (voz14.mp3, 25 segundos) esta quieto y mira. Apenas termina, grita y corre a todos, atraviesa paredes y va a cualquier lugar. Solo se salva quien sale de la sala.
// Lo mueve quien entro primero; si deja de llegar, cada uno sigue solo. A quien toca lo decide el aparato del tocado.
import*as T from'three';import{animal,poner}from'./mundo.js?v=b8ab8b08';import{pinta}from'./pintura.js?v=b8ab8b08';import{cartel}from'./salas.js?v=b8ab8b08';
const V3=T.Vector3,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),num=(x,a,b)=>Number.isFinite(x)?cl(x,a,b):0,ZO=['','arcade','laberinto','cocina','esmalte'];
export const SALA='NOTHING',NOMBRE='NOTHING14',CANCION=25.3,SUERTE=1/5,GRISES=[27,26,28,29],TOCA=.8,CASA_=[.9,.1,6.6];
export function nada(W,{SA,PA,alTocar,volumen=()=>1,nombres=()=>true,llega=()=>{},vale=async()=>false}){let F=null,a=null,ca=null,cargando=null,BU={},so=null;const v=new V3,q=new V3,ray=new T.Raycaster,net=new V3;
 const trae=()=>cargando??=Promise.all([animal(W,'Pompom').then(async x=>{a=x;a.m.userData.otro=a.m.userData.siempre=true;a.m.visible=false;await pinta(a,GRISES).catch(()=>{});ca=cartel(W);ca.visible=false;ca.userData.siempre=true;W.s.add(ca)}),...['voz14','grito'].map(n=>W.ac?fetch(n+'.mp3').then(r=>r.arrayBuffer()).then(b=>W.ac.decodeAudioData(b)).then(b=>{BU[n]=b}).catch(()=>{}):null)]).catch(()=>{cargando=null});
 const calla=()=>{if(!so)return;const x=so;so=null;try{x.g.gain.setTargetAtTime(0,W.ac.currentTime,.03);x.s.stop(W.ac.currentTime+.25)}catch(e){}};
 const suena=(n,en=0)=>{if(so?.n===n||!W.ac||!BU[n])return;calla();const A=W.ac,s=A.createBufferSource(),g=A.createGain(),p=n==='grito'?A.createStereoPanner?.():null;s.buffer=BU[n];s.loop=n==='grito';g.gain.value=0;s.connect(g);if(p)g.connect(p).connect(W.sale||A.destination);else g.connect(W.sale||A.destination);s.start(0,en);so={n,s,g,p,t0:A.currentTime-en}};
 const yo=()=>PA?.yo,todos=()=>{const L=[{id:yo(),t:SA.t0||0,z:W.zona||'',p:W.pos,yo:true}];for(const o of SA.lista.values())if(o.n&&typeof o.d?.id==='string')L.push({id:o.d.id.slice(0,6),t:+o.d.t||0,z:ZO.includes(o.d.zn||'')?o.d.zn||'':'?',p:o.pos,o});return L.sort((x,y)=>x.t-y.t)};
 const piso=(p,z,alto)=>{if(z!==(W.zona||'')||!W.bvh)return null;ray.ray.origin.set(p.x,p.y+alto,p.z);ray.ray.direction.set(0,-1,0);const h=W.bvh.raycastFirst(ray.ray,T.DoubleSide);return h?h.point.y:null};
 const fuera=()=>{F=null;calla();if(a)a.m.visible=false;if(ca)ca.visible=false};
 const G={SALA,NOMBRE,get hay(){return!!F&&F.si===true&&!!a},/** bunch lo llama (el servidor ya dijo que si): aparece aunque el sorteo haya dicho que no */llama(){if(!F||F.si===true)return false;F.si=true;F.fz=true;trae();return true},get sorteo(){return F?F.si:undefined},get estado(){return F&&F.si===true&&{t:F.t,z:F.z,p:F.p.toArray(),a:F.a,jefe:F.jefe,cara:a?.m.visible,suena:so?.n||''}},termina:fuera,
  /** para las pruebas: adelanta la cancion, o fija la suerte */salta(t){if(F)F.t=t},fija:null,
  paquete(){return F?.si!==true?{nf:F&&F.si===false?0:undefined,nk:undefined,np:undefined}:{nf:F.fz?2:1,nk:Math.floor(F.t),np:F.jefe?[ZO.indexOf(F.z),...F.p.toArray().map(x=>Math.round(x*100)/100),Math.round(F.y*100)/100,F.a||'']:undefined}},
  /** el ultimo pedacito de lo que sonaba, trabado, como cuando se cuelga un juego */
  traba(ms){calla();if(!W.ac||!BU.grito)return;const A=W.ac,s=A.createBufferSource(),g=A.createGain();s.buffer=BU.grito;s.loop=true;s.loopStart=.6;s.loopEnd=.69;g.gain.value=volumen()*.9;s.connect(g).connect(W.sale||A.destination);s.start(0,.6);s.stop(A.currentTime+ms/1000)},
  paso(dt){if(SA?.codigo!==SALA){if(F)fuera();return}
   if(!F){F={si:null,w:0,t:0,z:'',p:new V3(...CASA_),y:0,a:'',esp:0,jefe:false,k:'',kt:0,an:'',c:SA.t0}}
   if(F.si===null){/* el sorteo: si alguien ya lo sabe, vale ese. Si no, lo hace el que entro primero */F.w+=dt;const L=todos();for(const x of L){const f=x.o?.d?.nf;if(f===0||f===1)F.si=F.si||f===1}if(F.si===null&&(L[0].yo?F.w>1.5:F.w>6))F.si=G.fija??Math.random()<SUERTE;if(F.si===true)trae()}
   /* alguien dice que bunch lo llamo: se le pregunta al servidor antes de creerle */
   if(F.si!==true){if((F.pr=(F.pr||0)-dt)<=0&&todos().some(x=>x.o?.d?.nf===2)){F.pr=4;const f=F;Promise.resolve(vale()).then(v=>{if(v&&F===f&&F.si!==true){F.si=true;F.fz=true;trae()}}).catch(()=>{})}if(F.si!==true)return}
   if(!a||!a.m.parent&&!W.s)return;if(!F.ya){F.ya=true;llega()}const L=todos(),caza=F.t>=CANCION;
   // la cancion de todos va junta: manda la del que entro primero
   /* no empieza a contar hasta tener la voz cargada (8 s como mucho) */F.t+=F.t===0&&W.ac&&!BU.voz14&&(F.es=(F.es||0)+dt)<8?0:dt;F.kt+=dt;for(const x of L){const k=x.o?.d?.nk;if(Number.isInteger(k)&&k>=0&&k<3600&&k>F.t+.9)F.t=k}
   const pri=L[0];let g=null;if(!pri.yo){g=pri.o.d?.np;if(Array.isArray(g)&&g.length===6&&ZO[g[0]]!==undefined){const k=g.join();if(k!==F.k){F.k=k;F.kt=0;net.set(num(g[1],-60,140),num(g[2],-8,30),num(g[3],-60,60));F.y=num(g[4],-9,9);F.a=String(g[5]).slice(0,6);if(F.z!==ZO[g[0]]){F.z=ZO[g[0]];F.p.copy(net)}}}else g=null}F.jefe=pri.yo;const solo=F.jefe||!g||F.kt>2.5;
   let an='Idle',ve=1;
   if(F.t<CANCION){/* quieto. Gira despacio para mirar al que tiene mas cerca */let c=null,d=99;for(const x of L)if(x.z===''){const e=Math.hypot(x.p.x-F.p.x,x.p.z-F.p.z);if(e<d){d=e;c=x}}if(c&&d>.2){const y=Math.atan2(c.p.x-F.p.x,c.p.z-F.p.z);let e=y-F.y;e=Math.atan2(Math.sin(e),Math.cos(e));F.y+=e*Math.min(1,dt*1.6)}F.z='';F.p.x=CASA_[0];F.p.z=CASA_[2];const h=piso(F.p,'',1.2);if(h!==null)F.p.y=h;F.a=c?.id||''}
   else if(solo){const tc=F.t-CANCION;/* primero el que este mas cerca; no cambia de presa hasta agarrarla o perderla */
    let p=L.find(x=>x.id===F.a&&x.z!=='?');if(!p||F.nue===undefined){let d=1e9;F.nue=1;p=null;for(const x of L)if(x.z!=='?'){const e=x.p.distanceTo(F.p)+(x.z===F.z?0:500);if(e<d){d=e;p=x}}F.a=p?.id||''}
    if(p){if(p.z!==F.z){if((F.esp+=dt)>2.2){F.esp=0;F.z=p.z;const r=Math.random()*6.283;F.p.set(p.p.x+Math.cos(r)*9,p.p.y,p.p.z+Math.sin(r)*9)}}else{F.esp=0;const va=Math.min(7.2,4.5+tc*.045);if(tc>.25){q.copy(p.p).sub(F.p);const dy=q.y;q.y=0;const d=q.length();if(d>.05){F.p.addScaledVector(q,Math.min(1,va*dt/d));const y=Math.atan2(q.x,q.z);let e=y-F.y;e=Math.atan2(Math.sin(e),Math.cos(e));F.y+=e*Math.min(1,dt*11)}an='Run';ve=va/4;
      const h=piso(F.p,F.z,1.1);let y=h??p.p.y;if(d<5&&p.p.y>y+.5)y=p.p.y;const s=(y>F.p.y?5:8)*dt;F.p.y+=cl(y-F.p.y,-s,s)}}}}
   else{const d=F.p.distanceTo(net);if(d>5)F.p.copy(net);else F.p.lerp(net,1-Math.exp(-dt*11));if(F.t-CANCION>.25){an='Run';ve=1.3}}
   // ---- lo que se ve
   const aca=F.z===(W.zona||''),d=aca?Math.hypot(F.p.x-W.pos.x,F.p.z-W.pos.z):99,dy=Math.abs(F.p.y-W.pos.y);a.m.visible=aca;ca.visible=aca&&nombres()&&d<26;
   if(aca){a.vida.antes();if(a.an!==an)poner(a,an,.15,true);a.A[a.an].timeScale=ve;a.m.position.copy(F.p);a.m.rotation.y=F.y;a.mat.userData.u.uLuz.value.set(W.zona?.32:1,1);a.mx.update(dt);a.m.updateMatrixWorld(true);a.vida.tick(dt,d<14?v.copy(W.pos).setY(W.pos.y+.7):null,caza?.9:0);const e=Math.min(2.2,Math.max(1,d/5));ca.userData.pon(NOMBRE,false,false);ca.scale.set(1.15*e,.252*e,1);ca.position.set(F.p.x,F.p.y+1.52,F.p.z)}
   // ---- lo que se oye: la cancion igual en todos lados; el grito, mas fuerte cuanto mas cerca
   if(W.ac){const t=W.ac.currentTime,vo=W.on!==false?volumen():0;if(F.t<CANCION){if(so?.n==='voz14'&&Math.abs(t-so.t0-F.t)>1.2)calla();suena('voz14',Math.min(F.t,CANCION-.05));so?.g.gain.setTargetAtTime(vo*.95,t,.08)}else if(F.t-CANCION<.15)calla();else{suena('grito');if(so){const n=aca?cl(1-d/30,0,1):0;so.g.gain.setTargetAtTime(vo*(aca?.22+.78*n*n:.10),t,.07);so.p?.pan.setTargetAtTime(d<90&&d>.1?cl(((F.p.x-W.pos.x)*Math.cos(W.az)-(F.p.z-W.pos.z)*Math.sin(W.az))/Math.max(1.5,d),-1,1)*.7:0,t,.08)}}}
   if(F.t-CANCION>.8&&aca&&d<TOCA&&dy<1.4&&W.P)alTocar()}};
 return G}
