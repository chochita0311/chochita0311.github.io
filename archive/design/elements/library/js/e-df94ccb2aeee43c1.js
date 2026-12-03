System.register(["./chunks/RHB6ISJ4.js","./chunks/33XBPDMJ.js","./chunks/GS32DRXB.js","./chunks/WUSVD46I.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use strict";var a,e,o,r,t;function i(){return(0,r.jsx)("div",{className:"bg-background relative h-72 w-full overflow-hidden rounded-lg border md:h-[400px]",children:(0,r.jsx)(t,{colors:["transparent","var(--primary)"],shader:a})})}_export("default",i);return{setters:[function(_RHB6ISJ4_ns){t=_RHB6ISJ4_ns.b},function(){},function(){},function(){},function(){},function(_WKMTWH4D_ns){e=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){o=_53KZA6TG_ns.d}],execute:function(){r=o(e());a=`
float field(vec2 uv, float t) {
  vec2 p = vec2(uv.x * uAspect, uv.y);
  float warp = fbm(p * 2.0 + vec2(t * 0.1, 0.0)) * 3.0;
  float ribbon = 0.5 + 0.5 * sin((p.x + p.y) * 10.0 + warp - t);
  return ribbon * ribbon * smoothstep(0.0, 0.6, uv.y);
}`}}});