System.register(["./chunks/HW5HHRJY.js","./chunks/K7VENMA3.js","./chunks/V2UUHPQW.js","./chunks/DSZPUMVS.js","./chunks/MLLJHVFS.js","./chunks/EZESXL7B.js","./chunks/WP7EZNTW.js","./chunks/HDEWLJIN.js","./chunks/COC4DMVX.js","./chunks/QHY7UH3Q.js","./chunks/HRY4AWCK.js","./chunks/FYAEO5IR.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/DY45T5VT.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var A,B,C,D,E,F,G,H,I,J,M,N,P,R,S,T,U,W,b,c,d,e,f,g,h,j,k,l,m,n,o,u,v,w,x,y,z;function q(){return(0,e.jsx)(g,{children:(0,e.jsx)(K,{})})}function K(){let{messages:i,sendMessage:L,status:a,stop:O}=v({messages:j,transport:J}),r=l.next(i),s=a==="submitted"||a==="streaming";function V(t){t.preventDefault(),!(!r||s)&&L(r)}return(0,e.jsx)(f,{title:"Chat",containerClassName:"self-start",children:(0,e.jsxs)(N,{className:"h-140",children:[(0,e.jsxs)(T,{children:[(0,e.jsx)(A,{children:"How can I help you today?"}),(0,e.jsxs)(F,{children:["Status: ",a]})]}),(0,e.jsx)(B,{className:"min-h-0 flex-1 overflow-hidden p-0",children:(0,e.jsx)(U,{children:(0,e.jsxs)(W,{children:[(0,e.jsx)(P,{children:(0,e.jsxs)(R,{className:"p-(--card-spacing)",children:[i.map(t=>(0,e.jsx)(n,{messageId:t.id,scrollAnchor:t.role==="user",children:(0,e.jsx)(k,{align:t.role==="user"?"end":"start",children:(0,e.jsx)(x,{children:t.parts.map((p,$)=>p.type!=="text"?null:(0,e.jsx)(y,{variant:t.role==="user"?"default":"muted",children:(0,e.jsx)(C,{className:"whitespace-pre-wrap",children:p.text})},`${t.id}-${$}`))})})},t.id)),a==="submitted"?(0,e.jsx)(n,{scrollAnchor:!1,children:(0,e.jsxs)(b,{role:"status",children:[(0,e.jsx)(w,{children:(0,e.jsx)(h,{})}),(0,e.jsx)(M,{children:"Thinking..."})]})}):null]})}),(0,e.jsx)(z,{})]})})}),(0,e.jsx)(G,{children:(0,e.jsx)("form",{onSubmit:V,className:"w-full",id:"chat-form",children:(0,e.jsxs)(H,{children:[(0,e.jsx)(D,{placeholder:"Ask me anything...",className:"h-10 min-h-10 overflow-y-auto",value:s?"":r?I(r):"",readOnly:!0}),(0,e.jsxs)(E,{align:"block-end",className:"p-2",children:[(0,e.jsxs)(o,{variant:"default",size:"icon-sm",type:"submit",isDisabled:!r||s,className:"ml-auto data-[hidden=true]:hidden","data-hidden":s,children:[(0,e.jsx)(u,{}),(0,e.jsx)("span",{className:"sr-only",children:"Send"})]}),(0,e.jsxs)(o,{size:"icon-sm",type:"button","data-hidden":!s,className:"ml-auto data-[hidden=true]:hidden",onClick:()=>O(),children:[(0,e.jsx)(m,{}),(0,e.jsx)("span",{className:"sr-only",children:"Stop"})]})]})]})})})]})})}_export("default",q);return{setters:[function(_HW5HHRJY_ns){D=_HW5HHRJY_ns.d;E=_HW5HHRJY_ns.b;H=_HW5HHRJY_ns.a;o=_HW5HHRJY_ns.c},function(_K7VENMA3_ns){P=_K7VENMA3_ns.c;R=_K7VENMA3_ns.d;U=_K7VENMA3_ns.a;W=_K7VENMA3_ns.b;n=_K7VENMA3_ns.e;z=_K7VENMA3_ns.f},function(){},function(){},function(_MLLJHVFS_ns){A=_MLLJHVFS_ns.c;B=_MLLJHVFS_ns.f;F=_MLLJHVFS_ns.d;G=_MLLJHVFS_ns.g;N=_MLLJHVFS_ns.a;T=_MLLJHVFS_ns.b},function(_EZESXL7B_ns){k=_EZESXL7B_ns.b;x=_EZESXL7B_ns.d},function(_WP7EZNTW_ns){v=_WP7EZNTW_ns.d},function(_HDEWLJIN_ns){I=_HDEWLJIN_ns.b;S=_HDEWLJIN_ns.a},function(_COC4DMVX_ns){M=_COC4DMVX_ns.c;b=_COC4DMVX_ns.a;w=_COC4DMVX_ns.b},function(_QHY7UH3Q_ns){C=_QHY7UH3Q_ns.c;y=_QHY7UH3Q_ns.b},function(_HRY4AWCK_ns){f=_HRY4AWCK_ns.b;g=_HRY4AWCK_ns.a},function(_FYAEO5IR_ns){h=_FYAEO5IR_ns.a},function(){},function(){},function(){},function(_LORAHBPU_ns){m=_LORAHBPU_ns.$;u=_LORAHBPU_ns.m},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){d=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){c=_53KZA6TG_ns.d}],execute:function(){e=c(d());l=S().user("Hello there!").sleep(2e3).assistant("Hey, how's it going?").user(`I'm prototyping an AI chat surface for our product docs.

Can you sketch a sensible component breakdown and call out anything I'd regret baking into v1?`).sleep(2e3).assistant(`## Recommended layout

Treat the chat as three layers so scrolling and the composer never fight each other:

| Layer | Responsibility |
| --- | --- |
| **Shell** | Card or page frame, title, status indicator |
| **Transcript** | \`overflow-y-auto\` message list |
| **Composer** | Input group, send, stop |

### Message rendering

- **User messages**: right-aligned, muted background, \`max-w-[80%]\`.
- **Assistant messages**: full width within the column; use \`whitespace-pre-wrap\` for text.

### Suggested component split

\`\`\`tsx
<ChatCard>
  <ChatHeader status={status} />
  <ChatTranscript messages={messages} />
  <ChatComposer onSubmit={sendMessage} onStop={stop} />
</ChatCard>
\`\`\`

### v1 pitfalls to avoid

1. **Inlining transport logic in the UI** — keep scripted/demo transport beside your example, not inside shared components.
2. **Fixed transcript height without \`overflow-hidden\`** — parent must clip, child must scroll, or the composer jumps.
3. **Not giving the scroller a ref or auto-scroll flag** — long replies should stay pinned to the bottom unless the user scrolls up.

### Practical next step

Start with plain \`whitespace-pre-wrap\` text to validate spacing and scroll behavior. Once the transcript feels right, you can swap assistant text rendering to a richer renderer if you need it.

Want me to walk through auto-scroll vs. manual scroll-to-bottom next?`).user("What about message spacing when one reply is short and the next is really long?").sleep(2e3).assistant("Good question. The scroll container should own vertical rhythm, not individual bubbles.\n\nUse a consistent `gap` on the message list (something like `gap-4` or `gap-6`) so short and long messages sit on the same grid. For assistant replies that span many paragraphs, keep everything in one bubble rather than splitting on every line break — otherwise the transcript feels choppy when you're skimming.\n\nWhen a long reply streams in, pin the viewport to the bottom with `MessageScroller autoScroll` until the user scrolls up. If they've scrolled away, show a scroll-to-bottom affordance instead of yanking them back mid-read.\n\nThat's usually enough for v1. Fancy diff animations or per-paragraph fade-ins can wait until you've validated that the base scroll + composer layout holds up on real devices.").user("Thanks, that helps.").sleep(1e3).assistant("Happy to help — send another message when you're ready to keep stepping through the demo.");j=l.get(0);J=l.transport({delayMs:10})}}});