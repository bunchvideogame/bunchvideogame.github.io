// El fantasma: una silueta negra con los brazos en cruz. Aparece muy de vez en cuando, atraviesa todo, va por un jugador y despues por otro.
// En una sala lo mueve uno solo (el que entro primero) y los demas lo ven en el mismo lugar. A quien toca lo decide el aparato del tocado.
import*as T from'three';
const V3=T.Vector3,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),num=(x,a,b)=>Number.isFinite(x)?cl(x,a,b):0,ZO=['','arcade','laberinto','cocina','esmalte','laboratorio'];
/** cada minuto jugado hay una chance en RARO. En media hora de juego, mas o menos 3 de cada 100 */
export const RARO=1000,TOCA=.78,GRACIA=6;
/** cuanto dura el castigo, en minutos. -1 es para siempre */
export const CASTIGO=r=>r<.60?10:r<.85?60:r<.97?1440:-1;
export function fantasma(W,{SA,PA,alTocar,volumen=()=>1,jugando=()=>true}){
 let m=null,eco=[],mota=null,cargando=null,bu=null,so=null,F=null,min=0,fin=0,vis=0,sin=0;const u={t:{value:0},k:{value:0}},v=new V3,q=new V3,net=new V3;
 const trae=()=>cargando??=Promise.all([fetch('sombra.json').then(r=>r.json()),fetch('sombra.mp3').then(r=>r.arrayBuffer())]).then(async([J,a])=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(J.p.map(x=>x/1000),3));g.setIndex(J.i);
  const mat=(op,re)=>{const k=new T.ShaderMaterial({uniforms:{...u,re:{value:re},op:{value:op}},transparent:op<1,depthWrite:op===1,side:T.DoubleSide,
   vertexShader:`uniform float t,k,re;float h(float n){return fract(sin(n*91.345)*47453.5);}void main(){vec3 p=position;float T=t-re;
    /* nunca queda quieto: se estira, tiembla y cada tanto un pedazo se corre de lugar */
    float a=abs(p.x);p.y+=sin(T*1.3+p.x*2.1)*.045*a+sin(T*7.+p.x*9.)*.012*a;p.z+=sin(T*1.9+p.y*5.)*.03+cos(T*1.1+p.x*3.)*.05*a;
    p.x+=sin(T*2.3+p.y*6.)*.022*(1.+k)+sin(T*11.+p.y*23.)*.008*(1.+2.*k);
    float ab=smoothstep(.45,-.35,p.y);p.x+=sin(T*2.1+p.y*9.)*.07*ab;p.z+=cos(T*1.7+p.y*8.)*.07*ab;p.y-=ab*.06*sin(T*3.+p.x*30.);
    float fr=floor(p.y*13.),gr=floor(T*8.),e=step(.90-.10*k,h(fr*3.1+gr));p.x+=e*(h(fr+gr*1.7)-.5)*(.34+.5*k);
    p*=1.+.03*sin(T*5.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:'uniform float op;void main(){gl_FragColor=vec4(0.,0.,0.,op);}'});return k};
  m=new T.Group;m.userData.otro=m.userData.siempre=true;m.visible=false;const c=new T.Mesh(g,mat(1,0));c.frustumCulled=false;m.add(c);
  for(const[o,r]of[[.34,.16],[.16,.34]]){const e=new T.Mesh(g,mat(o,r));e.frustumCulled=false;e.userData.otro=e.userData.siempre=true;e.visible=false;e.renderOrder=5;eco.push({m:e,p:new V3,r});W.s.add(e)}
  const n=44,P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*2.4*Math.random();P[i*3+1]=Math.random();P[i*3+2]=(Math.random()-.5)*.5}const pg=new T.BufferGeometry;pg.setAttribute('position',new T.BufferAttribute(P,3));
  mota=new T.Points(pg,new T.ShaderMaterial({uniforms:u,vertexShader:'uniform float t;void main(){vec3 p=position;float f=fract(p.y+t*.16);p.y=-.5+f*2.3;p.x+=sin(t*1.3+p.y*4.+position.y*40.)*.10;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(26.,(1.-f)*60./max(.4,-q.z));}',fragmentShader:'void main(){vec2 p=gl_PointCoord-.5;if(length(p*vec2(1.9,1.))>.5)discard;gl_FragColor=vec4(0.,0.,0.,1.);}'}));mota.frustumCulled=false;m.add(mota);W.s.add(m);
  try{if(W.ac)bu=await W.ac.decodeAudioData(a);else G.crudo=a}catch(e){}return m}).catch(e=>{cargando=null;throw e});
 // ---- quien esta
 const yo=()=>PA?.yo,todos=()=>{const L=[{id:yo(),t:SA?.t0||0,z:W.zona||'',p:W.pos,yo:true}];if(SA?.codigo)for(const o of SA.lista.values())if(o.n&&typeof o.d?.id==='string')L.push({id:o.d.id.slice(0,6),t:+o.d.t||0,z:ZO.includes(o.d.zn||'')?o.d.zn||'':'?',p:o.pos,o});return L},
  jefe=L=>{const a=L[0];return!L.some(x=>!x.yo&&x.t<a.t)};
 const azar=()=>{const L=todos().filter(x=>x.z!=='?');return L[Math.floor(Math.random()*L.length)]};
 /** un lugar cualquiera del mapa, pero nunca encima de alguien */
 const donde=(z,p)=>{for(let i=0;i<40;i++){const a=Math.random()*6.283,r=z?8+Math.random()*7:Math.sqrt(Math.random())*21;if(z)v.set(p.x+Math.cos(a)*r,p.y+.6,p.z+Math.sin(a)*r);else v.set(Math.cos(a)*r,.9+Math.random()*2.2,Math.sin(a)*r);if(Math.hypot(v.x-p.x,v.z-p.z)>(z?7.5:10))break}return v.clone()};
 const suena=()=>{if(!W.ac||!bu||so)return;const A=W.ac,s=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter(),p=A.createStereoPanner?.();s.buffer=bu;s.loop=true;s.loopStart=.12;s.loopEnd=Math.min(bu.duration,7.95);g.gain.value=0;f.type='lowpass';f.frequency.value=900;s.connect(f).connect(g);if(p)g.connect(p).connect(W.sale||A.destination);else g.connect(W.sale||A.destination);s.start(0,.12);so={s,g,f,p}},
  calla=()=>{if(!so)return;const x=so;so=null;try{x.g.gain.setTargetAtTime(0,W.ac.currentTime,.06);x.s.stop(W.ac.currentTime+.4)}catch(e){}W.volumen?.()};
 const empieza=(z,p,a,t=0,demo=false)=>{F={z,p:p.clone(),a,t,demo,esp:0,visto:performance.now(),sq:0,mudo:false};vis=0;sin=0;trae().then(()=>{if(F)for(const e of eco)e.p.copy(F.p)}).catch(()=>{F=null})};
 const termina=()=>{if(!F)return;F=null;fin=5;calla();if(m){m.visible=false;for(const e of eco)e.m.visible=false}G.cerca=0;W.sacude_=0};
 const G={cerca:0,get hay(){return!!F},get estado(){return F&&{z:F.z,p:F.p.toArray(),a:F.a,t:F.t,vis}},trae,termina,
  /** lo llama a proposito. demo: para mirarlo sin castigo, solo para vos */
  llama(demo=false,p=null){const o=demo?{id:yo(),z:W.zona||'',p:W.pos}:azar();empieza(o.z,p||donde(o.z,o.p),o.id,0,demo);return F},
  paquete(){if(F&&!F.demo&&F.jefe)return[ZO.indexOf(F.z),...F.p.toArray().map(x=>Math.round(x*100)/100),F.a||'',Math.round(F.t*10)/10];return fin>0?0:undefined},
  paso(dt){u.t.value+=dt;if(fin>0)fin-=dt;const L=todos(),mando=jefe(L);
   if(!F){// ---- ¿aparece? y ¿otro lo esta viendo?
    for(const x of L){const g=x.o?.d?.gh;if(Array.isArray(g)&&g.length===6&&Number.isInteger(g[0])&&ZO[g[0]]!==undefined&&fin<=0){empieza(ZO[g[0]],v.set(num(g[1],-60,140),num(g[2],-8,30),num(g[3],-60,60)),String(g[4]).slice(0,6),num(g[5],0,900));break}}
    if(!F&&mando&&jugando()&&!PA?.activa?.()){min+=dt;if(min>60){G.minutos=(G.minutos||0)+1;min=0;if(G.minutos>=3&&Math.random()<1/RARO)G.llama()}}return}
   const solo=!SA?.codigo;if(F.demo&&!solo){termina();return}
   // ---- lo que dice quien lo mueve
   F.jefe=mando||F.demo;let hay=F.jefe;for(const x of L){const g=x.o?.d?.gh;if(g===0&&x.t<L[0].t){termina();return}if(!Array.isArray(g)||g.length!==6)continue;hay=true;if(F.jefe||!Number.isInteger(g[0])||ZO[g[0]]===undefined)continue;const k=g.join();if(k!==F.k){F.k=k;F.a=String(g[4]).slice(0,6);F.t=Math.max(F.t,num(g[5],0,900));net.set(num(g[1],-60,140),num(g[2],-8,30),num(g[3],-60,60));if(F.z!==ZO[g[0]]){F.z=ZO[g[0]];F.p.copy(net);vis=0}else if(F.p.distanceTo(net)>6)F.p.copy(net);else F.p.lerp(net,.25)}}
   sin=hay?0:sin+dt;if(sin>7){termina();return}
   if(solo&&!jugando()){if(so)so.g.gain.setTargetAtTime(0,W.ac.currentTime,.1);return}
   F.t+=dt;let a=L.find(x=>x.id===F.a);
   if(F.jefe){if(F.t>(F.demo?90:240)){termina();return}if(!a){const o=L.filter(x=>x.z!=='?');a=o[Math.floor(Math.random()*o.length)];F.a=a.id;F.t=Math.max(0,F.t-60)}
    // si su presa se fue a otro lugar, la va a buscar ahi
    if(a.z!==F.z&&a.z!=='?'){if((F.esp+=dt)>3){F.esp=0;F.z=a.z;F.p.copy(donde(a.z,a.p));vis=0;for(const e of eco)e.p.copy(F.p)}}else F.esp=0}
   else if(!a){let c=1e9;for(const x of L)if(x.z===F.z){const d=x.p.distanceTo(F.p);if(d<c){c=d;a=x}}}
   // ---- se acerca sin apuro y sin parar; cada vez un poco mas rapido. Corriendo te escapas, caminando no
   const va=Math.min(3.9,2.35+F.t*.011);if(a&&a.z===F.z){q.copy(a.p);q.y+=.12;const d=q.sub(F.p),l=d.length();/* recien aparecido se queda mirando */if(l>(vis<GRACIA&&F.z===(W.zona||'')?2.8:.05))F.p.addScaledVector(d,Math.min(1,va*dt/l))}
   const aca=F.z===(W.zona||'');if(!m){return}m.visible=aca;const d=aca?Math.hypot(F.p.x-W.pos.x,F.p.z-W.pos.z):99,dy=Math.abs(F.p.y-W.pos.y-.12);u.k.value+=((1-cl((d-1)/6,0,1))-u.k.value)*Math.min(1,dt*3);
   if(aca){vis+=dt;m.position.copy(F.p);m.position.y+=.55+Math.sin(u.t.value*1.5)*.13;const y=a&&a.z===F.z?Math.atan2(a.p.x-F.p.x,a.p.z-F.p.z):m.rotation.y;let g=y-m.rotation.y;g=Math.atan2(Math.sin(g),Math.cos(g));m.rotation.y+=g*Math.min(1,dt*4);m.rotation.x=.10+Math.sin(u.t.value*.9)*.05;m.rotation.z=Math.sin(u.t.value*.63)*.13;const s=1.28*Math.min(1,.2+vis*.8);m.scale.set(s,s*(1.06+.05*Math.sin(u.t.value*2.2)),s)}
   for(const e of eco){e.m.visible=aca;if(aca){e.p.lerp(m.position,1-Math.exp(-dt/e.r));e.m.position.copy(e.p);e.m.rotation.copy(m.rotation);e.m.rotation.z+=(e.r-.1)*.5*Math.sin(u.t.value*1.1);e.m.scale.copy(m.scale).multiplyScalar(1+e.r*.25)}}
   G.cerca=aca?cl(1-(d-1)/9,0,1):0;
   // ---- su voz, sin parar
   if(G.crudo&&W.ac&&!bu){const c=G.crudo;G.crudo=null;W.ac.decodeAudioData(c).then(b=>bu=b).catch(()=>{})}suena();if(so){const t=W.ac.currentTime,n=aca?cl(1-d/24,0,1):0;so.g.gain.setTargetAtTime(aca&&W.on!==false?volumen()*(.16+1.9*n*n*n):0,t,.12);so.f.frequency.setTargetAtTime(700+9000*n*n,t,.15);if(so.p&&d>.01){const dx=F.p.x-W.pos.x,dz=F.p.z-W.pos.z;so.p.pan.setTargetAtTime(cl((dx*Math.cos(W.az)-dz*Math.sin(W.az))/Math.max(1.5,d),-1,1)*.75,t,.1)}if(aca&&W.musicaG)W.musicaG.gain.setTargetAtTime(0,t,.5)}
   // ---- te toca
   if(aca&&vis>GRACIA&&d<TOCA&&dy<1.5&&W.P){const demo=F.demo;F.mudo=true;alTocar(demo?0:CASTIGO(Math.random()));if(solo)termina();else{calla();m.visible=false}}}};
 return G}
