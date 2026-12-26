// Orthographic projection of a tilted sphere. Only draw the visible wire segments.
export function globe(){
 const rad=Math.PI/180, size=174;
 function point(a,b){
   const x=size*Math.cos(b)*Math.sin(a), z=size*Math.cos(b)*Math.cos(a), y=size*Math.sin(b);
   const v=y*Math.cos(.38)-z*Math.sin(.38);
   return [x*Math.cos(.38)-v*Math.sin(.38),v*Math.cos(.38)+x*Math.sin(.38),y*Math.sin(.38)+z*Math.cos(.38)];
 }
 function curve(fn){
   let d='',pen=false;
   for(let i=-180;i<=180;i++){
     const [x,y,z]=fn(i*rad);
     if(z>=0){d+=(pen?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);pen=true}
     else pen=false;
   }
   return d;
 }
 let mesh='';
 for(let i=0;i<360;i+=15)mesh+=curve(t=>point(i*rad,t/2));
 for(let i=-80;i<=80;i+=10)mesh+=curve(t=>point(t,i*rad));
 return `<svg class="globe" viewBox="0 0 540 470" aria-hidden="true" fill="none">
 <defs>
 <pattern id="screen" patternUnits="userSpaceOnUse" width="4" height="4"><circle cx="2" cy="2" r="1" fill="#650000"/></pattern>
 <clipPath id="disc"><circle r="174"/></clipPath>
 </defs>
 <g transform="translate(270 235)">
 <g stroke="#aaa" stroke-dasharray="3 5"><path d="M-250 0H250M0 -216V216"/><circle r="203"/></g>
 <g stroke="#1b1b1b" stroke-width="1.5"><path d="M-239 -195h22m-11 -11v22M217 -195h22m-11 -11v22M-239 195h22m-11 -11v22M217 195h22m-11 -11v22"/></g>
 <g transform="rotate(-24)" stroke="#101010" stroke-width="2.4"><ellipse rx="264" ry="59"/><circle fill="#111" cx="-238" cy="-25" r="7"/></g>
 <circle r="174" fill="#d50707"/>
 <g clip-path="url(#disc)"><path d="M-174 -110C-115 140 55 145 185 20V180H-180Z" fill="url(#screen)" opacity=".55"/></g>
 <path d="${mesh}" stroke="#fff" stroke-width="1.05" opacity=".92"/>
 <circle r="174" stroke="#d50707" stroke-width="2"/>
 <g transform="rotate(-24)" stroke="#111" stroke-width="3"><path d="M-264 0a264 59 0 0 0 528 0"/><circle fill="white" cx="218" cy="33" r="10"/><circle fill="#111" cx="218" cy="33" r="3"/></g>
 <g transform="translate(82 -92)" stroke="white" stroke-width="2"><circle r="15"/><path d="M-24 0H24M0 -24V24"/></g>
 </g></svg>`;
}
