System.register(["./chunks/T367OOUS.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AYQ5PLZS.js","./chunks/QV3V2WNV.js","./chunks/ORBF3G5J.js","./chunks/M7K6X7JT.js","./chunks/REUWY3JK.js","./chunks/QTK3Y56A.js","./chunks/6V4KEXI4.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/J7NQNS62.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,R,c,d,e,f,g,h,i,k,l,m,p,r,u,v,w;function x(o,s){let a=URL.createObjectURL(new Blob([o],{type:"text/plain"})),t=document.createElement("a");t.href=a,t.download=s,t.click(),URL.revokeObjectURL(a)}function U(){let[o,s]=R.useState(!1),a=m(c,"ts");return(0,e.jsx)("div",{className:"w-full max-w-lg",children:(0,e.jsxs)(C,{children:[(0,e.jsxs)(k,{children:[(0,e.jsxs)(B,{children:[(0,e.jsx)(u,{}),"app/api/chat/route.ts"]}),(0,e.jsxs)(f,{children:[(0,e.jsx)(l,{variant:"ghost",size:"icon-xs","aria-label":"Wrap lines","aria-pressed":o,className:"aria-pressed:text-foreground",onClick:()=>s(!o),children:(0,e.jsx)(p,{})}),(0,e.jsx)(l,{variant:"ghost",size:"icon-xs","aria-label":"Download",onClick:()=>x(c,"route.ts"),children:(0,e.jsx)(d,{})}),(0,e.jsx)(g,{value:c})]})]}),(0,e.jsx)(h,{wrap:o,lineNumbers:!0,children:a.map((t,n)=>(0,e.jsx)(w,{variant:n>=5&&n<=9?"highlighted":"default",children:t},n))})]})})}_export("CodeBlockDemo",U);return{setters:[function(_T367OOUS_ns){m=_T367OOUS_ns.a},function(){},function(){},function(_AYQ5PLZS_ns){B=_AYQ5PLZS_ns.c;C=_AYQ5PLZS_ns.a;f=_AYQ5PLZS_ns.d;g=_AYQ5PLZS_ns.e;h=_AYQ5PLZS_ns.f;k=_AYQ5PLZS_ns.b;w=_AYQ5PLZS_ns.g},function(_QV3V2WNV_ns){l=_QV3V2WNV_ns.a},function(){},function(){},function(){},function(){},function(){},function(){},function(_LORAHBPU_ns){d=_LORAHBPU_ns.ua;p=_LORAHBPU_ns.Nc;u=_LORAHBPU_ns.Da},function(){},function(){},function(){},function(_UPJJRUBC_ns){v=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){i=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){r=_53KZA6TG_ns.d}],execute:function(){R=r(v());e=r(i());c=`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant. Answer in one short paragraph.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`}}});