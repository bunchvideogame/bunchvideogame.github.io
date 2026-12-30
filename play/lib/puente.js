// En un sitio web: pantalla completa y todo adentro. Las salas necesitan un servidor, asi que aca no hay.
window.BUNCH_PC=1;

// Solo en Android y iPhone: cuando la app queda atras se calla y se frena; al volver sigue. El boton Atras hace lo mismo que Esc.
(()=>{let m=0;window.bunchPausa=p=>{const A=window.W&&W.ac;if(!A)return;if(p){m=A.state==='running';A.suspend()}else if(m){m=0;A.resume()}};
document.addEventListener('visibilitychange',()=>bunchPausa(document.hidden));
window.bunchAtras=()=>{const p=document.querySelector('.pri');if(p){p.remove();return 1}const ti=document.getElementById('ti');if(!ti||!ti.hidden||!window.W)return 0;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));return 1};
document.addEventListener('contextmenu',e=>e.preventDefault())})();
