// La voz: efectos para el microfono, y como viaja en las salas. Las mismas cuentas estan en Unity (BunchVoiceFx.cs), para que suene igual.
export const HZ=12000,TROZO=960;   // 80 milisegundos
export const EFECTOS=['normal','squeaky','deep','robot','radio'];
/** cambia el tono con dos lecturas que se cruzan sobre una memoria corta: rapido y sin esperar */
export class Efecto{
 constructor(){this.b=new Float32Array(2048);this.i=0;this.f=0;this.t=0;this.a=this.c=this.d=0;this.q='normal'}
 pone(q){if(this.q!==q&&EFECTOS.includes(q)){this.q=q;this.f=0}}
 /** x: Float32Array a 12 kHz. Lo cambia en el lugar */
 pasa(x){const q=this.q;if(q==='normal')return x;const r=q==='squeaky'?1.62:q==='deep'?.70:q==='robot'?.94:1,L=q==='deep'?620:460,b=this.b,M=2047;
  for(let n=0;n<x.length;n++){let v=x[n];b[this.i]=v;
   if(r!==1){this.f+=(1-r)/L;this.f-=Math.floor(this.f);const g=this.f+.5-Math.floor(this.f+.5),w=.5-.5*Math.cos(6.2831853*this.f),lee=u=>{const p=this.i-2-u*L+4096,k=Math.floor(p),z=p-k;return b[k&M]*(1-z)+b[(k+1)&M]*z};v=lee(this.f)*w+lee(g)*(1-w)}
   if(q==='robot'){this.t+=1/HZ;const c=Math.sin(6.2831853*62*this.t);v=v*(.35+.95*Math.abs(c))+.35*b[(this.i-96)&M]*c}
   if(q==='squeaky'){this.a+=.30*(v-this.a);v=(v-this.a*.62)*1.7}
   if(q==='radio'){this.a+=.16*(v-this.a);const h=v-this.a;this.c+=.55*(h-this.c);v=this.c*4.2;v=v/(1+Math.abs(v))*1.05}
   x[n]=v>1?1:v<-1?-1:v;this.i=(this.i+1)&M}
  return x}}
// IMA ADPCM: 4 bits por muestra. Cada trozo empieza con su estado, asi se puede perder uno sin romper los demas
const PS=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],IX=[-1,-1,-1,-1,2,4,6,8];
const paso=(e,n)=>{const s=PS[e.i];let d=s>>3;if(n&4)d+=s;if(n&2)d+=s>>1;if(n&1)d+=s>>2;e.p+=n&8?-d:d;e.p=e.p>32767?32767:e.p<-32768?-32768:e.p;e.i+=IX[n&7];e.i=e.i<0?0:e.i>88?88:e.i};
export function guarda(x,e){const o=new Uint8Array(3+(x.length>>1));o[0]=e.p&255;o[1]=e.p>>8&255;o[2]=e.i;for(let k=0;k<x.length;k++){let d=Math.round(x[k]*32767)-e.p,n=0;if(d<0){n=8;d=-d}let s=PS[e.i];if(d>=s){n|=4;d-=s}s>>=1;if(d>=s){n|=2;d-=s}s>>=1;if(d>=s)n|=1;paso(e,n);o[3+(k>>1)]|=k&1?n<<4:n}return o}
export function saca(o){const e={p:(o[0]|o[1]<<8)<<16>>16,i:Math.min(88,o[2])},x=new Float32Array((o.length-3)*2);for(let k=0;k<x.length;k++){paso(e,o[3+(k>>1)]>>(k&1?4:0)&15);x[k]=e.p/32768}return x}
export const aTexto=o=>{let s='';for(const b of o)s+=String.fromCharCode(b);return btoa(s)},deTexto=t=>{const s=atob(t),o=new Uint8Array(s.length);for(let i=0;i<o.length;i++)o[i]=s.charCodeAt(i);return o};
/** baja la frecuencia del aparato a 12 kHz: filtra y toma una de cada tantas */
export class Baja{constructor(hz){this.r=hz/HZ;this.x=0;this.a=this.b=0;this.k=1-Math.exp(-6.2831853*4600/hz);this.u=0}
 pasa(x){const o=[];for(const v of x){this.a+=this.k*(v-this.a);const ant=this.b;this.b+=this.k*(this.a-this.b);this.x+=1;if(this.x>=this.r){this.x-=this.r;o.push(ant+(this.b-ant)*(1-this.x))}}return o}}
/** todo lo del microfono de una persona. A: ajustes. sale(trozo de texto, numero) cuando hay algo para mandar */
export class Microfono{
 constructor(){this.on=false;this.ef=new Efecto;this.co=[];this.est={p:0,i:0};this.n=0;this.nivel=0;this.piso=.012;this.abierto=0;this.sale=null;this.graba=null}
 async prende(AC){if(this.on)return;const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});this.st=st;this.sr=AC.createMediaStreamSource(st);this.ba=new Baja(AC.sampleRate);this.sp=AC.createScriptProcessor(1024,1,1);this.nu=AC.createGain();this.nu.gain.value=0;this.sp.onaudioprocess=e=>this.oye(e.inputBuffer.getChannelData(0));this.sr.connect(this.sp);this.sp.connect(this.nu).connect(AC.destination);this.on=true;st.getTracks()[0].onended=()=>{this.apaga();this.corto?.()}}
 apaga(){if(!this.on)return;this.on=false;this.st.getTracks().forEach(t=>t.stop());this.sr.disconnect();this.sp.disconnect();this.nu.disconnect();this.nivel=0;this.co=[]}
 /** habla: si el boton de hablar esta apretado, o si esta siempre abierto */
 oye(x){let e=0;for(const v of x)e+=v*v;e=Math.sqrt(e/x.length);const dt=x.length/((this.ba?.r||4)*HZ);this.piso+=(Math.min(e,.03)-this.piso)*Math.min(1,dt*(e<this.piso?3:.08));const q=Math.max(0,Math.min(1,(e-this.piso*1.8-.004)/(.075/(this.gana||1))));this.nivel=this.callado?0:q>0?Math.min(1,.18+q**.6*.9):0;if(this.nivel>0)this.abierto=.35;else this.abierto-=dt;
  for(const v of this.ba.pasa(x))this.co.push(v*(this.gana||1));while(this.co.length>=TROZO){const t=this.ef.pasa(Float32Array.from(this.co.splice(0,TROZO)));if(this.graba){this.graba.push(t);if(this.graba.length*TROZO>=HZ*4)this.fin?.()}if(!this.callado&&this.abierto>0&&this.sale){this.sale(aTexto(guarda(t,this.est)),++this.n)}}}
 /** graba hasta cuatro segundos y los devuelve con el efecto puesto */
 prueba(){return new Promise(s=>{this.graba=[];this.fin=()=>{const g=this.graba;this.graba=null;this.fin=null;const o=new Float32Array(g.length*TROZO);g.forEach((t,i)=>o.set(t,i*TROZO));s(o)}})}
}
/** lo que se escucha de otra persona: pone los trozos en fila con un poquito de espera, y baja con la distancia */
export class Parlante{
 constructor(AC,sale){this.AC=AC;this.g=AC.createGain();this.g.gain.value=0;this.pa=AC.createStereoPanner?AC.createStereoPanner():null;if(this.pa)this.g.connect(this.pa).connect(sale);else this.g.connect(sale);this.t=0;this.u=0;this.nivel=0;this.fila=[]}
 /** v: [numero del ultimo, trozo, trozo anterior, ...] */
 llega(v){if(!Array.isArray(v)||!Number.isInteger(v[0]))return;const n=v[0];if(this.u>n+200||n>this.u+200)this.u=n-1;for(let k=Math.min(4,v.length-1);k>=1;k--){const i=n-k+1;if(i<=this.u||typeof v[k]!=='string'||v[k].length>1400)continue;try{this.suena(saca(deTexto(v[k])))}catch(e){}this.u=i}}
 suena(x){const AC=this.AC,b=AC.createBuffer(1,x.length,HZ),t=AC.currentTime;b.copyToChannel(x,0);const s=AC.createBufferSource();s.buffer=b;s.connect(this.g);if(this.t<t+.01)this.t=t+.13;if(this.t>t+.6)this.t=t+.13;s.start(this.t);let e=0;for(const v of x)e+=v*v;this.fila.push([this.t,Math.min(1,Math.sqrt(e/x.length)*7)]);this.t+=x.length/HZ;this.oidos=(this.oidos||0)+1}
 /** d: distancia; lado: -1 izquierda, 1 derecha */
 paso(d,lado,vol){const t=this.AC.currentTime,c=vol/(1+Math.max(0,d-1.5)**1.6*.10)*(d<26?1:0);this.g.gain.setTargetAtTime(c,t,.06);if(this.pa)this.pa.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,lado)),t,.08);while(this.fila.length&&this.fila[0][0]<t){this.nivel=this.fila.shift()[1]}if(!this.fila.length&&this.t<t)this.nivel=0;return this.nivel}
 cierra(){this.g.disconnect()}
}
