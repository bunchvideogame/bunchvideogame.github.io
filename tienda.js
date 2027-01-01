// Bunch Tokens y accesorios. Se ganan jugando; no se compran con plata de verdad.
import*as T from'three';import{fino,desempaca,huesos,lugar}from'./mundo.js?v=630853a4';import{EX,pieza,anota,paso}from'./exclusivos.js?v=630853a4';
/** los que se mueven: alas, llamas, planetas... */export const mueve=paso;export const exclusivos=EX.map(e=>e[0]);
let D=null,GE={};const M4=T.Matrix4,V3=T.Vector3;
export const datos=()=>D;
export async function cargar(W){if(D)return D;const[d,g,x]=await Promise.all(['accesorios.json',W.cine?'ropa_cine.json':'ropa.json','ropa_ex.json'].map(f=>fetch(f).then(r=>r.json())));for(const q of[g,x])for(const n in q)GE[n]=desempaca(q[n]);W.GE=GE;W.mAcc??=fino(W.o);D=d;D.info=Object.fromEntries(d.lista.map(([id,nombre,lugar,precio])=>[id,{id,nombre,lugar,precio}]));/* los exclusivos no tienen precio: los da el servidor */for(const[id,nombre,lugar,aj,pz]of EX){D.info[id]={id,nombre,lugar,ex:true,aj:aj.z===1?null:aj};D.piezas[id]=pz}return D}
/** viste a un personaje. que: {head,eyes,neck,back} con el id del accesorio o nada */
export function vestir(W,a,que){if(!a)return;for(const m of a.ropa||[]){m.parent?.remove(m);if(m.isSprite)m.material.dispose()}a.ropa=[];a.que={...que};if(!D)return;const mov=[];const h=huesos(a),va=D.va[a.n];for(const l in que){const id=que[l];if(!id||!D.piezas[id]||D.info[id].lugar!==l)continue;for(const[g,s,x]of D.piezas[id]){const b=h[D.hueso[s]],M=new M4().multiplyMatrices(b.rest,new M4().fromArray(va[s]));let m;if(D.info[id].ex){m=pieza(W,GE,g,x,M,D.info[id].aj);mov.push(m)}else{m=new T.Mesh(GE[g],W.mAcc);m.matrixAutoUpdate=false;m.matrix.copy(M);m.frustumCulled=false}b.b.add(m);a.ropa.push(m)}}anota(a,mov)}
/** el accesorio suelto, como se ve en el puesto */
export function muestra(W,id){const g=new T.Group,va=D.va._;if(D.info[id].lugar==='neck')g.add(new T.Mesh(GE.Stand,W.mAcc));const mov=[];for(const[n,s,x]of D.piezas[id]){if(D.info[id].ex){const m=pieza(W,GE,n,x,new M4().fromArray(va[s]),D.info[id].aj);mov.push(m);g.add(m);continue}const m=new T.Mesh(GE[n],W.mAcc);m.matrixAutoUpdate=false;m.matrix.fromArray(va[s]);g.add(m)}g.movs=mov;return g}
const PREMIO={MATCH:n=>n,BOWL:n=>Math.min(20,4+Math.floor(n/10))};
/** la billetera. A: ajustes guardados. di(clave,n): aviso en pantalla */
export function billetera(W,A,guarda,di,ganados=()=>[]){let reloj=0,quieto=0,ult=new V3,lu=1;const B={get n(){return A.tokens},
  gana(n,clave='earned'){if(!(n>0))return;A.tokens+=n;guarda();W.son?.('token');di?.(clave,n);B.cambio?.()},
  premio(id,x,record){const n=(PREMIO[id]?.(x)||0)+(record&&x>0&&id!=='MATCH'?5:0);if(n)B.gana(n)},
  tiene:id=>D.info[id]?.ex?ganados().includes(id):A.mios.includes(id),puesto:id=>A.puesto[D.info[id].lugar]===id,
  compra(id){const i=D.info[id];if(i.ex||B.tiene(id)||A.tokens<i.precio)return false;A.tokens-=i.precio;A.mios.push(id);A.puesto[i.lugar]=id;guarda();W.son?.('compra');vestir(W,W.P,A.puesto);B.cambio?.();return true},
  pone(id){const i=D.info[id];if(!B.tiene(id))return;if(B.puesto(id))delete A.puesto[i.lugar];else A.puesto[i.lugar]=id;guarda();W.son?.('agarra');vestir(W,W.P,A.puesto);B.cambio?.()},
  /** un token cada 12 segundos de juego. Si no te moves por 25 segundos, el reloj espera */
  paso(dt,jugando){if(!jugando||!W.P)return;if(ult.distanceToSquared(W.pos)>.04||W.mano||W.golpeando>0){ult.copy(W.pos);quieto=0}else quieto+=dt;if(quieto<25&&(reloj+=dt)>12){reloj=0;A.tokens++;guarda();B.cambio?.()}
   if((lu-=dt)<0){lu=.7;const k=lugar(W);if(k&&!A.vistos.includes(k)){A.vistos.push(k);B.gana(5,'newPlace')}}
   for(const m of W.monedas||[]){if(m.t>0){m.t-=dt;if(m.t<=0)m.g.visible=true;continue}m.g.rotation.y=W.t*2.2+m.f;m.g.position.y=m.y+Math.sin(W.t*2.4+m.f)*.05;const dx=m.g.position.x-W.pos.x,dz=m.g.position.z-W.pos.z;if(dx*dx+dz*dz<.25&&Math.abs(m.y-W.pos.y-.45)<.85){m.t=75;m.g.visible=false;A.tokens+=2;guarda();B.junta?.();W.son?.('moneda');B.cambio?.()}}}};
 B.arregla=()=>{if(!(A.tokens>=0))A.tokens=0;A.mios=(A.mios||[]).filter(i=>D.info[i]&&!D.info[i].ex);A.puesto??={};A.vistos??=[];for(const l in A.puesto)if(!B.tiene(A.puesto[l]))delete A.puesto[l]};B.arregla();return B}
/** monedas por el mapa y el puesto de la tienda */
export function montar(W,B){const J=W.J,U=W.U,s=W.s;W.monedas=(J.monedas||[]).map((p,i)=>{const g=new T.Mesh(W.G.Token,W.mAcc);g.position.copy(U(p));s.add(g);return{g,y:g.position.y,f:i*1.7,t:0}});
 const at=W.letras,z=J.et['0123456789'],num=(m,v,n)=>{const c=String(v).padStart(n,' ').slice(-n);m.forEach((q,i)=>{const d=c[i];q.visible=d!==' ';if(!q.visible)return;const uv=q.geometry.attributes.uv,x=z[0]+z[2]*+d;for(let k=0;k<4;k++)uv.setXY(k,x+(k%2)*z[2],z[1]+(k<2?z[3]:0));uv.needsUpdate=true})},fila=(p,n,h,cu,mat)=>{const w=h*z[2]/z[3]*.5,no=new V3(n[0],0,-n[1]),de=new V3(no.z,0,-no.x);return Array.from({length:cu},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.copy(U(p)).addScaledVector(no,.014).addScaledVector(de,(i-(cu-1)/2)*w);m.lookAt(m.position.clone().add(no));s.add(m);return m})};
 const os=new T.MeshBasicMaterial({map:at,alphaTest:.5,color:'#3b2b40'}),cl=new T.MeshBasicMaterial({map:at,alphaTest:.5,color:'#faf0d6'});W.venta=[];
 for(const[id,x,y,h,px,py,pz]of J.tienda){const g=muestra(W,id);g.position.copy(U([x,y,h]));g.rotation.y=-Math.PI/2;s.add(g);const v=D.info[id].precio,k=String(v).length;num(fila([px,py,pz],[-1,0],.115,k,os),v,k);const b=W.B.clone(),bo=J.botones['BUY '+id];b.material=W.B.material.clone();b.material.onBeforeCompile=W.B.material.onBeforeCompile;b.material.customProgramCacheKey=W.B.material.customProgramCacheKey;b.position.copy(U(bo));b.rotation.set(0,0,Math.PI/2);s.add(b);W.venta.push({id,g,b,p:g.position})}
 const sa=fila(J.saldo.slice(0,3),J.saldo.slice(3),.17,4,cl),co=fila(J.codigo.slice(0,3),J.codigo.slice(3),.19,6,cl);W.codigo=c=>num(co,c||'',6);W.codigo('');
 for(const k in J.botones)if(/^(KEY|ROOM) /.test(k)){const b=W.B.clone(),n=new V3(J.codigo[3],0,-J.codigo[4]);b.position.copy(U(J.botones[k]));b.quaternion.setFromUnitVectors(new V3(0,1,0),n);s.add(b)}
 (W.fuera||W).pts.sala=U(J.codigo);const pinta=()=>{num(sa,Math.min(9999,B.n),4);for(const v of W.venta)v.b.material.color.set(B.puesto(v.id)?'#ffb04a':B.tiene(v.id)?'#8fe0c4':'#ffffff')};pinta();return pinta}
/** 'tienda' o 'sala' si estas parado adelante */
export function frente(W){if(W.zona)return null;if(!W.venta)return null;const x=11.08-W.pos.x,z=-1.5-W.pos.z;if(x>.2&&x<1.7&&Math.abs(z)<1.9)return'tienda';const p=W.pts?.sala;if(!p)return null;return Math.hypot(p.x-W.pos.x,p.z-W.pos.z)<1.35?'sala':null}
