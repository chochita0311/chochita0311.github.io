System.register(["./chunks/T367OOUS.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AYQ5PLZS.js","./chunks/QV3V2WNV.js","./chunks/ORBF3G5J.js","./chunks/M7K6X7JT.js","./chunks/REUWY3JK.js","./chunks/QTK3Y56A.js","./chunks/6V4KEXI4.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/J7NQNS62.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,R,T,a,b,d,f,g,h,i,k,l,m,p,r,t,y;function S({block:e,code:s}){let o=s.split(`
`),n=e.diff?o.map(c=>c.slice(1)).join(`
`):s,v=f(n,e.language);return(0,t.jsxs)(h,{children:[e.title&&(0,t.jsxs)(p,{children:[(0,t.jsx)(C,{children:e.title}),(0,t.jsx)(b,{children:(0,t.jsx)(B,{value:n,disabled:s.length<e.code.length})})]}),(0,t.jsx)(k,{lineNumbers:e.lineNumbers,children:v.map((c,u)=>(0,t.jsx)(y,{variant:e.diff?o[u]?.startsWith("+")?"added":o[u]?.startsWith("-")?"removed":"default":e.highlight?.includes(u)?"highlighted":"default",children:c},u))})]})}function w(){let[e,s]=l.useState(i);return l.useEffect(()=>{if(e>=i)return;let o=setTimeout(()=>s(e+3),16);return()=>clearTimeout(o)},[e]),(0,t.jsxs)("div",{className:"flex w-full max-w-md flex-col gap-4",children:[a.map((o,n)=>e>T[n]&&(0,t.jsx)(S,{block:o,code:o.code.slice(0,e-T[n])},o.code)),(0,t.jsxs)(g,{variant:"outline",size:"sm",className:"self-start",disabled:e<i,onClick:()=>s(0),children:[(0,t.jsx)(m,{}),"Replay"]})]})}_export("CodeBlockStreaming",w);return{setters:[function(_T367OOUS_ns){f=_T367OOUS_ns.a},function(){},function(){},function(_AYQ5PLZS_ns){B=_AYQ5PLZS_ns.e;C=_AYQ5PLZS_ns.c;b=_AYQ5PLZS_ns.d;h=_AYQ5PLZS_ns.a;k=_AYQ5PLZS_ns.f;p=_AYQ5PLZS_ns.b;y=_AYQ5PLZS_ns.g},function(_QV3V2WNV_ns){g=_QV3V2WNV_ns.a},function(){},function(){},function(){},function(){},function(){},function(){},function(_LORAHBPU_ns){m=_LORAHBPU_ns.Vb},function(){},function(){},function(){},function(_UPJJRUBC_ns){R=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){d=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){r=_53KZA6TG_ns.d}],execute:function(){l=r(R());t=r(d());a=[{title:"hooks/use-debounce.ts",language:"ts",lineNumbers:!0,code:`export function useDebounce<T>(value: T, delay = 300) {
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