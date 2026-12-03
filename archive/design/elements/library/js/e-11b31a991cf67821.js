System.register(["./chunks/EZESXL7B.js","./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/QHY7UH3Q.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,a,c,d,e,i,l,m,n,o,p,r,s,t,u;function T(){let k=r(B,"ts");return(0,e.jsxs)("div",{className:"flex w-full max-w-md flex-col gap-4 text-sm",children:[(0,e.jsx)(o,{align:"end",children:(0,e.jsx)(t,{children:(0,e.jsx)(n,{variant:"muted",children:(0,e.jsx)(l,{children:"How do I stream a response?"})})})}),(0,e.jsx)(o,{children:(0,e.jsxs)(t,{className:"gap-3",children:[(0,e.jsx)("p",{children:"Create a route handler that returns the stream:"}),(0,e.jsxs)(c,{children:[(0,e.jsxs)(d,{children:[(0,e.jsx)(i,{children:"app/api/chat/route.ts"}),(0,e.jsx)(C,{children:(0,e.jsx)(m,{value:B})})]}),(0,e.jsx)(u,{children:k.map((g,h)=>(0,e.jsx)(p,{children:g},h))})]}),(0,e.jsx)("p",{children:"The client reads it with useChat."})]})})]})}_export("CodeBlockChat",T);return{setters:[function(_EZESXL7B_ns){o=_EZESXL7B_ns.b;t=_EZESXL7B_ns.d},function(_7FF4PY4K_ns){r=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){C=_5Q7PMDU3_ns.d;c=_5Q7PMDU3_ns.a;d=_5Q7PMDU3_ns.b;i=_5Q7PMDU3_ns.c;m=_5Q7PMDU3_ns.e;p=_5Q7PMDU3_ns.g;u=_5Q7PMDU3_ns.f},function(_QHY7UH3Q_ns){l=_QHY7UH3Q_ns.c;n=_QHY7UH3Q_ns.b},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){a=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){s=_53KZA6TG_ns.d}],execute:function(){e=s(a());B=`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`}}});