System.register(["./chunks/WJNOMN3V.js","./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var C,a,c,d,e,g,i,k,l,m,n,o,p,r,s,u;function y({code:t,language:T}){let B=a(t,T);return(0,e.jsx)(l,{lineNumbers:!0,children:B.map((b,h)=>(0,e.jsx)(u,{children:b},h))})}function L(){return(0,e.jsxs)(g,{defaultSelectedKey:"route",className:"w-full max-w-md",children:[(0,e.jsx)(m,{children:k.map(t=>(0,e.jsx)(C,{id:t.id,children:t.title.split("/").at(-1)},t.id))}),k.map(t=>(0,e.jsx)(p,{id:t.id,children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(i,{children:t.title}),(0,e.jsx)(d,{children:(0,e.jsx)(r,{value:t.code})})]}),(0,e.jsx)(y,{code:t.code,language:t.language})]})},t.id))]})}_export("CodeBlockTabs",L);return{setters:[function(_WJNOMN3V_ns){C=_WJNOMN3V_ns.c;g=_WJNOMN3V_ns.a;m=_WJNOMN3V_ns.b;p=_WJNOMN3V_ns.d},function(_7FF4PY4K_ns){a=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){c=_5Q7PMDU3_ns.b;d=_5Q7PMDU3_ns.d;i=_5Q7PMDU3_ns.c;l=_5Q7PMDU3_ns.f;n=_5Q7PMDU3_ns.a;r=_5Q7PMDU3_ns.e;u=_5Q7PMDU3_ns.g},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){s=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){e=o(s());k=[{id:"route",title:"app/api/chat/route.ts",language:"ts",code:`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()
  const result = streamText({ model: "anthropic/claude-sonnet-4.5", messages })

  return result.toUIMessageStreamResponse()
}`},{id:"chat",title:"components/chat.tsx",language:"tsx",code:`"use client"

import { useChat } from "@ai-sdk/react"

export function Chat() {
  const { messages } = useChat()

  return <MessageList messages={messages} />
}`},{id:"env",title:".env.local",language:"bash",code:"AI_GATEWAY_API_KEY=your-api-key"}]}}});