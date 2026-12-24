// NexBit Post Studio sidebar: collapsible sections, jump chips, resizable width. Pure DOM layer — no changes to Post Studio logic.
(()=>{const A=document.querySelector("body>aside");if(!A)return;
const K="nexus-sidebar",st=(()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}})(),sv=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};st.c=st.c||{};
const CLOSED=["لوجو الشريك","قوالبي","الحفظ والنسخ الاحتياطي","مزامنة الفريق"],root=document.documentElement;
const css=document.createElement("style");css.textContent=`.sbnav{position:sticky;top:-20px;z-index:5;background:var(--bg);padding:8px 0;display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px solid var(--bd)}
.sbnav button{background:#1e293b;color:#e2e8f0;border:1px solid var(--bd);border-radius:999px;padding:4px 10px;font:600 12px Cairo;cursor:pointer}.sbnav button:hover,.sbnav button:focus-visible{border-color:#39E1C7;outline:0}
.sbnav .all{background:transparent;color:#94a3b8}.sbh{cursor:pointer;display:flex;align-items:center;gap:8px;user-select:none}.sbh::after{content:"▾";margin-inline-start:auto;color:#94a3b8;transition:transform .15s}.sbh.closed::after{transform:rotate(90deg)}
.sbh:focus-visible{outline:2px solid #39E1C7;outline-offset:3px;border-radius:6px}.sbbody{display:flex;flex-direction:column;gap:12px}.sbbody[hidden]{display:none}
#sbres{position:fixed;top:0;bottom:0;width:10px;cursor:col-resize;z-index:50;touch-action:none}#sbres:hover,#sbres.on{background:linear-gradient(90deg,transparent,rgba(57,225,199,.55),transparent)}body.sbdrag{user-select:none;cursor:col-resize}`;document.head.append(css);
const nav=document.createElement("nav");nav.className="sbnav";nav.setAttribute("aria-label","أقسام الشريط");const setters=[];
[...A.querySelectorAll("h2")].forEach(h=>{const name=h.textContent.trim(),body=document.createElement("div");body.className="sbbody";
 for(let n=h.nextSibling;n&&!(n.nodeType===1&&n.tagName==="H2");){const nx=n.nextSibling;body.appendChild(n);n=nx}h.after(body);
 h.classList.add("sbh");h.tabIndex=0;h.setAttribute("role","button");
 const set=o=>{body.hidden=!o;h.setAttribute("aria-expanded",String(o));h.classList.toggle("closed",!o);st.c[name]=!o};
 set(!(name in st.c?st.c[name]:CLOSED.includes(name)));setters.push(set);
 h.onclick=()=>{set(body.hidden);sv()};h.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();h.click()}};
 const b=document.createElement("button");b.type="button";b.textContent=name.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,"");b.onclick=()=>{set(true);sv();h.scrollIntoView({behavior:"smooth",block:"start"})};nav.append(b)});
const mk=(t,f)=>{const b=document.createElement("button");b.type="button";b.className="all";b.textContent=t;b.onclick=()=>{setters.forEach(s=>s(f));sv()};nav.append(b)};mk("فتح الكل",true);mk("طيّ الكل",false);
const first=A.querySelector(".sbh");if(first)first.before(nav);
const R=document.createElement("div");R.id="sbres";R.title="اسحبي لتغيير عرض الشريط — دبل كليك لإعادة الضبط";document.body.append(R);
const isRight=()=>A.getBoundingClientRect().left>innerWidth/2,pos=()=>{const r=A.getBoundingClientRect();R.style.display=A.offsetWidth>innerWidth*.9?"none":"";R.style.left=((isRight()?r.left:r.right)-5)+"px"};
const setW=w=>{w=Math.min(640,Math.max(280,Math.round(w)));root.style.setProperty("--sbw",w+"px");st.w=w;pos();dispatchEvent(new Event("resize"))};
if(st.w)root.style.setProperty("--sbw",st.w+"px");
R.onpointerdown=e=>{R.setPointerCapture(e.pointerId);R.classList.add("on");document.body.classList.add("sbdrag");R.onpointermove=ev=>setW(isRight()?innerWidth-ev.clientX:ev.clientX);
 R.onpointerup=()=>{R.onpointermove=null;R.classList.remove("on");document.body.classList.remove("sbdrag");sv()}};
R.ondblclick=()=>{root.style.removeProperty("--sbw");delete st.w;sv();pos();dispatchEvent(new Event("resize"))};
addEventListener("resize",pos);requestAnimationFrame(pos);sv()})();
