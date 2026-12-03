System.register(["./chunks/2SVO6U47.js","./chunks/J4PQ7VWX.js","./chunks/KSEKAA3Y.js","./chunks/VEITZHSW.js","./chunks/AUKXAVSG.js","./chunks/BDTCESIY.js","./chunks/LORAHBPU.js","./chunks/3T4YTMRJ.js","./chunks/WUSVD46I.js","./chunks/NMCSNBFS.js","./chunks/MEQ2B6H7.js","./chunks/K2MHMVQI.js","./chunks/KCMJYDPO.js","./chunks/O6CVZGYT.js","./chunks/GSZA3TBD.js","./chunks/5SXJ2DPS.js","./chunks/SE4NTFJN.js","./chunks/AEC73SME.js","./chunks/SKT36UUW.js","./chunks/PF5VH5PJ.js","./chunks/AOSQJ64Q.js","./chunks/AZRIKGQN.js","./chunks/QFXMCCSE.js","./chunks/PFHRPJ25.js","./chunks/J7NQNS62.js","./chunks/JJRQSFQR.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var c,d,e,i,k,n,o,r,s,t;function m(){let l=d(k,"tsx");return(0,e.jsx)("div",{className:"w-full max-w-md",children:(0,e.jsxs)(r,{children:[(0,e.jsx)(c,{children:(0,e.jsx)(i,{children:"app/dashboard/page.tsx"})}),(0,e.jsx)(s,{lineNumbers:!0,startLine:995,children:l.map((a,C)=>(0,e.jsx)(n,{children:a},C))})]})})}_export("CodeBlockStartLine",m);return{setters:[function(_2SVO6U47_ns){d=_2SVO6U47_ns.a},function(_J4PQ7VWX_ns){c=_J4PQ7VWX_ns.b;i=_J4PQ7VWX_ns.c;n=_J4PQ7VWX_ns.g;r=_J4PQ7VWX_ns.a;s=_J4PQ7VWX_ns.f},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){t=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){e=o(t());k=`  if (!session) {
    redirect("/login")
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  })

  return <ProjectList projects={projects} />
}`}}});