System.register(["./chunks/2SVO6U47.js","./chunks/J4PQ7VWX.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AUKXAVSG.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/NMCSNBFS.js","./chunks/MEQ2B6H7.js","./chunks/K2MHMVQI.js","./chunks/KCMJYDPO.js","./chunks/O6CVZGYT.js","./chunks/GSZA3TBD.js","./chunks/5SXJ2DPS.js","./chunks/SE4NTFJN.js","./chunks/AEC73SME.js","./chunks/SKT36UUW.js","./chunks/PF5VH5PJ.js","./chunks/AOSQJ64Q.js","./chunks/AZRIKGQN.js","./chunks/QFXMCCSE.js","./chunks/PFHRPJ25.js","./chunks/J7NQNS62.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,a,c,d,e,f,i,k,l,m,n,o,p,r,u,y;function R(){let[t,x]=o.useState(!1),v=i(k,"tsx"),s=o.useId();return(0,e.jsx)("div",{className:"w-full max-w-md",children:(0,e.jsxs)(c,{children:[(0,e.jsxs)(l,{children:[(0,e.jsx)(m,{children:"components/chat.tsx"}),(0,e.jsx)(p,{children:(0,e.jsx)(u,{value:k})})]}),(0,e.jsx)(C,{id:s,lineNumbers:!0,className:t?"max-h-96 scroll-fade-y":"max-h-64 scroll-fade-y overflow-y-hidden",children:v.map((h,g)=>(0,e.jsx)(f,{children:h},g))}),(0,e.jsx)(B,{className:"justify-center",children:(0,e.jsxs)(d,{variant:"ghost",size:"xs","aria-expanded":t,"aria-controls":s,onClick:()=>x(!t),children:[(0,e.jsx)(r,{className:"transition-transform in-aria-expanded:rotate-180"}),t?"Show less":"Show more"]})})]})})}_export("CodeBlockShowMoreScroll",R);return{setters:[function(_2SVO6U47_ns){i=_2SVO6U47_ns.a},function(_J4PQ7VWX_ns){B=_J4PQ7VWX_ns.h;C=_J4PQ7VWX_ns.f;c=_J4PQ7VWX_ns.a;f=_J4PQ7VWX_ns.g;l=_J4PQ7VWX_ns.b;m=_J4PQ7VWX_ns.c;p=_J4PQ7VWX_ns.d;u=_J4PQ7VWX_ns.e},function(){},function(){},function(_AUKXAVSG_ns){d=_AUKXAVSG_ns.a},function(){},function(_LORAHBPU_ns){r=_LORAHBPU_ns.L},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){y=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){a=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){n=_53KZA6TG_ns.d}],execute:function(){o=n(y());e=n(a());k=`"use client"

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