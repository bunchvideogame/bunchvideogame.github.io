// Colores a eleccion: cada personaje tiene hasta tres zonas y los ojos. La sombra, las pecas y el grano de la ceramica se conservan.
import*as T from'three';
let D=null;const cache={};
export const datos=()=>D;
export async function cargar(){return D??=await fetch('colores.json').then(r=>r.json())}
/** cuantas zonas pinta: 2 o 3, y despues los ojos */
export const zonas=n=>D.n[n].z.length;
/** limpia lo que llega de afuera: 4 numeros de 0 (como vino) a la cantidad de colores */
export const limpia=c=>Array.from({length:4},(_,i)=>{const v=Array.isArray(c)?c[i]:0;return Number.isInteger(v)&&v>0&&v<=D.pal.length?v:0});
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),imagen=u=>new Promise((s,n)=>{const i=new Image;i.onload=()=>s(i);i.onerror=n;i.src=u}),datosDe=i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(i,0,0);return k.getImageData(0,0,i.width,i.height)};
const base=n=>cache[n]??=Promise.all([imagen(`T_${n}.webp`),imagen(`Z_${n}.png`)]).then(([a,z])=>({a:datosDe(a),z:datosDe(z).data})).catch(e=>{delete cache[n];throw e});
/** pinta los pixeles de un personaje. col: [zona1, zona2, zona3] con el numero de esmalte */
export function tinta(px,z,info,col){const o=new Uint8ClampedArray(px),R=info.map(([,l],i)=>col[i]?[hex(D.pal[col[i]-1]),l*255]:null);for(let i=0;i<o.length;i+=4){const r=R[Math.round(z[i]/80)-1];if(!r)continue;const f=(px[i]*.3+px[i+1]*.59+px[i+2]*.11)/r[1],[a]=r;if(f<=1){o[i]=a[0]*f;o[i+1]=a[1]*f;o[i+2]=a[2]*f}else{const k=Math.min(1,(f-1)*.9);o[i]=a[0]+(255-a[0])*k;o[i+1]=a[1]+(255-a[1])*k;o[i+2]=a[2]+(255-a[2])*k}}return o}
/** pone los colores a un personaje que ya esta en el mapa */
export async function pinta(a,col){if(!a||!D)return;col=limpia(col);const k=a.n+col.join();if(a.tinte===k)return;a.tinte=k;const d=D.n[a.n],u=a.mat.userData.u;a.iris0??=u.uIris.value.clone();if(col[3])u.uIris.value.set(D.pal[col[3]-1]);else u.uIris.value.copy(a.iris0);a.tex0??=a.mat.map;
 if(!col.slice(0,d.z.length).some(v=>v)){a.tex1?.dispose();a.tex1=null;a.mat.map=a.tex0;return}
 const b=await base(a.n);if(a.tinte!==k)return;const t=new T.DataTexture(tinta(b.a.data,b.z,d.z,col),b.a.width,b.a.height,T.RGBAFormat),o=a.tex0;t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.wrapS=o.wrapS;t.wrapT=o.wrapT;t.flipY=false;t.needsUpdate=true;a.tex1?.dispose();a.tex1=t;a.mat.map=t}
/** un color al azar que combina: tono libre, panza clara y detalle opuesto */
export const suerte=n=>{const r=k=>1+Math.floor(Math.random()*k),c=[r(23),[24,25,23,4,15,26][r(6)-1],r(23),r(23)];return c};
