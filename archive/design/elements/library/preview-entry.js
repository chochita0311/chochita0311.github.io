(async () => {
  const media=window.FAMedia||{};
  // React and native image elements can assign URLs after the initial document is parsed.
  // Resolve demo content against the local media inventory before the browser requests it.
  const attr=Element.prototype.setAttribute;
  const resolveMedia=(value)=>{
    const src=String(value||"");if(!src.startsWith("https://")&&!src.startsWith("http://"))return src.startsWith("/")?"assets"+src:src;
    if(media[src])return "media/"+media[src];
    const u=new URL(src), avatar=/avatar|github/i.test(u.hostname);
    if(!document.body.hasAttribute("data-remote-media")){document.body.setAttribute("data-remote-media","");parent.postMessage({type:"form-archive:remote-media"},"*");}
    const title=avatar?(u.pathname.split("/").filter(Boolean).pop()||"").replace(/\.png$/,"").slice(0,2).toUpperCase():"Image";
    return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110"><rect width="160" height="110" fill="#e7e9e4"/><text x="80" y="58" text-anchor="middle" font-size="15" font-family="sans-serif" fill="#697166">'+title.replace(/[^\p{L}0-9]/gu,'')+'</text></svg>');
  };
  const isMediaSource=element=>element instanceof HTMLSourceElement || element instanceof HTMLMediaElement;
  function resolveClip(value){
    const file=media[String(value)];
    return file?"media/"+file:value;
  }
  for(const owner of [HTMLSourceElement.prototype,HTMLMediaElement.prototype]){
    const prop=Object.getOwnPropertyDescriptor(owner,"src");
    Object.defineProperty(owner,"src",{...prop,set(value){prop.set.call(this,resolveClip(value));}});
  }
  const namespaceAttribute=Element.prototype.setAttributeNS;
  Element.prototype.setAttributeNS=function(ns,name,value){if(this instanceof SVGImageElement&&name.endsWith("href"))value=resolveMedia(value);return namespaceAttribute.call(this,ns,name,value);};
  Element.prototype.setAttribute=function(name,value){if(name==="src" && isMediaSource(this))value=resolveClip(value);if(this instanceof SVGImageElement&&name.endsWith("href"))value=resolveMedia(value);if(this instanceof HTMLImageElement){if(name==="src")value=resolveMedia(value);if(name.toLowerCase()==="srcset"&&String(value).includes("http"))return;} return attr.call(this,name,value);};
  const srcProp=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");
  Object.defineProperty(HTMLImageElement.prototype,"src",{...srcProp,set(value){srcProp.set.call(this,resolveMedia(value));}});
  const p=new URLSearchParams(location.hash.slice(1));
  const provider=p.get("p")||"shadcn", id=p.get("m"), name=p.get("x")||"default";
  function sheet(file){const link=document.createElement("link");link.rel="stylesheet";link.href=file;document.head.append(link);}
  if (provider==="astryx") {sheet("astryx-reset.css");sheet("astryx.css");sheet("astryx-theme.css");const preset=p.get("preset");if (["neutral","stone","butter","chocolate","gothic","matcha","y2k"].includes(preset))sheet("theme-fonts/"+preset+"/fonts.css");}
  if (["magic-ui","beautifului","rareui","vaul"].includes(provider))sheet(provider+".css");
  if (provider==="shadcn")sheet("shadcn.css");
  if (p.get("sheet")==="1" && /^e-[0-9a-f]{16}$/.test(id))sheet("js/"+id+".css");
  if (provider==="radix-primitives")sheet("radix-primitives.css");
  if (provider==="base-ui")sheet("primitives.css");
  if (provider==="number-flow")sheet("number-flow.css");
  if(provider==="radix-themes")sheet("radix-themes.css");
  if (provider==="loading")sheet("loading.css");
  const doc=document.documentElement;
  doc.dataset.provider=provider;
  if(p.get("skin")==="contrast")doc.dataset.canvas="contrast";
  const themeable=["shadcn","astryx","radix-themes","base-ui","loading","number-flow"].includes(provider) || (provider==="radix-primitives" && p.get("skin")==="slider");
  const appearance=dark=>{
    if(!themeable)return;
    doc.classList.toggle("dark",dark);
    doc.dataset.appearance=dark?"dark":"light";
    document.dispatchEvent(new CustomEvent("form-archive:appearance",{detail:{dark}}));
  };
  addEventListener("message",event=>{
    if(event.source===parent && event.data?.type==="form-archive:appearance")appearance(event.data.dark===true);
  });
  doc.dir=p.get("dir")==="rtl"?"rtl":"ltr";
  doc.className="style-"+(p.get("style")||"base-nova")+" theme-neutral"+(p.get("dark")==="1"?" dark":"");
  appearance(p.get("dark")==="1");
  document.body.className=p.get("compact")==="1"?"compact":"";
  if(document.body.classList.contains("compact")){
    const host=document.getElementById("demo");
    const fit=()=>{const w=innerWidth,h=innerHeight;if(!w||!h)return;host.style.width=Math.max(295,w-12)+"px";
      const scale=Math.min(1,(w-8)/Math.max(1,host.scrollWidth),(h-8)/Math.max(1,host.scrollHeight));host.style.setProperty("--thumb-scale",String(scale));};
    new ResizeObserver(fit).observe(host);window.addEventListener("resize",fit);fit();
  }
  try {
    if (/^e-[0-9a-f]{16}$/.test(id)) {
  const hint=document.createElement("link");hint.rel="preload";hint.as="script";hint.href="js/"+id+".js";document.head.append(hint);
}
const pack=document.getElementById("shared-preview-runtime"), frame=window.frameElement;
await new Promise(done=>{pack.addEventListener("load",done,{once:true});pack.addEventListener("error",done,{once:true});});
if (frame && !frame.isConnected) return;
const [runtime,example]=await Promise.all([System.import("./js/runtime.js"),provider==="loading"?null:/^e-[0-9a-f]{16}$/.test(id)?System.import("./js/"+id+".js"):Promise.reject(Error("Invalid example address"))]);
    if(p.get("compact")==="1" && parent!==window){
      const host=document.getElementById("demo");
      const ready=new MutationObserver(()=>{
        if(!host.firstElementChild)return;
        ready.disconnect();parent.postMessage({type:"form-archive:specimen-ready"},"*");
      });
      ready.observe(host,{childList:true});
    }
    runtime.mount(example,{provider,name,dark:doc.dataset.appearance==="dark",props:JSON.parse(p.get("props")||"{}")});
  } catch(e) {const el=document.getElementById("demo");el.dataset.previewError="";el.textContent=e.message;}
})();

// Coordinate embedded previews with the surrounding gallery.
(() => {
  if(parent===window)return;
  const params=new URLSearchParams(location.hash.slice(1));
  if(params.get("compact")==="1"){
    // A library selecting its first result must not scroll the entire gallery
    // down to a read-only thumbnail. The interactive detail keeps native scrolling.
    document.body.inert=true;
    Element.prototype.scrollIntoView=()=>{};
    return;
  }
  const demo=document.getElementById("demo");
  const layout=params.get("layout");
  // Selecting a filter replaces a short result list with a taller anchored editor.
  const editorSpace=params.has("filter-editor")?210:60;
  if(layout)demo.dataset.layout=layout;
  if(["field","control","suggestions","chart"].includes(layout)){
    let lastHeight, pending;
    function measure(){
      pending=0;
      let height=demo.offsetHeight;
      if(layout==="field" || layout==="suggestions"){
        const field=demo.querySelector('[role="combobox"]');
        const dialog=document.querySelector('[role="dialog"]');
        const list=document.querySelector('[role="listbox"]');
        if(dialog && !field)height=Math.max(height,Math.min(520,dialog.scrollHeight+80),320);
        else if(field && ((field.getAttribute("aria-expanded")==="true" && !field.closest('[role="dialog"]')) || (dialog && layout==="suggestions"))){
          const popup=dialog || list;
          const content=popup ? Math.min(410,Math.max(editorSpace,popup.scrollHeight)) : Math.max(editorSpace,160);
          height=Math.max(height,field.getBoundingClientRect().bottom+content+30);
        }else if(dialog)height=Math.max(height,Math.min(520,dialog.scrollHeight+80),320);
      }
      height=Math.ceil(height);
      if(lastHeight!==height){lastHeight=height;parent.postMessage({type:"form-archive:field-height",height},"*");}
    }
    const queue=()=>{if(!pending)pending=requestAnimationFrame(measure);};
    new ResizeObserver(queue).observe(demo);
    new MutationObserver(measure).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-expanded"]});
  }
  // The parent can keep the last painted example visible while this one loads.
  const ready=new MutationObserver(()=>{
    if(!demo.hasChildNodes())return;
    ready.disconnect();
    const loaded=document.readyState==="complete" ? Promise.resolve() : new Promise(resolve=>addEventListener("load",resolve,{once:true}));
    loaded.then(()=>document.fonts.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      parent.postMessage({type:"form-archive:detail-ready"},"*");
    })));
  });
  ready.observe(demo,{childList:true});
  let override;
  window.addEventListener("message",event=>{
    if(event.source!==parent)return;
    if(event.data?.type==="form-archive:replay"){location.reload();return;}
    if(event.data?.type==="form-archive:read-stage" && event.ports[0]){
      event.ports[0].postMessage(getComputedStyle(demo).padding);
      event.ports[0].close();
      return;
    }
    if(event.data?.type!=="form-archive:preview-css" || typeof event.data.css!=="string")return;
    if(!event.data.css){override?.remove();override=null;return;}
    if(!override)override=document.createElement("style");
    override.textContent=event.data.css;
    document.head.append(override);
  });
  // Keep the author's dialog and its transitions. The linked video plays at the publisher.
  if(new URLSearchParams(location.hash.slice(1)).has("external-video")){
    new MutationObserver(()=>{
      for(const frame of document.querySelectorAll('iframe[src^="https://www.youtube.com/embed/"]')){
        if(frame.hidden)continue;
        const caption=document.createElement("p");
        caption.className="hosted-video";caption.textContent="Video hosted on YouTube";
        frame.hidden=true;frame.after(caption);
      }
    }).observe(document.body,{childList:true,subtree:true});
  }
  let previous;
  function reportWidth() {
    const root=document.documentElement;
    const wide=root.scrollWidth>root.clientWidth+2;
    if(wide===previous)return;
    previous=wide;
    parent.postMessage({type:"form-archive:wide-preview",wide},"*");
  }
  const size=new ResizeObserver(reportWidth);
  size.observe(demo);
  const children=new MutationObserver(()=>{
    for(const child of demo.children)size.observe(child);
    reportWidth();
  });
  children.observe(demo,{childList:true});
  document.fonts.ready.then(reportWidth);
  window.addEventListener("resize",reportWidth);
})();
