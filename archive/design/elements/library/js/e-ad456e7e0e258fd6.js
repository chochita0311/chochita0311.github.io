System.register(["./chunks/T367OOUS.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AYQ5PLZS.js","./chunks/QV3V2WNV.js","./chunks/ORBF3G5J.js","./chunks/M7K6X7JT.js","./chunks/REUWY3JK.js","./chunks/QTK3Y56A.js","./chunks/6V4KEXI4.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/J7NQNS62.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var c,d,e,i,k,n,o,r,s,t;function m(){let l=d(k,"tsx");return(0,e.jsx)("div",{className:"w-full max-w-md",children:(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:(0,e.jsx)(i,{children:"app/dashboard/page.tsx"})}),(0,e.jsx)(s,{lineNumbers:!0,startLine:995,children:l.map((a,C)=>(0,e.jsx)(n,{children:a},C))})]})})}_export("CodeBlockStartLine",m);return{setters:[function(_T367OOUS_ns){d=_T367OOUS_ns.a},function(){},function(){},function(_AYQ5PLZS_ns){c=_AYQ5PLZS_ns.b;i=_AYQ5PLZS_ns.c;n=_AYQ5PLZS_ns.g;r=_AYQ5PLZS_ns.a;s=_AYQ5PLZS_ns.f},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){t=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){e=o(t());k=`  if (!session) {
    redirect("/login")
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  })

  return <ProjectList projects={projects} />
}`}}});