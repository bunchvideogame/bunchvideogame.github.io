import*as T from'three';
// La cara se dibuja en el shader: ojos, parpados, cejas, boca y rubor. Por eso cada gesto pasa suave al otro y no hay imagenes sueltas.
export const GLSL=`
uniform vec4 uOjo,uBoca,uX0,uX1,uX2,uX3;uniform vec3 uIris;
const float PIX=.0045;
float aa(float d,float w){return clamp(.5-d/w,0.,1.);}
float cora(vec2 p){p.y+=.18;p.x=abs(p.x);p*=1.05;if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
vec3 cara(vec3 al,vec2 f,inout float gl){
 if(f.x<-5.)return al;
 float px=max(length(vec2(dFdx(f.x),dFdy(f.x))),length(vec2(dFdx(f.y),dFdy(f.y))))+1e-5;px=min(px,.02);
 // pixeles: la cara se dibuja en cuadraditos de 4,5 mm, con el borde suavizado y sin temblar de lejos
 vec2 pu=f/PIX,pi_=floor(pu+.5);f=(pi_+clamp((pu-pi_)*PIX/px,-.5,.5))*PIX;px=max(px,PIX*.5);
 bool solo=f.x>3.,hoc=f.x>1.&&!solo;if(hoc)f.x-=2.;if(solo)f.x-=4.;float s=f.x<0.?-1.:1.;vec3 osc=al*.15+vec3(.010,.003,.010);
 if(!hoc){
  // rubor
  vec2 rb=vec2(abs(f.x)-uOjo.x-uOjo.z*.86,f.y-uOjo.y+uOjo.w*1.12)/vec2(uOjo.z*.52,uOjo.w*.30);al=mix(al,mix(al,vec3(1.,.22,.26),.62),(uX3.y)*smoothstep(1.25,.35,length(rb)));
  // ojo: x hacia afuera, y hacia arriba
  vec2 e=vec2(abs(f.x)-uOjo.x,f.y-uOjo.y)/uOjo.zw;float w=px/uOjo.w,ap=s>0.?uX0.x:uX0.y,lo=s>0.?uX0.z:uX0.w,A=max(0.,1.-e.x*e.x);
  float R=length(vec2(e.x*(1.+.10*e.y),e.y)),yc=mix(-.30-.30*A,-.22+.42*A,clamp(uX1.w*.5+.5,0.,1.));
  float sup=mix(yc,1.35,ap)+uX2.y*(e.x+.15)*.75*ap,inf=max(mix(yc,-1.35,smoothstep(0.,.45,ap)),mix(-1.4,-.12+.44*A,lo));
  if(uX3.z>1.5){float d=abs(abs(e.y)-.52*(e.x+.62))/1.13;al=mix(al,osc,aa(d-.13,w)*aa(abs(e.x)-.66,w));}
  else{
   float th=.085+.10*smoothstep(-.3,.9,e.y);
   float banda=aa(R-1.-th,w)*aa(e.y-sup-.11,w)*aa(inf-.09-e.y,w);float dentro=aa(R-1.,w)*aa(e.y-sup,w)*aa(inf-e.y,w)*smoothstep(.02,.10,ap);
   al=mix(al,al*.90,aa(R-1.06,w)*.8*(1.-dentro));al=mix(al,osc,banda);gl*=1.-max(dentro,banda);
   vec3 c=mix(vec3(1.,.975,.93),vec3(.70,.68,.76),smoothstep(.15,1.05,e.y));
   vec2 q=(e-vec2(uX1.x*s,uX1.y))/uX1.z;q.y*=.97;float rp=length(q),wp=w/uX1.z;
   vec3 ir=mix(uIris*1.15,vec3(.022,.010,.030),smoothstep(-1.02,-.05,q.y+.10*q.x*q.x));ir=mix(ir,vec3(.022,.010,.030),smoothstep(.80,1.,rp)*.75);ir=mix(ir,vec3(.018,.008,.022),aa(length(q-vec2(0.,.06))-.56,wp*1.5));
   if(uX3.z>.5){float h=cora(q*.86+vec2(0.,.30));ir=mix(ir,vec3(1.,.09,.20),aa(h,wp));}
   c=mix(c,ir,aa(rp-1.,wp));vec2 h=vec2(q.x*s,q.y);
   c=mix(c,vec3(1.),aa(length((h-vec2(-.34,.42))*vec2(1.,.86))-.285,wp));c=mix(c,vec3(1.),aa(length(h-vec2(.36,-.40))-.135,wp)*.92);c=mix(c,vec3(1.),aa(length(h-vec2(.05,.63))-.075,wp)*.8);
   al=mix(al,c,dentro);
  }
  // lagrima
  if(uX3.w>0.){float t=fract(uX3.w);vec2 g=vec2(e.x-.42-.18*t,e.y+.85+t*.95)/vec2(.17,.25+.05*t);g.x*=1.+max(0.,g.y)*.9;float d=(length(g)-1.);al=mix(al,mix(vec3(.45,.80,1.),vec3(.95,1.,1.),smoothstep(.5,-.2,length(g-vec2(-.25,-.1)))),aa(d,w*5.)*smoothstep(1.,.75,t));}
  // ceja
  float bx=abs(f.x)-uOjo.x,cy=f.y-(uOjo.y+uOjo.w*(1.40+uX2.x)),l=uOjo.z*.62,x=clamp(bx,-l,l),y=uX2.y*x*.85-x*x*5.5*(1.-min(1.,abs(uX2.y)*.9));float g=.0062*(1.-.45*smoothstep(0.,l,x));
  al=mix(al,osc*1.15,aa(length(vec2(bx-x,cy-y))-g,px));
 }
 // boca. Con hocico, la abre la mandibula: aca solo va la linea, que se va cuando se abre
 if(solo)return al;
 vec2 m=vec2(f.x,f.y-uBoca.x)/uBoca.y;float w=px/uBoca.y,rd=hoc?0.:uX3.x,op=hoc?0.:uX2.z,W=mix(1.,.50,rd)*(1.+.12*uX2.w),t=clamp(m.x/W,-1.,1.),K=sqrt(max(0.,1.-t*t));
 float yl=uX2.w*.52*(t*t-.42)*uBoca.z,fuera=max(0.,abs(m.x)-W),li=length(vec2(fuera,m.y-yl))-.105*uBoca.w*(1.-.35*t*t);
 float su=yl+rd*op*.62*K,ba=yl-op*1.42*K*uBoca.z;
 float ad=aa(abs(m.x)-W,w)*aa(m.y-su,w)*aa(ba-m.y,w)*step(.02,op);
 float bo=aa(length(vec2(fuera,max(0.,max(m.y-su,ba-m.y))))-.125*uBoca.w,w);
 al=mix(al,osc*vec3(1.05,.8,.8),max(aa(li,w)*(1.-ad)*(hoc?1.-smoothstep(.05,.20,uX2.z):1.),bo*step(.02,op)));
 vec3 in_=mix(vec3(.20,.012,.030),vec3(.33,.022,.048),smoothstep(su,ba,m.y));
 in_=mix(in_,vec3(.93,.24,.29),aa(length(vec2(m.x/(W*.66),(m.y-ba)/(max(.05,op)*.72)))-1.,w*1.6));
 in_=mix(in_,vec3(1.,.97,.90),aa(su-.17*smoothstep(.45,.9,op)-m.y,w)*step(.45,op)*(1.-smoothstep(.3,.6,rd)));
 al=mix(al,in_,ad);gl*=1.-.6*ad;return al;}
`;
// ojo izq/der abierto, parpado de abajo izq/der | mirada x,y, pupila, curva cerrada | ceja alto, inclinada, boca abierta, sonrisa | redonda, rubor, forma, lagrima
/** 0 afuera, 1 adentro del Arcade: la luz de fondo pasa de cielo a faroles */
export const CAL={value:0};
/** la hora del pueblo: uTi tine toda la luz, uNo prende los faroles, uFa son los faroles (lugar y fuerza). uSo y uVm: sombra viva de los personajes */
export const HORA={uBl:{value:0},uTi:{value:new T.Vector3(1,1,1)},uNo:{value:0},uFa:{value:[[8.01,1.8,-2.13,1],[4.16,1.81,-7.17,1],[-2.13,1.85,-8.01,1],[-7.17,1.96,-4.16,1],[-8.01,1.81,2.13,1],[-4.16,1.81,7.17,1],[3.3,1.8,7.6,1],[7.17,1.81,4.16,1],[11.8,2.53,-9.2,.9],[8.2,1.17,14.2,1.1],[0,1.1,1,1.5],[11.6,2.2,-.9,.7]].map(v=>new T.Vector4(...v))},uVd:{value:null},uVm:{value:new T.Matrix4},uVa:{value:0}};
export const LUCES=`uniform float uBl;/* cuando esta el fantasma, muchos colores pierden su textura y quedan blancos. k elige cuales: siempre los mismos */vec3 blanca(vec3 a,vec3 k){if(uBl<=0.)return a;float h=fract(sin(dot(floor(k*7.3+.37),vec3(12.9898,78.233,37.719)))*43758.5453);return h<uBl?vec3(.88):a;}
uniform vec3 uTi;uniform float uNo;uniform vec4 uFa[12];
vec3 farol(vec3 p,vec3 n){if(uNo<.01)return vec3(0.);vec3 s=vec3(0.);for(int i=0;i<12;i++){vec3 d=uFa[i].xyz-p;float l=dot(d,d);if(l>90.)continue;s+=uFa[i].w*(.42+.58*max(0.,dot(n,d)/sqrt(l+.0001)))/(1.+l*.55);}return s*uNo*vec3(1.9,1.12,.48);}
`;
export const SOMBRA=`uniform sampler2D uVd;uniform mat4 uVm;uniform float uVa;
float sombra(vec3 p){if(uVa<.01)return 0.;vec4 q=uVm*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>.999)return 0.;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283,r=0.;for(int i=0;i<6;i++){float R=sqrt((float(i)+.5)/6.)*.0022;r+=step(texture2D(uVd,s.xy+vec2(cos(a+float(i)*2.4),sin(a+float(i)*2.4))*R).r+.0012,s.z);}vec2 e=abs(s.xy-.5)*2.;return r/6.*uVa*(1.-smoothstep(.75,.97,max(e.x,e.y)));}
`;
export const GESTOS={
 Normal:[1,1,0,0, 0,0,.84,-1, 0,0,0,.75, 0,.55,0,0],
 Happy:[1,1,.42,.42, 0,.04,.88,1, .16,-.06,.42,1, 0,.85,0,0],
 Laugh:[0,0,0,0, 0,0,.86,1, .22,-.05,.95,1, 0,.95,0,0],
 Surprised:[1.05,1.05,0,0, 0,.02,.62,-1, .42,-.08,.72,.1, 1,.4,0,0],
 Sad:[.80,.80,.10,.10, 0,-.10,.94,-1, .10,-.42,0,-1, 0,.35,0,.001],
 Angry:[.72,.72,.12,.12, 0,0,.76,-1, -.20,.58,.12,-.85, 0,.35,0,0],
 Sleepy:[.44,.44,0,0, 0,-.10,.86,-1, .04,-.14,0,.2, 0,.45,0,0],
 Asleep:[0,0,0,0, 0,0,.86,-1, .02,-.10,.16,.3, .8,.6,0,0],
 Love:[1.03,1.03,.22,.22, 0,0,1.0,1, .22,-.10,.35,1, 0,1,1,0],
 Wink:[1,0,.30,.1, 0,.02,.88,1, .14,-.05,.30,1, 0,.85,0,0],
 Shy:[.62,.62,.20,.20, .22,-.20,.90,-1, .10,-.24,0,.45, 0,1.15,0,0],
 Determined:[.84,.84,.20,.20, 0,.02,.80,-1, -.12,.34,0,.65, 0,.5,0,0],
 Dizzy:[1,1,0,0, 0,0,.8,-1, .10,-.10,.5,-.2, .8,.5,2,0]};
export const DE_EMOTE={Wave:'Happy',Laugh:'Laugh',Dance:'Happy',Clap:'Happy',Cheer:'Laugh',Spin:'Happy',Sad:'Sad',Angry:'Angry',Shy:'Shy',Sleep:'Asleep',Flip:'Determined'};
export function material(tex,d,UT,SOL){
 const m=new T.MeshBasicMaterial({map:tex,vertexColors:true}),u=m.userData.u={uOjo:{value:new T.Vector4(...d.ojo)},uBoca:{value:new T.Vector4(d.boca[0],d.boca[1],d.boca[2]??1,d.boca[3]??1)},uIris:{value:new T.Color(d.iris)},uX0:{value:new T.Vector4},uX1:{value:new T.Vector4},uX2:{value:new T.Vector4},uX3:{value:new T.Vector4},uS:{value:SOL},uLuz:{value:new T.Vector2(1,1)},uCal:CAL,uTi:HORA.uTi,uNo:HORA.uNo,uFa:HORA.uFa,uBl:HORA.uBl,uNb:{value:d.ojo[0]*17.3+d.ojo[1]*31.7+(d.boca[0]||0)*7.9}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec2 uv1;varying vec2 vF;varying vec3 vNo,vPo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vF=vec2(uv1.x,1.-uv1.y);').replace('#include <project_vertex>','#include <project_vertex>\n vPo=(modelMatrix*vec4(transformed,1.)).xyz;vNo=inverseTransformDirection(transformedNormal,viewMatrix);');
  s.fragmentShader='varying vec2 vF;varying vec3 vNo,vPo;uniform vec3 uS;uniform vec2 uLuz;uniform float uCal,uNb;\n'+LUCES+GLSL+s.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);').replace('#include <color_fragment>',`
 float gl=clamp(tx.a*2.-1.,0.,1.),ao=vColor.r;vec3 Vw=normalize(cameraPosition-vPo),Nf=normalize(cross(dFdx(vPo),dFdy(vPo)));if(dot(Nf,Vw)<0.)Nf=-Nf;vec3 N=normalize(mix(Nf,normalize(vNo),.62));
 vec3 al=cara(blanca(tx.rgb,vec3(uNb,uNb*1.7,uNb*.6)),vF,gl);float nl=dot(N,uS),di=smoothstep(-.18,1.,nl)*uLuz.x;
 vec3 cielo=mix(vec3(.50,.47,.40),vec3(.70,.82,.98),N.y*.5+.5)*mix(vec3(.62,.50,.50),vec3(1.),ao)*uLuz.y;
 cielo=mix(cielo,mix(vec3(.44,.32,.25),vec3(1.06,.88,.70),N.y*.5+.5)*mix(vec3(.62,.50,.45),vec3(1.),ao)*1.12,uCal);
 vec3 lz=(cielo*.80+vec3(1.12,.94,.70)*di*mix(.55,1.,ao))*uTi+farol(vPo,N)*mix(.6,1.,ao);
 float fr=1.-max(0.,dot(N,Vw)),F=.030+.50*fr*fr*fr*fr;vec3 Rr=reflect(-Vw,normalize(mix(N,normalize(vNo),.55)));vec3 ci=mix(vec3(.50,.55,.36),vec3(.86,.95,1.),smoothstep(-.15,.45,Rr.y));
 float so=smoothstep(.945,.985,dot(Rr,uS))*uLuz.x,ve=smoothstep(.60,.64,Rr.y)*smoothstep(.98,.94,Rr.y)*step(.0,1.)*0.;
 vec3 c=al*lz+gl*(F*ci*uTi*uLuz.y*mix(.4,1.,ao)+so*.38*uTi.x)+al*vec3(1.,.93,.85)*uTi*.26*fr*fr*max(0.,N.y+.35)*uLuz.y;diffuseColor=vec4(c,1.);`)};
 m.customProgramCacheKey=()=>'animal6';return m}
const Qe=new T.Quaternion,E=new T.Euler,v=new T.Vector3,PQ=new T.Quaternion;
/** la vida de un animal: gesto, parpadeo, mirada, boca con la voz y resortes en orejas y cola */
export class Vida{
 constructor(a){this.a=a;this.x=GESTOS.Normal.slice();this.g='Normal';this.fijo=null;this.par=1+Math.random()*3;this.voz=0;this.boca=0;this.mx=this.my=0;this.t=Math.random()*9;this.sig=1;this.h={};a.m.traverse(o=>{if(o.isBone)this.h[o.name]=o});this.r=['Ear_L','Ear_R','Tail1','Tail2','Tail3'].filter(n=>this.h[n]).map(n=>({b:this.h[n],e:n[0]==='E',k:n[0]==='E'?150:62-+n[4]*9,c:n[0]==='E'?9:6.2,x:0,z:0,vx:0,vz:0,q:n[0]==='E'?.075:.055*(1+.25*+(n[4]||0))}));if(this.h.Jaw&&a.rest&&a.mand){const j=this.h.Jaw;this.jq=j.quaternion.clone();this.jx=new T.Vector3(1,0,0).applyQuaternion(new T.Quaternion().setFromRotationMatrix(a.rest.Jaw));this.jp=j.position.clone();this.jd=new T.Vector3(0,-a.mand.baja,a.mand.adelante).applyQuaternion(new T.Quaternion().setFromRotationMatrix(a.rest.Head))}this.p=new T.Vector3;this.v=new T.Vector3;this.ry=0;this.ya=null}
 gesto(n){this.g=GESTOS[n]?n:'Normal'}
 /** mira: punto en el mundo o null; voz: volumen del microfono de 0 a 1 */
 tick(dt,mira,voz=0){this.t+=dt;const n=this.fijo||this.g,G=GESTOS[n],k=1-Math.exp(-dt*13),X=this.x,u=this.a.mat.userData.u;for(let i=0;i<16;i++)if(i!==14&&i!==15)X[i]+=(G[i]-X[i])*k;X[14]=G[14];X[15]=G[15]?this.t*.55:0;
  this.par-=dt;let c=1;if(this.par<.16){c=Math.min(1,Math.abs(this.par-.07)/.075);if(this.par<-.02){this.par=Math.random()<.18?.32:1.8+Math.random()*3.6;c=1}}
  if((this.sig-=dt)<0){this.sig=.7+Math.random()*2.6;this.lx=(Math.random()-.5)*.30;this.ly=(Math.random()-.5)*.16}let lx=this.lx||0,ly=this.ly||0;
  if(mira&&this.h.Head){v.copy(mira);this.h.Head.getWorldQuaternion(PQ);const w=this.h.Head.getWorldPosition(this.w??=new T.Vector3);v.sub(w);PQ.copy(this.a.m.quaternion).invert();v.applyQuaternion(PQ).normalize();if(v.z>.15){lx=Math.max(-.26,Math.min(.26,v.x*.42));ly=Math.max(-.18,Math.min(.18,v.y*.30))}}
  this.mx+=(lx-this.mx)*(1-Math.exp(-dt*22));this.my+=(ly-this.my)*(1-Math.exp(-dt*22));this.boca+=(voz-this.boca)*(1-Math.exp(-dt*(voz>this.boca?30:16)));const b=this.boca;
  u.uX0.value.set(X[0]*c,X[1]*c,X[2],X[3]);u.uX1.value.set(X[4]+this.mx,X[5]+this.my,X[6],X[7]);u.uX2.value.set(X[8]+b*.10,X[9],Math.max(X[10]*(1-b*.5),b*1.0),X[11]);u.uX3.value.set(Math.min(1,X[12]+b*.35*(.5+.5*Math.sin(this.t*17))),X[13],X[14],X[15]);
  if(this.jq){const o=u.uX2.value.z,j=this.h.Jaw;j.quaternion.copy(this.jq).multiply(Qe.setFromAxisAngle(this.jx,o*this.a.mand.giro));j.position.copy(this.jp).addScaledVector(this.jd,o)}
  // resortes
  const m=this.a.m,h=Math.min(dt,1/30);if(this.ya===null||this.p.distanceToSquared(m.position)>4){this.p.copy(m.position);this.v.set(0,0,0);this.ry=m.rotation.y;this.ya=0}
  const iv=1/Math.max(dt,1e-3);v.copy(m.position).sub(this.p).multiplyScalar(iv);this.p.copy(m.position);let dy=m.rotation.y-this.ry;dy=Math.atan2(Math.sin(dy),Math.cos(dy))*iv;this.ry=m.rotation.y;const f=1-Math.exp(-dt*14);v.lerp(this.v,1-f);const ax=v.clone().sub(this.v).multiplyScalar(iv);this.v.copy(v);const s=Math.sin(m.rotation.y),co=Math.cos(m.rotation.y),fw=ax.x*s+ax.z*co,la=ax.x*co-ax.z*s,vf=v.x*s+v.z*co;
  for(const r of this.r){const L=.75,tx=Math.max(-L,Math.min(L,r.e?-r.q*(fw*.16+vf*.34+ax.y*.10):-r.q*(ax.y*.22+v.y*.5))),tz=Math.max(-L,Math.min(L,r.q*(la*.16-dy*(r.e?.30:.95))));r.vx+=((tx-r.x)*r.k-r.vx*r.c)*h;r.vz+=((tz-r.z)*r.k-r.vz*r.c)*h;r.x+=r.vx*h;r.z+=r.vz*h;
   Qe.setFromEuler(E.set(r.x,r.e?0:r.z,r.e?r.z:0));r.b.parent.getWorldQuaternion(PQ).invert().multiply(m.quaternion);(r.o??=new T.Quaternion).copy(r.b.quaternion);r.b.quaternion.premultiply(Qe.premultiply(PQ).multiply(PQ.invert()))}}
 /** antes de mover los huesos: saca lo que sumaron los resortes */
 antes(){for(const r of this.r)if(r.o)r.b.quaternion.copy(r.o)}
}
