System.register(["./chunks/33XBPDMJ.js","./chunks/GS32DRXB.js","./chunks/WUSVD46I.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use client";"use strict";var Ae,C,Ce,Ee,I,Ie,M,O,Oe,Pe,Re,Te,b,be,ce,de,f,ne,oe,s,se,we,ye,ze;function ie(e,t,i){return Math.min(Math.max(e,t),i)}function re(e,t,i){let r=e.createShader(t);return r?(e.shaderSource(r,i),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function Ge(e){let t=re(e,e.VERTEX_SHADER,Oe),i=re(e,e.FRAGMENT_SHADER,Ie);if(!t||!i)return null;let r=e.createProgram();return r?(e.attachShader(r,t),e.attachShader(r,i),e.linkProgram(r),e.deleteShader(t),e.deleteShader(i),e.getProgramParameter(r,e.LINK_STATUS)?r:(e.deleteProgram(r),null)):(e.deleteShader(t),e.deleteShader(i),null)}function Fe(e,t){let i=e.getAttribLocation(t,"a_position"),r=e.getUniformLocation(t,"u_angle"),l=e.getUniformLocation(t,"u_cell_size"),c=e.getUniformLocation(t,"u_container_size"),z=e.getUniformLocation(t,"u_device_pixel_ratio"),R=e.getUniformLocation(t,"u_line_color"),_=e.getUniformLocation(t,"u_time"),x=e.getUniformLocation(t,"u_viewport_size");return i<0||!r||!l||!c||!z||!R||!_||!x?null:{attributeLocation:i,program:t,uniforms:{angle:r,cellSize:l,containerSize:c,devicePixelRatio:z,lineColor:R,time:_,viewportSize:x}}}function We(e){let t=document.documentElement;return t.classList.contains("dark")?!0:t.classList.contains("light")?!1:e.matches}function De(){if(I!==void 0)return I;let e=document.createElement("canvas");return e.width=1,e.height=1,I=e.getContext("2d",{willReadFrequently:!0}),I}function ae(e,t){let i=document.createElement("span");i.style.color=e,i.style.opacity="0",i.style.pointerEvents="none",i.style.position="absolute",t.appendChild(i);let r=getComputedStyle(i).color;i.remove();let l=De();if(!l)return new Float32Array([.5,.5,.5,1]);l.clearRect(0,0,1,1),l.fillStyle=r,l.fillRect(0,0,1,1);let c=l.getImageData(0,0,1,1).data;return new Float32Array([c[0]/255,c[1]/255,c[2]/255,c[3]/255])}function le(e,t){return{animation:`${de} ${se}s linear infinite`,backgroundImage:`linear-gradient(to right, ${t} 1px, transparent 0), linear-gradient(to bottom, ${t} 1px, transparent 0)`,backgroundRepeat:"repeat",backgroundSize:`${e}px ${e}px`,transform:"translateY(-50%)"}}function fe({className:e,angle:t=65,cellSize:i=60,opacity:r=.5,lightLineColor:l="gray",darkLineColor:c="gray",style:z,...R}){let _=(0,s.useRef)(null),x=(0,s.useRef)(null),[N,E]=(0,s.useState)(!1),U=(0,s.useRef)(t),B=(0,s.useRef)(i),H=(0,s.useRef)(c),G=(0,s.useRef)(l),F=(0,s.useRef)(null);(0,s.useEffect)(()=>{U.current=t,B.current=i,H.current=c,G.current=l,F.current?.()},[t,i,c,l]),(0,s.useEffect)(()=>{let d=_.current,m=x.current;if(!d||!m)return;let S=window.matchMedia("(prefers-reduced-motion: reduce)"),W=window.matchMedia("(prefers-color-scheme: dark)"),p=null,v=0,h=0,A=1,n=null,w=!0,P=!1,$=ae(G.current,m),L=null,a=null,ge=()=>{let o=d.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!0});return!o||!o.getExtension("OES_standard_derivatives")?null:o},T=o=>{o&&n&&(L&&n.deleteBuffer(L),a&&n.deleteProgram(a.program)),L=null,a=null,o&&(n=null)},_e=()=>{let o=ge();if(!o)return T(!1),!1;n=o,T(!0),n=o;let y=Ge(o);if(!y)return!1;let te=Fe(o,y);if(!te)return o.deleteProgram(y),!1;let D=o.createBuffer();return D?(o.bindBuffer(o.ARRAY_BUFFER,D),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),L=D,a=te,!0):(o.deleteProgram(y),!1)},xe=()=>{let o=We(W)?H.current:G.current;$=ae(o,m)},Se=()=>{v=Math.floor(m.clientWidth),h=Math.floor(m.clientHeight),!(v===0||h===0||!n)&&(A=Math.min(window.devicePixelRatio||1,Te),d.width=Math.floor(v*A),d.height=Math.floor(h*A),d.style.width=`${v}px`,d.style.height=`${h}px`,n.viewport(0,0,d.width,d.height))},X=o=>{v===0||h===0||!n||!L||!a||P||(n.useProgram(a.program),n.bindBuffer(n.ARRAY_BUFFER,L),n.enableVertexAttribArray(a.attributeLocation),n.vertexAttribPointer(a.attributeLocation,2,n.FLOAT,!1,0,0),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.uniform1f(a.uniforms.angle,ie(U.current,ne,oe)),n.uniform1f(a.uniforms.cellSize,Math.max(B.current,1)),n.uniform2f(a.uniforms.containerSize,v,h),n.uniform1f(a.uniforms.devicePixelRatio,A),n.uniform4fv(a.uniforms.lineColor,$),n.uniform1f(a.uniforms.time,S.matches?0:o/1e3),n.uniform2f(a.uniforms.viewportSize,window.innerWidth,window.innerHeight),n.drawArrays(n.TRIANGLES,0,3))},g=()=>{p!==null&&(cancelAnimationFrame(p),p=null)},Y=o=>{if(X(o),!S.matches&&w){p=requestAnimationFrame(Y);return}p=null},u=()=>{if(P){g(),E(!1);return}if((!n||!L||!a)&&!_e()){g(),E(!1);return}if(Se(),v===0||h===0){g();return}if(xe(),X(performance.now()),E(!0),S.matches||!w){g();return}p===null&&(p=requestAnimationFrame(Y))};F.current=u;let V=new ResizeObserver(()=>{u()});V.observe(m);let q=()=>{u()},K=new IntersectionObserver(([o])=>{if(w=o?.isIntersecting??!1,w){u();return}g()});K.observe(m);let Q=new MutationObserver(()=>{u()});Q.observe(document.documentElement,{attributeFilter:["class"],attributes:!0});let j=()=>{u()},J=()=>{u()},Z=o=>{o.preventDefault(),P=!0,g(),T(!1),E(!1)},ee=()=>{P=!1,u()};return S.addEventListener("change",j),W.addEventListener("change",J),window.addEventListener("resize",q),d.addEventListener("webglcontextlost",Z),d.addEventListener("webglcontextrestored",ee),u(),()=>{g(),V.disconnect(),K.disconnect(),Q.disconnect(),S.removeEventListener("change",j),W.removeEventListener("change",J),window.removeEventListener("resize",q),d.removeEventListener("webglcontextlost",Z),d.removeEventListener("webglcontextrestored",ee),F.current=null,T(!P)}},[]);let ue={...z,opacity:r},me=ie(t,ne,oe),k=Math.max(i,1),pe={perspective:`${ce}px`},ve={transform:`rotateX(${me}deg)`},he=le(k,l),Le=le(k,c);return(0,f.jsxs)("div",{ref:x,className:M("pointer-events-none absolute size-full overflow-hidden",e),style:ue,...R,children:[(0,f.jsx)("style",{children:ye}),N?null:(0,f.jsx)("div",{className:"absolute inset-0",style:pe,children:(0,f.jsxs)("div",{className:"absolute inset-0",style:ve,children:[(0,f.jsx)("div",{"data-retro-grid-scroll":"true",className:"absolute inset-[0%_0px] ml-[-200%] h-[300vh] w-[600vw] origin-[100%_0_0] dark:hidden",style:he}),(0,f.jsx)("div",{"data-retro-grid-scroll":"true",className:"absolute inset-[0%_0px] ml-[-200%] hidden h-[300vh] w-[600vw] origin-[100%_0_0] dark:block",style:Le})]})}),(0,f.jsx)("canvas",{ref:_,className:M("absolute inset-0 size-full",N?"opacity-100":"opacity-0")}),(0,f.jsx)("div",{className:"absolute inset-0 bg-linear-to-t from-white to-transparent to-90% dark:from-black"})]})}function Me(){return(0,C.jsxs)("div",{className:"bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border",children:[(0,C.jsx)("span",{className:"pointer-events-none z-10 bg-linear-to-b from-[#ffd319] via-[#ff2975] to-[#8c1eff] bg-clip-text text-center text-7xl leading-none font-bold tracking-tighter whitespace-pre-wrap text-transparent",children:"Retro Grid"}),(0,C.jsx)(fe,{})]})}_export("default",Me);return{setters:[function(_33XBPDMJ_ns){M=_33XBPDMJ_ns.a},function(){},function(){},function(_UPJJRUBC_ns){Pe=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){O=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){b=_53KZA6TG_ns.d}],execute:function(){s=b(Pe());f=b(O());se=15;be=3;Ce=.5;ze=.9;Re=.92;Ee=-.5;Ae=6;we=-2;oe=89;Te=2;ne=1;ce=200;de="retro-grid-fallback-scroll";ye=`
@keyframes ${de} {
  from {
    transform: translateY(-50%);
  }

  to {
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-retro-grid-scroll="true"] {
    animation: none !important;
    transform: translateY(-50%) !important;
  }
}
`;Oe=`
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;Ie=`
#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform vec2 u_container_size;
uniform vec2 u_viewport_size;
uniform vec4 u_line_color;
uniform float u_angle;
uniform float u_cell_size;
uniform float u_device_pixel_ratio;
uniform float u_time;

const float animationDurationSeconds = ${se.toFixed(1)};
const float gridHeightRatio = ${be.toFixed(1)};
const float gridStartOffsetRatio = ${Ee.toFixed(1)};
const float gridWidthRatio = ${Ae.toFixed(1)};
const float gridXOffsetRatio = ${we.toFixed(1)};
const float gridLineAlignmentOffsetPx = ${Ce.toFixed(1)};
const float gridLineAntialiasMultiplier = ${ze.toFixed(1)};
const float horizontalLodLevelOneEndPx = 5.6;
const float horizontalLodLevelOneStartPx = 2.8;
const float horizontalLodLevelTwoEndPx = 3.0;
const float horizontalLodLevelTwoStartPx = 1.4;
const float horizontalCompressionEndPx = 2.8;
const float horizontalCompressionStartPx = 1.2;
const float lineWidthPx = ${Re.toFixed(2)};
const float perspectivePx = ${ce.toFixed(1)};
const float gridTravelRatio = 0.5;
const float verticalCompressionEndPx = 2.6;
const float verticalCompressionStartPx = 1.0;
const float verticalEdgeCompressionEnd = 0.95;
const float verticalEdgeCompressionStart = 0.45;
const float verticalLodLevelEnd = 0.64;
const float verticalLodLevelStart = 0.22;
const float verticalTopCompressionEndCells = 6.0;
const float verticalTopCompressionStartCells = 2.0;

float renderGridLine(
  float wrappedCoord,
  float antiAliasWidth,
  float softnessBoost
) {
  return 1.0 - smoothstep(
    lineWidthPx,
    lineWidthPx + (antiAliasWidth * (1.5 + softnessBoost)),
    wrappedCoord
  );
}

void main() {
  float angle = radians(clamp(u_angle, 1.0, 89.0));
  float sinAngle = sin(angle);
  float cosAngle = cos(angle);
  vec2 screen = vec2(
    (gl_FragCoord.x / u_device_pixel_ratio) - (u_container_size.x * 0.5),
    (u_container_size.y * 0.5) - (gl_FragCoord.y / u_device_pixel_ratio)
  );

  vec3 rayOrigin = vec3(0.0, 0.0, perspectivePx);
  vec3 rayDirection = normalize(vec3(screen, -perspectivePx));
  vec3 planeXAxis = vec3(1.0, 0.0, 0.0);
  vec3 planeYAxis = vec3(0.0, cosAngle, sinAngle);
  vec3 planeNormal = normalize(cross(planeXAxis, planeYAxis));
  float denominator = dot(rayDirection, planeNormal);

  if (abs(denominator) < 0.0001) {
    discard;
  }

  float distanceToPlane = dot(-rayOrigin, planeNormal) / denominator;

  if (distanceToPlane <= 0.0) {
    discard;
  }

  vec3 hitPoint = rayOrigin + (rayDirection * distanceToPlane);
  float localX = hitPoint.x;
  float localY = dot(hitPoint, planeYAxis);
  float gridWidth = u_viewport_size.x * gridWidthRatio;
  float gridHeight = u_viewport_size.y * gridHeightRatio;
  float gridScrollSpeed = (gridHeight * gridTravelRatio) / animationDurationSeconds;
  float patternOffsetY = u_time * gridScrollSpeed;
  float gridLeft = (-0.5 * u_container_size.x) + (gridXOffsetRatio * u_container_size.x);
  float gridTop = (-0.5 * u_container_size.y) + (gridStartOffsetRatio * gridHeight);
  vec2 planePosition = vec2(localX - gridLeft, localY - gridTop);

  if (
    planePosition.x < 0.0 ||
    planePosition.y < 0.0 ||
    planePosition.x > gridWidth ||
    planePosition.y > gridHeight
  ) {
    discard;
  }

  vec2 patternPosition = vec2(planePosition.x, planePosition.y - patternOffsetY);
  vec2 wrapped = mod(
    patternPosition + vec2(gridLineAlignmentOffsetPx),
    u_cell_size
  );
  vec2 patternDerivative = max(fwidth(patternPosition), vec2(0.0001));
  vec2 antiAliasWidth = patternDerivative * gridLineAntialiasMultiplier;
  float horizontalCellSpanPx = u_cell_size / patternDerivative.y;
  float horizontalCompression = 1.0 - smoothstep(
    horizontalCompressionStartPx,
    horizontalCompressionEndPx,
    horizontalCellSpanPx
  );
  float verticalCellSpanPx = u_cell_size / patternDerivative.x;
  float sideDistance = abs((planePosition.x / gridWidth) * 2.0 - 1.0);
  float verticalEdgeCompression = smoothstep(
    verticalEdgeCompressionStart,
    verticalEdgeCompressionEnd,
    sideDistance
  );
  float verticalTopCompression = 1.0 - smoothstep(
    u_cell_size * verticalTopCompressionStartCells,
    u_cell_size * verticalTopCompressionEndCells,
    planePosition.y
  );
  float verticalCompression =
    (1.0 - smoothstep(
      verticalCompressionStartPx,
      verticalCompressionEndPx,
      verticalCellSpanPx
    )) * verticalEdgeCompression * verticalTopCompression;
  float horizontalSoftnessBoost = 1.0 + (horizontalCompression * 3.0);
  float verticalSoftnessBoost = 1.0 + (verticalCompression * 3.5);
  float verticalLod = smoothstep(
    verticalLodLevelStart,
    verticalLodLevelEnd,
    verticalCompression
  );
  float verticalLineFine = renderGridLine(
    wrapped.x,
    antiAliasWidth.x,
    verticalSoftnessBoost
  );
  float verticalWrappedLod = mod(
    patternPosition.x + gridLineAlignmentOffsetPx,
    u_cell_size * 2.0
  );
  float verticalLineCoarse = renderGridLine(
    verticalWrappedLod,
    antiAliasWidth.x,
    verticalSoftnessBoost + verticalLod
  );
  float verticalLine = max(
    verticalLineFine * (1.0 - verticalLod),
    verticalLineCoarse * verticalLod
  );
  float horizontalLodLevelOne = 1.0 - smoothstep(
    horizontalLodLevelOneStartPx,
    horizontalLodLevelOneEndPx,
    horizontalCellSpanPx
  );
  float horizontalLodLevelTwo = 1.0 - smoothstep(
    horizontalLodLevelTwoStartPx,
    horizontalLodLevelTwoEndPx,
    horizontalCellSpanPx
  );
  float horizontalLineFine = renderGridLine(
    wrapped.y,
    antiAliasWidth.y,
    horizontalSoftnessBoost
  );
  float horizontalWrappedLodOne = mod(
    patternPosition.y + gridLineAlignmentOffsetPx,
    u_cell_size * 2.0
  );
  float horizontalWrappedLodTwo = mod(
    patternPosition.y + gridLineAlignmentOffsetPx,
    u_cell_size * 4.0
  );
  float horizontalLineCoarse = renderGridLine(
    horizontalWrappedLodOne,
    antiAliasWidth.y,
    horizontalSoftnessBoost + horizontalLodLevelOne
  );
  float horizontalLineExtraCoarse = renderGridLine(
    horizontalWrappedLodTwo,
    antiAliasWidth.y,
    horizontalSoftnessBoost + horizontalLodLevelOne + horizontalLodLevelTwo
  );
  float horizontalLineReduced = max(
    horizontalLineFine * (1.0 - horizontalLodLevelOne),
    horizontalLineCoarse * horizontalLodLevelOne
  );
  float horizontalLine = max(
    horizontalLineReduced * (1.0 - horizontalLodLevelTwo),
    horizontalLineExtraCoarse * horizontalLodLevelTwo
  );
  float line = max(verticalLine, horizontalLine);

  if (line <= 0.001) {
    discard;
  }

  float alpha = u_line_color.a * line;
  gl_FragColor = vec4(u_line_color.rgb * alpha, alpha);
}
`;C=b(O())}}});