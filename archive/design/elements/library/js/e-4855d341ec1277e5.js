System.register(["./chunks/7FF4PY4K.js","./chunks/5Q7PMDU3.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/FSOWYUPA.js","./chunks/BDTCESIY.js","./chunks/RGD7AIDW.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/QG3GXCI5.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var c,d,e,i,k,n,o,r,s,t;function m(){let l=d(k,"tsx");return(0,e.jsx)("div",{className:"w-full max-w-md",children:(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:(0,e.jsx)(i,{children:"app/dashboard/page.tsx"})}),(0,e.jsx)(s,{lineNumbers:!0,startLine:995,children:l.map((a,C)=>(0,e.jsx)(n,{children:a},C))})]})})}_export("CodeBlockStartLine",m);return{setters:[function(_7FF4PY4K_ns){d=_7FF4PY4K_ns.a},function(_5Q7PMDU3_ns){c=_5Q7PMDU3_ns.b;i=_5Q7PMDU3_ns.c;n=_5Q7PMDU3_ns.g;r=_5Q7PMDU3_ns.a;s=_5Q7PMDU3_ns.f},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){t=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){e=o(t());k=`  if (!session) {
    redirect("/login")
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  })

  return <ProjectList projects={projects} />
}`}}});