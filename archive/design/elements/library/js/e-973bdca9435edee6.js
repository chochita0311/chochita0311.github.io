System.register(["./chunks/3LPNM5FK.js","./chunks/2SVO6U47.js","./chunks/J4PQ7VWX.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AUKXAVSG.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/NMCSNBFS.js","./chunks/MEQ2B6H7.js","./chunks/K2MHMVQI.js","./chunks/KCMJYDPO.js","./chunks/O6CVZGYT.js","./chunks/GSZA3TBD.js","./chunks/5SXJ2DPS.js","./chunks/SE4NTFJN.js","./chunks/AEC73SME.js","./chunks/SKT36UUW.js","./chunks/PF5VH5PJ.js","./chunks/AOSQJ64Q.js","./chunks/AZRIKGQN.js","./chunks/QFXMCCSE.js","./chunks/PFHRPJ25.js","./chunks/J7NQNS62.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var C,a,c,d,e,g,i,k,l,m,n,o,p,r,s,u;function x({code:t,language:T}){let B=a(t,T);return(0,e.jsx)(d,{lineNumbers:!0,children:B.map((b,h)=>(0,e.jsx)(u,{children:b},h))})}function v(){return(0,e.jsxs)(g,{defaultValue:"route",className:"w-full max-w-md",children:[(0,e.jsx)(m,{children:k.map(t=>(0,e.jsx)(C,{value:t.id,children:t.title.split("/").at(-1)},t.id))}),k.map(t=>(0,e.jsx)(p,{value:t.id,children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(l,{children:t.title}),(0,e.jsx)(i,{children:(0,e.jsx)(r,{value:t.code})})]}),(0,e.jsx)(x,{code:t.code,language:t.language})]})},t.id))]})}_export("CodeBlockTabs",v);return{setters:[function(_3LPNM5FK_ns){C=_3LPNM5FK_ns.c;g=_3LPNM5FK_ns.a;m=_3LPNM5FK_ns.b;p=_3LPNM5FK_ns.d},function(_2SVO6U47_ns){a=_2SVO6U47_ns.a},function(_J4PQ7VWX_ns){c=_J4PQ7VWX_ns.b;d=_J4PQ7VWX_ns.f;i=_J4PQ7VWX_ns.d;l=_J4PQ7VWX_ns.c;n=_J4PQ7VWX_ns.a;r=_J4PQ7VWX_ns.e;u=_J4PQ7VWX_ns.g},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){s=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){e=o(s());k=[{id:"route",title:"app/api/chat/route.ts",language:"ts",code:`import { streamText } from "ai"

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