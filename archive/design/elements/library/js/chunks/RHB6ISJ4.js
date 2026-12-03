System.register(["./33XBPDMJ.js","./UPJJRUBC.js","./WKMTWH4D.js","./53KZA6TG.js"],function(_export,_context){"use strict";var Be,Ct,De,Fe,He,Ie,It,M,Oe,Xe,_e,at,ct,dt,ft,g,gt,ht,it,lt,mt,nt,ot,pe,pt,qe,rt,st,tt,ut,ve,vt,xt,yt,ze,zt;function Ue(t,r,o=""){let e=`#version 300 es
${o}${at}`;return{text:`${e}${t}
${r}`,field:{source:t,offset:e.split(`
`).length-1}}}function bt(){let t=document.createElement("canvas");t.width=1,t.height=1;let r=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(!r)return null;let o=new Set,e=a=>{a.preventDefault(),M===i&&(M=null);for(let l of o)l("lost")},n=()=>{for(let a of o)a("restored")};t.addEventListener("webglcontextlost",e),t.addEventListener("webglcontextrestored",n);let i={canvas:t,gl:r,parallel:!!r.getExtension("KHR_parallel_shader_compile"),maxDots:Math.min(mt,r.getParameter(r.MAX_TEXTURE_SIZE)),programs:new Map,noise:new Map,refs:0,timer:0,members:new Set,owner:null,listeners:o,destroy(){M===i&&(M=null),t.removeEventListener("webglcontextlost",e),t.removeEventListener("webglcontextrestored",n),r.getExtension("WEBGL_lose_context")?.loseContext()}};return i}function wt(){return M??=bt(),M?(window.clearTimeout(M.timer),M.refs+=1,M.owner?.detach(),M):null}function Ce(t,r){if(r&&t.members.delete(r),t.refs-=1,t.refs===1)for(let o of t.members)o.attach();t.refs>0||(t.timer=window.setTimeout(()=>{t.refs<=0&&t.destroy()},pt))}function xe(t,r,{text:o,field:e},n,i){let a=t.programs.get(r);if(a)return a;let{gl:l}=t,c={program:l.createProgram(),shaders:[],state:"pending",uniforms:n,samplers:i,loc:{},field:e};if(t.programs.set(r,c),!c.program)return c.state="failed",c;for(let[m,p]of[[l.VERTEX_SHADER,nt],[l.FRAGMENT_SHADER,o]]){let v=l.createShader(m);if(!v){c.state="failed";continue}l.shaderSource(v,p),l.compileShader(v),l.attachShader(c.program,v),c.shaders.push(v)}return l.linkProgram(c.program),c}function Et(t,r){let o=r?.source.split(`
`)??[],e=t.trim().split(`
`).map(n=>{let i=yt.exec(n.trim()),a=i&&r?Number(i[1])-r.offset:0,l=o[a-1];return!i||l===void 0?n:`line ${a}: ${i[2]}
    ${l.trim()}`});console.error(`Dither: the shader did not compile.
${e.join(`
`)}`)}function Tt(t,r){let{gl:o,parallel:e}=t,{program:n}=r;if(r.state!=="pending"||!n)return r.state;if(e&&!o.getProgramParameter(n,vt))return"pending";let i=!!o.getProgramParameter(n,o.LINK_STATUS);if(!i){let a=r.shaders.map(l=>o.getShaderInfoLog(l)??"").join(`
`).trim();Et(a||(o.getProgramInfoLog(n)??""),r.field)}for(let a of r.shaders)o.deleteShader(a);if(r.shaders=[],!i)return r.state="failed","failed";for(let a of r.uniforms)r.loc[a]=o.getUniformLocation(n,a);o.useProgram(n);for(let[a,l]of Object.entries(r.samplers))o.uniform1i(o.getUniformLocation(n,a),l);return r.state="ready","ready"}function Ge(t,r){let o=r.map(e=>Tt(t,e));return o.includes("failed")?"failed":o.includes("pending")?"pending":"ok"}function ye(t,r){let o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o);let e=r?t.LINEAR_MIPMAP_LINEAR:t.LINEAR;return t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),o}function Ve(t,r){let{gl:o}=t;o.activeTexture(o.TEXTURE2);let e=t.noise.get(r);if(e){o.bindTexture(o.TEXTURE_2D,e);return}let n=Uint8Array.from(atob(ot[r]),l=>l.charCodeAt(0)),i=new Uint8Array(256*256);for(let l=0;l<256;l+=1)for(let c=0;c<256;c+=1)i[l*256+c]=n[256+(n[c]+l)%256];let a=ye(o,!1);o.pixelStorei(o.UNPACK_ALIGNMENT,1),o.texImage2D(o.TEXTURE_2D,0,o.R8,256,256,0,o.RED,o.UNSIGNED_BYTE,i),t.noise.set(r,a)}function We(t,r,o){let{canvas:e,maxDots:n}=t;e.width<r&&(e.width=Math.min(Math.ceil(r/256)*256,n)),e.height<o&&(e.height=Math.min(Math.ceil(o/256)*256,n))}function Ke(t,{ctx:r},o,e){r&&(r.globalCompositeOperation="copy",r.drawImage(t.canvas,0,t.canvas.height-e,o,e,0,0,o,e))}function Ye(t,r,o,e,n,{time:i,pointer:a}){t.uniform2f(r.uView,o[0],o[1]),t.uniform2f(r.uSize,e[0],e[1]),t.uniform1f(r.uAspect,e[0]/e[1]),t.uniform1f(r.uDot,n),t.uniform1f(r.uTime,i),t.uniform2f(r.uPointer,a[0],a[1]),t.uniform1f(r.uPointerOn,a[2])}function St(t,r,o){let{gl:e}=t,n=xe(t,o.key,Ue(o.field,it),Xe,{uMedia:1,uNoise:2}),i=xe(t,"dither",{text:ct},gt,{uField:0}),a=ye(e,!0),l=ye(e,!1),c=e.createFramebuffer(),m=new Float32Array(Oe*4),p=null,v=!1,y=[1,1],S=[1,1],L=[1,1];return{resize(b,N,w,E){y=[b,N],L=[w,E],S=[Math.max(1,Math.round(w*Ie)),Math.max(1,Math.round(E*Ie))],e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,S[0],S[1],0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.bindFramebuffer(e.FRAMEBUFFER,null)},setMedia(b){p=b,v=!0},draw(b){let N=Ge(t,[n,i]);if(N!=="ok")return N;We(t,y[0],y[1]),e.useProgram(n.program);let w=p;if(w){let E=w instanceof HTMLVideoElement,_=E?w.videoWidth:w.naturalWidth,Y=E?w.videoHeight:w.naturalHeight;if(!_||!Y)return"pending";e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,l),(v||E)&&(e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,w),v=!1),e.uniform2f(n.loc.uMediaSize,_,Y)}Ve(t,11),Ye(e,n.loc,S,L,L[0]/y[0],b),e.bindFramebuffer(e.FRAMEBUFFER,c),e.viewport(0,0,S[0],S[1]),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,a),e.generateMipmap(e.TEXTURE_2D);for(let[E,_]of b.stops.entries())m.set(_,E*4);return e.useProgram(i.program),e.uniform2f(i.loc.uView,y[0],y[1]),e.uniform2f(i.loc.uSize,L[0],L[1]),e.uniform4fv(i.loc.uStops,m),e.uniform1i(i.loc.uCount,b.stops.length),e.uniform1f(i.loc.uIntensity,b.intensity),e.uniform1i(i.loc.uMatrix,b.matrix),e.uniform2f(i.loc.uPointer,b.pointer[0],b.pointer[1]),e.uniform1f(i.loc.uPointerOn,b.pointer[2]),e.viewport(0,0,y[0],y[1]),e.drawArrays(e.TRIANGLES,0,3),Ke(t,r,y[0],y[1]),"ok"},dispose(){e.deleteTexture(a),e.deleteTexture(l),e.deleteFramebuffer(c)}}}function Rt(t,r,o,e){let{gl:n}=t,i=e.palette.length===2?`#define ONE_BIT
`:"",a=xe(t,o.key,Ue(o.field,lt,i),ht,{uNoise:2}),l=new Float32Array(24),c=[1,1],m=[1,1];return{resize(p,v,y,S){c=[p,v],m=[y,S]},draw(p){let v=Ge(t,[a]);if(v!=="ok")return v;We(t,c[0],c[1]),n.useProgram(a.program),Ve(t,e.seed??11);for(let[y,S]of p.stops.entries())l.set(S,y*4);return Ye(n,a.loc,c,m,m[0]/c[0],p),n.uniform1f(a.loc.uGain,p.intensity/qe),n.uniform1i(a.loc.uColours,p.stops.length),n.uniform4fv(a.loc.uPal,l),n.uniform1i(a.loc.uMatrix,p.matrix),n.viewport(0,0,c[0],c[1]),n.drawArrays(n.TRIANGLES,0,3),Ke(t,r,c[0],c[1]),"ok"}}}function Mt(t,r,o){if(r)return{key:"field:media",field:st,start:0,palette:null,media:r};if(o)return{key:`field:shader:${o}`,field:o,start:0,palette:null,media:null};let e=rt[t];return"palette"in e?{key:`palette:${t}`,field:e.field,start:ut,palette:e,media:null}:{key:`field:${t}`,field:e.field,start:ft,palette:null,media:null}}function Lt(t,r){let o=typeof t=="string"?[t]:t;return r?o?.length?o.length===1?["transparent",o[0]]:o:r.palette:o?.length?o:["currentColor"]}function At(t,r){He??=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});let o=He,e=document.createElement("span");e.style.display="none",t.appendChild(e);let n=r.map(i=>{if(e.style.color="",e.style.color=i,!o)return[.5,.5,.5,1];o.clearRect(0,0,1,1),o.fillStyle="#808080",o.fillStyle=getComputedStyle(e).color,o.fillRect(0,0,1,1);let[a,l,c,m]=o.getImageData(0,0,1,1).data;return[a/255,l/255,c/255,m/255]});return e.remove(),n}function Pt(t,r){let o=t.length-1;return Array.from({length:r},(e,n)=>{let i=n/Math.max(r-1,1)*o,a=Math.floor(i),l=t[a],c=t[Math.min(a+1,o)],m=i-a,p=v=>l[v]+(c[v]-l[v])*m;return[p(0),p(1),p(2),p(3)]})}function kt(t,r,o){let e=At(t,r);if(!o&&e.length===1){let[a,l,c,m]=e[0];e=dt.map(p=>[a,l,c,m*p])}let n=e.map(([a,l,c,m])=>[a*m,l*m,c*m,m]),i=o?o.palette.length:Math.min(n.length,Oe);return Pt(n,i)}function Ft(t,r,o){if(xt.test(t)){let n=document.createElement("video");return n.crossOrigin="anonymous",n.muted=!0,n.loop=!0,n.playsInline=!0,n.preload="auto",n.addEventListener("loadeddata",()=>r(n),{once:!0}),n.addEventListener("error",o,{once:!0}),n.src=t,n}let e=new Image;return e.crossOrigin="anonymous",e.decoding="async",e.addEventListener("load",()=>r(e),{once:!0}),e.addEventListener("error",o,{once:!0}),e.src=t,e}function Ne(){let t=document.createElement("canvas"),r=t.getContext("2d");return r?{canvas:t,ctx:r}:null}function Ht({pattern:t="horizon",src:r,shader:o,colors:e,matrix:n,dotSize:i=1,intensity:a=.75,speed:l=1,fps:c=30,interactive:m=!1,className:p,style:v,ref:y,...S}){let L=(0,g.useRef)(null),[b,N]=(0,g.useState)(!1),[w,E]=(0,g.useState)("pending"),[_,Y]=(0,g.useState)(0),T=(0,g.useMemo)(()=>Mt(t,r,o),[t,r,o]),U=Lt(e,T.palette),Qe=U.join("|"),te=n??T.palette?.matrix??8,q=(0,g.useRef)({stops:U,matrix:te,intensity:a,speed:l,fps:c,interactive:m});(0,g.useEffect)(()=>{q.current={stops:U,matrix:te,intensity:a,speed:l,fps:c,interactive:m}});let oe=(0,g.useRef)(null),he=(0,g.useRef)(0),re=(0,g.useRef)(!1),je=(0,g.useCallback)(h=>{L.current=h,typeof y=="function"?y(h):y&&(y.current=h)},[y]);(0,g.useEffect)(()=>{let h=L.current;if(!h)return;let d=new IntersectionObserver(([x])=>N(x.isIntersecting),{rootMargin:"100px"});return d.observe(h),()=>d.disconnect()},[]),(0,g.useEffect)(()=>{let h=L.current;if(!b||!h)return;let d=wt(),x=d&&(d.refs===1?It(d):Ne());if(!d||!x){d&&Ce(d,null),E("dots");return}x.canvas.className=zt;let B=T.palette?Rt(d,x,T,T.palette):St(d,x,T);E(re.current?"ready":"pending"),re.current?x.canvas.dataset.ready="":x.canvas.removeAttribute("data-ready"),h.appendChild(x.canvas);let ne=window.matchMedia("(prefers-reduced-motion: reduce)"),f={x:0,y:0,clientX:0,clientY:0,on:!1,hover:0},F={stops:[],intensity:q.current.intensity,matrix:8,time:0,pointer:[0,0,0]},O=0,z=0,Q=0,j=0,I=0,ge=!1,ae=!T.media,W=!1,ie=!1,le=!1,be=()=>kt(h,q.current.stops,T.palette),X=()=>{if(!ae||!I||W)return;F.intensity=q.current.intensity,F.matrix=q.current.matrix,F.time=T.start+he.current,F.pointer=[f.x/j,f.y/I,f.hover];let s=B.draw(F);s==="ok"?(x.canvas.dataset.ready="",le||E("ready"),re.current=!0,le=!0):s==="failed"?(W=!0,A(),E("blank")):Q||(Q=requestAnimationFrame(()=>{Q=0,le||X()}))},se=()=>{W=!0,x.canvas.removeAttribute("data-ready"),A(),E("dots")},we=()=>{F.stops=be(),X()};oe.current=we;let ce=0,fe=()=>{cancelAnimationFrame(ce),ce=requestAnimationFrame(we)},J=()=>{let s=h.clientWidth,u=h.clientHeight;if(!s||!u)return;let P=window.devicePixelRatio||1,k=Math.max(1,Math.round(i*P));for(;Math.ceil(s*P/k)>d.maxDots||Math.ceil(u*P/k)>d.maxDots;)k+=1;let C=k/P,R=Math.ceil(s*P/k),H=Math.ceil(u*P/k);j=R*C,I=H*C;let{canvas:G}=x;G.width=R,G.height=H,G.style.width=`${j}px`,G.style.height=`${I}px`,B.resize(R,H,j,I),X()},A=()=>{let s=ae&&!W&&!document.hidden&&!ne.matches;s&&!z?(O=0,z=requestAnimationFrame(Ee),D?.play().catch(()=>{})):!s&&z&&(cancelAnimationFrame(z),z=0,D?.pause())},Ee=s=>{z=requestAnimationFrame(Ee);let{speed:u,fps:P,interactive:k}=q.current;if(O&&s-O<1e3/Math.max(P,1)-2)return;let C=O?Math.min((s-O)/1e3,2):0;O=s,he.current+=C*u;let R=!1;if(k&&f.on){let V=h.getBoundingClientRect(),$e=V.left+h.clientLeft,et=V.top+h.clientTop;R=f.clientX>=V.left&&f.clientX<=V.right&&f.clientY>=V.top&&f.clientY<=V.bottom;let Ae=f.clientX-$e,Pe=et+I-f.clientY,ke=R||f.hover>.002;f.x=ke?ve(f.x,Ae,De,C):Ae,f.y=ke?ve(f.y,Pe,De,C):Pe}let H=f.hover>.002;f.hover=ve(f.hover,R?1:0,4,C),!R&&!H&&(f.hover=0);let G=!!D||!T.media&&u!==0,Ze=R||H||ge;ge=R||H,(G||Ze)&&X()},ue=T.media?Ft(T.media,s=>{ie||(B.setMedia?.(s),ae=!0,X(),A())},()=>{ie||se()}):null,D=ue instanceof HTMLVideoElement?ue:null,Z=s=>{if(!(s.pointerType==="touch"&&s.buttons===0)){if(!f.on){let u=h.getBoundingClientRect();f.x=s.clientX-u.left-h.clientLeft,f.y=u.top+h.clientTop+I-s.clientY}f.clientX=s.clientX,f.clientY=s.clientY,f.on=!0}},Te=()=>{f.on=!1},$=s=>{s.pointerType==="touch"&&(f.on=!1)},ee=null,Se=()=>{ee?.removeEventListener("change",de),ee=window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),ee.addEventListener("change",de)},de=()=>{J(),Se()},Re=s=>{s==="restored"?Y(u=>u+1):se()};d.listeners.add(Re);let K={detach:()=>{d.owner=null;let s=Ne();if(!s){se();return}let{canvas:u}=x;s.canvas.className=u.className,s.canvas.style.cssText=u.style.cssText,s.canvas.width=u.width,s.canvas.height=u.height,u.dataset.ready!==void 0&&(s.canvas.dataset.ready=""),u.replaceWith(s.canvas),x.canvas=s.canvas,x.ctx=s.ctx,X()},attach:()=>{if(W||!x.ctx)return;let s=x.canvas,{canvas:u}=d;u.className=s.className,s.dataset.ready!==void 0?u.dataset.ready="":u.removeAttribute("data-ready"),s.replaceWith(u),x.canvas=u,x.ctx=null,d.owner=K,J()}};d.members.add(K),x.ctx||(d.owner=K);let Me=new ResizeObserver(J),me=new MutationObserver(fe),Le=window.matchMedia("(prefers-color-scheme: dark)");return F.stops=be(),J(),A(),Se(),Me.observe(h),me.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),me.observe(h,{attributes:!0,attributeFilter:["class","style"]}),Le.addEventListener("change",fe),ne.addEventListener("change",A),document.addEventListener("visibilitychange",A),window.addEventListener("pointerdown",Z,{passive:!0}),window.addEventListener("pointermove",Z,{passive:!0}),window.addEventListener("pointerup",$,{passive:!0}),window.addEventListener("pointercancel",$,{passive:!0}),document.documentElement.addEventListener("pointerleave",Te),()=>{ie=!0,cancelAnimationFrame(z),cancelAnimationFrame(Q),cancelAnimationFrame(ce),oe.current=null,Me.disconnect(),me.disconnect(),ee?.removeEventListener("change",de),Le.removeEventListener("change",fe),ne.removeEventListener("change",A),document.removeEventListener("visibilitychange",A),window.removeEventListener("pointerdown",Z),window.removeEventListener("pointermove",Z),window.removeEventListener("pointerup",$),window.removeEventListener("pointercancel",$),document.documentElement.removeEventListener("pointerleave",Te),d.listeners.delete(Re),D?(D.pause(),D.removeAttribute("src"),D.load()):ue?.removeAttribute("src"),B.dispose?.(),d.owner===K&&(d.owner=null),Ce(d,K),x.canvas.remove()}},[b,T,i,_]),(0,g.useEffect)(()=>{oe.current?.()},[Qe,a,te]);let Je=T.palette?{backgroundColor:U[0],backgroundImage:`radial-gradient(${U.at(-1)} 0.6px, transparent 0.9px)`,backgroundSize:`${3*i}px ${3*i}px`,opacity:Math.min(1,a/qe)}:{backgroundImage:`radial-gradient(${U.at(-1)} 0.6px, transparent 0.9px)`,backgroundSize:`${3*i}px ${3*i}px`,maskImage:"radial-gradient(ellipse at 50% 70%, black, transparent 75%)",WebkitMaskImage:"radial-gradient(ellipse at 50% 70%, black, transparent 75%)",opacity:Math.min(1,a)};return(0,Be.jsx)("div",{ref:je,"data-slot":"dither","data-state":w==="dots"||w==="blank"?"fallback":w,"aria-hidden":"true",className:ze("pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",p),style:w==="dots"?{...v,...Je}:v,...S})}_export({a:void 0,b:Ht});return{setters:[function(_33XBPDMJ_ns){ze=_33XBPDMJ_ns.a},function(_UPJJRUBC_ns){tt=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){Fe=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){pe=_53KZA6TG_ns.d}],execute:function(){g=pe(tt());Be=pe(Fe());_export("a",Ct=["horizon","glow","aurora","waves","clouds","sunset","planet","moonrise","orbit","meridian","eclipse","ridgeline","contour","dunes","corona","orb","veil"]);ot={11:"goQ2w/RYi3UkakR4a9LzHhmb912vxHS0W8EmReyg1FPw6dEzPty6eq3tRhhsn5wwJQ/HqYkhpH00Uk9wl74rzSCrAR0NShE5ecAvCJPW+xLMFLxQP0cDgKLq+oZ/ss+ot2XLI7U8hZhk/arnWusiF5UVYQm45tAWkqcGYDoM2Zot2qVmSeHJj6Yn/4H1ux9yoe5uSP6s43v4OPEOQG/vvSlpxQteTQdV5N2DSxqjrsYEnXOH/OhxHAUsX9hBMc62bZHIji5DuT3lyvZXiLOWCjJCjOAbKmgA8mKemQK/wlHX4n4odxNj1ds7VpBcsUxZlHY3NflU342w0958imcQTsii5sFMpFe/YiffsL6PyHKQEI7QtM1/4RzfXxeedG3ZI51qh38ig9wsAxF1+Av9iR9rNbaKSUHdw29nvPgUKVyBEg44Yr2cBwtz3+ld4u1ovl0nkxapzulyHube95esXy9KuFOwgHL3Knwp731VK5dmIAhklYTm6O/MeoZlZgvMPwd3t29dqCoDl4fdasgFB5k6ESFgVpDiXS+TAWJRYw2Nn7/0WqdxN+O+8NHqIQQzaa9wg8ISrQw/uK5nS9NGCD8Fzx/4Nk6VT2EbYwY56EhFreFLYLbKnS4uwbTlx2si47GTrmJYk3u179hjX+xlzBhzhM7gJ52gJ9WN9TCGUqQ=",5:"rE8+VuhkVChfFxEVsyKSA2+kmmc5PZ3r9roEobFdGv1CegfFasZyWFqTFpErL+RXLhQMUTx9oOBg86OAlhvS/KdJXu+5Y7xGTf7/HcmE3sPljh47nIhwMSwnRPHRJgE2Zcr5IOJmHxk1YjffAm4F2NNBE2F3qnE6m+oAr3X3i/toKtvaCa7BtqtLe1ui1UCYnykQid1SzMuyGIby3M+38EyN7EXImdSmnhxzg2wLUIwjDZU45nlpqePXsILHBhK7lHTW6Vm4XErC4Yf0zb4kSC34R+eXMw+K+jRrfq1T0A542SFDML8IvU5tf1WBkKW0tc4yxIWPCu18dj/AJfXuqD/cKrBAETGtgIx0Rn3rM7tAMVMY710tAA83a5n64z6c6xraZcdSoIEbwtJ7Y/Jf4GtfXA9HOxCKcQYo6iJf8h1pzAUR7a5Dej/k8hKGL2e9tjBVbGOuyVZxEV7xgI6bkc1CUeJ/9SPIeXnhIYNAV9BmyAP/9K0ypzFfCRIoLtY+0gIPEO7QBO46Q5U0+V2Skki7/ZgVzqp9p0NNgxGWL0Hllj6y/uXMVZWVF7GFhbwUNvxMQRJQjwpKQSfK9elwEVmGYbq95Xg96OEgNqjR9QUwbIzGjoQ9ppXxMCBaU3QstNIC6BdOfGw3utY6KoQm8NnVaclkdRsKqzH0kJPkTAM=",23:"Cuf5FSbQduNd7C30tQF7pbrksFfx0+08nlsq/SmGJGXrbIq/1mjOrWdpRtR/rJIjZvrFmHDoWT0nAr5Dp2D8wa8sl/9VEVq3R+G9/sL4ekm4SFz3UvbgEowPGNziS3Qbh8oDjRcWOdiIw1NKoICxnz9EnDIHlY9rHhkFtscumTe00mTbc6b7MwCBs6vPnXKL119eIY5iVhzR80JMTc2Jy6MUKHyb3dqoaqKQqQmCVFHlcZMabaQIWFD1b6odfmGuMeY7Yw1OdZqWMKG5xsw6331PEAZ3JYVAg8gMlNlB7tW7wMlued41DiITBCsLPjhFxPIfeDbq77KE6fC8IJEvNCpgjfhG28hekwf6fifK3rz7R41wo0iud2KyRVT+Y1b27+sZzTal2r4PmCzTOjVbjeYu1mv9ojiCvdR3YLwatGWxFkBKTvfaFpPyzw29x+aUby+YR0mHE3xAdjC+3LHk4pbAJI73vvdQJhAFl7Qs80g8tAd3q487zo2SY/kPQbZOwL5p17Gsi5Hr1D/jm3mJi3v1wBtIXvqPoPTTPEGZgQSK8K4jsy34i+PF94R+EKw9Q5apIIgCCpGzbKDViuJ50aWhfcmi3NiqXPGeRtM6A+M+W3obgGEKXK3sm/WdZJ+f0HrON05uQk5Zwng7Fdy0rhUHUgg1+XK/6H7Gl3TIMT8="};rt={horizon:{field:`
float field(vec2 uv, float t) {
  vec2 p = uv * uSize;
  vec2 size = uSize;
  float r = max(min(size.x * 0.42, size.y * 0.8), 90.0);
  vec2 d = (p - vec2(0.5 * size.x, -0.15 * r)) / vec2(1.25 * r, r);
  float wobble = fbm(vec2(atan(d.y, d.x) * 1.8, t * 0.04)) - 0.5;
  float rim = length(d) * (1.0 + 0.14 * wobble);
  float sun = exp(-3.4 * max(rim - 0.42, 0.0)) * 0.78;
  float h = p.y / r;
  float drift = (fbm(vec2(p.x / 320.0, t * 0.03)) - 0.5) * 2.4;
  float band = 0.5 + 0.5 * sin(log(1.0 + 7.0 * h) * 8.0 - t * 0.45 + drift);
  float haze = smoothstep(0.25, 0.95, band) * exp(-1.9 * h) * 0.5;
  float ground = exp(-p.y / 22.0) * 0.32;
  float sides = smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x);
  return (sun * (1.0 + haze) + haze * 0.35 + ground) * sides * (1.0 + 0.04 * sin(t * 0.4));
}`},glow:{field:`
float field(vec2 uv, float t) {
  vec2 p = uv * uSize;
  vec2 c = 0.5 * uSize + vec2(sin(t * 0.21), cos(t * 0.17)) * 0.05 * uSize;
  float r = 0.5 * min(uSize.x, uSize.y);
  float d = length(p - c) / r;
  float n = fbm(p / 170.0 + vec2(t * 0.05, -t * 0.04));
  return exp(-1.7 * d * d) * (0.75 + 0.45 * n) + 0.12 * n * exp(-d);
}`},aurora:{field:`
float field(vec2 uv, float t) {
  vec2 p = uv * uSize;
  float sway = fbm(vec2(p.x / 600.0, t * 0.05));
  float d = uv.y - (0.45 + 0.35 * (sway - 0.5));
  float curtain = d > 0.0 ? exp(-d * 4.0) : exp(d * 22.0);
  float rays = fbm(vec2(p.x / 70.0 + sway * 6.0, p.y / 900.0 - t * 0.08));
  float shimmer = fbm(vec2(p.x / 40.0 - t * 0.05, 3.0));
  return curtain * (0.25 + 0.75 * smoothstep(0.3, 0.75, rays)) * (0.6 + 0.5 * shimmer);
}`},waves:{field:`
float field(vec2 uv, float t) {
  vec2 q = uv * uSize / 32.0;
  float warp = fbm(q * 0.09 + vec2(t * 0.035, t * 0.02));
  float s = 0.5 + 0.5 * sin(q.x * 0.9 + q.y * 0.6 + warp * 5.0 - t * 0.4);
  float crest = s * s * s * s;
  return crest * (0.5 + 0.5 * uv.y) + 0.12 * warp;
}`},clouds:{field:`
float field(vec2 uv, float t) {
  vec2 p = uv * uSize;
  float n = fbm(p / 210.0 + vec2(t * 0.03, t * 0.012));
  float m = fbm(p / 80.0 - vec2(t * 0.02, 0.0));
  return smoothstep(0.28, 0.78, n) * (0.7 + 0.5 * m);
}`},sunset:{palette:["#1d2021","#3c3836","#b16286","#d65d0e","#fabd2f"],matrix:8,field:`
float field(vec2 uv, float t) {
  float rise = 4.0 * (0.5 - 0.5 * cos(6.2831853 * t / 90.0));
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float hy = h * 0.80;
  float r = w * 0.30;
  float cx = w * 0.5;
  float cy = hy - r * (0.42 - 0.10 * rise);
  float sky = 2.95 * pow(ss(hy * 0.30, hy, y), 2.3);
  float d = length(vec2(x - cx, y - cy));
  sky += 0.6 * exp(-max(d - r, 0.0) / (r * 0.8)) * (y < hy ? 1.0 : 0.0);
  sky = min(sky, 2.9);
  float sun = 4.4 - 1.6 * ss(cy - r, cy + r * 0.6, y);
  float rel = (y - cy) / r;
  bool gap = false;
  float starts[5] = float[5](0.02, 0.14, 0.24, 0.32, 0.38);
  for (int i = 0; i < 5; i++) {
    gap = gap || (rel > starts[i] && rel < starts[i] + 0.025 + 0.012 * float(i));
  }
  bool inside = d < r && !gap && y < hy;
  float f = inside ? sun : ((d < r && gap) ? sky - 1.3 : sky);
  if (y < hy) return f / 4.0;
  float ground = 1.15 * (1.0 - ss(hy, hy + (h - hy) * 0.9, y));
  float down = (y - hy) / (h - hy);
  float ry = (y - hy) / 4.0;
  bool reflection = abs(x - cx) < r * (1.0 - down * 0.6)
    && sin(ry * 0.9 + pow(max(ry, 0.0), 1.3) * 0.12) > 0.55;
  if (reflection && y < hy + (h - hy) * 0.7) ground += 1.0;
  return ground / 4.0;
}`},planet:{palette:["#2e3440","#3b4252","#434c5e","#5e81ac","#88c0d0"],matrix:8,field:`
float field(vec2 uv, float t) {
  float rise = 4.0 * (0.5 - 0.5 * cos(6.2831853 * t / 90.0));
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float R = w * 1.25;
  float cx = w * 0.62;
  float cy = h + R * 0.72 - rise * h * 0.012;
  float d = length(vec2(x - cx, y - cy));
  float edge = d - R;
  float sky = 1.25 * pow(ss(h * 0.18, h, y), 2.4);
  sky += 1.9 * exp(-max(edge, 0.0) / (h * 0.10));
  float ang = atan(y - cy, x - cx);
  float light = 0.55 + 0.45 * cos(ang - (-1.5707963 - 0.35));
  float limb = 4.6 * exp(-max(-edge, 0.0) / (h * 0.018));
  float body = 0.1 + limb * light + 0.5 * ss(R * 0.96, R, d) * light;
  return (edge < 0.0 ? min(body, 4.6) : min(sky, 3.2)) / 4.0;
}`},moonrise:{palette:["#16161d","#223249","#2d4f67","#7e9cd8","#dcd7ba"],matrix:8,field:`
float field(vec2 uv, float t) {
  float drift = 3.0 * (0.5 - 0.5 * cos(6.2831853 * t / 90.0));
  float shimmer = t * 0.4 * 1.6;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float hy = h * 0.84;
  float r = w * 0.15;
  float cx = w * 0.58 + drift * r * 0.25;
  float cy = h * 0.52;
  float sky = 1.75 * pow(ss(h * 0.2, hy, y), 2.4);
  float d = length(vec2(x - cx, y - cy));
  sky = min(sky + 1.0 * exp(-max(d - r, 0.0) / (r * 1.5)), 2.5);
  bool shadow = length(vec2(x - (cx - r * 0.42), y - (cy - r * 0.22))) < r * 0.92;
  bool lit = d < r && !shadow;
  float f = lit ? 4.2 : (d < r ? min(sky, 1.2) + 0.25 : sky);
  if (y < hy) return f / 4.0;
  float depth = (y - hy) / (h - hy);
  float sea = 1.6 - 1.3 * ss(0.0, 0.85, depth);
  float width = r * (0.55 + depth * 0.6);
  float wob = sin(depth * 22.0 + shimmer);
  bool column = abs(x - cx) < width * (1.0 - 0.35 * wob * wob);
  bool dash = sin((y - hy) / 4.0 * 0.7 + shimmer + sin(x / 4.0 * 0.05) * 0.6) > 0.15;
  if (column && dash) sea += 1.6 * (1.0 - depth * 0.7);
  return sea / 4.0;
}`},orbit:{palette:["#2e3440","#3b4252","#88c0d0"],matrix:4,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float cx = w * 0.5, cy = h * 0.98, s = w * 1.6;
  float r = w * 0.62 * (1.0 + 0.04 * sin(6.2831853 * t / 16.0));
  float d = length(vec2(x - cx, y - cy));
  float ring = exp(-pow((d - r) / (0.035 * s), 2.0));
  float halo = exp(-pow((d - r) / (0.22 * s), 2.0));
  float f = 0.9 * halo + 1.8 * ring;
  return f * (0.6 + 0.4 * ss(h * 0.55, h * 0.92, y)) / 2.0;
}`},meridian:{palette:["#272e33","#374145","#a7c080"],matrix:4,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float u = x * 0.866 + y * 0.5;
  float unit = w * 0.16;
  vec2 ref = vec2(w * 0.40, h * 0.86);
  float c0 = ref.x * 0.866 + ref.y * 0.5 + unit * 0.6 * sin(6.2831853 * t / 20.0);
  float f = 0.0;
  float amps[3] = float[3](1.0, 0.72, 0.46);
  for (int k = 0; k < 3; k++) {
    float c = c0 + float(k) * unit * 1.6;
    float e = abs(u - c);
    f = max(f, amps[k] * (1.0 - ss(unit * 0.42, unit * 0.52, e)));
  }
  return f * ss(h * 0.55, h * 1.02, y);
}`},eclipse:{palette:["#191724","#26233a","#c4a7e7","#ebbcba"],matrix:4,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float x = p.x, y = p.y, w = uSize.x, h = uSize.y;
  float cx = w * 0.62, cy = h * 0.86, r = w * 0.36;
  float ox = r * (0.20 + 0.10 * sin(6.2831853 * t / 24.0));
  float oy = -r * 0.12;
  float d1 = length(vec2(x - cx, y - cy));
  float d2 = length(vec2(x - cx - ox, y - cy - oy));
  float disc = 1.0 - ss(r * 0.96, r * 1.04, d1);
  float shadow = ss(r * 0.80, r * 1.10, d2);
  float lit = disc * shadow;
  float grad = ss(cy + r, cy - r, y);
  float glow = exp(-pow(max(d1 - r, 0.0) / (r * 0.55), 2.0)) * (1.0 - disc);
  float f = lit * (1.6 + 1.4 * grad) + 0.9 * glow + disc * 0.6;
  return min(f, 1.0 + 2.0 * ss(h * 0.6, h * 0.75, y)) / 3.0;
}`},ridgeline:{palette:["#1e2326","#272e33","#2e383c","#374145","#4f585e","#7a8478"],matrix:4,seed:11,field:`
vec4 ridgeShape(int i) {
  return i == 0 ? vec4(0.76, 0.06, 2.0, 3.4) : (i == 1 ? vec4(0.82, 0.055, 2.6, 2.6) : (i == 2 ? vec4(0.88, 0.05, 3.2, 1.9) : vec4(0.945, 0.04, 3.8, 1.2)));
}
float ridgeAt(float x, float k, int i) {
  vec4 L = ridgeShape(i);
  float fi = float(i);
  float drift = k * 0.02 * (fi + 1.0);
  float r = fbmN(vec2((x + drift) * L.z + 7.7 * fi, 3.1 * fi), 5, 0.55);
  return L.x - L.y * (r - 0.5) * 3.0;
}
float field(vec2 uv, float t) {
  float k = t * 0.1;
  float x = uv.x * uAspect, y = 1.0 - uv.y, W = uAspect;
  float horizon = 0.85;
  float above = max(horizon - y, 0.0);
  float cx = (x - W * 0.5) / max(W, 1.0);
  float glow = ss(0.25, 0.0, above + 0.25 * cx * cx);
  float v = 0.05 + 1.6 * pow(ss(horizon * 0.9, 0.0, above), 2.0) + 1.4 * pow(glow, 3.0);
  float px = 1.0 / uSize.y;
  for (int i = 0; i < 4; i++) {
    vec4 L = ridgeShape(i);
    float ridge = ridgeAt(x, k, i);
    float slope = abs(ridgeAt(x + px, k, i) - ridgeAt(x - px, k, i)) * 0.5;
    float depth = y - ridge;
    float val = L.w - 0.9 * ss(0.0, 0.22, depth);
    bool rim = depth >= 0.0 && depth < 4.0 * max(px, slope * 1.1);
    if (rim) val = 4.6 - 0.9 * float(i);
    if (depth >= 0.0) v = val;
  }
  return v / 5.0;
}`},contour:{palette:["#2e3440","#3b4252","#434c5e","#4c566a","#5e81ac","#88c0d0"],matrix:2,seed:5,field:`
float level(vec2 q, float k) {
  float sc = 0.9;
  float wx = fbmN(vec2(q.x * sc + 4.0, q.y * sc), 3, 0.5);
  float wy = fbmN(vec2(q.x * sc, q.y * sc + 9.0), 3, 0.5);
  float e = fbmN(vec2(q.x * 1.1 * sc + wx * 0.8, q.y * 1.1 * sc + wy * 0.8), 4, 0.4);
  e = ss(0.36, 0.80, e);
  e *= 0.15 + 0.85 * ss(0.30, 0.95, q.y);
  return e * 10.0 + k * 0.25;
}
float field(vec2 uv, float t) {
  float k = t * 0.25;
  vec2 q = vec2(uv.x * uAspect, 1.0 - uv.y);
  float px = 1.0 / uSize.y;
  float lv = level(q, k);
  float terrace = floor(lv);
  float frac = lv - terrace;
  float tl = clamp(terrace / 10.0, 0.0, 1.0);
  float base = floor(tl * 22.0) / 4.0;
  float gx = (level(q + vec2(px, 0.0), k) - level(q - vec2(px, 0.0), k)) * 0.5;
  float gy = (level(q + vec2(0.0, px), k) - level(q - vec2(0.0, px), k)) * 0.5;
  float g = length(vec2(gx, gy));
  bool edge = frac < clamp(g * 2.0, 0.02, 0.5);
  if (edge && terrace >= 1.0) base += 1.0;
  return base / 5.0;
}`},dunes:{palette:["#191724","#1f1d2e","#26233a","#403d52","#6e6a86","#c4a7e7"],matrix:4,seed:23,field:`
float field(vec2 uv, float t) {
  float k = t * 0.15;
  float x = uv.x * uAspect, y = 1.0 - uv.y;
  float u = x * cos(1.18) + y * sin(1.18);
  float warp = fbmN(vec2(x * 0.8, y * 0.8 + 2.0), 4, 0.5) * 2.4;
  float wave = (u + warp * 0.45) * 7.0 + k * 0.35;
  float f = wave - floor(wave);
  float lit = ss(0.0, 0.78, f) * ss(1.0, 0.80, f);
  float crest = ss(0.6, 0.80, f) * ss(0.86, 0.80, f);
  float amp = ss(0.32, 0.72, fbmN(vec2(x * 0.7 + 30.0, y * 0.7), 3, 0.5));
  amp = (0.35 + 0.65 * amp) * pow(ss(0.18, 1.0, y), 1.5) * 2.0;
  return (0.15 + amp * (2.6 * lit + 2.2 * crest)) / 5.0;
}`},corona:{palette:["#2e3440","#88c0d0"],matrix:8,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float W = uSize.x, H = uSize.y;
  float cx = W * 0.50, cy = H * 0.79, R = W * 0.36;
  float wd = R * 0.38 * (1.0 + 0.18 * sin(6.2831853 * t / 20.0));
  float d = length(p - vec2(cx, cy)) - R;
  float corona = d > 0.0 ? exp(-d / wd) : 0.0;
  float rim = d <= 0.0 ? exp(d / (R * 0.035)) * 0.9 : 0.0;
  float f = (0.92 * corona + rim) * ss(H * 0.30, H * 0.85, p.y);
  return clamp((clamp(f, 0.0, 1.0) - 0.035) / 0.965, 0.0, 1.0);
}`},orb:{palette:["#282828","#d79921"],matrix:8,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float W = uSize.x, H = uSize.y;
  float cx = W * 0.66, cy = H * 0.82, R = W * 0.52;
  float a = 6.2831853 * t / 30.0;
  vec3 L = normalize(vec3(-0.55 + 0.25 * cos(a), -0.55 + 0.20 * sin(a), 0.62));
  float dx = (p.x - cx) / R, dy = (p.y - cy) / R;
  float r2 = dx * dx + dy * dy;
  if (r2 >= 1.0) return 0.0;
  float nz = sqrt(clamp(1.0 - r2, 0.0, 1.0));
  float lam = clamp(dx * L.x + dy * L.y + nz * L.z, 0.0, 1.0);
  float f = 0.04 + 0.96 * pow(lam, 1.6);
  float back = clamp(-(dx * L.x + dy * L.y) / sqrt(r2 + 1e-9), 0.0, 1.0);
  float rim = exp(-(1.0 - sqrt(r2)) / 0.05) * back * 0.75;
  f = max(f, rim);
  return clamp((clamp(f, 0.0, 1.0) - 0.035) / 0.965, 0.0, 1.0);
}`},veil:{palette:["#191724","#c4a7e7"],matrix:8,field:`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uSize;
  float W = uSize.x, H = uSize.y;
  float ang = radians(-70.0);
  float S = max(W, H);
  float along = (p.x * cos(ang) + p.y * sin(ang)) / S;
  vec4 beams[4] = vec4[4](vec4(0.07, 0.045, 0.40, 1.0), vec4(-0.13, 0.090, 0.30, -1.0), vec4(-0.30, 0.035, 0.60, 2.0), vec4(-0.40, 0.070, 0.30, -1.0));
  float acc = 1.0;
  for (int i = 0; i < 4; i++) {
    vec4 b = beams[i];
    float cc = b.x - 0.5 + 0.03 * b.w * sin(6.2831853 * t / 25.0);
    acc *= 1.0 - b.z * exp(-pow((along - cc) / b.y, 2.0));
  }
  float f = 1.0 - acc;
  f *= 0.35 + 0.65 * ss(-0.1, 1.0, p.y / H);
  f *= ss(H * 0.25, H * 0.8, p.y);
  return clamp((clamp(f, 0.0, 1.0) - 0.035) / 0.965, 0.0, 1.0);
}`}};nt=`#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;_e=`
uniform int uMatrix;

float bayer(vec2 cell) {
  vec2 c = floor(cell);
  float sum = 0.0;
  float cells = float(uMatrix * uMatrix);
  float weight = cells * 0.25;
  int levels = uMatrix == 8 ? 3 : (uMatrix == 4 ? 2 : 1);
  for (int i = 0; i < 3; i++) {
    if (i >= levels) break;
    vec2 b = mod(c, 2.0);
    sum += weight * mod(2.0 * b.x + 3.0 * b.y, 4.0);
    c = floor(c * 0.5);
    weight *= 0.25;
  }
  return (sum + 0.5) / cells;
}
`;at=`precision highp float;
precision highp sampler2D;
uniform vec2 uView;
uniform vec2 uSize;
uniform float uAspect;
uniform float uDot;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerOn;
uniform sampler2D uNoise;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = turn * p * 2.0 + 11.7;
    amp *= 0.5;
  }
  return sum;
}

float ss(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

// Value noise over a 256 x 256 lattice read from a texture.
float hv(ivec2 p) { return texelFetch(uNoise, ivec2(p.x & 255, p.y & 255), 0).r; }
float v2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 s = f * f * (3.0 - 2.0 * f);
  ivec2 ii = ivec2(i);
  float a = hv(ii);
  float b = hv(ii + ivec2(1, 0));
  float c = hv(ii + ivec2(0, 1));
  float d = hv(ii + ivec2(1, 1));
  return (a + (b - a) * s.x) * (1.0 - s.y) + (c + (d - c) * s.x) * s.y;
}
float fbmN(vec2 p, int octaves, float gain) {
  float total = 0.0;
  float amp = 1.0;
  float norm = 0.0;
  float f = 1.0;
  for (int o = 0; o < 5; o++) {
    if (o >= octaves) break;
    float fo = float(o);
    total += amp * v2(vec2(p.x * f + 17.3 * fo, p.y * f - 9.1 * fo));
    norm += amp;
    amp *= gain;
    f *= 2.03;
  }
  return total / norm;
}
`;it=`
void main() {
  float v = field(gl_FragCoord.xy / uView, uTime);
  outColor = vec4(clamp(v, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;lt=`
uniform float uGain;
uniform int uColours;
uniform vec4 uPal[6];
${_e}
void main() {
  vec2 uv = gl_FragCoord.xy / uView;
  float f = clamp(field(uv, uTime), 0.0, 1.0) * float(uColours - 1) * uGain;
  vec2 away = (uv - uPointer) * uSize;
  float glow = uPointerOn * exp(-dot(away, away) / 28000.0);
  float threshold = bayer(vec2(floor(gl_FragCoord.x), uView.y - 1.0 - floor(gl_FragCoord.y)));
#ifdef ONE_BIT
  f += glow * 0.55;
  int idx = f > threshold ? 1 : 0;
#else
  f += glow * 1.4;
  int idx = int(clamp(floor(f + threshold), 0.0, float(uColours - 1)));
#endif
  outColor = uPal[idx];
}`;st=`
uniform sampler2D uMedia;
uniform vec2 uMediaSize;

float field(vec2 uv, float t) {
  float scale = max(uSize.x / uMediaSize.x, uSize.y / uMediaSize.y);
  vec2 q = (uv - 0.5) * uSize / (uMediaSize * scale) + 0.5;
  vec4 c = texture(uMedia, vec2(q.x, 1.0 - q.y));
  return dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
}`;ct=`#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uView;
uniform vec2 uSize;
uniform vec4 uStops[8];
uniform int uCount;
uniform float uIntensity;
uniform vec2 uPointer;
uniform float uPointerOn;
out vec4 outColor;
${_e}
void main() {
  vec2 uv = gl_FragCoord.xy / uView;
  float base = texture(uField, uv).r;
  float halo = textureLod(uField, uv, 1.0).r * 0.45
    + textureLod(uField, uv, 2.2).r * 0.35
    + textureLod(uField, uv, 3.4).r * 0.2;
  float v = base + 0.55 * halo;
  float over = max(v - 0.85, 0.0);
  v = min(v, 0.85) + over / (1.0 + 4.0 * over);
  v = clamp(v * uIntensity, 0.0, 1.0);
  // The pointer glow comes after intensity, so it shows on quiet fields too.
  vec2 away = (uv - uPointer) * uSize;
  v = min(v + uPointerOn * exp(-dot(away, away) / 28000.0) * (0.35 + 0.5 * v), 1.0);
  // Drop the faintest light, so empty areas stay empty instead of showing
  // a sparse, even grid.
  v = max(v - 0.02, 0.0) / 0.98;
  float on = step(bayer(gl_FragCoord.xy), v);
  float at = v * float(uCount - 1);
  int i = int(min(floor(at), float(uCount - 2)));
  outColor = mix(uStops[i], uStops[i + 1], at - float(i)) * on;
}`;Ie=.6;De=6;qe=.75;ft=10;ut=6;Oe=8;dt=[.35,.75,1];mt=4096;pt=2e3;vt=37297;xt=/^data:video\/|\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;yt=/^ERROR: \d+:(\d+): (.*)$/;Xe=["uView","uSize","uAspect","uDot","uTime","uPointer","uPointerOn","uMediaSize"];ht=[...Xe,"uGain","uColours","uPal","uMatrix"];gt=["uView","uSize","uStops","uCount","uIntensity","uPointer","uPointerOn","uMatrix"];M=null;He=null;zt="absolute top-0 left-0 opacity-0 transition-opacity duration-700 [image-rendering:pixelated] data-[ready]:opacity-100 motion-reduce:transition-none";It=t=>({canvas:t.canvas,ctx:null});ve=(t,r,o,e)=>t+(r-t)*(1-Math.exp(-o*e))}}});