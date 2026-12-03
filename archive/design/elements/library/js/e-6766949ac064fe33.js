System.register(["./chunks/ERGI25VC.js","./chunks/U7FZA6SE.js","./chunks/5Q7PMDU3.js","./chunks/XY56TDWN.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var B,C,I,L,P,S,T,W,a,b,c,e,f,g,h,i,k,l,m,n,o,p,s,u,x;function v({diff:t}){return t.split(`
`).map((r,d)=>r.startsWith("@@")?(0,e.jsx)(i,{className:"text-muted-foreground",children:r},d):(0,e.jsx)(i,{variant:r.startsWith("+")?"added":r.startsWith("-")?"removed":"default",children:r.slice(1)},d))}function H(){return(0,e.jsx)(a,{className:"max-w-sm",children:(0,e.jsxs)(x,{defaultExpanded:!0,children:[(0,e.jsx)(k,{children:(0,e.jsxs)(n,{children:[(0,e.jsx)(o,{children:(0,e.jsx)(f,{})}),(0,e.jsx)(c,{children:"Committed a1b2c3: Fix the login redirect"})]})}),(0,e.jsx)(B,{children:(0,e.jsx)(a,{children:W.map(t=>(0,e.jsxs)(S,{children:[(0,e.jsx)(m,{children:(0,e.jsxs)(n,{children:[(0,e.jsx)(o,{children:t.added?(0,e.jsx)(h,{}):(0,e.jsx)(p,{})}),(0,e.jsxs)(c,{children:[t.added?"Added":"Edited"," ",t.path]}),(0,e.jsxs)(g,{className:"font-mono",children:["+",t.additions," −",t.deletions]}),(0,e.jsx)(o,{children:(0,e.jsx)(T,{})})]})}),(0,e.jsxs)(b,{children:[(0,e.jsxs)(L,{children:[(0,e.jsx)(I,{className:"font-mono",children:t.path}),(0,e.jsxs)(P,{children:[t.additions," additions, ",t.deletions," deletions"]})]}),(0,e.jsx)(u,{className:"mx-6 mb-6 w-auto",children:(0,e.jsx)(C,{children:(0,e.jsx)(v,{diff:t.diff})})})]})]},t.path))})})]})})}_export("TraceCommit",H);return{setters:[function(_ERGI25VC_ns){I=_ERGI25VC_ns.d;L=_ERGI25VC_ns.c;P=_ERGI25VC_ns.e;S=_ERGI25VC_ns.a;b=_ERGI25VC_ns.b},function(_U7FZA6SE_ns){B=_U7FZA6SE_ns.h;a=_U7FZA6SE_ns.a;c=_U7FZA6SE_ns.d;g=_U7FZA6SE_ns.e;k=_U7FZA6SE_ns.g;n=_U7FZA6SE_ns.b;o=_U7FZA6SE_ns.c;x=_U7FZA6SE_ns.f},function(_5Q7PMDU3_ns){C=_5Q7PMDU3_ns.f;i=_5Q7PMDU3_ns.g;u=_5Q7PMDU3_ns.a},function(){},function(){},function(){},function(_RGD7AIDW_ns){m=_RGD7AIDW_ns.m},function(_LORAHBPU_ns){T=_LORAHBPU_ns.N;f=_LORAHBPU_ns.Xa;h=_LORAHBPU_ns.Fa;p=_LORAHBPU_ns.Ea},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){l=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){s=_53KZA6TG_ns.d}],execute:function(){e=s(l());W=[{path:"app/login/page.tsx",added:!1,additions:2,deletions:2,diff:`@@ -14,7 +14,7 @@ export default async function LoginPage({
   searchParams,
 }) {
   const { next } = await searchParams
-  const redirectTo =
-    next && next.startsWith("/") ? next : "/"
+  const redirectTo = safeRedirect(next)
+
   return <LoginForm redirectTo={redirectTo} />
 }`},{path:"lib/auth/redirect.ts",added:!0,additions:7,deletions:0,diff:`@@ -0,0 +1,7 @@
+export function safeRedirect(next: string | undefined) {
+  if (!next || !next.startsWith("/") || next.startsWith("//")) {
+    return "/"
+  }
+
+  return next
+}`}]}}});