System.register(["./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,a,c,d,e,f,i,k,l,m,o,p,r,s,u,y;function R(){let[t,x]=o.useState(!1),v=i(k,"tsx"),n=o.useId();return(0,e.jsx)("div",{className:"w-full max-w-md",children:(0,e.jsxs)(c,{children:[(0,e.jsxs)(l,{children:[(0,e.jsx)(m,{children:"components/chat.tsx"}),(0,e.jsx)(p,{children:(0,e.jsx)(u,{value:k})})]}),(0,e.jsx)(C,{id:n,lineNumbers:!0,className:t?"max-h-96 scroll-fade-y":"max-h-64 scroll-fade-y overflow-y-hidden",children:v.map((h,g)=>(0,e.jsx)(f,{children:h},g))}),(0,e.jsx)(B,{className:"justify-center",children:(0,e.jsxs)(d,{variant:"ghost",size:"xs","aria-expanded":t,"aria-controls":n,onPress:()=>x(!t),children:[(0,e.jsx)(r,{className:"transition-transform in-aria-expanded:rotate-180"}),t?"Show less":"Show more"]})})]})})}_export("CodeBlockShowMoreScroll",R);return{setters:[function(_7FF4PY4K_ns){i=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){B=_5Q7PMDU3_ns.h;C=_5Q7PMDU3_ns.f;c=_5Q7PMDU3_ns.a;f=_5Q7PMDU3_ns.g;l=_5Q7PMDU3_ns.b;m=_5Q7PMDU3_ns.c;p=_5Q7PMDU3_ns.d;u=_5Q7PMDU3_ns.e},function(){},function(){},function(_FSOWYUPA_ns){d=_FSOWYUPA_ns.a},function(){},function(){},function(_LORAHBPU_ns){r=_LORAHBPU_ns.L},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){y=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){a=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){s=_53KZA6TG_ns.d}],execute:function(){o=s(y());e=s(a());k=`"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Chat() {
  const [input, setInput] = React.useState("")
  const { messages, sendMessage, status } = useChat()

  return (
    <div className="flex flex-col gap-4">
      {messages.map((message) => (
        <div key={message.id}>
          {message.parts.map((part, index) =>
            part.type === "text" ? <p key={index}>{part.text}</p> : null
          )}
        </div>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          sendMessage({ text: input })
          setInput("")
        }}
      >
        <Input value={input} onChange={(event) => setInput(event.target.value)} />
        <Button disabled={status !== "ready"}>Send</Button>
      </form>
    </div>
  )
}`}}});