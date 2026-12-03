System.register(["./chunks/KEXKB7WX.js","./chunks/ELHIFUXH.js","./chunks/33XBPDMJ.js","./chunks/GS32DRXB.js","./chunks/WUSVD46I.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use strict";var B,F,N,S,d,e,g,m,o,p,s,t;function y({beforeCode:i,afterCode:a,language:n,filename:u,lightTheme:c,darkTheme:l,highlightColor:_="#ff3333"}){let[f,v]=(0,o.useState)(""),[b,x]=(0,o.useState)(""),C=f.includes('class="line focused"'),q=b.includes('class="line focused"');(0,o.useEffect)(()=>{async function h(){try{let{codeToHtml:r}=await _context.import("./chunks/CXFJEGG4.js"),{transformerNotationHighlight:k}=await _context.import("./chunks/YMZDR7PR.js"),A=await r(i,{lang:n,themes:{light:c,dark:l},transformers:[k({matchAlgorithm:"v3"}),g({matchAlgorithm:"v3"}),m({matchAlgorithm:"v3"})]}),R=await r(a,{lang:n,themes:{light:c,dark:l},transformers:[k({matchAlgorithm:"v3"}),g({matchAlgorithm:"v3"}),m({matchAlgorithm:"v3"})]});v(A),x(R)}catch(r){console.error("Error highlighting code:",r),v(`<pre>${i}</pre>`),x(`<pre>${a}</pre>`)}}h()},[i,a,n,c,l]);let w=(h,r)=>r?(0,e.jsx)("div",{style:{"--highlight-color":_},className:s("bg-background h-full w-full overflow-auto font-mono text-xs","[&>pre]:h-full [&>pre]:w-screen! [&>pre]:py-2","dark:[&>pre]:bg-(--shiki-dark-bg)! dark:[&>pre]:text-(color:--shiki-dark)!","dark:[&_span]:[font-weight:var(--shiki-dark-font-weight)]! dark:[&_span]:text-(color:--shiki-dark)! dark:[&_span]:[font-style:var(--shiki-dark-font-style)]! dark:[&_span]:[text-decoration:var(--shiki-dark-text-decoration)]!","[&>pre>code]:inline-block! [&>pre>code]:w-full!","[&>pre>code>span]:inline-block! [&>pre>code>span]:w-full [&>pre>code>span]:px-4 [&>pre>code>span]:py-0.5","[&>pre>code>.highlighted]:inline-block [&>pre>code>.highlighted]:w-full [&>pre>code>.highlighted]:bg-(--highlight-color)!","group-hover/left:[&>pre>code>:not(.focused)]:opacity-100! group-hover/left:[&>pre>code>:not(.focused)]:blur-none!","group-hover/right:[&>pre>code>:not(.focused)]:opacity-100! group-hover/right:[&>pre>code>:not(.focused)]:blur-none!","[&>pre>code>.add]:bg-[rgba(16,185,129,.16)] [&>pre>code>.remove]:bg-[rgba(244,63,94,.16)]","group-hover/left:[&>pre>code>:not(.focused)]:transition-all group-hover/left:[&>pre>code>:not(.focused)]:duration-300","group-hover/right:[&>pre>code>:not(.focused)]:transition-all group-hover/right:[&>pre>code>:not(.focused)]:duration-300"),dangerouslySetInnerHTML:{__html:r}}):(0,e.jsx)("pre",{className:"bg-background text-foreground h-full overflow-auto p-4 font-mono text-xs break-all",children:h});return(0,e.jsx)("div",{className:"mx-auto w-full max-w-5xl",children:(0,e.jsxs)("div",{className:"group border-border relative w-full overflow-hidden rounded-md border",children:[(0,e.jsxs)("div",{className:"relative grid md:grid-cols-2",children:[(0,e.jsxs)("div",{className:s("leftside group/left border-primary/20 md:border-r",C&&"[&>div>pre>code>:not(.focused)]:opacity-50! [&>div>pre>code>:not(.focused)]:blur-[0.095rem]!","[&>div>pre>code>:not(.focused)]:transition-all [&>div>pre>code>:not(.focused)]:duration-300"),children:[(0,e.jsxs)("div",{className:"border-primary/20 bg-accent text-foreground flex items-center border-b p-2 text-sm",children:[(0,e.jsx)(p,{className:"mr-2 h-4 w-4"}),u,(0,e.jsx)("span",{className:"ml-auto hidden md:block",children:"before"})]}),w(i,f)]}),(0,e.jsxs)("div",{className:s("rightside group/right border-primary/20 border-t md:border-t-0",q&&"[&>div>pre>code>:not(.focused)]:opacity-50! [&>div>pre>code>:not(.focused)]:blur-[0.095rem]!","[&>div>pre>code>:not(.focused)]:transition-all [&>div>pre>code>:not(.focused)]:duration-300"),children:[(0,e.jsxs)("div",{className:"border-primary/20 bg-accent text-foreground flex items-center border-b p-2 text-sm",children:[(0,e.jsx)(p,{className:"mr-2 h-4 w-4"}),u,(0,e.jsx)("span",{className:"ml-auto hidden md:block",children:"after"})]}),w(a,b)]})]}),(0,e.jsx)("div",{className:"border-primary/20 bg-accent text-foreground absolute top-1/2 left-1/2 hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md border text-xs md:flex",children:"VS"})]})})}function H(){return(0,N.jsx)(y,{beforeCode:B,afterCode:F,language:"typescript",filename:"middleware.ts",lightTheme:"github-light",darkTheme:"github-dark",highlightColor:"rgba(101, 117, 133, 0.16)"})}_export("default",H);return{setters:[function(_KEXKB7WX_ns){g=_KEXKB7WX_ns.i;m=_KEXKB7WX_ns.k},function(_ELHIFUXH_ns){p=_ELHIFUXH_ns.h},function(_33XBPDMJ_ns){s=_33XBPDMJ_ns.a},function(){},function(){},function(_UPJJRUBC_ns){S=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){d=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){t=_53KZA6TG_ns.d}],execute:function(){o=t(S());e=t(d());N=t(d());B=`import { NextRequest } from 'next/server';

export const middleware = async (req: NextRequest) => {
  let user = undefined;
  let team = undefined;
  const token = req.headers.get('token'); 

  if(req.nextUrl.pathname.startsWith('/auth')) {
    user = await getUserByToken(token);

    if(!user) {
      return NextResponse.redirect('/login');
    }
  }

  if(req.nextUrl.pathname.startsWith('/team')) {
    user = await getUserByToken(token);

    if(!user) {
      return NextResponse.redirect('/login');
    }

    const slug = req.nextUrl.query.slug;
    team = await getTeamBySlug(slug); // [!code highlight]

    if(!team) { // [!code highlight]
      return NextResponse.redirect('/'); // [!code highlight]
    } // [!code highlight]
  } // [!code highlight]

  return NextResponse.next(); // [!code highlight]
}

export const config = {
  matcher: ['/((?!_next/|_static|_vercel|[\\w-]+\\.\\w+).*)'], // [!code highlight]
};`;F=`import { createMiddleware, type MiddlewareFunctionProps } from '@app/(auth)/auth/_middleware';
import { auth } from '@/app/(auth)/auth/_middleware'; // [!code --]
import { auth } from '@/app/(auth)/auth/_middleware'; // [!code ++]
import { team } from '@/app/(team)/team/_middleware';

const middlewares = {
  '/auth{/:path?}': auth,
  '/team{/:slug?}': [ auth, team ],
};

export const middleware = createMiddleware(middlewares); // [!code focus]

export const config = {
  matcher: ['/((?!_next/|_static|_vercel|[\\w-]+\\.\\w+).*)'],
};`}}});