System.register(["./chunks/ZBRQO3D4.js","./chunks/5FBRBFFY.js","./chunks/5JVBXOGZ.js","./chunks/PCRRSCGM.js","./chunks/X7WGG3FM.js","./chunks/UPJJRUBC.js","./chunks/WKMTWH4D.js","./chunks/53KZA6TG.js"],function(_export,_context){"use strict";var B,a,c,f,h,k,l,s,u,v,w,x;function y(t){t.innerHTML=`<div class="~px-0/16 w-full"><div class="flex w-full select-none items-center text-zinc-600 dark:text-zinc-300">
	<div class="flex flex-1 items-center gap-1.5">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="~size-4/5"
			><line x1="18" x2="18" y1="20" y2="10"></line><line x1="12" x2="12" y1="20" y2="4"
			></line><line x1="6" x2="6" y1="20" y2="14"></line></svg
		>
		<number-flow id="vanilla-example-activity-views" data-will-change></number-flow>
	</div>
	<div class="flex-1">
		<button
			id="vanilla-example-activity-repost"
			class="group flex items-center gap-1.5 pr-1.5 transition-[color] hover:text-emerald-500"
		>
			<div
				class="relative before:absolute before:-inset-2.5 before:rounded-full before:transition-[background-color] before:group-hover:bg-emerald-500/10"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="~size-4/5 group-active:spring-duration-[25] spring-bounce-50 spring-duration-300 transition-transform group-active:scale-[85%]"
					><path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path
						d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path></svg
				>
			</div>
			<number-flow id="vanilla-example-activity-reposts" data-will-change></number-flow>
		</button>
	</div>
	<div class="flex-1">
		<button
			id="vanilla-example-activity-like"
			class="group flex items-center gap-1.5 pr-1.5 transition-[color] hover:text-pink-500"
		>
			<div
				class="relative before:absolute before:-inset-2.5 before:rounded-full before:transition-[background-color] before:group-hover:bg-pink-500/10"
			>
				<svg
					id="vanilla-example-activity-heart"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="~size-4/5 group-active:spring-duration-[25] spring-bounce-[65] spring-duration-300 transition-transform group-active:scale-[80%]"
					><path
						d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
					></path></svg
				>
			</div>
			<number-flow id="vanilla-example-activity-likes" data-will-change></number-flow>
		</button>
	</div>
	<div class="min-[30rem]:flex-1 max-[24rem]:hidden flex shrink-0 items-center gap-1.5">
		<button
			id="vanilla-example-activity-bookmark"
			class="group flex items-center gap-1.5 pr-1.5 transition-[color] hover:text-blue-500"
		>
			<div
				class="relative before:absolute before:-inset-2.5 before:rounded-full before:transition-[background-color] before:group-hover:bg-blue-500/10"
			>
				<svg
					id="vanilla-example-activity-ribbon"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="~size-4/5 group-active:spring-duration-[25] spring-bounce-50 spring-duration-300 transition-transform group-active:scale-[85%]"
					><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg
				>
			</div>
			<number-flow
				id="vanilla-example-activity-bookmarks"
				class="max-[30rem]:hidden"
				data-will-change></number-flow>
		</button>
	</div>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="~size-4/5 shrink-0"
		><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"
		></polyline><line x1="12" x2="12" y1="2" y2="15"></line></svg
	>
</div></div>`;let i=t.querySelector("#vanilla-example-activity-views");i.format=u,i.plugins=[l];let p=w.subscribe(({count:e})=>{i.update(e)}),o=t.querySelector("#vanilla-example-activity-repost");o.addEventListener("click",s.toggle);let r=t.querySelector("#vanilla-example-activity-reposts");r.format=u,r.plugins=[l];let L=s.subscribe(({count:e,hasIncremented:n})=>{o.classList.toggle("text-emerald-500",n),r.update(e)}),d=t.querySelector("#vanilla-example-activity-like");d.addEventListener("click",a.toggle);let S=t.querySelector("#vanilla-example-activity-heart"),g=t.querySelector("#vanilla-example-activity-likes");g.format=u,g.plugins=[l];let q=a.subscribe(({count:e,hasIncremented:n})=>{d.classList.toggle("text-pink-500",n),S.classList.toggle("fill-current",n),g.update(e)}),m=t.querySelector("#vanilla-example-activity-bookmark");m.addEventListener("click",c.toggle);let z=t.querySelector("#vanilla-example-activity-ribbon"),b=t.querySelector("#vanilla-example-activity-bookmarks");b.format=u,b.plugins=[l];let E=c.subscribe(({count:e,hasIncremented:n})=>{m.classList.toggle("text-blue-500",n),z.classList.toggle("fill-current",n),b.update(e)});return()=>{p(),o.removeEventListener("click",s.toggle),L(),d.removeEventListener("click",a.toggle),q(),m.removeEventListener("click",c.toggle),E()}}function M(){let t=(0,v.useRef)(null);return(0,v.useLayoutEffect)(()=>{let i=t.current,p=y(i),o=new IntersectionObserver(([r])=>k.set(r.isIntersecting));return o.observe(i),()=>{o.disconnect(),k.set(!1),p()}},[]),(0,h.jsx)("div",{className:"flow-activity",ref:t})}_export("default",M);return{setters:[function(){},function(_5FBRBFFY_ns){a=_5FBRBFFY_ns.c;c=_5FBRBFFY_ns.d;k=_5FBRBFFY_ns.a;s=_5FBRBFFY_ns.b;w=_5FBRBFFY_ns.e},function(){},function(){},function(_X7WGG3FM_ns){l=_X7WGG3FM_ns.i},function(_UPJJRUBC_ns){B=_UPJJRUBC_ns.a},function(_WKMTWH4D_ns){x=_WKMTWH4D_ns.a},function(_53KZA6TG_ns){f=_53KZA6TG_ns.d}],execute:function(){v=f(B());u={notation:"compact",compactDisplay:"short",roundingMode:"trunc"};h=f(x())}}});