'use strict';
// Visor de variantes. La página que lo carga define ROOT, la ruta a la carpeta tornasol,
// y variants, la lista. Cada variante es una pieza con otros parámetros en la dirección:
// tono gira la paleta en grados, sat es la saturación y brasa lleva los azules al rojo.
// ancho, onda, vel y polvo cambian las cintas. ritmo acelera el guion. intro en 0 saltea
// la chispa y el hilo. formas elige la composición.
(()=>{
const style=document.createElement('style');
style.textContent=`
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;background:#090b10;color:#f0eee8;overflow:hidden;overscroll-behavior:none}
body{display:flex;flex-direction:column;font:500 12px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:.09em}
main{flex:1;min-height:0;position:relative}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#050508}
nav{display:flex;align-items:stretch;border-top:1px solid #2c3037;padding-bottom:env(safe-area-inset-bottom)}
button{flex:none;width:64px;height:52px;background:none;border:0;color:#9fe0d6;font:inherit;font-size:22px;cursor:pointer;touch-action:manipulation}
button:hover,button:focus-visible{color:#f0eee8}
button:focus-visible{outline:2px solid #9fe0d6;outline-offset:-4px}
p{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;text-align:center;white-space:nowrap;overflow:hidden}
b{font-weight:500}
span{color:#acb3c2;font-size:11px}`;
document.head.append(style);
document.body.insertAdjacentHTML('beforeend',`<main></main>
<nav>
 <button id="back" aria-label="Variante anterior">‹</button>
 <p aria-live="polite"><b id="name"></b><span id="about"></span></p>
 <button id="next" aria-label="Variante siguiente">›</button>
</nav>`);
const titles={hilo:'Hilo',estallido:'Estallido',oleaje:'Oleaje',escarcha:'Escarcha'};
const stage=document.querySelector('main'),label=document.getElementById('name'),about=document.getElementById('about');
function address(v){
 const extra=Object.entries(v).filter(([key])=>!['name','piece','formas'].includes(key)).map(([key,value])=>key+'='+value);
 return ROOT+v.piece+'/index.html#'+[v.formas,...extra].join('&');
}
let current=-1;
function show(i){
 current=(i+variants.length)%variants.length;
 const v=variants[current];
 // Un marco nuevo cada vez: con solo cambiar el hash la pieza no vuelve a empezar.
 const frame=document.createElement('iframe');
 frame.src=address(v);
 frame.title=v.name+', variante de '+titles[v.piece];
 frame.allow='autoplay; fullscreen';
 stage.replaceChildren(frame);
 label.textContent=(current+1)+' / '+variants.length+' · '+v.name;
 about.textContent=titles[v.piece];
 history.replaceState(null,'','#'+(current+1));
}
function fromHash(){
 const n=parseInt(location.hash.slice(1),10);
 const i=n>=1&&n<=variants.length?n-1:0;
 if(i!==current)show(i);
}
document.getElementById('back').addEventListener('click',()=>show(current-1));
document.getElementById('next').addEventListener('click',()=>show(current+1));
addEventListener('hashchange',fromHash);
fromHash();
})();
