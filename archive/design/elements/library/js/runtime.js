System.register(["./chunks/V4MQUZIX.js","./chunks/NBKPKUM5.js","./chunks/GPOGVINH.js","./chunks/NMCSNBFS.js","./chunks/MEQ2B6H7.js","./chunks/K2MHMVQI.js","./chunks/KCMJYDPO.js","./chunks/O6CVZGYT.js","./chunks/GSZA3TBD.js","./chunks/5SXJ2DPS.js","./chunks/SE4NTFJN.js","./chunks/AEC73SME.js","./chunks/SKT36UUW.js","./chunks/PF5VH5PJ.js","./chunks/AOSQJ64Q.js","./chunks/AZRIKGQN.js","./chunks/QFXMCCSE.js","./chunks/PFHRPJ25.js","./chunks/J7NQNS62.js","./chunks/L7MRSHUN.js","./chunks/AQODYACY.js","./chunks/7I7ZA47Y.js","./chunks/NFKQ6MFI.js","./chunks/OAC7MCKQ.js","./chunks/2UA72O5J.js","./chunks/JJRQSFQR.js","./chunks/HP4ZSZNX.js","./chunks/7AIZ37KE.js","./chunks/353T4BW4.js","./chunks/AC572QPZ.js","./chunks/PJ4L5DGM.js","./chunks/PJL4QCNE.js","./chunks/CXD2SNWX.js","./chunks/UPJJRUBC.js","./chunks/QB2QMGD6.js","./chunks/YFCF33WA.js","./chunks/JGI4A3JX.js","./chunks/OOAOTH2E.js","./chunks/S2U4UWHE.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use strict";var $,$e,$o,A,Ae,Ao,B,Be,Bo,C,Ce,Co,D,De,Do,E,Ee,Eo,F,Fe,Fo,G,Ge,Go,H,He,Ho,I,Ie,Io,J,Je,Jr,K,Kr,L,Le,Lo,M,Me,Mo,N,Ne,No,O,Oe,Oo,P,Pe,Po,Q,Qe,Qr,R,Re,Ro,S,Se,So,T,Te,To,U,Ue,Uo,V,Ve,Vo,W,We,Wo,X,Xe,Xo,Xr,Y,Ye,Yo,Yr,Z,Ze,Zo,_,_e,_o,ae,ao,ar,b,be,bo,co,de,ee,eo,er,fe,fo,ge,go,h,he,ho,i,ie,io,ir,j,je,jo,k,ke,ko,l,lo,mo,mr,n,no,nr,oe,oo,or,pe,po,q,qr,re,ro,rr,se,so,sr,te,to,u,ue,uo,ve,vo,w,we,wo,x,xo,ye,yo,z,ze,zo;function g(e=Xr){return e==="flat"?"butt":"round"}function dr(e){return`var(${ar}, ${Kr[e]}ms)`}function m(e,r){return`calc(${dr(e)} * (var(${u}) - ${r}) / ${r})`}function a(e,r,s){return`animation: ${[r].flat().map(p=>`${p} ${dr(e)} ${s} infinite`).join(", ")};
  animation-play-state: ${ro};`}function d(e,r=qr){let s=`ld-${e}-spin`;return r==="linear"?s:`${s} ${s}-${r}`}function f(e,r=eo){return`
.ld-${e}-spin {
  transform-origin: center;
  ${a(e,`ld-${e}-rotate`,"linear")}
}

.ld-${e}-spin-ease-in-out {
  animation-timing-function: ease-in-out;
}

.ld-${e}-spin-stacked {
  animation-name: ld-${e}-rotate, ld-${e}-rotate;
  animation-timing-function: linear, ease-in-out;
  animation-composition: add;
}

@keyframes ld-${e}-rotate {
  ${r}
}
`}function o({children:e,name:r}){return(0,ge.jsx)("style",{href:`ld-${r}`,precedence:"loading-dev",children:`
.ld-${r} {
  width: ${i};
  height: ${i};
}
${e}
@media (prefers-reduced-motion: reduce) {
  .ld-${r},
  .ld-${r} * {
    animation: none;
  }
}
`})}function c(e){return{[u]:e}}function t(e,{className:r,color:s,duration:p,playState:v,size:lr=20}){return{"aria-hidden":!0,className:[`ld-${e}`,r].filter(Boolean).join(" "),style:{[Yr]:`${lr}px`,...s===void 0?null:{color:s},...p===void 0?null:{[ar]:`${p}ms`},...v===void 0?null:{[nr]:v}}}}function pr({cap:e,easing:r,...s}){return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(o,{name:"arc",children:oo}),(0,V.jsx)("svg",{...t("arc",s),fill:"none",role:"presentation",viewBox:"0 0 24 24",children:(0,V.jsx)("circle",{className:d("arc",r),cx:"12",cy:"12",r:"10",stroke:"currentColor",strokeDasharray:"18 44.8",strokeLinecap:g(e),strokeWidth:"2.5"})})]})}function fr({easing:e,...r}){return(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(o,{name:"atom",children:to}),(0,C.jsxs)("div",{...t("atom",r),children:[(0,C.jsx)("div",{className:"ld-atom-shell"}),Jr.map(s=>(0,C.jsx)("div",{className:"ld-atom-orbit",style:{"--ld-atom-tilt":`${s*ye}deg`},children:(0,C.jsx)("div",{className:d("atom",e),style:c(s),children:(0,C.jsx)("div",{className:"ld-atom-ring"})})},s))]})]})}function ur({sweep:e=Qr,...r}){let{place:s}=$e[e];return(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(o,{name:"blocks",children:io}),(0,B.jsx)("div",{...t("blocks",r),children:so.map(p=>(0,B.jsx)("div",{className:`ld-blocks-cell ld-blocks-cell-${e}`,style:c(s(p))},`${p.col}-${p.row}`))})]})}function hr(e){return(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(o,{name:"bouncing-dots",children:ao}),(0,O.jsx)("div",{...t("bouncing-dots",e),children:ve.map(r=>(0,O.jsx)("div",{className:"ld-bouncing-dots-dot",style:c(r)},r))})]})}function gr({cap:e,...r}){return(0,Z.jsxs)(Z.Fragment,{children:[(0,Z.jsx)(o,{name:"cascade",children:lo}),(0,Z.jsx)("svg",{...t("cascade",r),fill:"none",role:"presentation",stroke:"currentColor",strokeLinecap:g(e),strokeWidth:"2",viewBox:"0 0 24 24",children:no.map((s,p)=>{let v=2*Math.PI*s;return(0,Z.jsx)("circle",{className:"ld-cascade-arc",cx:"12",cy:"12",r:s,strokeDasharray:`${v/4} ${v*3/4}`,style:c(p)},s)})})]})}function y(e,r,s,{dim:p,rest:v}){return`
.ld-${e}-${r} {
  ${a(e,`ld-${e}-fade`,"linear")}
  animation-delay: ${m(e,s)};
}

@keyframes ld-${e}-fade {
  from {
    opacity: 1;
  }
  to {
    opacity: ${p};
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-${e}-${r} {
    opacity: ${v};
  }
}
`}function xr(e){return(0,M.jsxs)(M.Fragment,{children:[(0,M.jsx)(o,{name:"chevrons",children:co}),(0,M.jsx)("svg",{...t("chevrons",e),fill:"none",role:"presentation",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"2.5",viewBox:"0 0 24 24",children:Ce.map((r,s)=>(0,M.jsx)("path",{className:"ld-chevrons-chevron",d:`M${r} 6.5l5.5 5.5-5.5 5.5`,style:c(s)},r))})]})}function yr(e){return(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(o,{name:"circular-dots",children:mo}),(0,W.jsx)("svg",{...t("circular-dots",e),fill:"currentColor",role:"presentation",viewBox:"0 0 16 16",children:Se.map(([r,s],p)=>(0,W.jsx)("circle",{className:"ld-circular-dots-dot",cx:r,cy:s,r:"1.5",style:c(p)},`${r}-${s}`))})]})}function $r(e){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(o,{name:"classic-v2",children:po}),(0,b.jsx)("svg",{...t("classic-v2",e),fill:"none",role:"presentation",viewBox:"0 0 16 16",children:(0,b.jsx)("g",{fill:"currentColor",children:ke.map((r,s)=>(0,b.jsx)("path",{className:"ld-classic-v2-tick",d:r,style:c(s)},r))})})]})}function vr(e){return(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(o,{name:"classic",children:fo}),(0,R.jsx)("div",{...t("classic",e),children:(0,R.jsx)("div",{className:"ld-classic-inner",children:be.map(r=>(0,R.jsx)("div",{className:"ld-classic-bar",style:c(r)},r))})})]})}function Cr({easing:e,...r}){return(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(o,{name:"clock",children:uo}),(0,E.jsxs)("svg",{...t("clock",r),fill:"none",role:"presentation",viewBox:"0 0 16 16",children:[(0,E.jsx)("circle",{cx:"8",cy:"8",fill:"currentColor",opacity:"0.1",r:"8"}),(0,E.jsx)("path",{className:d("clock",e),d:"M11.1937 2.92061C10.5206 2.49739 9.77304 2.21397 8.9954 2.08314C8.45076 1.99151 8 2.44772 8 3V7.20324C8 7.49211 8.12492 7.76686 8.34259 7.95677L11.8999 11.0603C12.3287 11.4344 12.9913 11.378 13.2643 10.8787C13.6356 10.1998 13.8736 9.45248 13.9617 8.67713C14.0892 7.55433 13.8971 6.41834 13.4074 5.39993C12.9177 4.38152 12.1503 3.5221 11.1937 2.92061Z",fill:"currentColor"})]})]})}function Sr({easing:e,...r}){return(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(o,{name:"comet",children:ho}),(0,S.jsx)("div",{...t("comet",r),children:(0,S.jsxs)("div",{className:d("comet",e),children:[(0,S.jsx)("div",{className:"ld-comet-tail"}),(0,S.jsx)("div",{className:"ld-comet-head"})]})})]})}function kr(e){return(0,$.jsxs)($.Fragment,{children:[(0,$.jsx)(o,{name:"compass",children:go}),(0,$.jsx)("svg",{...t("compass",e),fill:"none",role:"presentation",viewBox:"0 0 16 16",children:(0,$.jsxs)("g",{className:"ld-compass-ticks",fill:"currentColor",children:[(0,$.jsx)("path",{d:"M7.33334 0.666667C7.33334 0.298477 7.63181 0 8 0C8.36819 0 8.66667 0.298477 8.66667 0.666667V3.33333C8.66667 3.70152 8.36819 4 8 4C7.63181 4 7.33334 3.70152 7.33334 3.33333V0.666667Z"}),(0,$.jsx)("path",{d:"M12.6667 8.66667C12.2985 8.66667 12 8.3682 12 8.00001C12 7.63182 12.2985 7.33334 12.6667 7.33334H15.3333C15.7015 7.33334 16 7.63182 16 8.00001C16 8.3682 15.7015 8.66667 15.3333 8.66667H12.6667Z"}),(0,$.jsx)("path",{d:"M7.33333 12.6667C7.33333 12.2985 7.63181 12 8 12C8.36819 12 8.66667 12.2985 8.66667 12.6667V15.3333C8.66667 15.7015 8.36819 16 8 16C7.63181 16 7.33333 15.7015 7.33333 15.3333V12.6667Z"}),(0,$.jsx)("path",{d:"M0.666667 8.66667C0.298477 8.66667 1.60941e-08 8.3682 0 8.00001C-1.60941e-08 7.63182 0.298477 7.33334 0.666667 7.33334H3.33333C3.70152 7.33334 4 7.63182 4 8.00001C4 8.3682 3.70152 8.66667 3.33333 8.66667H0.666667Z"})]})})]})}function br({cap:e,easing:r,...s}){return(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(o,{name:"dual",children:xo}),(0,w.jsxs)("svg",{...t("dual",s),fill:"none",role:"presentation",stroke:"currentColor",strokeLinecap:g(e),strokeWidth:"2.5",viewBox:"0 0 24 24",children:[(0,w.jsx)("circle",{className:d("dual",r),cx:"12",cy:"12",r:"10",strokeDasharray:"18 44.8"}),(0,w.jsx)("circle",{className:`ld-dual-inner ${d("dual",r)}`,cx:"12",cy:"12",r:"5.5",strokeDasharray:"10 24.6"})]})]})}function Rr(e){return(0,U.jsxs)(U.Fragment,{children:[(0,U.jsx)(o,{name:"eclipse",children:yo}),(0,U.jsx)("div",{...t("eclipse",e),children:Re.map(r=>(0,U.jsx)("div",{className:"ld-eclipse-dot",style:c(r)},r))})]})}function Er(e){return(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(o,{name:"fill",children:$o}),(0,j.jsxs)("svg",{...t("fill",e),fill:"none",role:"presentation",stroke:"currentColor",viewBox:"0 0 24 24",children:[(0,j.jsx)("circle",{cx:"12",cy:"12",opacity:"0.2",r:"10.25",strokeWidth:"2.5"}),(0,j.jsx)("circle",{className:"ld-fill-pie",cx:"12",cy:"12",pathLength:H,r:"3.75",strokeWidth:"7.5",transform:"rotate(-90 12 12)"})]})]})}function wr(e){return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(o,{name:"flip",children:vo}),(0,G.jsx)("div",{...t("flip",e),children:(0,G.jsx)("div",{className:"ld-flip-face"})})]})}function jr(e){return(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)(o,{name:"gather",children:ko}),(0,A.jsx)("div",{...t("gather",e),children:(0,A.jsx)("div",{className:"ld-gather-group",children:Co.map(({x:r,y:s})=>(0,A.jsx)("div",{className:"ld-gather-block",style:{"--ld-gather-x":r,"--ld-gather-y":s}},`${r}${s}`))})})]})}function Ar(e){return(0,z.jsxs)(z.Fragment,{children:[(0,z.jsx)(o,{name:"leap",children:bo}),(0,we.createElement)("div",{...t("leap",e),key:e.size},je.map(r=>(0,z.jsx)("div",{className:"ld-leap-wrapper",style:c(r),children:(0,z.jsx)("div",{className:"ld-leap-dot"})},r)))]})}function Nr(e){return(0,X.jsxs)(X.Fragment,{children:[(0,X.jsx)(o,{name:"linear-dots",children:Ro}),(0,X.jsx)("div",{...t("linear-dots",e),children:Ae.map(r=>(0,X.jsx)("div",{className:"ld-linear-dots-dot",style:c(r)},r))})]})}function Tr(e){return(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)(o,{name:"loading",children:wo}),(0,Y.jsx)("svg",{...t("loading",e),fill:"currentColor",role:"presentation",viewBox:"0 0 15 15",children:Ne.map(({x:r,y:s},p)=>(0,Y.jsx)("path",{className:"ld-loading-segment",d:Eo,style:c(p),transform:`translate(${r} ${s})`},`${r}-${s}`))})]})}function Lr({cap:e,easing:r,...s}){return(0,N.jsxs)(N.Fragment,{children:[(0,N.jsx)(o,{name:"loop",children:No}),(0,N.jsxs)("svg",{...t("loop",s),fill:"none",role:"presentation",stroke:"currentColor",strokeWidth:"2.5",viewBox:"0 0 24 24",children:[(0,N.jsx)("path",{d:Te,opacity:"0.2"}),(0,N.jsx)("path",{className:d("loop",r),d:Te,pathLength:jo,strokeDasharray:`${Ao} 70`,strokeLinecap:g(e)})]})]})}function Fr(e){return(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)(o,{name:"morph",children:To}),(0,K.jsx)("div",{...t("morph",e),children:(0,K.jsx)("div",{className:"ld-morph-shape"})})]})}function Ir({easing:e,...r}){return(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(o,{name:"orbit",children:Lo}),(0,T.jsxs)("div",{...t("orbit",r),children:[(0,T.jsx)("div",{className:"ld-orbit-dot"}),(0,T.jsx)("div",{className:`ld-orbit-track ${d("orbit",e)}`})]})]})}function Dr(e){let r=(0,Le.useId)();return(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(o,{name:"phases",children:Fo}),(0,x.jsxs)("svg",{...t("phases",e),fill:"currentColor",role:"presentation",viewBox:"0 0 24 24",children:[(0,x.jsx)("defs",{children:(0,x.jsxs)("mask",{id:r,children:[(0,x.jsx)("circle",{cx:"12",cy:"12",fill:"white",r:re}),(0,x.jsx)("circle",{className:"ld-phases-shade",cx:"12",cy:"12",fill:"black",r:10.25})]})}),(0,x.jsx)("circle",{cx:"12",cy:"12",opacity:"0.2",r:re}),(0,x.jsx)("circle",{cx:"12",cy:"12",mask:`url(#${r})`,r:re})]})]})}function _r(e){return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(o,{name:"pulse",children:Io}),(0,L.jsxs)("svg",{...t("pulse",e),fill:"none",role:"presentation",viewBox:"0 0 16 16",children:[(0,L.jsx)("circle",{className:"ld-pulse-ring",cx:"8",cy:"8",fill:"currentColor",r:"8"}),(0,L.jsx)("circle",{cx:"8",cy:"8",fill:"currentColor",r:"2"})]})]})}function Pr({easing:e,...r}){let s=(0,Fe.useId)();return(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(o,{name:"radar",children:Do}),(0,h.jsxs)("svg",{...t("radar",r),fill:"none",role:"presentation",viewBox:"0 0 16 16",children:[(0,h.jsx)("defs",{children:(0,h.jsxs)("radialGradient",{cx:"8",cy:"8",gradientUnits:"userSpaceOnUse",id:s,r:"8",children:[(0,h.jsx)("stop",{offset:"0.3334",stopColor:"currentColor"}),(0,h.jsx)("stop",{offset:"1",stopColor:"currentColor",stopOpacity:"0"})]})}),(0,h.jsx)("circle",{cx:"8",cy:"8",fill:"currentColor",opacity:"0.2",r:"8"}),(0,h.jsx)("circle",{cx:"8",cy:"8",opacity:"0.2",r:"5.5",stroke:"currentColor"}),(0,h.jsx)("path",{className:d("radar",e),d:"M8 0C9.50657 0 10.9824 0.425672 12.2578 1.22754C13.5333 2.02953 14.557 3.17533 15.21 4.5332C15.8629 5.89107 16.1193 7.40626 15.9492 8.90332C15.7791 10.4001 15.1896 11.8184 14.249 12.9951L10.4707 9.69922C10.8037 9.21598 11 8.63123 11 8C11 6.34315 9.65685 5 8 5V0Z",fill:`url(#${s})`}),(0,h.jsx)("circle",{cx:"8",cy:"8",fill:"currentColor",r:"2"})]})]})}function Vr({cap:e,easing:r,...s}){return(0,F.jsxs)(F.Fragment,{children:[(0,F.jsx)(o,{name:"ring",children:_o}),(0,F.jsxs)("svg",{...t("ring",s),fill:"none",role:"presentation",viewBox:"0 0 24 24",children:[(0,F.jsx)("circle",{cx:"12",cy:"12",opacity:"0.2",r:"10",stroke:"currentColor",strokeWidth:"2.5"}),(0,F.jsx)("circle",{className:d("ring",r),cx:"12",cy:"12",r:"10",stroke:"currentColor",strokeDasharray:"16 46.8",strokeLinecap:g(e),strokeWidth:"2.5"})]})]})}function Br({direction:e="out",...r}){return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(o,{name:"ripple",children:Po}),(0,q.jsx)("div",{...t("ripple",r),children:ee.map(s=>(0,q.jsx)("div",{className:`ld-ripple-ring ld-ripple-ring-${e}`,style:c(s)},s))})]})}function Or(e){return(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(o,{name:"scan",children:Vo}),(0,I.jsxs)("svg",{...t("scan",e),fill:"none",role:"presentation",stroke:"currentColor",viewBox:"0 0 24 24",children:[(0,I.jsx)("rect",{height:"18",opacity:"0.2",rx:"4",strokeWidth:"2",width:"18",x:"3",y:"3"}),(0,I.jsx)("line",{className:"ld-scan-line",strokeLinecap:"round",strokeWidth:"2.5",x1:"7.5",x2:"16.5",y1:"6.5",y2:"6.5"})]})]})}function Zr(e){return(0,J.jsxs)(J.Fragment,{children:[(0,J.jsx)(o,{name:"slide",children:Bo}),(0,J.jsx)("div",{...t("slide",e),children:Pe.map((r,s)=>(0,J.jsx)("div",{className:"ld-slide-dot",style:{...c(s),"--ld-slide-rest":r}},r))})]})}function Mr({cap:e,easing:r,...s}){return(0,D.jsxs)(D.Fragment,{children:[(0,D.jsx)(o,{name:"snake",children:Oo}),(0,D.jsx)("svg",{...t("snake",s),fill:"none",role:"presentation",viewBox:"0 0 24 24",children:(0,D.jsx)("g",{className:d("snake",r),children:(0,D.jsx)("circle",{className:"ld-snake-dash",cx:"12",cy:"12",r:"10",stroke:"currentColor",strokeLinecap:g(e),strokeWidth:"2.5"})})})]})}function Wr(e){return(0,Q.jsxs)(Q.Fragment,{children:[(0,Q.jsx)(o,{name:"split",children:Mo}),(0,Q.jsx)("svg",{...t("split",e),fill:"currentColor",role:"presentation",viewBox:"0 0 24 24",children:Zo.map(r=>(0,Q.jsx)("circle",{className:"ld-split-dot",cx:"12",cy:"12",r:"4",style:c(r)},r))})]})}function Ur({rows:e=te,...r}){return(0,rr.jsxs)(rr.Fragment,{children:[(0,rr.jsx)(o,{name:"steps",children:Ho}),(0,rr.jsx)("svg",{...t("steps",r),fill:"currentColor",role:"presentation",viewBox:"0 0 24 24",children:Wo[e].map(s=>Be.map((p,v)=>(0,rr.jsx)("rect",{className:"ld-steps-segment",height:"6",rx:"1.25",style:c(v),width:"4",x:p,y:s},`${p}-${s}`)))})]})}function Hr(e){return(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(o,{name:"swirl",children:zo}),(0,_.jsx)("div",{...t("swirl",e),children:Oe.map((r,s)=>r===null?(0,_.jsx)("div",{},s):(0,_.jsx)("div",{className:"ld-swirl-cell",style:c(r)},s))})]})}function Gr({cap:e,easing:r,...s}){return(0,P.jsxs)(P.Fragment,{children:[(0,P.jsx)(o,{name:"trace",children:Xo}),(0,P.jsxs)("svg",{...t("trace",s),fill:"none",role:"presentation",stroke:"currentColor",strokeWidth:"2.5",viewBox:`0 0 ${Ze} ${Ze}`,children:[(0,P.jsx)("rect",{...Ue,opacity:"0.2"}),(0,P.jsx)("rect",{...Ue,className:d("trace",r),strokeDasharray:`${We} ${Ge-We}`,strokeLinecap:g(e)})]})]})}function zr({origin:e=se,...r}){return(0,er.jsxs)(er.Fragment,{children:[(0,er.jsx)(o,{name:"wave",children:Yo}),(0,er.jsx)("div",{...t("wave",r),children:ze.map(s=>(0,er.jsx)("div",{className:`ld-wave-bar ld-wave-bar-${e}`,style:c(s)},s))})]})}function Ha(e,r){let s=document.getElementById("demo"),p=r.provider==="loading"?ie[r.name]:e?.[r.name];if(!p)throw Error("Could not find the exported component ("+r.name+")");function v(){let[Ke,qe]=(0,ir.useState)(r.props||{}),[ne,le]=(0,ir.useState)(r.dark);ir.default.useEffect(()=>{let ce=tr=>le(tr.detail.dark);document.addEventListener("form-archive:appearance",ce),le(document.documentElement.dataset.appearance==="dark");function me(tr){tr.source===parent&&tr.data?.type==="form-archive:loader"&&(qe(tr.data.props),document.documentElement.toggleAttribute("data-paused",tr.data.paused))}return window.addEventListener("message",me),()=>{window.removeEventListener("message",me),document.removeEventListener("form-archive:appearance",ce)}},[]);let cr=(0,k.jsx)(p,{...Ke});return r.provider==="radix-themes"?(0,k.jsx)(pe,{appearance:ne?"dark":"light",children:cr}):r.provider==="shadcn"?(0,k.jsxs)(de.Provider,{children:[cr,(0,k.jsx)(he,{})]}):r.provider==="astryx"?(0,k.jsx)(fe,{theme:ue,mode:ne?"dark":"light",children:cr}):cr}let lr=(0,Ye.createRoot)(s);return lr.render((0,k.jsx)(ae,{children:(0,k.jsx)(v,{})})),lr}_export("mount",Ha);return{setters:[function(_V4MQUZIX_ns){he=_V4MQUZIX_ns.b},function(_NBKPKUM5_ns){pe=_NBKPKUM5_ns.c},function(){},function(){},function(){},function(){},function(_KCMJYDPO_ns){de=_KCMJYDPO_ns.l},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_L7MRSHUN_ns){ue=_L7MRSHUN_ns.a},function(_AQODYACY_ns){Qe=_AQODYACY_ns.a},function(_7I7ZA47Y_ns){fe=_7I7ZA47Y_ns.c},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){mr=_UPJJRUBC_ns.a},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){l=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){Je=_53KZA6TG_ns.c;n=_53KZA6TG_ns.d}],execute:function(){ir=n(mr());Ye=n(Qe());ie={};Je(ie,{Arc:()=>pr,Atom:()=>fr,Blocks:()=>ur,BouncingDots:()=>hr,Cascade:()=>gr,Chevrons:()=>xr,CircularDots:()=>yr,Classic:()=>vr,ClassicV2:()=>$r,Clock:()=>Cr,Comet:()=>Sr,Compass:()=>kr,DEFAULT_BLOCKS_SWEEP:()=>Qr,DEFAULT_CAP:()=>Xr,DEFAULT_EASING:()=>qr,DEFAULT_RIPPLE_DIRECTION:()=>Ie,DEFAULT_STEPS_ROWS:()=>te,DEFAULT_WAVE_ORIGIN:()=>se,DURATION_VAR:()=>ar,Dual:()=>br,Eclipse:()=>Rr,Fill:()=>Er,Flip:()=>wr,Gather:()=>jr,Leap:()=>Ar,LinearDots:()=>Nr,Loading:()=>Tr,Loop:()=>Lr,Morph:()=>Fr,Orbit:()=>Ir,PLAY_STATE_VAR:()=>nr,Phases:()=>Dr,Pulse:()=>_r,Radar:()=>Pr,Ring:()=>Vr,Ripple:()=>Br,SPINNERS:()=>Xe,SPINNER_MOTION:()=>Kr,Scan:()=>Or,Slide:()=>Zr,Snake:()=>Mr,Split:()=>Wr,Steps:()=>Ur,Swirl:()=>Hr,Trace:()=>Gr,Wave:()=>zr});Xr="round";ar="--ld-duration";nr="--ld-play-state";Yr="--ld-size";u="--ld-step";i=`var(${Yr}, 20px)`;Kr={arc:800,atom:1e3,blocks:1300,"bouncing-dots":500,cascade:1500,chevrons:1e3,"circular-dots":800,classic:1200,"classic-v2":800,clock:1200,comet:700,compass:500,dual:1e3,eclipse:1200,fill:1600,flip:1200,gather:1600,leap:1800,"linear-dots":900,loading:1e3,loop:1600,morph:1200,orbit:750,phases:3e3,pulse:1200,radar:1500,ring:800,ripple:1200,scan:1800,slide:2400,snake:1400,split:1400,steps:1600,swirl:1200,trace:1200,wave:900};ro=`var(${nr}, running)`;qr="linear";eo=`to {
    transform: rotate(360deg);
  }`;ge=n(l(),1);V=n(l(),1);oo=`
${f("arc")}
`;C=n(l(),1);Jr=Array.from({length:3},(e,r)=>r);ye=180/Jr.length;to=`
.ld-atom {
  position: relative;
}

.ld-atom-shell {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: ${`calc(${i} * 0.055)`} solid currentColor;
  border-radius: 9999px;
}

.ld-atom-orbit {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotate(var(--ld-atom-tilt)) rotateX(90deg);
}

.ld-atom-ring {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: ${`calc(${i} * 0.045)`} solid currentColor;
  border-radius: 9999px;
  transform: rotateX(90deg);
}

${f("atom")}

.ld-atom-spin {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  animation-delay: ${m("atom",Jr.length)};
}

@media (prefers-reduced-motion: reduce) {
  .ld-atom-spin {
    transform: rotate(${ye}deg);
  }
}
`;B=n(l(),1);Qr="diagonal";sr=3;so=Array.from({length:9},(e,r)=>({col:r%sr,row:Math.floor(r/sr)}));$e={columns:{count:sr,place:({col:e})=>e},diagonal:{count:5,place:({col:e,row:r})=>r+e},rows:{count:sr,place:({row:e})=>e}};io=`
.ld-blocks {
  display: grid;
  grid-template-columns: repeat(${sr}, 1fr);
  grid-template-rows: repeat(${sr}, 1fr);
  gap: calc(${i} * 0.1);
}

.ld-blocks-cell {
  background: currentColor;
  border-radius: calc(${i} * 0.0625);
  ${a("blocks","ld-blocks-sweep","ease-in-out")}
}
${Object.entries($e).map(([e,{count:r}])=>`
.ld-blocks-cell-${e} {
  animation-delay: ${m("blocks",r)};
}
`).join("")}
@keyframes ld-blocks-sweep {
  0%,
  70%,
  100% {
    transform: scale(1);
  }
  35% {
    transform: scale(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-blocks-cell {
    transform: scale(0.8);
  }
}
`;O=n(l(),1);ve=Array.from({length:3},(e,r)=>r);ao=`
.ld-bouncing-dots {
  display: flex;
  align-items: center;
  gap: calc(${i} * 0.2);
  width: auto;
}

.ld-bouncing-dots-dot {
  width: calc(${i} * 0.25);
  height: calc(${i} * 0.25);
  background: currentColor;
  border-radius: 9999px;
  ${a("bouncing-dots","ld-bouncing-dots-bounce","ease-in-out alternate")}
  animation-delay: ${m("bouncing-dots",ve.length)};
}

@keyframes ld-bouncing-dots-bounce {
  from {
    transform: translateY(28%);
  }
  to {
    transform: translateY(-72%);
  }
}
`;Z=n(l(),1);no=[10.5,7,3.5];lo=`
.ld-cascade-arc {
  transform-origin: center;
  ${a("cascade","ld-cascade-turn","cubic-bezier(0.68, -0.75, 0.265, 1.75)")}
  animation-delay: ${m("cascade",24)};
}

@keyframes ld-cascade-turn {
  to {
    transform: rotate(360deg);
  }
}
`;M=n(l(),1);Ce=[3.5,9,14.5];co=`
${y("chevrons","chevron",Ce.length,{dim:.2,rest:.6})}
`;W=n(l(),1);Se=[[8,1.5],[12.5962,3.4038],[14.5,8],[12.5962,12.5962],[8,14.5],[3.4038,12.5962],[1.5,8],[3.4038,3.4038]];mo=`
${y("circular-dots","dot",Se.length,{dim:.2,rest:.6})}
`;b=n(l(),1);ke=["M7.33334 0.666667C7.33334 0.298477 7.63181 0 8 0C8.36819 0 8.66667 0.298477 8.66667 0.666667V3.33333C8.66667 3.70152 8.36819 4 8 4C7.63181 4 7.33334 3.70152 7.33334 3.33333V0.666667Z","M11.7712 5.17154C11.5109 5.43189 11.0888 5.43189 10.8284 5.17154C10.5681 4.91119 10.5681 4.48908 10.8284 4.22873L12.714 2.34311C12.9744 2.08276 13.3965 2.08276 13.6568 2.34311C13.9172 2.60346 13.9172 3.02557 13.6568 3.28592L11.7712 5.17154Z","M12.6667 8.66667C12.2985 8.66667 12 8.36819 12 8.00001C12 7.63182 12.2985 7.33334 12.6667 7.33334H15.3333C15.7015 7.33334 16 7.63182 16 8.00001C16 8.36819 15.7015 8.66667 15.3333 8.66667H12.6667Z","M10.8284 11.7713C10.5681 11.5109 10.5681 11.0888 10.8284 10.8284C11.0888 10.5681 11.5109 10.5681 11.7712 10.8284L13.6568 12.7141C13.9172 12.9744 13.9172 13.3965 13.6568 13.6569C13.3965 13.9172 12.9744 13.9172 12.714 13.6569L10.8284 11.7713Z","M7.33333 12.6667C7.33333 12.2985 7.63181 12 8 12C8.36819 12 8.66667 12.2985 8.66667 12.6667V15.3333C8.66667 15.7015 8.36819 16 8 16C7.63181 16 7.33333 15.7015 7.33333 15.3333V12.6667Z","M3.28594 13.6569C3.02559 13.9172 2.60348 13.9172 2.34313 13.6569C2.08278 13.3965 2.08278 12.9744 2.34313 12.714L4.22875 10.8284C4.4891 10.5681 4.91121 10.5681 5.17156 10.8284C5.43191 11.0888 5.43191 11.5109 5.17156 11.7712L3.28594 13.6569Z","M0.666667 8.66667C0.298477 8.66667 1.60941e-08 8.36819 0 8.00001C-1.60941e-08 7.63182 0.298477 7.33334 0.666667 7.33334H3.33333C3.70152 7.33334 4 7.63182 4 8.00001C4 8.36819 3.70152 8.66667 3.33333 8.66667H0.666667Z","M2.34315 3.28594C2.0828 3.02559 2.0828 2.60348 2.34315 2.34314C2.6035 2.08279 3.02561 2.08279 3.28596 2.34313L5.17158 4.22875C5.43193 4.4891 5.43193 4.91121 5.17158 5.17156C4.91123 5.43191 4.48912 5.43191 4.22877 5.17156L2.34315 3.28594Z"];po=`
${y("classic-v2","tick",ke.length,{dim:.4,rest:.5})}
`;R=n(l(),1);be=Array.from({length:12},(e,r)=>r);fo=`
.ld-classic-inner {
  position: relative;
  top: 50%;
  left: 50%;
  width: ${i};
  height: ${i};
}

.ld-classic-bar {
  position: absolute;
  top: -3.9%;
  left: -10%;
  width: 24%;
  height: 8%;
  background: currentColor;
  border-radius: 6px;
  transform: rotate(calc(var(${u}) * 30deg)) translate(146%);
}

${y("classic","bar",be.length,{dim:.15,rest:.5})}
`;E=n(l(),1);uo=`
${f("clock")}
`;S=n(l(),1);ho=`
.ld-comet {
  --ld-comet-stroke: calc(${i} * 0.12);
  position: relative;
}

.ld-comet-spin {
  position: absolute;
  inset: 0;
}

.ld-comet-tail {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: conic-gradient(from 0deg, transparent, currentColor);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--ld-comet-stroke)), #000 0);
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--ld-comet-stroke)), #000 0);
}

.ld-comet-head {
  position: absolute;
  top: 0;
  left: 50%;
  width: var(--ld-comet-stroke);
  height: var(--ld-comet-stroke);
  background: currentColor;
  border-radius: 9999px;
  transform: translateX(-50%);
}

${f("comet")}
`;$=n(l(),1);go=`
.ld-compass-ticks {
  transform-origin: center;
  ${a("compass","ld-compass-turn","ease-in-out")}
}

@keyframes ld-compass-turn {
  to {
    transform: rotate(90deg);
  }
}
`;w=n(l(),1);xo=`
${f("dual")}

.ld-dual-inner {
  animation-direction: reverse;
}

@media (prefers-reduced-motion: reduce) {
  .ld-dual-inner {
    transform: rotate(180deg);
  }
}
`;U=n(l(),1);Re=[0,1];yo=`
.ld-eclipse {
  position: relative;
}

.ld-eclipse-dot {
  position: absolute;
  top: 30%;
  left: 30%;
  width: 40%;
  height: 40%;
  background: currentColor;
  border-radius: 50%;
  ${a("eclipse",["ld-eclipse-slide","ld-eclipse-depth"],"ease-in-out")}
  animation-delay: ${m("eclipse",Re.length)};
}

@keyframes ld-eclipse-slide {
  0%,
  100% {
    translate: 75% 0;
  }
  50% {
    translate: -75% 0;
  }
}

@keyframes ld-eclipse-depth {
  0%,
  50%,
  100% {
    opacity: 0.75;
    scale: 1;
  }
  25% {
    opacity: 1;
    scale: 1.3;
  }
  75% {
    opacity: 0.5;
    scale: 0.7;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-eclipse-dot {
    translate: calc(var(${u}) * 150% - 75%) 0;
  }
}
`;j=n(l(),1);H=100;$o=`
.ld-fill-pie {
  ${a("fill","ld-fill-sweep","cubic-bezier(0.65, 0, 0.35, 1)")}
}

@keyframes ld-fill-sweep {
  0% {
    stroke-dasharray: 0 ${H};
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: ${H} ${H};
    stroke-dashoffset: 0;
  }
  100% {
    stroke-dasharray: ${H} ${H};
    stroke-dashoffset: -100;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-fill-pie {
    stroke-dasharray: ${H/4} ${H};
  }
}
`;G=n(l(),1);vo=`
.ld-flip {
  perspective: calc(${i} * 3);
}

.ld-flip-face {
  width: 64%;
  height: 64%;
  margin: 18%;
  background: currentColor;
  border-radius: calc(${i} * 0.06);
  ${a("flip","ld-flip-turn","ease-in-out")}
}

@keyframes ld-flip-turn {
  0% {
    transform: rotateX(0) rotateY(0);
  }
  50% {
    transform: rotateX(-180deg) rotateY(0);
  }
  100% {
    transform: rotateX(-180deg) rotateY(-180deg);
  }
}
`;A=n(l(),1);Co=[{x:1,y:1},{x:-1,y:1},{x:1,y:-1},{x:-1,y:-1}];So=24;Ee=`${(8/38*100).toFixed(1)}%`;ko=`
.ld-gather-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${So}%;
  width: 100%;
  height: 100%;
  ${a("gather","ld-gather-turn","ease-in-out")}
}

.ld-gather-block {
  background: currentColor;
  border-radius: calc(${i} * 0.14);
  ${a("gather","ld-gather-pull","ease-in-out")}
}

@keyframes ld-gather-pull {
  0%,
  100% {
    transform: translate(0, 0);
  }
  30%,
  60% {
    transform: translate(
      calc(var(--ld-gather-x) * ${Ee}),
      calc(var(--ld-gather-y) * ${Ee})
    );
  }
}

@keyframes ld-gather-turn {
  0%,
  30% {
    transform: rotate(0);
  }
  60%,
  100% {
    transform: rotate(90deg);
  }
}
`;z=n(l(),1);we=n(mr(),1);je=Array.from({length:3},(e,r)=>r);bo=`
.ld-leap {
  --ld-leap-dot: round(calc(${i} * 0.22), 1px);
  --ld-leap-gap: round(down, calc((${i} - var(--ld-leap-dot)) / 2), 1px);
  position: relative;
}

.ld-leap-wrapper {
  position: absolute;
  top: round(calc((${i} - var(--ld-leap-dot)) / 2), 1px);
  left: calc(${i} - var(--ld-leap-dot) - var(--ld-leap-gap) * 2);
  width: calc(var(--ld-leap-gap) * 2 + var(--ld-leap-dot));
  height: var(--ld-leap-dot);
  ${a("leap","ld-leap-hop","ease-in-out")}
  animation-delay: ${m("leap",je.length)};
}

.ld-leap-dot {
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--ld-leap-dot);
  background: currentColor;
  border-radius: 50%;
}

@keyframes ld-leap-hop {
  0% {
    transform: translateX(0) rotate(0);
  }
  33.33% {
    transform: translateX(0) rotate(180deg);
  }
  66.66% {
    transform: translateX(calc(var(--ld-leap-gap) * -1)) rotate(180deg);
  }
  100% {
    transform: translateX(calc(var(--ld-leap-gap) * -2)) rotate(180deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-leap-wrapper {
    transform: translateX(calc(var(${u}) * var(--ld-leap-gap)));
  }
}
`;X=n(l(),1);Ae=Array.from({length:3},(e,r)=>r);Ro=`
.ld-linear-dots {
  display: flex;
  align-items: center;
  gap: calc(${i} * 0.1875);
  width: auto;
}

.ld-linear-dots-dot {
  width: calc(${i} * 0.1875);
  height: calc(${i} * 0.1875);
  background: currentColor;
  border-radius: 9999px;
  ${a("linear-dots","ld-linear-dots-fade","linear")}
  animation-delay: ${m("linear-dots",Ae.length)};
}

@keyframes ld-linear-dots-fade {
  0% {
    opacity: 1;
  }
  66.67% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-linear-dots-dot {
    opacity: 0.75;
  }
}
`;Y=n(l(),1);Eo="M0 0h1v1H0zM2 0h1v1H2zM0 2h1v1H0zM2 2h1v1H2z";Ne=[{x:12,y:6},{x:10,y:10},{x:6,y:12},{x:2,y:10},{x:0,y:6},{x:2,y:2},{x:6,y:0},{x:10,y:2}];wo=`
${y("loading","segment",Ne.length,{dim:.2,rest:.6})}
`;N=n(l(),1);Te="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4s3.6-4 5.5-4a4 4 0 0 1 0 8c-1.9 0-3.5-1.3-5.5-4z";jo=100;Ao=30;No=`
${f("loop",`to {
    stroke-dashoffset: -100;
  }`)}
`;K=n(l(),1);To=`
.ld-morph-shape {
  width: 64%;
  height: 64%;
  margin: 18%;
  background: currentColor;
  border-radius: calc(${i} * 0.08);
  ${a("morph","ld-morph-round","ease-in-out")}
}

@keyframes ld-morph-round {
  0% {
    border-radius: calc(${i} * 0.08);
    transform: rotate(0);
  }
  50% {
    border-radius: 50%;
    transform: rotate(45deg);
  }
  100% {
    border-radius: calc(${i} * 0.08);
    transform: rotate(90deg);
  }
}
`;T=n(l(),1);Lo=`
.ld-orbit {
  --ld-orbit-stroke: calc(${i} * 0.0625);
  position: relative;
}

.ld-orbit-track {
  position: absolute;
  inset: 8%;
  border-radius: 9999px;
  background: conic-gradient(from 180deg, transparent 0deg, currentColor 180deg, transparent 180deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--ld-orbit-stroke)), #000 0);
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--ld-orbit-stroke)), #000 0);
}

.ld-orbit-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 25%;
  height: 25%;
  background: currentColor;
  border-radius: 9999px;
  transform: translate(-50%, -50%);
}

${f("orbit")}
`;x=n(l(),1);Le=n(mr(),1);re=10;Fo=`
.ld-phases-shade {
  ${a("phases","ld-phases-wax","ease-out")}
  animation-delay: calc(${dr("phases")} / -2);
}

@keyframes ld-phases-wax {
  from {
    transform: translateX(20.5px);
  }
  50% {
    transform: translateX(0);
    animation-timing-function: ease-in;
  }
  to {
    transform: translateX(-20.5px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-phases-shade {
    transform: translateX(-10px);
  }
}
`;L=n(l(),1);Io=`
.ld-pulse-ring {
  transform-origin: center;
  ${a("pulse","ld-pulse-ripple","ease-out")}
}

@keyframes ld-pulse-ripple {
  from {
    opacity: 0.4;
    transform: scale(0.25);
  }
  to {
    opacity: 0;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-pulse-ring {
    opacity: 0.2;
  }
}
`;h=n(l(),1);Fe=n(mr(),1);Do=`
${f("radar")}
`;F=n(l(),1);_o=`
${f("ring")}
`;q=n(l(),1);Ie="out";ee=Array.from({length:3},(e,r)=>r);Po=`
.ld-ripple {
  position: relative;
}

.ld-ripple-ring {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: calc(${i} * 0.08) solid currentColor;
  border-radius: 9999px;
  ${a("ripple","ld-ripple-spread","ease-out")}
  animation-delay: ${m("ripple",ee.length)};
}

.ld-ripple-ring-in {
  animation-direction: reverse;
}

@keyframes ld-ripple-spread {
  from {
    opacity: 1;
    transform: scale(0);
  }
  to {
    opacity: 0;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-ripple-ring {
    opacity: 0.4;
    transform: scale(calc((var(${u}) + 1) / ${ee.length}));
  }
}
`;I=n(l(),1);De=11;Vo=`
.ld-scan-line {
  ${a("scan","ld-scan-sweep","cubic-bezier(0.45, 0, 0.55, 1)")}
}

@keyframes ld-scan-sweep {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(${De}px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-scan-line {
    transform: translateY(${De/2}px);
  }
}
`;J=n(l(),1);oe=34;_e=6;or=`${(54/oe*100).toFixed(1)}%`;Pe=[`translate(${or}, 0)`,"translate(0, 0)",`translate(0, ${or})`];Bo=`
.ld-slide {
  position: relative;
}

.ld-slide-dot {
  position: absolute;
  top: ${_e}%;
  left: ${_e}%;
  width: ${oe}%;
  height: ${oe}%;
  background: currentColor;
  border-radius: 50%;
  ${a("slide","ld-slide-walk","ease-in-out")}
  animation-delay: ${m("slide",Pe.length)};
}

@keyframes ld-slide-walk {
  0% {
    transform: translate(${or}, 0);
  }
  8.33%,
  25% {
    transform: translate(${or}, ${or});
  }
  33.33%,
  50% {
    transform: translate(0, ${or});
  }
  58.33%,
  75% {
    transform: translate(0, 0);
  }
  83.33%,
  100% {
    transform: translate(${or}, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-slide-dot {
    transform: var(--ld-slide-rest);
  }
}
`;D=n(l(),1);Oo=`
${f("snake")}

.ld-snake-dash {
  ${a("snake","ld-snake-stretch","ease-in-out")}
}

@keyframes ld-snake-stretch {
  0% {
    stroke-dasharray: 1 100;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 45 100;
    stroke-dashoffset: -17;
  }
  100% {
    stroke-dasharray: 45 100;
    stroke-dashoffset: -62;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-snake-dash {
    stroke-dasharray: 18 100;
  }
}
`;Q=n(l(),1);Zo=[0,1];Ve=`calc((var(${u}) * 2 - 1) * 5px) 0`;Mo=`
.ld-split-dot {
  transform-box: fill-box;
  transform-origin: center;
  ${a("split","ld-split-part","cubic-bezier(0.65, 0, 0.35, 1)")}
}

@keyframes ld-split-part {
  0%,
  100% {
    translate: 0 0;
    scale: 1;
  }
  40%,
  60% {
    translate: ${Ve};
    scale: 0.65;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-split-dot {
    translate: ${Ve};
    scale: 0.65;
  }
}
`;rr=n(l(),1);te="single";Be=[1,7,13,19];Wo={double:[5,13],single:[9]};Uo=Be.length*2;Ho=`
.ld-steps-segment {
  ${a("steps","ld-steps-light","linear")}
  animation-delay: ${m("steps",Uo)};
}

@keyframes ld-steps-light {
  0%,
  55% {
    opacity: 1;
  }
  60%,
  100% {
    opacity: 0.15;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-steps-segment {
    opacity: calc(1 - var(${u}) * 0.25);
  }
}
`;_=n(l(),1);Oe=[0,1,2,7,null,3,6,5,4];Go=Oe.filter(e=>e!==null).length;zo=`
.ld-swirl {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: calc(${i} * 0.15625);
  box-sizing: border-box;
  padding: calc(${i} * 0.0625);
}

.ld-swirl-cell {
  background: currentColor;
  border-radius: calc(${i} * 0.0625);
}
${y("swirl","cell",Go,{dim:.2,rest:.6})}
`;P=n(l(),1);Ze=20;Me=17.5;He=4;Ge=38+2*Math.PI*He;We=16;Ue={height:Me,rx:He,width:Me,x:2.5/2,y:2.5/2};Xo=`
${f("trace",`to {
    stroke-dashoffset: ${-Ge};
  }`)}
`;er=n(l(),1);se="center";ze=Array.from({length:5},(e,r)=>r);Yo=`
.ld-wave {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ld-wave-bar {
  width: calc(${i} * 0.12);
  height: 100%;
  background: currentColor;
  border-radius: 9999px;
  ${a("wave","ld-wave-rise","ease-in-out")}
  animation-delay: ${m("wave",ze.length)};
}

.ld-wave-bar-bottom {
  align-self: flex-end;
}

@keyframes ld-wave-rise {
  0%,
  100% {
    height: 30%;
  }
  50% {
    height: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ld-wave-bar {
    height: calc((0.4 + var(${u}) * 0.15) * 100%);
  }
}
`;Xe={arc:pr,atom:fr,blocks:ur,"bouncing-dots":hr,cascade:gr,chevrons:xr,"circular-dots":yr,classic:vr,"classic-v2":$r,clock:Cr,comet:Sr,compass:kr,dual:br,eclipse:Rr,fill:Er,flip:wr,gather:jr,leap:Ar,"linear-dots":Nr,loading:Tr,loop:Lr,morph:Fr,orbit:Ir,phases:Dr,pulse:_r,radar:Pr,ring:Vr,ripple:Br,scan:Or,slide:Zr,snake:Mr,split:Wr,steps:Ur,swirl:Hr,trace:Gr,wave:zr};k=n(l());ae=class extends ir.default.Component{state={message:""};static getDerivedStateFromError(r){return{message:r.message}}render(){return this.state.message?(0,k.jsxs)("p",{"data-preview-error":!0,role:"status",children:["Could not display this example. ",this.state.message]}):this.props.children}}}}});