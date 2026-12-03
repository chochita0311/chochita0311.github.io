System.register(["./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,R,c,d,e,f,g,h,i,k,l,m,p,r,u,v,w;function x(o,a){let s=URL.createObjectURL(new Blob([o],{type:"text/plain"})),t=document.createElement("a");t.href=s,t.download=a,t.click(),URL.revokeObjectURL(s)}function U(){let[o,a]=R.useState(!1),s=m(c,"ts");return(0,e.jsx)("div",{className:"w-full max-w-lg",children:(0,e.jsxs)(B,{children:[(0,e.jsxs)(C,{children:[(0,e.jsxs)(k,{children:[(0,e.jsx)(u,{}),"app/api/chat/route.ts"]}),(0,e.jsxs)(f,{children:[(0,e.jsx)(l,{variant:"ghost",size:"icon-xs","aria-label":"Wrap lines","aria-pressed":o,className:"aria-pressed:text-foreground",onPress:()=>a(!o),children:(0,e.jsx)(p,{})}),(0,e.jsx)(l,{variant:"ghost",size:"icon-xs","aria-label":"Download",onPress:()=>x(c,"route.ts"),children:(0,e.jsx)(d,{})}),(0,e.jsx)(g,{value:c})]})]}),(0,e.jsx)(h,{wrap:o,lineNumbers:!0,children:s.map((t,n)=>(0,e.jsx)(w,{variant:n>=5&&n<=9?"highlighted":"default",children:t},n))})]})})}_export("CodeBlockDemo",U);return{setters:[function(_7FF4PY4K_ns){m=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){B=_5Q7PMDU3_ns.a;C=_5Q7PMDU3_ns.b;f=_5Q7PMDU3_ns.d;g=_5Q7PMDU3_ns.e;h=_5Q7PMDU3_ns.f;k=_5Q7PMDU3_ns.c;w=_5Q7PMDU3_ns.g},function(){},function(){},function(_FSOWYUPA_ns){l=_FSOWYUPA_ns.a},function(){},function(){},function(_LORAHBPU_ns){d=_LORAHBPU_ns.ua;p=_LORAHBPU_ns.Nc;u=_LORAHBPU_ns.Da},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){v=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){i=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){r=_53KZA6TG_ns.d}],execute:function(){R=r(v());e=r(i());c=`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant. Answer in one short paragraph.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`}}});