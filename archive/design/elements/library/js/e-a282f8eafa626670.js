System.register(["./chunks/MLLJHVFS.js","./chunks/U7FZA6SE.js","./chunks/WJNOMN3V.js","./chunks/EZESXL7B.js","./chunks/5Q7PMDU3.js","./chunks/XY56TDWN.js","./chunks/QHY7UH3Q.js","./chunks/YMMPWFRG.js","./chunks/5S4OFECX.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/HRY4AWCK.js","./chunks/6G3EN7RR.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/GS32DRXB.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var $,A,Ae,Be,C,Ce,D,E,Ee,F,G,I,J,K,L,M,N,Ne,O,P,Q,S,T,Te,U,V,W,X,Xe,Y,Z,Ze,_,ae,b,be,c,ce,de,dt,e,ee,et,fe,ge,he,i,ie,j,ke,l,le,m,me,n,ne,oe,p,pe,q,r,re,se,te,u,ue,ve,w,we,y,ye,z;function Le(){return Be??=J({themes:[_context.import("./chunks/KW5IFNZD.js"),_context.import("./chunks/BS6KE6MW.js")],langs:[],engine:Y({forgiving:!0})}),Be}function Re(t){let o=t.toLowerCase();return o==="ansi"||o in fe?o:Ee[o]??null}async function xe(t){let o=Re(t);if(!o)return null;let a=await Le();return o!=="ansi"&&!a.getLoadedLanguages().includes(o)&&await a.loadLanguage(fe[o]),{highlight(s,h){let d=x=>a.codeToTokens(x,{lang:o,themes:{light:"github-light",dark:"github-dark"},defaultColor:!1,grammarState:h}).tokens,B=o==="ansi"?s.split(`
`).flatMap(x=>d(x)):d(s);return{lines:B.map(x=>x.map((g,v)=>(0,be.jsx)("span",{style:g.htmlStyle,className:"text-(--shiki-light) dark:text-(--shiki-dark)",children:g.content},v))),state:a.getLastGrammarState(B)}}}}function k(t,o){let a=t.endsWith(`
`)?t.slice(0,-1):t,[s,h]=y.useState(null),d=s?.language===o?s.highlighter:null;y.useEffect(()=>{let H=!1;return xe(o).then(He=>{H||h({language:o,highlighter:He})}).catch(()=>{}),()=>{H=!0}},[o]);let[B,x]=y.useState({highlighter:null,text:"",lines:[]}),g=B;(g.highlighter!==d||!a.startsWith(g.text))&&(g={highlighter:d,text:"",lines:[]});let v=a.lastIndexOf(`
`)+1;if(d&&v>g.text.length){let H=d.highlight(a.slice(g.text.length,v-1),g.state);g={highlighter:d,text:a.slice(0,v),lines:[...g.lines,...H.lines],state:H.state}}g!==B&&x(g);let R=a.slice(v);return y.useMemo(()=>d?[...g.lines,d.highlight(R,g.state).lines[0]]:a.split(`
`),[a,d,g,R])}function De(){return(0,e.jsxs)(ae,{className:"md:grid-cols-1",children:[(0,e.jsx)(Ie,{}),(0,e.jsx)(Pe,{}),(0,e.jsx)(je,{}),(0,e.jsx)(ze,{}),(0,e.jsx)(Je,{}),(0,e.jsx)(Me,{}),(0,e.jsx)(We,{}),(0,e.jsx)(Fe,{}),(0,e.jsx)(qe,{}),(0,e.jsx)(Qe,{}),(0,e.jsx)(Ve,{}),(0,e.jsx)(Ue,{}),(0,e.jsx)(_e,{}),(0,e.jsx)(Ge,{}),(0,e.jsx)($e,{}),(0,e.jsx)(Oe,{}),(0,e.jsx)(Ke,{}),(0,e.jsx)(tt,{}),(0,e.jsx)(ot,{}),(0,e.jsx)(at,{}),(0,e.jsx)(nt,{}),(0,e.jsx)(st,{}),(0,e.jsx)(lt,{}),(0,e.jsx)(rt,{}),(0,e.jsx)(ut,{}),(0,e.jsx)(pt,{}),(0,e.jsx)(mt,{}),(0,e.jsx)(gt,{}),(0,e.jsx)(Ct,{}),(0,e.jsx)(kt,{})]})}function Ie(){return(0,e.jsx)(l,{title:"Plain",children:(0,e.jsx)(n,{children:(0,e.jsx)(i,{children:Ae})})})}function Pe(){return(0,e.jsx)(l,{title:"Wrap",children:(0,e.jsx)(n,{children:(0,e.jsx)(i,{wrap:!0,children:L})})})}function je(){let t=k(m,"ts");return(0,e.jsx)(l,{title:"Line Numbers",children:(0,e.jsx)(n,{children:(0,e.jsx)(i,{lineNumbers:!0,children:t.map((o,a)=>(0,e.jsx)(C,{children:o},a))})})})}function ze(){return(0,e.jsx)(l,{title:"Header",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(E,{}),"Terminal"]}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:w})})]}),(0,e.jsx)(i,{children:w})]})})}function Me(){return(0,e.jsx)(l,{title:"Destructive",children:(0,e.jsxs)(n,{variant:"destructive",children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"Error"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:L})})]}),(0,e.jsx)(i,{wrap:!0,children:L})]})})}function We(){let t=k(P.map(o=>o.text).join(`
`),"tsx");return(0,e.jsx)(l,{title:"Diff",children:(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"components/greeting.tsx"})}),(0,e.jsx)(i,{lineNumbers:!0,children:t.map((o,a)=>(0,e.jsx)(C,{variant:P[a]?.variant,children:o},a))})]})})}function Fe(){let t=k(m,"ts");return(0,e.jsx)(l,{title:"Highlighted Lines",children:(0,e.jsx)(n,{children:(0,e.jsx)(i,{lineNumbers:!0,children:t.map((o,a)=>(0,e.jsx)(C,{variant:a>=5&&a<=8?"highlighted":"default",children:o},a))})})})}function qe(){return(0,e.jsx)(l,{title:"Height",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"Logs"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:ve})})]}),(0,e.jsx)(i,{className:"max-h-48 scroll-fade-y",children:ve})]})})}function Ue(){let t=k(m,"ts");return(0,e.jsx)(l,{title:"Syntax Highlighting",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(D,{}),"app/api/chat/route.ts"]}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(i,{lineNumbers:!0,children:t.map((o,a)=>(0,e.jsx)(C,{children:o},a))})]})})}function _e(){return(0,e.jsx)(l,{title:"Empty",children:(0,e.jsx)(n,{children:(0,e.jsx)(i,{children:""})})})}function Ge(){return(0,e.jsx)(l,{title:"Small",children:(0,e.jsxs)(n,{size:"sm",children:[(0,e.jsxs)(r,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(E,{}),"pnpm add ai @ai-sdk/react zod"]}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:w})})]}),(0,e.jsx)(i,{wrap:!0,children:w})]})})}function $e(){return(0,e.jsx)(l,{title:"Small Destructive",children:(0,e.jsx)(n,{size:"sm",variant:"destructive",children:(0,e.jsx)(i,{wrap:!0,children:L})})})}function Oe(){return(0,e.jsx)(l,{title:"Trace",children:(0,e.jsxs)(re,{children:[(0,e.jsxs)(U,{defaultExpanded:!0,children:[(0,e.jsx)(_,{children:(0,e.jsxs)(W,{children:[(0,e.jsx)(F,{children:(0,e.jsx)(E,{})}),(0,e.jsx)(q,{children:"Ran pnpm add ai @ai-sdk/react zod"})]})}),(0,e.jsx)(G,{children:(0,e.jsx)(n,{size:"sm",children:(0,e.jsx)(i,{wrap:!0,className:"max-h-64",children:w})})})]}),(0,e.jsxs)(U,{defaultExpanded:!0,children:[(0,e.jsx)(_,{children:(0,e.jsxs)(W,{status:"error",children:[(0,e.jsx)(F,{children:(0,e.jsx)(E,{})}),(0,e.jsx)(q,{children:"Failed to run pnpm dev"})]})}),(0,e.jsx)(G,{children:(0,e.jsx)(n,{size:"sm",variant:"destructive",children:(0,e.jsx)(i,{wrap:!0,className:"max-h-64",children:L})})})]})]})})}function Ke(){let t=k(m,"ts"),o=k("pnpm add ai @ai-sdk/react zod","bash");return(0,e.jsx)(l,{title:"Typeset",children:(0,e.jsxs)("div",{className:"typeset max-w-2xl",children:[(0,e.jsx)("h3",{children:"Stream a response"}),(0,e.jsxs)("p",{children:["Create a route handler that calls ",(0,e.jsx)("code",{children:"streamText"})," and returns the stream to the client. The ",(0,e.jsx)("code",{children:"useChat"})," hook reads it on the other side."]}),(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(D,{}),"app/api/chat/route.ts"]}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(i,{lineNumbers:!0,children:t.map((a,s)=>(0,e.jsx)(C,{children:a},s))})]}),(0,e.jsx)("p",{children:"Then install the packages the route uses."}),(0,e.jsx)(n,{children:(0,e.jsx)(i,{children:o.map((a,s)=>(0,e.jsx)(C,{children:a},s))})}),(0,e.jsx)("p",{children:"The model streams text parts as they arrive, so the answer renders while it is written."})]})})}function Je(){let[t,o]=b.useState(!1),a=k(m,"ts");return(0,e.jsx)(l,{title:"Actions",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"app/api/chat/route.ts"}),(0,e.jsxs)(u,{children:[(0,e.jsx)(T,{variant:"ghost",size:"icon-xs","aria-label":"Wrap lines","aria-pressed":t,className:"aria-pressed:text-foreground",onPress:()=>o(!t),children:(0,e.jsx)(V,{})}),(0,e.jsx)(T,{variant:"ghost",size:"icon-xs","aria-label":"Download",onPress:()=>Ye(m,"route.ts"),children:(0,e.jsx)(Q,{})}),(0,e.jsx)(p,{value:m})]})]}),(0,e.jsx)(i,{wrap:t,lineNumbers:!0,children:a.map((s,h)=>(0,e.jsx)(C,{children:s},h))})]})})}function Ye(t,o){let a=URL.createObjectURL(new Blob([t],{type:"text/plain"})),s=document.createElement("a");s.href=a,s.download=o,s.click(),URL.revokeObjectURL(a)}function Qe(){let[t,o]=b.useState(!1),a=k(S,"tsx"),s=b.useId();return(0,e.jsx)(l,{title:"Show More",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"components/chat.tsx"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:S})})]}),(0,e.jsx)(i,{id:s,lineNumbers:!0,className:t?void 0:"max-h-64 scroll-fade-y overflow-y-hidden",children:a.map((h,d)=>(0,e.jsx)(C,{children:h},d))}),(0,e.jsx)(M,{className:"justify-center",children:(0,e.jsxs)(T,{variant:"ghost",size:"xs","aria-expanded":t,"aria-controls":s,onPress:()=>o(!t),children:[(0,e.jsx)(z,{className:"transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"}),t?"Show less":"Show more"]})})]})})}function Ve(){let[t,o]=b.useState(!1),a=k(S,"tsx"),s=b.useId();return(0,e.jsx)(l,{title:"Show More with Max Height",children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"components/chat.tsx"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:S})})]}),(0,e.jsx)(i,{id:s,lineNumbers:!0,className:t?"max-h-96 scroll-fade-y":"max-h-64 scroll-fade-y overflow-y-hidden",children:a.map((h,d)=>(0,e.jsx)(C,{children:h},d))}),(0,e.jsx)(M,{className:"justify-center",children:(0,e.jsxs)(T,{variant:"ghost",size:"xs","aria-expanded":t,"aria-controls":s,onPress:()=>o(!t),children:[(0,e.jsx)(z,{className:"transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"}),t?"Show less":"Show more"]})})]})})}function f({code:t,language:o,...a}){let s=k(t,o);return(0,e.jsx)(i,{...a,children:s.map((h,d)=>(0,e.jsx)(C,{children:h},d))})}function tt(){return(0,e.jsx)(l,{title:"Wrap and Line Numbers",children:(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"components/chat.tsx"})}),(0,e.jsx)(f,{code:S,language:"tsx",wrap:!0,lineNumbers:!0})]})})}function ot(){return(0,e.jsx)(l,{title:"Start Line",children:(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"app/dashboard/page.tsx"})}),(0,e.jsx)(f,{code:Xe,language:"tsx",lineNumbers:!0,startLine:995})]})})}function at(){let t=k(Te.map(o=>o.text).join(`
`),"ts");return(0,e.jsx)(l,{title:"Diff, Wrap and Highlighting",children:(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"app/api/projects/route.ts"})}),(0,e.jsx)(i,{wrap:!0,lineNumbers:!0,startLine:12,children:t.map((o,a)=>(0,e.jsx)(C,{variant:Te[a]?.variant,children:o},a))})]})})}function nt(){return(0,e.jsx)(l,{title:"Header Edges",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4",children:[(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"Title only"})}),(0,e.jsx)(i,{children:'console.log("title, no actions")'})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:w})}),(0,e.jsx)(i,{children:w})]}),(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsxs)(c,{children:[(0,e.jsx)(D,{}),"apps/web/app/(dashboard)/settings/organizations/[organizationId]/members/invitations/page.tsx"]}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(i,{children:"export default function Page() {}"})]})]})})}function st(){return(0,e.jsx)(l,{title:"Single Line and Empty",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4",children:[(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"Install"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:"pnpm dlx shadcn@latest add code-block"})})]}),(0,e.jsx)(f,{code:"pnpm dlx shadcn@latest add code-block",language:"bash"})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"output.log"})}),(0,e.jsx)(i,{children:""})]}),(0,e.jsx)(n,{children:(0,e.jsx)(f,{code:"pnpm dev",language:"bash"})})]})})}function lt(){let t=k(P.map(o=>o.text).join(`
`),"tsx");return(0,e.jsx)(l,{title:"Small Combinations",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4",children:[(0,e.jsxs)(n,{size:"sm",children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"components/greeting.tsx"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(i,{lineNumbers:!0,children:t.map((o,a)=>(0,e.jsx)(C,{variant:P[a]?.variant,children:o},a))})]}),(0,e.jsx)(n,{size:"sm",children:(0,e.jsx)(f,{code:m,language:"ts",lineNumbers:!0,startLine:995})})]})})}function it({block:t,code:o}){let a=o.split(`
`),s=t.diff?a.map(d=>d.slice(1)).join(`
`):o,h=k(s,t.language);return(0,e.jsxs)(n,{children:[t.title&&(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:t.title}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:s,isDisabled:o.length<t.code.length})})]}),(0,e.jsx)(i,{lineNumbers:t.lineNumbers,children:h.map((d,B)=>(0,e.jsx)(C,{variant:t.diff?a[B]?.startsWith("+")?"added":a[B]?.startsWith("-")?"removed":"default":t.highlight?.includes(B)?"highlighted":"default",children:d},B))})]})}function Se(t){let[o,a]=b.useState(t);return b.useEffect(()=>{if(o>=t)return;let s=setTimeout(()=>a(o+3),16);return()=>clearTimeout(s)},[o,t]),[o,()=>a(0)]}function rt(){let[t,o]=Se(Ne);return(0,e.jsx)(l,{title:"Streaming",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4",children:[j.map((a,s)=>t>we[s]&&(0,e.jsx)(it,{block:a,code:a.code.slice(0,t-we[s])},a.code)),(0,e.jsx)(T,{variant:"outline",size:"sm",className:"self-start",isDisabled:t<Ne,onPress:o,children:"Replay"})]})})}function ct({node:t,className:o,children:a,...s}){let h=ne(),d="data-block"in s,B=typeof a=="string"?a:"",x=/language-(\S+)/.exec(o??"")?.[1]??"",g=k(d?B:"",x);return d?(0,e.jsxs)(n,{className:"my-3",children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:x||"text"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:B,isDisabled:h})})]}),(0,e.jsx)(i,{children:g.map((v,R)=>(0,e.jsx)(C,{children:v},R))})]}):(0,e.jsx)("code",{className:"rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em]",children:a})}function ut(){let[t,o]=Se(I.length);return(0,e.jsx)(l,{title:"Markdown",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4 text-sm",children:[(0,e.jsx)(se,{components:dt,controls:!1,isAnimating:t<I.length,children:I.slice(0,t)}),(0,e.jsx)(T,{variant:"outline",size:"sm",className:"self-start",isDisabled:t<I.length,onPress:o,children:"Replay"})]})})}function pt(){let t=k(et,"ansi");return(0,e.jsx)(l,{title:"Languages",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4",children:[Ze.map(o=>(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:o.title})}),(0,e.jsx)(f,{code:o.code,language:o.language})]},o.language)),(0,e.jsxs)(n,{children:[(0,e.jsx)(r,{children:(0,e.jsx)(c,{children:"ANSI"})}),(0,e.jsx)(i,{wrap:!0,children:t.map((o,a)=>(0,e.jsx)(C,{children:o},a))})]})]})})}function mt(){return(0,e.jsx)(l,{title:"Card and Dialog",children:(0,e.jsxs)("div",{className:"flex flex-col items-start gap-4",children:[(0,e.jsxs)(me,{className:"w-full",children:[(0,e.jsxs)(ge,{children:[(0,e.jsx)(Ce,{children:"Install the AI SDK"}),(0,e.jsx)(ke,{children:"Add the packages to your project."})]}),(0,e.jsx)(he,{children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"Terminal"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:"pnpm add ai @ai-sdk/react zod"})})]}),(0,e.jsx)(f,{code:"pnpm add ai @ai-sdk/react zod",language:"bash"})]})})]}),(0,e.jsxs)(X,{children:[(0,e.jsx)(T,{variant:"outline",children:"View route"}),(0,e.jsxs)(Z,{className:"sm:max-w-xl",children:[(0,e.jsxs)(ee,{children:[(0,e.jsx)(te,{children:"app/api/chat/route.ts"}),(0,e.jsx)(oe,{children:"The route that streams the answer."})]}),(0,e.jsx)(n,{children:(0,e.jsx)(f,{code:m,language:"ts",lineNumbers:!0})})]})]})]})})}function gt(){return(0,e.jsx)(l,{title:"Chat Answer",children:(0,e.jsxs)("div",{className:"flex flex-col gap-4 text-sm",children:[(0,e.jsx)($,{align:"end",children:(0,e.jsx)(O,{children:(0,e.jsx)(le,{children:(0,e.jsx)(ie,{children:"How do I stream a response?"})})})}),(0,e.jsx)($,{children:(0,e.jsxs)(O,{className:"gap-3",children:[(0,e.jsx)("p",{children:"Create a route handler that returns the stream:"}),(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"app/api/chat/route.ts"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(f,{code:m,language:"ts"})]}),(0,e.jsx)("p",{children:"The client reads it with useChat."})]})})]})})}function Ct(){return(0,e.jsx)(l,{title:"Tabs",children:(0,e.jsxs)(ce,{defaultSelectedKey:"route",children:[(0,e.jsx)(de,{children:ye.map(t=>(0,e.jsx)(ue,{id:t.id,children:t.title.split("/").at(-1)},t.id))}),ye.map(t=>(0,e.jsx)(pe,{id:t.id,children:(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:t.title}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:t.code})})]}),(0,e.jsx)(f,{code:t.code,language:t.language,lineNumbers:!0})]})},t.id))]})})}function kt(){return(0,e.jsx)(l,{title:"RTL",children:(0,e.jsxs)("div",{dir:"rtl",className:"flex flex-col gap-3 text-sm",children:[(0,e.jsx)("p",{children:"أنشئ ملف المسار وأعد البث إلى العميل."}),(0,e.jsxs)(n,{children:[(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:"app/api/chat/route.ts"}),(0,e.jsx)(u,{children:(0,e.jsx)(p,{value:m})})]}),(0,e.jsx)(f,{code:m,language:"ts",lineNumbers:!0})]})]})})}_export("default",De);return{setters:[function(_MLLJHVFS_ns){Ce=_MLLJHVFS_ns.c;ge=_MLLJHVFS_ns.b;he=_MLLJHVFS_ns.f;ke=_MLLJHVFS_ns.d;me=_MLLJHVFS_ns.a},function(_U7FZA6SE_ns){F=_U7FZA6SE_ns.c;G=_U7FZA6SE_ns.h;U=_U7FZA6SE_ns.f;W=_U7FZA6SE_ns.b;_=_U7FZA6SE_ns.g;q=_U7FZA6SE_ns.d;re=_U7FZA6SE_ns.a},function(_WJNOMN3V_ns){ce=_WJNOMN3V_ns.a;de=_WJNOMN3V_ns.b;pe=_WJNOMN3V_ns.d;ue=_WJNOMN3V_ns.c},function(_EZESXL7B_ns){$=_EZESXL7B_ns.b;O=_EZESXL7B_ns.d},function(_5Q7PMDU3_ns){C=_5Q7PMDU3_ns.g;M=_5Q7PMDU3_ns.h;c=_5Q7PMDU3_ns.c;i=_5Q7PMDU3_ns.f;n=_5Q7PMDU3_ns.a;p=_5Q7PMDU3_ns.e;r=_5Q7PMDU3_ns.b;u=_5Q7PMDU3_ns.d},function(){},function(_QHY7UH3Q_ns){ie=_QHY7UH3Q_ns.c;le=_QHY7UH3Q_ns.b},function(){},function(_5S4OFECX_ns){ne=_5S4OFECX_ns.a;se=_5S4OFECX_ns.e},function(_KSEKAA3Y_ns){J=_KSEKAA3Y_ns.C;Y=_KSEKAA3Y_ns.M},function(){},function(_HRY4AWCK_ns){ae=_HRY4AWCK_ns.a;l=_HRY4AWCK_ns.b},function(_6G3EN7RR_ns){X=_6G3EN7RR_ns.a;Z=_6G3EN7RR_ns.b;ee=_6G3EN7RR_ns.c;oe=_6G3EN7RR_ns.e;te=_6G3EN7RR_ns.d},function(_FSOWYUPA_ns){T=_FSOWYUPA_ns.a},function(){},function(){},function(_LORAHBPU_ns){D=_LORAHBPU_ns.Da;E=_LORAHBPU_ns.sc;Q=_LORAHBPU_ns.ua;V=_LORAHBPU_ns.Nc;z=_LORAHBPU_ns.L},function(){},function(){},function(){},function(){},function(){},function(_UPJJRUBC_ns){K=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){A=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){N=_53KZA6TG_ns.d}],execute:function(){b=N(K());y=N(K());be=N(A());fe={bash:()=>_context.import("./chunks/XSAYXYWX.js"),css:()=>_context.import("./chunks/BSHWGQB5.js"),diff:()=>_context.import("./chunks/LDFL7TQM.js"),html:()=>_context.import("./chunks/235YE4L7.js"),javascript:()=>_context.import("./chunks/OZWHJ5I6.js"),json:()=>_context.import("./chunks/LGUJ3YUB.js"),jsx:()=>_context.import("./chunks/WE2XNSIA.js"),markdown:()=>_context.import("./chunks/HOWCUUQM.js"),python:()=>_context.import("./chunks/ICSF2WPP.js"),sql:()=>_context.import("./chunks/XI5MKU4M.js"),tsx:()=>_context.import("./chunks/MTX3DHPP.js"),typescript:()=>_context.import("./chunks/DFFGWRB3.js"),yaml:()=>_context.import("./chunks/2S55H32P.js")};Ee={js:"javascript",md:"markdown",py:"python",sh:"bash",shell:"bash",shellscript:"bash",ts:"typescript",yml:"yaml",zsh:"bash"};e=N(A());Ae=`$ pnpm build
> next build

   ▲ Next.js 16.0.0
   Creating an optimized production build ...
 ✓ Compiled successfully in 4.2s
 ✓ Generating static pages (12/12)

Route (app)                Size  First Load JS
┌ ○ /                    1.9 kB         112 kB
├ ○ /_not-found           993 B         103 kB
└ ƒ /api/chat             141 B         102 kB`;w=`$ pnpm add ai @ai-sdk/react zod
Progress: resolved 412, reused 398, downloaded 14, added 14, done
dependencies:
+ @ai-sdk/react 3.0.12
+ ai 6.0.12
+ zod 4.1.12
Done in 2.8s using pnpm v10.18.0`;L=`TypeError: Cannot read properties of undefined (reading 'map')
    at MessageList (components/message-list.tsx:18:22)
    at renderWithHooks (react-dom.development.js:16305:18)
    at mountIndeterminateComponent (react-dom.development.js:20069:13)`;m=`import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`;S=`"use client"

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
        <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask anything" />
        <Button disabled={status !== "ready"}>Send</Button>
      </form>
    </div>
  )
}`;P=[{variant:"default",text:"export function Greeting({ name }: Props) {"},{variant:"removed",text:"  return <p>Hello, {name}</p>"},{variant:"added",text:'  return <p className="text-sm">Hello, {name}!</p>'},{variant:"default",text:"}"}];ve=Array.from({length:40},(t,o)=>`[${String(o+1).padStart(2,"0")}] GET /api/chat 200 in ${12+o*7%40}ms`).join(`
`);Xe=`  if (!session) {
    redirect("/login")
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  })

  return <ProjectList projects={projects} />
}`;Te=[{variant:"default",text:"export async function GET(request: Request) {"},{variant:"removed",text:'  const { searchParams } = new URL(request.url, "http://localhost:3000/api/projects?include=owner,members")'},{variant:"added",text:'  const { searchParams } = new URL(request.url, process.env.NEXT_PUBLIC_APP_URL ?? request.headers.get("origin") ?? undefined)'},{variant:"added",text:'  const include = searchParams.get("include")?.split(",") ?? []'},{variant:"default",text:"  return Response.json(await getProjects({ include }))"},{variant:"default",text:"}"}];Ze=[{language:"json",title:"package.json",code:`{
  "name": "acme-chat",
  "scripts": { "dev": "next dev --turbopack" },
  "dependencies": { "ai": "^6.0.12", "zod": "^4.1.12" }
}`},{language:"css",title:"app/globals.css",code:`@import "tailwindcss";

:root {
  --radius: 0.625rem;
}`},{language:"python",title:"main.py",code:`def greet(name: str) -> str:
    return f"Hello, {name}!"`},{language:"text",title:"notes.txt",code:"An unknown language renders as plain lines."}];et=`$ pnpm test
\x1b[32m✓\x1b[39m src/format.test.ts \x1b[2m(4 tests)\x1b[22m
\x1b[31m✗\x1b[39m src/stream.test.ts \x1b[2m(3 tests | 1 failed)\x1b[22m

Tests  \x1b[31m1 failed\x1b[39m | \x1b[32m6 passed\x1b[39m (7)`;I=`Wrap the input in a \`useDebounce\` hook:

\`\`\`tsx
export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = React.useState(value)

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debounced
}
\`\`\`

Then install it:

\`\`\`bash
pnpm dlx shadcn@latest add use-debounce
\`\`\``;ye=[{id:"route",title:"app/api/chat/route.ts",language:"ts",code:m},{id:"chat",title:"components/chat.tsx",language:"tsx",code:S},{id:"env",title:".env.local",language:"bash",code:"AI_GATEWAY_API_KEY=your-api-key"}];j=[{title:"app/api/chat/route.ts",language:"ts",lineNumbers:!0,highlight:[5,6,7,8],code:m},{language:"bash",code:"pnpm dlx shadcn@latest add code-block"},{title:"components/search.tsx",language:"tsx",lineNumbers:!0,diff:!0,code:` export function Search() {
   const [query, setQuery] = React.useState("")
-  const results = useSearch(query)
+  const debounced = useDebounce(query, 300)
+  const results = useSearch(debounced)
 
   return <SearchResults results={results} />
 }`}];we=j.map((t,o)=>j.slice(0,o).reduce((a,s)=>a+s.code.length,0));Ne=j.reduce((t,o)=>t+o.code.length,0);dt={code:ct}}}});