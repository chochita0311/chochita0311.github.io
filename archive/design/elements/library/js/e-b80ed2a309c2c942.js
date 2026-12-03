System.register(["./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,R,T,a,b,d,f,g,h,i,k,l,m,p,r,t,y;function S({block:e,code:s}){let o=s.split(`
`),n=e.diff?o.map(c=>c.slice(1)).join(`
`):s,v=f(n,e.language);return(0,t.jsxs)(h,{children:[e.title&&(0,t.jsxs)(p,{children:[(0,t.jsx)(b,{children:e.title}),(0,t.jsx)(C,{children:(0,t.jsx)(B,{value:n,isDisabled:s.length<e.code.length})})]}),(0,t.jsx)(k,{lineNumbers:e.lineNumbers,children:v.map((c,u)=>(0,t.jsx)(y,{variant:e.diff?o[u]?.startsWith("+")?"added":o[u]?.startsWith("-")?"removed":"default":e.highlight?.includes(u)?"highlighted":"default",children:c},u))})]})}function D(){let[e,s]=l.useState(i);return l.useEffect(()=>{if(e>=i)return;let o=setTimeout(()=>s(e+3),16);return()=>clearTimeout(o)},[e]),(0,t.jsxs)("div",{className:"flex w-full max-w-md flex-col gap-4",children:[a.map((o,n)=>e>T[n]&&(0,t.jsx)(S,{block:o,code:o.code.slice(0,e-T[n])},o.code)),(0,t.jsxs)(g,{variant:"outline",size:"sm",className:"self-start",isDisabled:e<i,onPress:()=>s(0),children:[(0,t.jsx)(m,{}),"Replay"]})]})}_export("CodeBlockStreaming",D);return{setters:[function(_7FF4PY4K_ns){f=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){B=_5Q7PMDU3_ns.e;C=_5Q7PMDU3_ns.d;b=_5Q7PMDU3_ns.c;h=_5Q7PMDU3_ns.a;k=_5Q7PMDU3_ns.f;p=_5Q7PMDU3_ns.b;y=_5Q7PMDU3_ns.g},function(){},function(){},function(_FSOWYUPA_ns){g=_FSOWYUPA_ns.a},function(){},function(){},function(_LORAHBPU_ns){m=_LORAHBPU_ns.Vb},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){R=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){d=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){r=_53KZA6TG_ns.d}],execute:function(){l=r(R());t=r(d());a=[{title:"hooks/use-debounce.ts",language:"ts",lineNumbers:!0,code:`export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = React.useState(value)

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debounced
}`},{language:"bash",code:"pnpm dlx shadcn@latest add code-block"},{title:"components/search.tsx",language:"tsx",lineNumbers:!0,diff:!0,code:` export function Search() {
   const [query, setQuery] = React.useState("")
-  const results = useSearch(query)
+  const debounced = useDebounce(query, 300)
+  const results = useSearch(debounced)

   return <SearchResults results={results} />
 }`},{title:"app/api/chat/route.ts",language:"ts",lineNumbers:!0,highlight:[5,6,7,8],code:`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`},{title:".env.local",language:"bash",code:"AI_GATEWAY_API_KEY=your-api-key"}];T=a.map((e,s)=>a.slice(0,s).reduce((o,n)=>o+n.code.length,0));i=a.reduce((e,s)=>e+s.code.length,0)}}});