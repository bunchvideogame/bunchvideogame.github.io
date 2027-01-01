// Version del navegador: pantalla completa, y salas por internet que se cargan recien cuando hacen falta.
window.BUNCH_PC=1;window.BUNCH_WEB=1;{let r=null;window.claude={use:async n=>n==='room'?r??=import('./salas_online.js?v=d58f14f4').then(m=>m.sala):null}}

// Solo en Android y iPhone: cuando la app queda atras se calla y se frena; al volver sigue. El boton Atras hace lo mismo que Esc.
(()=>{let m=0;window.bunchPausa=p=>{const A=window.W&&W.ac;if(!A)return;if(p){m=A.state==='running';A.suspend()}else if(m){m=0;A.resume()}};
document.addEventListener('visibilitychange',()=>bunchPausa(document.hidden));
window.bunchAtras=()=>{const p=document.querySelector('.pri');if(p){p.remove();return 1}const ti=document.getElementById('ti');if(!ti||!ti.hidden||!window.W)return 0;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));return 1};
document.addEventListener('contextmenu',e=>e.preventDefault())})();
