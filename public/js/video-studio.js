// NexBit Video Studio — layered on top of Post Studio. Project = JSON; renderer = deterministic canvas.
(()=>{
const $=(s,r=document)=>r.querySelector(s),AR=/[\u0600-\u06FF]/,FPS=30;
const LAY={title:'عنوان',concept:'شرح مفهوم',flow:'مخطط تدفق',code:'كود',compare:'مقارنة',summary:'ملخص',quiz:'كويز'};
const VOICES={egy:[['ar-EG-SalmaNeural','سلمى (مصري - أنثى)'],['ar-EG-ShakirNeural','شاكر (مصري - ذكر)']],
 msa:[['ar-SA-ZariyahNeural','زارية (فصحى - أنثى)'],['ar-SA-HamedNeural','حامد (فصحى - ذكر)']],
 en:[['en-US-JennyNeural','Jenny (US F)'],['en-US-GuyNeural','Guy (US M)'],['en-GB-RyanNeural','Ryan (UK M)'],['en-GB-SoniaNeural','Sonia (UK F)']]};
const FM={'16:9':{n:'يوتيوب / لينكدإن أفقي · 16:9 · 1080p',w:1920,h:1080,safe:[0,0]},'16:9s':{n:'16:9 · 720p (أخف)',w:1280,h:720,safe:[0,0]},
 '9:16':{n:'Reels / Shorts / TikTok (فيسبوك ريلز) · 9:16',w:1080,h:1920,safe:[13,22]},'story':{n:'Story (إنستجرام / فيسبوك) · 9:16',w:1080,h:1920,safe:[14,14]},
 '4:5':{n:'فيسبوك / إنستجرام Feed · 4:5 بورتريه',w:1080,h:1350,safe:[0,0]},'1:1':{n:'فيسبوك / إنستجرام / لينكدإن · 1:1 مربع',w:1080,h:1080,safe:[0,0]}};
const ASP=Object.fromEntries(Object.entries(FM).map(([k,v])=>[k,[v.w,v.h]]));
const sc=(o)=>Object.assign({layout:'concept',title:'مشهد جديد',kicker:'',points:[],code:'',narr:'',sub:'',dur:6,trans:'fade',layers:[],tx:{}},o);
const SAMPLE=()=>({name:'NexBit Session 1 — Input → Processing → Output',aspect:'16:9',narrLang:'egy',voice:'ar-EG-SalmaNeural',speed:1,subLang:'egy',nv:1,mv:.15,pron:'',mode:'A',theme:'dark',accent:'brand',showBrand:1,partner:'0',nmark:'0',soc:'0',badge:'Session 01',handle:'nexbit.software',counter:1,safeView:1,
 scenes:[sc({layout:'title',title:'السيشن الأولى: إزاي الكمبيوتر بيشتغل؟',points:['NexBit Foundations — Level 1'],narr:'أهلاً بيكم في أول سيشن. النهارده هنفهم الكمبيوتر بيشتغل إزاي.',sub:'أهلاً بيكم في أول سيشن',dur:5}),
 sc({layout:'flow',title:'Input → Processing → Output',points:['⌨️ إدخال (Input)','🧠 معالجة (CPU)','🖥️ إخراج (Output)'],narr:'أي كمبيوتر بياخد بيانات من لوحة المفاتيح، المعالج بيعالجها، وبعدين الشاشة بتعرض النتيجة.',sub:'إدخال ثم معالجة ثم إخراج',dur:9,trans:'slide'}),
 sc({layout:'code',title:'أبسط مثال',code:'name = input("Name: ")  # Input\nresult = name.upper()    # Processing\nprint(result)            # Output',narr:'الكود ده فيه المراحل التلاتة: input و upper و print.',sub:'المراحل التلاتة في كود واحد',dur:8,trans:'zoom'}),
 sc({layout:'quiz',title:'مين المسؤول عن المعالجة؟',points:['الشاشة','الـ CPU*','الكيبورد'],narr:'سؤال سريع: مين المسؤول عن المعالجة؟ الإجابة الصح هي الـ CPU.',sub:'الإجابة: الـ CPU',dur:7}),
 sc({layout:'summary',title:'ملخص',points:['كل برنامج: Input ثم Processing ثم Output','الـ CPU هو عقل الجهاز','السيشن الجاية: الذاكرة والتخزين'],narr:'لخّصنا إن كل برنامج بيعدي على التلات مراحل دي.',sub:'ملخص السيشن',dur:8})]});
let P,sel=0,cfg={},cache=new Map(),play=null,AC;
try{P=JSON.parse(localStorage.getItem('nvs_project'))}catch(e){}P=Object.assign(SAMPLE(),P||{});P.scenes=P.scenes.map(sc);
let SV=(()=>{try{return JSON.parse(localStorage.getItem("nvs_srv"))||{}}catch(e){return{}}})(),dirty=0,tmr;
const sH=()=>({"content-type":"application/json","x-team-key":localStorage.getItem("nexus-team-key")||""}),sSv=()=>{try{localStorage.setItem("nvs_srv",JSON.stringify(SV))}catch(e){}};
const chip=()=>{const e=$("#vsSave");if(!e)return;e.textContent=SV.state==="conflict"?"⚠ تعارض — الحفظ على السيرفر واقف":SV.id?(dirty?"● تعديلات لسه ما اتحفظتش على السيرفر":"☁ محفوظ على السيرفر · نسخة "+SV.rev):"💾 محفوظ محليًا في المتصفح فقط";e.style.color=SV.state==="conflict"?"#f87171":dirty?"#fbbf24":"#4ade80"};
const save=()=>{try{hpush()}catch(e){}try{localStorage.setItem("nvs_project",JSON.stringify(P))}catch(e){}dirty=1;chip();if(SV.id&&SV.state!=="conflict"){clearTimeout(tmr);tmr=setTimeout(push,2500)}};
async function push(){clearTimeout(tmr);try{const upd=!!SV.id,r=await fetch(upd?"/api/projects/"+SV.id:"/api/projects",{method:upd?"PUT":"POST",headers:sH(),body:JSON.stringify(upd?{rev:SV.rev,name:P.name,data:srvData()}:{kind:"video",name:P.name,data:srvData()})}),j=await r.json();
 if(r.status===409){SV.state="conflict";sSv();chip();status(j.error,1);return}if(!r.ok)throw new Error(j.error||r.status);SV={id:j.id,rev:j.rev};dirty=0;sSv();chip();status("اتحفظ على السيرفر (نسخة "+j.rev+").")}
 catch(e){status("تعذّر الحفظ على السيرفر: "+e.message+" — شغلك محفوظ محليًا.",1)}}
addEventListener("beforeunload",e=>{if(SV.id&&dirty){e.preventDefault();e.returnValue=""}});
const effDur=s=>Math.max(+s.dur||3,(cache.get(s)?.duration||0)+.4);
const tl=()=>{let a=0;return P.scenes.map(s=>{const o={s,a,d:effDur(s)};a+=o.d;return o})};
const total=()=>tl().reduce((n,o)=>n+o.d,0);
// ---------- renderer (M2: formats + brand + layers + text control) ----------
const E3=v=>1-Math.pow(1-Math.min(1,Math.max(0,v)),3);
function wrap(x,t,w){const out=[];let l='';for(const wd of String(t).split(/\s+/)){const k=l?l+' '+wd:wd;if(x.measureText(k).width>w&&l){out.push(l);l=wd}else l=k}if(l)out.push(l);return out}
const IC=new Map();let repaint=()=>{};
function gi(u){if(!u)return null;let e=IC.get(u);if(!e){e=new Image();e.onload=()=>{try{repaint()}catch(_){}};e.src=u;IC.set(u,e)}return e.complete&&e.naturalWidth?e:null}
const lyIids=()=>{const s=new Set();P.scenes.forEach(z=>(z.layers||[]).forEach(l=>l.iid&&s.add(l.iid)));return[...s]};
function brandUrls(){const u=[];try{u.push(LOGO,NBG);wm(0);wm(1);u.push(WM.d,WM.l);if(BRAND.partner)u.push(BRAND.partner);if(KIT&&KIT.bgimg)u.push(KIT.bgimg);const SO=BRAND.social||{};Object.keys(SOCN).forEach(k=>{if((SO[k]||'').trim())u.push(socSrc(k,'#ffffff'))})}catch(e){}return u}
async function preloadAll(){const u=[...brandUrls(),...lyIids().map(i=>NXIMG.src(i))].filter(Boolean);await Promise.all(u.map(x=>{let e=IC.get(x);if(!e){e=new Image();e.src=x;IC.set(x,e)}return e.decode?e.decode().catch(()=>{}):new Promise(r=>{e.onload=e.onerror=r})}));try{await loadFont(KIT.font)}catch(e){}}
const socSrc=(k,c)=>{const m=/src="([^"]+)"/.exec(socIcon(k,c));return m?m[1]:''};
function pal(){
  const lt=P.theme==='light',kt=typeof KIT!=='undefined'?KIT:null,ks=kt?(lt?kt.l:kt.d):{bg:lt?'#f8fafc':'#0f172a',bg2:'#1e293b',tx:lt?'#0f172a':'#f8fafc',a1:lt?'#0c8576':'#39E1C7',a2:lt?'#4a34d6':'#6346F8'};
  const H=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:d;let a1=H(ks.a1,'#39E1C7');const a2=H(ks.a2,'#6346F8');
  if(P.accent&&P.accent!=='brand'&&AC[P.accent])a1=lt&&ACL[P.accent]?ACL[P.accent]:AC[P.accent][0];
  const bg=H(ks.bg,lt?'#f8fafc':'#0f172a'),tx=H(ks.tx,lt?'#0f172a':'#f8fafc');
  return{lt,kt,ks,bg,tx,a1,a2,mu:kMix(tx,bg,.6),f6:lt?'rgba(15,23,42,.06)':'rgba(255,255,255,.06)',f15:lt?'rgba(15,23,42,.18)':'rgba(255,255,255,.15)',font:(FONTS[(kt||{}).font]||FONTS.cairo).n,
    col:{tx,ac:a1,w:'#ffffff',k:'#0f172a'}}
}
function drawBg(x,W,H,u,C){
  const m=C.kt&&BGM.includes(C.kt.bgm)?C.kt.bgm:'glow',kt=C.kt||{};x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  if(m==='grad'){const a=(+kt.gang||0)*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),r=Math.abs(W*dx)/2+Math.abs(H*dy)/2,g=x.createLinearGradient(W/2-dx*r,H/2-dy*r,W/2+dx*r,H/2+dy*r);g.addColorStop(0,C.ks.g1||C.bg);g.addColorStop(1,C.ks.g2||C.bg);x.fillStyle=g;x.fillRect(0,0,W,H)}
  else if(m==='img'){const im=gi(kt.bgimg);if(im){const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);x.fillStyle=kRgba(C.bg,Math.min(.9,Math.max(0,(+kt.dim||0)/100)));x.fillRect(0,0,W,H)}}
  else if(m==='dots'||m==='grid'){x.fillStyle=C.lt?'rgba(15,23,42,.14)':'rgba(255,255,255,.14)';x.strokeStyle=x.fillStyle;x.lineWidth=2;
    if(m==='dots'){const s=48*u;for(let yy=s/2;yy<H;yy+=s)for(let xx=s/2;xx<W;xx+=s){x.beginPath();x.arc(xx,yy,3*u,0,7);x.fill()}}else{const s=64*u;x.beginPath();for(let xx=0;xx<W;xx+=s){x.moveTo(xx,0);x.lineTo(xx,H)}for(let yy=0;yy<H;yy+=s){x.moveTo(0,yy);x.lineTo(W,yy)}x.stroke()}}
  else if(m==='glow'){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,C.bg);g.addColorStop(1,C.lt?'#e6ecfb':kMix(C.a2,C.bg,.18));x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle=kRgba(C.a2,.18);x.beginPath();x.arc(W*.9,H*.1,330*u,0,7);x.fill();x.fillStyle=kRgba(C.a1,.09);x.beginPath();x.arc(W*.08,H*.95,260*u,0,7);x.fill()}
  if(P.nmark&&P.nmark!=='0'){const im=gi(NBG);if(im){const z=Math.max(W,H)*.8;x.globalAlpha=(P.nmark==='2'?.17:.07)*(C.lt?1.4:1);x.drawImage(im,W*1.08-z,H*1.06-z,z,z);x.globalAlpha=1}}
}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,Math.max(0,Math.min(r,w/2,h/2)))}
function drawLayers(x,W,H,u,C,s,t,back,c,rec,prev){
  (s.layers||[]).forEach(l=>{if(!!(l.z==='b')!==back)return;
    const t0=+l.t0||0,t1=+l.t1||0,cx=l.x/100*W,cy=l.y/100*H,w=l.w/100*W,isI=l.t==='img',rot=(+l.rot||0)*Math.PI/180;let h,lines=[],fs=0,pad=0;
    const im=isI?gi(NXIMG.src(l.iid)):null;
    if(isI)h=w/(l.ar||(im?im.naturalWidth/im.naturalHeight:1));
    else{fs=(+l.fs||48)*u;pad=l.bg&&l.bg!=='none'?fs*.45:0;x.font=`${l.wt||700} ${fs}px "${C.font}",Cairo,sans-serif`;x.direction=AR.test(l.text||'')?'rtl':'ltr';lines=wrap(x,String(l.text||'').replace(/\*/g,''),w-pad*2);h=lines.length*fs*1.45+pad*2}
    rec.layers[l.id]={cx,cy,w,h,rot};
    if(t<t0||(t1&&t>t1))return;
    const a=E3((t-t0)/.4)*((+l.op||100)/100);x.save();x.globalAlpha=a;x.translate(cx,cy);x.rotate(rot);
    if(isI){const r=(+l.rad||0)/100*Math.min(w,h);
      if(im){x.save();rr(x,-w/2,-h/2,w,h,r);x.clip();x.drawImage(im,-w/2,-h/2,w,h);x.restore()}else if(prev){x.strokeStyle='#fca5a5';x.setLineDash([12*u,8*u]);x.lineWidth=3*u;rr(x,-w/2,-h/2,w,h,r);x.stroke();x.setLineDash([])}
      if(l.bd){x.strokeStyle=C.a1;x.lineWidth=4*u;rr(x,-w/2,-h/2,w,h,r);x.stroke()}}
    else{if(l.bg==='pill'){x.fillStyle=C.a1;rr(x,-w/2,-h/2,w,h,h)}else if(l.bg==='card'){x.fillStyle=C.lt?'rgba(255,255,255,.92)':kRgba(C.bg,.8);x.strokeStyle=C.f15;x.lineWidth=2*u;rr(x,-w/2,-h/2,w,h,28*u);x.fill();x.stroke()}
      if(l.bg==='pill')x.fill();
      x.fillStyle=l.bg==='pill'?'#0f172a':(C.col[l.col]||l.col||C.tx);const al=l.al||'center',ax=al==='center'?0:al==='right'?w/2-pad:-w/2+pad;x.textAlign=al;x.textBaseline='alphabetic';
      lines.forEach((ln,i)=>x.fillText(ln,ax,-h/2+pad+fs*1.1+i*fs*1.45))}
    x.restore()})
}
const UU=(W,H)=>W/H>1.2?Math.min(W,H*16/9)/1920:W/1080*.95;
function draw(c,s,t){
  const W=c.width,H=c.height,u=UU(W,H),x=c.getContext('2d'),a=E3(t/.5),rtl=AR.test(s.title+s.points.join('')+s.narr),C=pal(),FMt=FM[P.aspect]||FM['16:9'],prev=!c.dataset.export;
  const rec=c._bx={layers:{},els:{}};let curKey=null;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;drawBg(x,W,H,u,C);
  const idx=Math.max(0,P.scenes.indexOf(s)),nS=P.scenes.length,tx0=(s.tx)||{};
  const M=110*u,X0=rtl?W-M:M,al=rtl?'right':'left',F=n=>`${n*u}px "${C.font}",Cairo,sans-serif`,mw=W-2*M;
  const addBox=(key,px,py,pw,ph)=>{const m=x.getTransform(),pts=[[px,py],[px+pw,py],[px,py+ph],[px+pw,py+ph]].map(([a1,b1])=>[m.a*a1+m.c*b1+m.e,m.b*a1+m.d*b1+m.f]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),b=rec.els[key]||{x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};
    rec.els[key]={x0:Math.min(b.x0,...xs),y0:Math.min(b.y0,...ys),x1:Math.max(b.x1,...xs),y1:Math.max(b.y1,...ys)}};
  const begin=(k,ax,ay)=>{const v=tx0[k]||{},sc2=(+v.s||100)/100;x.save();x.translate(ax+(+v.x||0)*u,ay+(+v.y||0)*u);x.scale(sc2,sc2);x.translate(-ax,-ay);curKey=k};
  const end=()=>{x.restore();curKey=null};
  const T=(txt,y,sz,col,wt='700',al2=al,xx=X0)=>{x.font=`${wt} ${sz*u}px "${C.font}",Cairo,sans-serif`;x.fillStyle=col;x.textAlign=al2;x.direction=AR.test(txt)?'rtl':'ltr';let yy=y,wmax=0;const ls=wrap(x,txt,mw);for(const l of ls){wmax=Math.max(wmax,x.measureText(l).width);x.fillText(l,xx,yy);yy+=sz*1.35*u}
    if(curKey){const l0=al2==='right'?xx-wmax:al2==='center'?xx-wmax/2:xx;addBox(curKey,l0-8*u,y-sz*u,wmax+16*u,yy-y+sz*.1*u)}return yy};
  // طبقات "ورا الكلام"
  drawLayers(x,W,H,u,C,s,t,true,c,rec,prev);
  x.save();x.globalAlpha=s.trans==='fade'?a:1;const zm=s.trans==='zoom'?.92+.08*a:1,off=s.trans==='slide'?(1-a)*140*u*(rtl?-1:1):0;
  x.translate(W/2,H/2);x.scale(zm,zm);x.translate(-W/2+off,-H/2);x.textBaseline='alphabetic';
  const showBrand=P.showBrand!==0,topY=showBrand?112*u:70*u;
  x.fillStyle=C.a1;x.fillRect(rtl?W-M-90*u:M,topY,90*u,8*u);
  const kick=(yy)=>{if(!s.kicker)return;begin('kicker',X0,yy);T(s.kicker,yy,34,C.a1,'700');end()};
  const n=s.points.length,vis=(i,d=.8,st=.9)=>E3((t-d-i*st)/.4);
  if(s.layout==='title'){kick(H*.45-120*u);begin('title',X0,H*.45);T(s.title,H*.45,86,C.tx,'900');end();if(s.points[0]){begin('body',X0,H*.45+190*u);T(s.points[0],H*.45+190*u,44,C.a1,'600');end()}}
  else{kick(150*u);begin('title',X0,200*u);T(s.title,200*u,64,C.tx,'800');end();
   begin('body',W/2,H/2);addBox('body',M,300*u,mw,Math.max(200*u,H-560*u));
   if(s.layout==='flow'){const bw=Math.min(430*u,(mw-(n-1)*110*u)/n),gap=n>1?(mw-n*bw)/(n-1):0,cy=H*.55,order=rtl?[...s.points.keys()].reverse():[...s.points.keys()];
    s.points.forEach((p,i)=>{const px=M+order.indexOf(i)*(bw+gap),k=vis(i),em=(p.match(/^\S+/)||[''])[0],lb=p.slice(em.length).trim();x.globalAlpha=k*(s.trans==='fade'?a:1);
     x.fillStyle=C.f6;x.strokeStyle=i===n-1?'#4ade80':i?C.a1:C.a2;x.lineWidth=4*u;x.beginPath();x.roundRect(px,cy-200*u,bw,400*u,32*u);x.fill();x.stroke();
     x.textAlign='center';x.direction='ltr';x.font=F(150);x.fillStyle=C.tx;x.fillText(em,px+bw/2,cy+10*u);T(lb,cy+120*u,38,C.tx,'700','center',px+bw/2);
     if(i<n-1){const nx=M+order.indexOf(i+1)*(bw+gap),dir=nx>px?1:-1,x1=dir>0?px+bw+14*u:px-14*u,x2=dir>0?nx-14*u:nx+bw+14*u,kk=E3((t-1.2-i*.9)/.5);x.globalAlpha=1;x.strokeStyle=C.a1;x.lineWidth=6*u;
      x.beginPath();x.moveTo(x1,cy);x.lineTo(x1+(x2-x1)*kk,cy);x.stroke();if(kk>.95){x.fillStyle=C.a1;x.beginPath();x.moveTo(x2,cy);x.lineTo(x2-dir*26*u,cy-16*u);x.lineTo(x2-dir*26*u,cy+16*u);x.fill()}
      const T0=1.2+n*.9+.3;if(t>T0){const ph=((t-T0)*.5)%1;x.fillStyle=C.tx;x.beginPath();x.arc(x1+(x2-x1)*ph,cy,9*u,0,7);x.fill()}}})}
   else if(s.layout==='code'){const L=s.code.split('\n'),px=M,py=300*u,lh=62*u;x.globalAlpha=s.trans==='fade'?a:1;x.fillStyle='#0b1220';x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.beginPath();x.roundRect(px,py-30*u,mw,L.length*lh+90*u,24*u);x.fill();x.stroke();
    L.forEach((ln,i)=>{x.globalAlpha=vis(i,.6,.7);x.direction='ltr';x.textAlign='left';x.font=`500 ${38*u}px 'Fira Code',monospace`;let cx=px+40*u;
     for(const tk of ln.split(/(#.*$|"[^"]*"|\b(?:def|return|print|input|if|else|for|in|while|import|const|let|function|class)\b)/)){if(!tk)continue;x.fillStyle=tk[0]==='#'?'#64748b':tk[0]==='"'?'#4ade80':/^(def|return|print|input|if|else|for|in|while|import|const|let|function|class)$/.test(tk)?'#a78bfa':'#e2e8f0';x.fillText(tk,cx,py+i*lh+30*u);cx+=x.measureText(tk).width}})}
   else if(s.layout==='compare'){const cw=(mw-60*u)/2;s.points.forEach((p,i)=>{const[l,r]=p.split('|').map(z=>z.trim());x.globalAlpha=vis(i)*(s.trans==='fade'?a:1);[[l,0],[r,1]].forEach(([tx,c2])=>{const px=M+(rtl?1-c2:c2)*(cw+60*u),py=300*u+i*150*u;x.fillStyle=c2?kRgba(C.a2,.25):kRgba(C.a1,.15);x.beginPath();x.roundRect(px,py,cw,125*u,20*u);x.fill();T(tx||'',py+78*u,38,C.tx,'600',rtl?'right':'left',rtl?px+cw-24*u:px+24*u)})})}
   else{let y=310*u;const ans=s.layout==='quiz'&&t>effDur(s)*.6;s.points.forEach((p,i)=>{const ok=/\*$/.test(p),tx=p.replace(/\*$/,'');x.globalAlpha=vis(i)*(s.trans==='fade'?a:1);
     if(s.layout==='quiz'){x.fillStyle=ans&&ok?'rgba(74,222,128,.28)':C.f6;x.strokeStyle=ans&&ok?'#4ade80':C.f15;x.lineWidth=3*u;x.beginPath();x.roundRect(M,y-62*u,mw,100*u,18*u);x.fill();x.stroke();y=T((ans&&ok?'✓ ':'')+tx,y,44,C.tx,'600',al,rtl?W-M-30*u:M+30*u)+60*u}
     else{x.fillStyle=i%2?C.a2:C.a1;x.beginPath();x.arc(rtl?W-M-14*u:M+14*u,y-16*u,11*u,0,7);x.fill();y=T(tx,y,46,C.tx,'600',al,rtl?W-M-50*u:M+50*u)+34*u}})}
   end()}
  x.restore();x.globalAlpha=1;
  // طبقات "قدّام الكلام"
  drawLayers(x,W,H,u,C,s,t,false,c,rec,prev);x.globalAlpha=1;x.textBaseline='alphabetic';
  // الهوية: لوجو + شارة + فوتر
  if(showBrand){const lpr=C.kt&&C.kt.lpos==='r',lg=(+((C.kt||{}).lg)||100)/100,hh=46*u*lg,y0=44*u;let cx=lpr?W-M:M;
    const parts=[];try{wm(C.lt?1:0)}catch(e){}const w1=gi(C.lt?WM.l:WM.d);if(w1)parts.push([w1,hh*w1.naturalWidth/w1.naturalHeight,hh]);const lgI=gi((C.lt&&BRAND.light)?BRAND.light:LOGO);if(lgI)parts.push([lgI,hh*1.3,hh*1.3]);
    if(P.partner==='1'&&BRAND.partner){const pi=gi(BRAND.partner);if(pi)parts.push(['×',0,0],[pi,hh*1.3*pi.naturalWidth/pi.naturalHeight,hh*1.3])}
    const tot=parts.reduce((q,p)=>q+p[1]+14*u,0)-14*u;cx=lpr?W-M-tot:M;parts.forEach(([im,w,h])=>{if(im==='×'){x.font=F(34);x.fillStyle=C.mu;x.textAlign='left';x.direction='ltr';x.fillText('×',cx,y0+hh*.8);cx+=34*u;return}x.drawImage(im,cx,y0+(hh*1.3-h)/2,w,h);cx+=w+14*u});
    if((P.badge||'').trim()){x.font=F(30)+'';x.font=`700 ${30*u}px "${C.font}",Cairo,sans-serif`;x.direction='ltr';const bw=x.measureText(P.badge).width+48*u,bh=56*u,bx=lpr?M:W-M-bw;x.fillStyle=C.lt?'rgba(15,23,42,.04)':'rgba(255,255,255,.04)';x.strokeStyle=kRgba(C.a1,.35);x.lineWidth=2*u;rr(x,bx,y0,bw,bh,bh);x.fill();x.stroke();x.fillStyle=C.a1;x.textAlign='center';x.fillText(P.badge,bx+bw/2,y0+bh*.67)}}
  {const meta=[P.counter?String(idx+1).padStart(2,'0')+' / '+String(nS).padStart(2,'0'):'',(P.handle||'').trim()].filter(Boolean).join(' · '),fy=H-50*u;
   const g=x.createLinearGradient(M,0,M+140*u,0);g.addColorStop(0,C.a1);g.addColorStop(1,C.a2);x.fillStyle=g;rr(x,M,fy-14*u,140*u,6*u,6*u);x.fill();
   x.font=`600 ${28*u}px "${C.font}",Cairo,sans-serif`;x.fillStyle=C.mu;x.direction='ltr';x.textAlign='right';x.fillText(meta,W-M,fy);
   if(P.soc==='1'){const SO=BRAND.social||{};let sx=M+170*u;const lim=W-M-x.measureText(meta).width-40*u;Object.keys(SOCN).forEach(k=>{const v=(SO[k]||'').trim();if(!v)return;x.font=`600 ${24*u}px "${C.font}",Cairo,sans-serif`;const w=x.measureText(v).width+34*u;if(sx+w>lim)return;const ic=gi(socSrc(k,C.a1));if(ic)x.drawImage(ic,sx,fy-22*u,26*u,26*u);x.textAlign='left';x.fillStyle=C.mu;x.fillText(v,sx+34*u,fy);sx+=w+22*u})}}
  if(P.presenter&&prev){x.fillStyle='rgba(99,70,248,.25)';x.strokeStyle='#6346F8';x.beginPath();x.roundRect(W-420*u,H-560*u,330*u,430*u,24*u);x.fill();x.stroke();T('منطقة المقدّم (معاينة تخطيط فقط)',H-340*u,26,'#c4b5fd','600','center',W-255*u)}
  // الترجمة (subtitle): مكانها وحجمها قابلين للتحكم، وبتتجنّب منطقة الواجهة في Reels/Story
  if(s.sub){const v=tx0.sub||{},sc2=(+v.s||100)/100,fz=44*u*sc2;x.font=`700 ${fz}px "${C.font}",Cairo,sans-serif`;x.direction=AR.test(s.sub)?'rtl':'ltr';x.textAlign='center';const ls=wrap(x,s.sub,W*.8/1),bh=ls.length*fz*1.36+30*u,by=H-90*u-H*FMt.safe[1]/100-bh+(+v.y||0)*u,bx=W*.1+(+v.x||0)*u;
    x.fillStyle='rgba(0,0,0,.62)';x.beginPath();x.roundRect(bx,by,W*.8,bh,16*u);x.fill();x.fillStyle='#fff';ls.forEach((l,i)=>x.fillText(l,bx+W*.4,by+fz*1.28+i*fz*1.36));
    rec.els.sub={x0:bx,y0:by,x1:bx+W*.8,y1:by+bh}}
  // أدوات المعاينة (مش بتظهر في التصدير)
  if(prev){
    if(P.safeView&&(FMt.safe[0]||FMt.safe[1])){x.fillStyle='rgba(248,113,113,.14)';x.fillRect(0,0,W,H*FMt.safe[0]/100);x.fillRect(0,H*(1-FMt.safe[1]/100),W,H*FMt.safe[1]/100);x.fillStyle='#fecaca';x.font=`700 ${22*u}px Cairo,sans-serif`;x.textAlign='center';x.direction='rtl';x.fillText('منطقة واجهة المنصة — بلاش حاجة مهمة هنا',W/2,H*FMt.safe[0]/100-12*u);x.fillText('منطقة واجهة المنصة (الكابشن والأزرار)',W/2,H*(1-FMt.safe[1]/100)+30*u)}
    const sv=window._vsSel;if(sv&&sv.scene===s){x.save();x.lineWidth=3*u;x.strokeStyle='#39E1C7';
      if(sv.k==='l'&&rec.layers[sv.id]){const g=rec.layers[sv.id];x.translate(g.cx,g.cy);x.rotate(g.rot);x.strokeRect(-g.w/2,-g.h/2,g.w,g.h);x.fillStyle='#39E1C7';x.beginPath();x.arc(g.w/2,g.h/2,16*u,0,7);x.fill();x.strokeStyle='#0f172a';x.stroke()}
      else if(sv.k==='e'&&rec.els[sv.key]){const b=rec.els[sv.key];x.strokeStyle='#a78bfa';x.setLineDash([12*u,8*u]);x.strokeRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0)}x.restore()}}
}

// ---------- audio ----------
const ctx=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());
const nText=s=>{let t=s.narr;for(const l of (P.pron||'').split('\n')){const[a,b]=l.split('=');if(a&&b)t=t.split(a.trim()).join(b.trim())}return t};
async function genAudio(s){const r=await fetch('/api/tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:nText(s),voice:P.voice,rate:Math.round((P.speed-1)*100)+'%'})});
 if(!r.ok){let m;try{m=(await r.json()).error}catch(e){}throw new Error(m||'TTS '+r.status)}cache.set(s,await ctx().decodeAudioData(await r.arrayBuffer()))}
function browserSpeak(s){if(!('speechSynthesis'in window)||!s.narr)return;const want={egy:'ar-EG',msa:'ar',en:'en'}[P.narrLang],v=speechSynthesis.getVoices().find(v=>P.narrLang==='en'?v.lang.startsWith('en'):P.narrLang==='egy'?v.lang==='ar-EG':v.lang.startsWith('ar'));
 if(!v){status(P.narrLang==='egy'?'مفيش صوت مصري في المتصفح — معاينة صامتة. استخدمي "توليد الصوت" (TTS السيرفر) للصوت المصري. (مش هنبدّل لفصحى تلقائيًا)':'مفيش صوت متصفح للغة دي',1);return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(nText(s));u.voice=v;u.lang=v.lang;u.rate=P.speed;u.volume=P.nv;speechSynthesis.speak(u)}
// ---------- MP4 export ----------
async function exportMP4(){await preloadAll();const[W,H]=ASP[P.aspect];if(!window.VideoEncoder||!window.AudioEncoder)throw new Error('المتصفح لا يدعم WebCodecs. استخدمي Chrome أو Edge حديث.');
 const vc={codec:H>1080||W>1920?'avc1.640033':'avc1.640028',width:W,height:H,bitrate:+$('#vsBr').value*1e6,framerate:FPS},ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:1,bitrate:128000};
 if(!(await VideoEncoder.isConfigSupported(vc)).supported)throw new Error('ترميز H.264 بالمقاس ده غير مدعوم هنا');if(!(await AudioEncoder.isConfigSupported(ac)).supported)throw new Error('ترميز AAC غير مدعوم في المتصفح ده');
 const{Muxer,ArrayBufferTarget}=await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs');
 const T=tl(),tot=T.reduce((n,o)=>n+o.d,0),mx=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:W,height:H},audio:{codec:'aac',numberOfChannels:1,sampleRate:48000},fastStart:'in-memory'});
 const ve=new VideoEncoder({output:(c,m)=>mx.addVideoChunk(c,m),error:e=>{throw e}});ve.configure(vc);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.dataset.export=1;const N=Math.ceil(tot*FPS);
 for(let f=0;f<N;f++){const t=f/FPS,o=T.find(o=>t<o.a+o.d)||T[T.length-1];draw(cv,o.s,t-o.a);const fr=new VideoFrame(cv,{timestamp:Math.round(f*1e6/FPS)});ve.encode(fr,{keyFrame:f%60===0});fr.close();
  if(ve.encodeQueueSize>8)await new Promise(r=>setTimeout(r,0));if(f%15===0){prog(f/N*.85);await new Promise(r=>setTimeout(r))}}
 await ve.flush();prog(.88);
 const oc=new OfflineAudioContext(1,Math.ceil(tot*48000),48000);let hasA=0;for(const o of T){const b=cache.get(o.s);if(b){const s=oc.createBufferSource(),g=oc.createGain();g.gain.value=P.nv;s.buffer=b;s.connect(g).connect(oc.destination);s.start(o.a+.2);hasA=1}}
 if(window._music){const s=oc.createBufferSource(),g=oc.createGain();g.gain.value=P.mv;s.buffer=window._music;s.loop=true;s.connect(g).connect(oc.destination);s.start(0);hasA=1}
 const pcm=(await oc.startRendering()).getChannelData(0),ae=new AudioEncoder({output:(c,m)=>mx.addAudioChunk(c,m),error:e=>{throw e}});ae.configure(ac);
 for(let i=0;i<pcm.length;i+=48000){const d=pcm.slice(i,i+48000);const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:d.length,numberOfChannels:1,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(ad);ad.close()}
 await ae.flush();mx.finalize();prog(1);return{blob:new Blob([mx.target.buffer],{type:'video/mp4'}),hasA}}
// ---------- UI ----------
const css=document.createElement('style');css.textContent=`#vsBtn{position:fixed;z-index:10000;bottom:18px;left:18px;background:linear-gradient(135deg,#6346F8,#39E1C7);color:#0f172a;border:0;border-radius:14px;padding:12px 18px;font:800 15px Cairo;cursor:pointer;box-shadow:0 6px 24px #0008}
#vs{position:fixed;inset:0;z-index:9999;background:#0f172a;color:#f8fafc;font-family:Cairo,sans-serif;display:none;grid-template-columns:330px minmax(0,1fr) 340px;grid-template-rows:auto minmax(0,1fr);direction:rtl}#vs.on{display:grid}
#vs *{box-sizing:border-box}#vs header{grid-column:1/4;display:flex;gap:10px;align-items:center;padding:10px 16px;background:#1e293b;border-bottom:1px solid rgba(255,255,255,.1);flex-wrap:wrap}
#vs .vsa,#vs .vsm{display:block}#vs h1{font-size:18px;margin:0;margin-inline-end:auto}#vs .vsa,#vs .vsm{overflow:auto;padding:14px;min-width:0;min-height:0}#vs .vsa{background:#111a2e}#vs label{display:block;font-size:12px;color:#94a3b8;margin:8px 0 3px}
#vs input,#vs select,#vs textarea{width:100%;background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:7px;font:600 13px Cairo}#vs textarea{min-height:70px;resize:vertical}
#vs button{background:#6346F8;color:#fff;border:0;border-radius:8px;padding:7px 12px;font:700 13px Cairo;cursor:pointer}#vs button.s{background:#27344d}#vs button.c{background:#39E1C7;color:#0f172a}#vs button:disabled{opacity:.4}
#vs .sc{display:flex;gap:6px;align-items:center;padding:8px;border-radius:10px;background:#1e293b;margin:5px 0;cursor:pointer;border:2px solid transparent}#vs .sc.on{border-color:#39E1C7}
#vs canvas{display:block;width:100%;height:auto;max-width:100%;max-height:52vh;object-fit:contain;background:#000;border-radius:12px}#vs .tl{display:flex;height:42px;margin-top:10px;position:relative;direction:ltr;gap:2px}#vs .tl div{background:#27344d;border-radius:6px;font-size:11px;padding:3px;overflow:hidden;cursor:pointer;white-space:nowrap}
#vs .tl div.on{background:#6346F8}#vs .ph{position:absolute;top:-4px;bottom:-4px;width:3px;background:#39E1C7;pointer-events:none}#vs .st{padding:8px;border-radius:8px;background:#27344d;font-size:12px;margin-top:8px}#vs .st.e{background:#5b1f2a}@media(max-width:1100px){#vs.on{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-auto-rows:auto;overflow:auto}#vs header{grid-column:1}#vs .vsm{order:1;overflow:visible}#vs .vsa{order:2;overflow:visible}}
#vs .row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}#vs .tabs button{background:#27344d}#vs .tabs button.on{background:#39E1C7;color:#0f172a}#vs progress{width:100%}#vs h3{margin:14px 0 4px;font-size:14px;color:#39E1C7}`;document.head.append(css);
const btn=document.createElement('button');btn.id='vsBtn';btn.textContent='🎬 Video Studio';document.body.append(btn);
const root=document.createElement('div');root.id='vs';document.body.append(root);btn.onclick=()=>{if(root.classList.contains('on')&&window._vsStop)window._vsStop();root.classList.toggle('on');btn.textContent=root.classList.contains('on')?'📝 Post Studio':'🎬 Video Studio';if(root.classList.contains('on'))ui()};
const status=(m,e)=>{const el=$('#vsSt');if(el){el.textContent=m;el.className='st'+(e?' e':'')}},prog=v=>{const p=$('#vsPg');if(p){p.hidden=false;p.value=v}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ui(){const s=P.scenes[sel]||P.scenes[0],opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join('');
 root.innerHTML=`<header><button class="s" id="vsBack">← رجوع لـ Post Studio</button><button class="s" id="vsUn" title="Ctrl+Z">↶</button><button class="s" id="vsRd" title="Ctrl+Y">↷</button><h1>🎬 NexBit Video Studio</h1><span class="tabs"><button data-m="A" class="${P.mode==='A'?'on':''}">A · قوالب</button> <button data-m="B" class="${P.mode==='B'?'on':''}">B · ذكاء اصطناعي</button> <button data-m="C" class="${P.mode==='C'?'on':''}">C · مقدّم افتراضي</button></span>
 <button class="s" id="vsNew">مشروع نموذجي</button><button class="s" id="vsSv">💾 حفظ JSON</button><button class="s" id="vsOp">📂 فتح</button><input type="file" id="vsFi" accept=".json" hidden><button class="c" id="vsCl">☁ حفظ على السيرفر</button><button class="s" id="vsLs">☁ مشاريع السيرفر</button><button class="s" id="vsRv" ${SV.id?'':'disabled'}>🕘 النسخ</button><span id="vsSave" style="font-size:12px;font-weight:700"></span></header>
 <div class="vsa"><h3>المشاهد</h3>${P.scenes.map((x,i)=>`<div class="sc ${i===sel?'on':''}" data-i="${i}"><b>${i+1}</b><span style="flex:1;font-size:12px">${esc(x.title)}${cache.has(x)?' 🔊':''}</span></div>`).join('')}
 <div class="row"><button id="vsAdd">+ مشهد</button><button class="s" id="vsDup">نسخ</button><button class="s" id="vsDel">حذف</button><button class="s" id="vsUp">⬆</button><button class="s" id="vsDn">⬇</button></div>
 <h3>تحرير المشهد</h3><label>التخطيط</label><select data-k="layout">${opt(LAY,s.layout)}</select><label>العنوان</label><input data-k="title" value="${esc(s.title)}"><label>عنوان صغير (Kicker — اختياري)</label><input data-k="kicker" value="${esc(s.kicker||'')}">
 <label>النقاط (سطر لكل نقطة — flow: أول كلمة إيموجي — compare: يمين | شمال — quiz: * للإجابة الصح)</label><textarea data-k="points">${esc(s.points.join('\n'))}</textarea>
 ${s.layout==='code'?`<label>الكود</label><textarea data-k="code" style="direction:ltr;font-family:Fira Code">${esc(s.code)}</textarea>`:''}
 <label>التعليق الصوتي (مخصص للمشهد)</label><textarea data-k="narr">${esc(s.narr)}</textarea><label>الترجمة (subtitle)</label><input data-k="sub" value="${esc(s.sub)}">
 <div class="row"><div style="flex:1"><label>المدة (ث)</label><input type="number" min="2" max="120" data-k="dur" value="${s.dur}"></div><div style="flex:1"><label>الانتقال</label><select data-k="trans">${opt({fade:'Fade',slide:'Slide',zoom:'Zoom'},s.trans)}</select></div></div>${layersUI(s)}${textUI(s)}</div>
 <div class="vsm"><canvas id="vsCv"></canvas><div class="row"><button class="c" id="vsPlay">▶ تشغيل</button><button class="s" id="vsRe">⏮ من الأول</button><select id="vsAsp" style="width:auto">${opt(Object.fromEntries(Object.entries(FM).map(([k,v])=>[k,v.n])),P.aspect)}</select><span id="vsClk" style="margin-inline-start:auto;direction:ltr"></span></div>
 <div class="tl" id="vsTl">${tl().map((o,i)=>`<div data-i="${i}" class="${i===sel?'on':''}" style="flex:${o.d}">${i+1}. ${esc(o.s.title)}</div>`).join('')}<span class="ph" id="vsPh"></span></div><div id="vsSt" class="st">جاهز.</div><div id="vsSrvL"></div>
 ${P.mode==='B'?`<h3>توليد بالذكاء الاصطناعي</h3><textarea id="vsTxt" placeholder="الصقي ملاحظات السيشن أو السكريبت أو outline..." style="min-height:130px"></textarea><div class="row"><input type="file" id="vsDoc" accept=".txt,.md" style="width:auto"><button class="c" id="vsAi" ${cfg.ai?'':'disabled'}>✨ ولّد المشاهد</button></div><div class="st ${cfg.ai?'':'e'}">${cfg.ai?'الـ AI متوصل. كل مشهد قابل للتعديل قبل التصدير.':'الـ AI مش متوصل (ANTHROPIC_API_KEY مفقود). اعملي المشاهد يدويًا من الوضع A.'}</div>`:''}
 ${P.mode==='C'?`<h3>مقدّم افتراضي (Avatar)</h3><label><input type="checkbox" id="vsPres" style="width:auto" ${P.presenter?'checked':''}> احجزي مساحة للمقدّم بجانب الشرائح (تخطيط فقط)</label><div class="st ${cfg.avatar?'':'e'}">${cfg.avatar?'مزوّد الأفاتار: '+esc(cfg.avatarProvider):'مفيش مزوّد أفاتار متوصل. جهّزي السكريبت والتخطيط دلوقتي، وبعدين سجّلي adapter (README). مفيش lip-sync مزيّف.'}</div><div class="row"><button id="vsAv" ${cfg.avatar?'':'disabled'}>إرسال المشاهد لتوليد المقدّم</button></div>`:''}</div>
 <div class="vsa">${brandUI()}<h3>الصوت والترجمة</h3><label>لغة التعليق</label><select id="vsNl">${opt({egy:'عربي مصري',msa:'عربي فصحى',en:'English'},P.narrLang)}</select><label>الصوت</label><select id="vsVo">${VOICES[P.narrLang].map(([v,l])=>`<option value="${v}"${v===P.voice?' selected':''}>${l}</option>`).join('')}</select>
 <label>السرعة ${P.speed}×</label><input type="range" id="vsSp" min=".7" max="1.4" step=".05" value="${P.speed}"><label>لغة الترجمة (مستقلة)</label><select id="vsSl">${opt({egy:'عربي مصري',msa:'عربي فصحى',en:'English'},P.subLang)}</select>
 <label>تعديل النطق (كلمة=نطق، سطر لكل واحدة)</label><textarea id="vsPr">${esc(P.pron)}</textarea><label>مستوى التعليق</label><input type="range" id="vsNv" min="0" max="1" step=".05" value="${P.nv}">
 <label>موسيقى خلفية (ملف صوت)</label><input type="file" id="vsMu" accept="audio/*"><label>مستوى الموسيقى</label><input type="range" id="vsMv" min="0" max="1" step=".05" value="${P.mv}">
 <div class="row"><button class="c" id="vsTts" ${cfg.tts?'':'disabled'}>🔊 ولّد صوت كل المشاهد</button></div><div class="st ${cfg.tts?'':'e'}">${cfg.tts?'TTS السيرفر متوصل: الصوت ده قابل للتنزيل ويدخل في الـ MP4.':'TTS السيرفر مش متوصل (AZURE_SPEECH_KEY). المعاينة بصوت المتصفح فقط، ومش هيدخل في الـ MP4.'}</div>
 <h3>التصدير</h3><label>الجودة (Mbps)</label><select id="vsBr"><option value="4">4</option><option value="8" selected>8</option><option value="12">12</option></select><div class="row"><button class="c" id="vsExp">⬇ تصدير MP4 (H.264 + AAC)</button></div><progress id="vsPg" max="1" value="0" hidden></progress><div id="vsDl"></div></div>`;if(window._vsSel&&window._vsSel.scene!==s)window._vsSel=null;bind(s);bind2(s);paint(ET());chip();loadFont(KIT.font).then(()=>repaint())}
const cv=()=>$('#vsCv');
function paint(g){const c=cv();if(!c)return;const[W,H]=ASP[P.aspect];if(c.width!==W||c.height!==H){c.width=W;c.height=H;delete c.dataset.export}const T=tl(),o=T.find(o=>g<o.a+o.d)||T[T.length-1];draw(c,o.s,g-o.a);const tt=total();
 $('#vsClk').textContent=`${g.toFixed(1)} / ${tt.toFixed(1)}s · مشهد ${T.indexOf(o)+1}/${T.length}`;$('#vsPh').style.left=(g/tt*100)+'%';return o}
function bind(s){const R=$('#vs');
 R.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{P.mode=b.dataset.m;save();ui()});R.querySelectorAll('.sc').forEach(e=>e.onclick=()=>{sel=+e.dataset.i;ui()});
 R.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{const k=i.dataset.k;s[k]=k==='points'?i.value.split('\n').filter(Boolean):k==='dur'?+i.value:i.value;cache.delete(s);save();if(k==='layout')ui();else paint(play?play.g:ET())});
 const T0=i=>tl()[i]?.a||0,mv=(a,b)=>{[P.scenes[a],P.scenes[b]]=[P.scenes[b],P.scenes[a]];sel=b;save();ui()};
 $('#vsAdd').onclick=()=>{P.scenes.splice(sel+1,0,sc());sel++;save();ui()};$('#vsDup').onclick=()=>{P.scenes.splice(sel+1,0,JSON.parse(JSON.stringify(s)));sel++;save();ui()};
 $('#vsDel').onclick=()=>{if(P.scenes.length<2)return status('لازم يفضل مشهد واحد على الأقل',1);P.scenes.splice(sel,1);sel=Math.max(0,sel-1);save();ui()};
 $('#vsUp').onclick=()=>sel>0&&mv(sel,sel-1);$('#vsDn').onclick=()=>sel<P.scenes.length-1&&mv(sel,sel+1);
 $('#vsTl').onclick=e=>{const i=e.target.dataset?.i;if(i!=null){sel=+i;const t=T0(sel);if(play)play.t0=performance.now()-t*1e3;ui2(play?t:ET())}};
 const ui2=t=>{const keep=play;ui();play=keep;paint(t)};
 $('#vsAsp').onchange=e=>{P.aspect=e.target.value;save();paint(ET())};$('#vsNl').onchange=e=>{P.narrLang=e.target.value;P.voice=VOICES[P.narrLang][0][0];cache.clear();save();ui()};
 $('#vsVo').onchange=e=>{P.voice=e.target.value;cache.clear();save()};$('#vsSp').oninput=e=>{P.speed=+e.target.value;cache.clear();save()};$('#vsSl').onchange=e=>{P.subLang=e.target.value;save()};
 $('#vsPr').oninput=e=>{P.pron=e.target.value;cache.clear();save()};$('#vsNv').oninput=e=>{P.nv=+e.target.value;save()};$('#vsMv').oninput=e=>{P.mv=+e.target.value;save()};
 $('#vsMu').onchange=async e=>{try{window._music=await ctx().decodeAudioData(await e.target.files[0].arrayBuffer());status('تم تحميل الموسيقى')}catch(x){status('ملف الموسيقى غير مقروء',1)}};
 $('#vsPlay').onclick=()=>{if(play){stop();return}ctx().resume();const tt=total();play={g:0,t0:performance.now(),last:-1};$('#vsPlay').textContent='⏸ إيقاف';
  const step=()=>{if(!play)return;const g=(performance.now()-play.t0)/1e3;if(g>=tt){stop();paint(ET());return}play.g=g;const o=paint(g),i=tl().findIndex(x=>x.s===o.s);
   if(i!==play.last){play.last=i;if(play.src)try{play.src.stop()}catch(e){}const b=cache.get(o.s);if(b){const sr=ctx().createBufferSource(),gn=ctx().createGain();gn.gain.value=P.nv;sr.buffer=b;sr.connect(gn).connect(ctx().destination);sr.start(0,Math.max(0,g-o.a));play.src=sr}else browserSpeak(o.s)}requestAnimationFrame(step)};step()};
 const stop=()=>{if(play?.src)try{play.src.stop()}catch(e){}speechSynthesis?.cancel();play=null;const b=$('#vsPlay');if(b)b.textContent='▶ تشغيل'};
 window._vsStop=stop;$('#vsRe').onclick=()=>{stop();paint(ET())};
 $('#vsBack').onclick=()=>btn.click();
 $('#vsTts').onclick=async()=>{const bs=P.scenes.filter(x=>x.narr);let n=0;try{for(const x of bs){status(`توليد صوت ${++n}/${bs.length}...`);await genAudio(x)}status('تم توليد الصوت لكل المشاهد (مدة كل مشهد اتظبطت على طول الصوت).');ui()}catch(e){status('فشل TTS: '+e.message,1)}};
 $('#vsExp').onclick=async()=>{stop();$('#vsDl').innerHTML='';status('بيرندر الفيديو...');const b=$('#vsExp');b.disabled=true;try{const{blob,hasA}=await exportMP4();const url=URL.createObjectURL(blob);$('#vsDl').innerHTML=`<a download="${esc(P.name)}.mp4" href="${url}" style="color:#39E1C7;font-weight:800">⬇ نزّلي الـ MP4 (${(blob.size/1e6).toFixed(1)} MB)</a>`;status(hasA?'اكتمل التصدير مع الصوت.':'اكتمل التصدير بدون صوت تعليق (ولّدي الصوت بالـ TTS الأول لو عايزاه).',!hasA)}catch(e){status('فشل التصدير: '+e.message,1)}b.disabled=false};
 $('#vsSv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...P,imgs:NXIMG.used(lyIids())},null,1)],{type:'application/json'}));a.download='nexbit-video-project.json';a.click()};
 $('#vsOp').onclick=()=>$('#vsFi').click();$('#vsFi').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.scenes))throw 0;if(j.imgs){Object.entries(j.imgs).forEach(([k,v])=>NXIMG.put(k,v));delete j.imgs}P=Object.assign(SAMPLE(),j);P.scenes=P.scenes.map(sc);cache.clear();sel=0;save();ui()}catch(x){status('ملف المشروع غير صالح',1)}};
 $('#vsNew').onclick=()=>{if(confirm('استبدال المشروع الحالي بالمشروع النموذجي؟')){P=SAMPLE();cache.clear();sel=0;save();ui()}};
 const L=h=>{$("#vsSrvL").innerHTML=h};const load=(j,keep)=>{const dd=j.data||j;if(dd.imgs){Object.entries(dd.imgs).forEach(([k,v])=>NXIMG.put(k,v));delete dd.imgs}P=Object.assign(SAMPLE(),dd);P.scenes=P.scenes.map(sc);cache.clear();sel=0;try{localStorage.setItem("nvs_project",JSON.stringify(P))}catch(e){}ui()};
 $("#vsCl").onclick=()=>{if(SV.state==="conflict"){if(!confirm("فيه نسخة أحدث على السيرفر. هتتحفظ شغلك الحالي كمشروع جديد (من غير ما تستبدلي النسخة التانية). تكمّلي؟"))return;SV={}}push()};
 $("#vsLs").onclick=async()=>{try{const r=await fetch("/api/projects?kind=video",{headers:sH()}),j=await r.json();if(!r.ok)throw new Error(j.error);
  L(j.projects.length?"<h3>مشاريع الفيديو على السيرفر</h3>"+j.projects.map(p=>`<div class="sc"><span style="flex:1">${esc(p.name)} · نسخة ${p.rev} · ${new Date(p.updatedAt).toLocaleString("ar-EG")}</span><button data-op="${p.id}">فتح</button><button class="s" data-rm="${p.id}">حذف</button></div>`).join(""):"<div class=\"st\">مفيش مشاريع محفوظة على السيرفر لسه.</div>");
  $("#vsSrvL").onclick=async e=>{const o=e.target.dataset.op,d=e.target.dataset.rm;try{
   if(o){if(dirty&&SV.id&&!confirm("فيه تعديلات ما اتحفظتش على السيرفر. فتح مشروع تاني هيستبدلها في المحرر. تكمّلي؟"))return;const r2=await fetch("/api/projects/"+o,{headers:sH()}),p=await r2.json();if(!r2.ok)throw new Error(p.error);SV={id:p.id,rev:p.rev};sSv();dirty=0;load(p);status("اتفتح: "+p.name)}
   if(d&&confirm("حذف المشروع من السيرفر نهائيًا (النسخ القديمة كمان)؟")){const r2=await fetch("/api/projects/"+d,{method:"DELETE",headers:sH()});if(!r2.ok)throw new Error((await r2.json()).error);if(SV.id===d){SV={};sSv()}$("#vsLs").click();chip()}}catch(x){status(x.message,1)}}}catch(e){status("تعذّر الاتصال بالسيرفر: "+e.message,1)}};
 $("#vsRv").onclick=async()=>{try{const r=await fetch(`/api/projects/${SV.id}/revisions`,{headers:sH()}),j=await r.json();if(!r.ok)throw new Error(j.error);
  L(j.revisions.length?"<h3>النسخ السابقة (الاسترجاع بيحمّلها في المحرر ومبيستبدلش السيرفر إلا لما تحفظي)</h3>"+j.revisions.map(v=>`<div class="sc"><span style="flex:1">نسخة ${v.rev} · ${new Date(v.at).toLocaleString("ar-EG")}</span><button data-rv="${v.rev}">حمّلي في المحرر</button></div>`).join(""):"<div class=\"st\">مفيش نسخ سابقة لسه (بتتعمل نسخة عند كل حفظ جديد).</div>");
  $("#vsSrvL").onclick=async e=>{const v=e.target.dataset.rv;if(!v)return;try{const r2=await fetch(`/api/projects/${SV.id}/revisions/${v}`,{headers:sH()}),p=await r2.json();if(!r2.ok)throw new Error(p.error);if(!confirm("هيستبدل اللي في المحرر دلوقتي بنسخة "+v+". تكمّلي؟"))return;load(p);dirty=1;chip();status("اتحمّلت نسخة "+v+". احفظي لو عايزاها تبقى الحالية.")}catch(x){status(x.message,1)}}}catch(e){status(e.message,1)}};
 const doc=$('#vsDoc');if(doc)doc.onchange=async e=>{$('#vsTxt').value=await e.target.files[0].text()};
 const ai=$('#vsAi');if(ai)ai.onclick=async()=>{ai.disabled=true;status('بيحلل المحتوى ويقسّم المشاهد...');try{const r=await fetch('/api/ai/scenes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({content:$('#vsTxt').value,narrLang:P.narrLang,subLang:P.subLang})}),j=await r.json();if(!r.ok)throw new Error(j.error);
  P.scenes=j.scenes.map(sc);P.name=j.name||P.name;cache.clear();sel=0;save();ui();status(`اتولّد ${P.scenes.length} مشاهد (~${total().toFixed(0)}ث). راجعي كل مشهد وعدّليه قبل التصدير.`)}catch(e){status('فشل: '+e.message,1);ai.disabled=false}};
 const pr=$('#vsPres');if(pr)pr.onchange=e=>{P.presenter=e.target.checked;save();paint(ET())};
 const av=$('#vsAv');if(av)av.onclick=async()=>{try{const r=await fetch('/api/avatar/jobs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({scenes:P.scenes.map(x=>({narr:nText(x)})),voice:P.voice})}),j=await r.json();if(!r.ok)throw new Error(j.error);status('Job: '+JSON.stringify(j))}catch(e){status(e.message,1)}}}
// ---------- M2: formats / layers / text control / brand / history ----------
const css2=document.createElement('style');css2.textContent=`#vs .lyrow{display:grid;grid-template-columns:78px 1fr 46px;gap:6px;align-items:center;margin-top:4px}#vs .lyrow label{margin:0}#vs .lyrow output{font-size:11px;color:#94a3b8;direction:ltr;text-align:end}#vs input[type=range]{padding:0;height:20px}
#vs .lyl{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#vs .lyl button{background:#27344d;padding:5px 10px}#vs .lyl button.on{background:#39E1C7;color:#0f172a}#vs .hint{font-size:11px;color:#94a3b8;line-height:1.6;margin:4px 0}#vs canvas{touch-action:none}`;document.head.append(css2);
const ET=()=>{const o=tl()[sel];return o?o.a+Math.min(o.d-.05,4):0};
const VS=()=>window._vsSel,SELV=o=>{window._vsSel=o?{...o,scene:P.scenes[sel]}:null};
const oo=(m,v)=>Object.entries(m).map(([k,l])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${l}</option>`).join('');
const sldV=(k,l,min,max,st,v,u='')=>`<div class="lyrow"><label>${l}</label><input type="range" data-lk="${k}" min="${min}" max="${max}" step="${st}" value="${v}"><output>${v}${u}</output></div>`;
const TEL={title:'العنوان',kicker:'العنوان الصغير',body:'محتوى المشهد (النقاط/الكود/المخطط)',sub:'الترجمة (subtitle)'};
function layersUI(s){const L=s.layers||[],sv=VS(),l=sv&&sv.k==='l'?L.find(z=>z.id===sv.id):null;
  return `<h3>🖼️ الصور والعناصر</h3><div class="hint">اسحبي أي صورة أو نص في المعاينة، وكبّريها من الدايرة الخضرا. Alt بيلغي الالتصاق بالنص. تقدري تلزقي صورة (Ctrl+V) أو تسحبيها على المعاينة.</div>
  <div class="row"><button class="s" id="vlAddImg">+ أضيفي صور</button><button class="s" id="vlAddTxt">+ نص حر</button></div><input type="file" id="vlFile" accept="image/*" multiple hidden>
  <div class="lyl" id="vlList">${L.map((z,i)=>`<button data-vsel="${z.id}" class="${l&&l.id===z.id?'on':''}">${z.t==='img'?'🖼':'T'} ${i+1}</button>`).join('')||'<span class="hint">لسه مفيش طبقات في المشهد ده.</span>'}</div>
  <div id="vlEd">${!l?'':(l.t==='txt'?`<label>النص</label><textarea data-lk="text">${esc(l.text||'')}</textarea>${sldV('fs','حجم الخط',16,300,2,l.fs,'')}${sldV('w','عرض الصندوق',10,100,1,l.w,'%')}
   <div class="row"><div style="flex:1"><label>اللون</label><select data-lk="col">${oo({tx:'لون النص',ac:'التمييز',w:'أبيض',k:'غامق'},l.col)}</select></div><div style="flex:1"><label>الخلفية</label><select data-lk="bg">${oo({none:'بدون',pill:'كبسولة',card:'كارت'},l.bg)}</select></div></div>
   <div class="row"><div style="flex:1"><label>السُمك</label><select data-lk="wt">${oo({400:'عادي',700:'عريض',900:'أعرض'},l.wt)}</select></div><div style="flex:1"><label>محاذاة</label><select data-lk="al">${oo({right:'يمين',center:'وسط',left:'شمال'},l.al)}</select></div></div>`
   :`${sldV('w','الحجم',3,200,1,l.w,'%')}${sldV('rad','استدارة',0,50,1,+l.rad||0,'%')}<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" style="width:auto" data-lk="bd"${l.bd?' checked':''}> إطار ملوّن</label>`)
   +sldV('x','أفقي',-20,120,.5,l.x,'%')+sldV('y','رأسي',-20,120,.5,l.y,'%')+sldV('rot','دوران',-180,180,1,+l.rot||0,'°')+sldV('op','الشفافية',5,100,1,+l.op||100,'%')
   +`<div class="row"><div style="flex:1"><label>تظهر من ثانية</label><input type="number" min="0" max="120" step=".5" data-lk="t0" value="${+l.t0||0}"></div><div style="flex:1"><label>تختفي عند (0 = للآخر)</label><input type="number" min="0" max="120" step=".5" data-lk="t1" value="${+l.t1||0}"></div></div>
   <div class="row"><div style="flex:1"><label>مكانها</label><select data-lk="z">${oo({f:'قدّام الكلام',b:'ورا الكلام'},l.z||'f')}</select></div></div>
   <div class="row"><button class="s" data-va="up">⬆ قدّم</button><button class="s" data-va="dn">⬇ أخّر</button><button class="s" data-va="dup">تكرار</button><button class="s" data-va="del" style="color:#f87171">حذف</button></div>`}</div>`}
function textUI(s){const sv=VS(),key=sv&&sv.k==='e'?sv.key:(window._vtKey||'title'),v=(s.tx||{})[key]||{};
  return `<h3>🔠 مكان وحجم الكلام</h3><div class="hint">اسحبي النص في المعاينة (المربع البنفسجي المنقّط) أو استخدمي السلايدرز.</div>
  <select id="vtEl">${oo(TEL,key)}</select>${sldV('x','أفقي',-900,900,2,+v.x||0,'')}${sldV('y','رأسي',-900,900,2,+v.y||0,'')}${sldV('s','الحجم',40,250,5,+v.s||100,'%')}
  <button class="s" id="vtReset" style="margin-top:6px">رجّعي العنصر ده لمكانه</button>`}
function brandUI(){const f=Object.fromEntries(Object.entries(FONTS).map(([k,v])=>[k,v.n])),bg={glow:'توهج',solid:'سادة',grad:'تدرج',img:'صورة بتغميق',dots:'نقش نقط',grid:'نقش شبكة'};
  return `<h3>🎨 الهوية (مشتركة مع Post Studio)</h3>
  <div class="row"><div style="flex:1"><label>الخلفية</label><select data-pk="theme">${oo({dark:'غامقة',light:'فاتحة'},P.theme)}</select></div><div style="flex:1"><label>لون التمييز</label><select data-pk="accent">${oo({brand:'ألوان الهوية',cyan:'سماوي',violet:'بنفسجي',green:'أخضر',amber:'كهرماني',rose:'وردي'},P.accent)}</select></div></div>
  <div class="row"><div style="flex:1"><label>الخط</label><select data-kk="font">${oo(f,KIT.font)}</select></div><div style="flex:1"><label>شكل الخلفية</label><select data-kk="bgm">${oo(bg,KIT.bgm)}</select></div></div>
  <div class="row"><div style="flex:1"><label>اللوجو والشارة</label><select data-pk="showBrand">${oo({1:'ظاهر',0:'مخفي'},P.showBrand)}</select></div><div style="flex:1"><label>لوجو الشريك</label><select data-pk="partner">${oo({0:'بدون',1:'إظهار'},P.partner)}</select></div></div>
  <div class="row"><div style="flex:1"><label>حرف N في الخلفية</label><select data-pk="nmark">${oo({0:'بدون',1:'خفيف',2:'واضح'},P.nmark)}</select></div><div style="flex:1"><label>روابط السوشيال</label><select data-pk="soc">${oo({0:'مخفية',1:'تظهر'},P.soc)}</select></div></div>
  <div class="row"><div style="flex:1"><label>شارة (Badge)</label><input data-pk="badge" value="${esc(P.badge||'')}"></div><div style="flex:1"><label>الحساب (فاضي = بدون)</label><input data-pk="handle" dir="ltr" value="${esc(P.handle||'')}"></div></div>
  <div class="row"><div style="flex:1"><label>رقم المشهد 01 / 05</label><select data-pk="counter">${oo({1:'ظاهر',0:'مخفي'},P.counter)}</select></div><div style="flex:1"><label>المنطقة الآمنة في المعاينة</label><select data-pk="safeView">${oo({1:'إظهار',0:'إخفاء'},P.safeView)}</select></div></div>
  <div class="hint">الألوان واللوجو وحسابات السوشيال وصورة الخلفية بتتاخد من "لوحة الهوية" في Post Studio. الخط وشكل الخلفية هنا بيغيّروا نفس الهوية.</div>`}
// ---- history (undo/redo)
let HS=[JSON.stringify(P)],hi=0,hLast=0;
const hpush=()=>{const s=JSON.stringify(P);if(HS[hi]===s)return;const now=Date.now();if(now-hLast<700&&hi>0&&hi===HS.length-1)HS[hi]=s;else{HS=HS.slice(0,hi+1);HS.push(s);if(HS.length>80)HS.shift();hi=HS.length-1}hLast=now};
const hgo=d=>{const j=hi+d;if(j<0||j>=HS.length)return;hi=j;P=JSON.parse(HS[hi]);P.scenes=P.scenes.map(sc);cache.clear();sel=Math.min(sel,P.scenes.length-1);SELV(null);try{localStorage.setItem('nvs_project',JSON.stringify(P))}catch(e){}dirty=1;ui()};
addEventListener('keydown',e=>{if(!root.classList.contains('on'))return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();hgo(e.shiftKey?1:-1)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();hgo(1)}
  else if(/^Arrow/.test(e.key)||e.key==='Delete'){const sv=VS(),s=P.scenes[sel],l=sv&&sv.k==='l'&&(s.layers||[]).find(z=>z.id===sv.id);if(!l)return;e.preventDefault();
    if(e.key==='Delete'){s.layers=s.layers.filter(z=>z!==l);SELV(null);save();ui();return}const st=e.shiftKey?5:.5;l.x+=({ArrowLeft:-st,ArrowRight:st})[e.key]||0;l.y+=({ArrowUp:-st,ArrowDown:st})[e.key]||0;save();paint(ET());ui()}});
// ---- إضافة صور
const uid=()=>Math.random().toString(36).slice(2,8);
async function addFilesV(files){const s=P.scenes[sel];s.layers=s.layers||[];let last=null;
  for(const f of files){if(!/^image\//.test(f.type))continue;try{const m=await NXIMG.addFile(f);last={id:'l'+uid(),t:'img',iid:m.iid,ar:m.ar,x:50+(s.layers.length%4)*3,y:50+(s.layers.length%4)*3,w:m.ar>1.6?60:m.ar<.7?32:42,rot:0,op:100,rad:0,bd:0,z:'f',t0:0,t1:0};s.layers.push(last)}catch(e){status('تعذّر قراءة الصورة '+f.name,1)}}
  if(last){SELV({k:'l',id:last.id});save();ui()}}
const readSceneL=()=>{const s=P.scenes[sel],sv=VS();return{s,l:sv&&sv.k==='l'?(s.layers||[]).find(z=>z.id===sv.id):null}};
function bind2(s){const R=$('#vs'),c=cv();
  R.querySelectorAll('[data-pk]').forEach(i=>i.oninput=i.onchange=()=>{const k=i.dataset.pk;P[k]=['showBrand','counter','safeView'].includes(k)?+i.value:i.value;save();paint(ET())});
  R.querySelectorAll('[data-kk]').forEach(i=>i.onchange=()=>{KIT[i.dataset.kk]=i.value;putKit();loadFont(KIT.font).then(()=>repaint());paint(ET())});
  $('#vsUn').onclick=()=>hgo(-1);$('#vsRd').onclick=()=>hgo(1);
  $('#vlAddImg').onclick=()=>$('#vlFile').click();$('#vlFile').onchange=e=>{const f=[...e.target.files];e.target.value='';addFilesV(f)};
  $('#vlAddTxt').onclick=()=>{s.layers=s.layers||[];const l={id:'l'+uid(),t:'txt',text:'نص جديد',x:50,y:50+(s.layers.length%5)*5,w:70,fs:64,wt:800,al:'center',col:'tx',bg:'none',rot:0,op:100,z:'f',t0:0,t1:0};s.layers.push(l);SELV({k:'l',id:l.id});save();ui()};
  $('#vlList').onclick=e=>{const id=e.target.closest('[data-vsel]')?.dataset.vsel;if(!id)return;SELV({k:'l',id});ui()};
  const ed=$('#vlEd');
  ed.oninput=ed.onchange=e=>{const i=e.target,k=i.dataset.lk;if(!k)return;const{l}=readSceneL();if(!l)return;
    l[k]=i.type==='checkbox'?(i.checked?1:0):i.type==='range'||i.type==='number'?+i.value:i.value;if(i.type==='range'&&i.nextElementSibling)i.nextElementSibling.textContent=i.value+i.nextElementSibling.textContent.replace(/^-?[\d.]+/,'');save();paint(ET())};
  ed.onclick=e=>{const a=e.target.closest('[data-va]')?.dataset.va;if(!a)return;const{l}=readSceneL();if(!l)return;const L=s.layers,i=L.indexOf(l);
    if(a==='del'){s.layers=L.filter(z=>z!==l);SELV(null)}else if(a==='dup'){const d={...l,id:'l'+uid(),x:l.x+4,y:l.y+4};L.push(d);SELV({k:'l',id:d.id})}else{const j=i+(a==='up'?1:-1);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]]}
    save();ui()};
  // مكان وحجم الكلام
  const key=()=>$('#vtEl').value,tset=p=>{s.tx=s.tx||{};s.tx[key()]=Object.assign({x:0,y:0,s:100},s.tx[key()],p);window._vtKey=key();SELV({k:'e',key:key()});save();paint(ET())};
  $('#vtEl').onchange=()=>{window._vtKey=key();SELV({k:'e',key:key()});ui()};
  R.querySelectorAll('#vs .lyrow input[data-lk]').forEach(()=>{});
  const tx=$('#vtEl').parentElement;
  [...tx.querySelectorAll('input[data-lk]')].forEach(i=>i.oninput=()=>{tset({[i.dataset.lk]:+i.value});i.nextElementSibling.textContent=i.value+(i.dataset.lk==='s'?'%':'')});
  $('#vtReset').onclick=()=>{if(s.tx)delete s.tx[key()];save();ui()};
  // لزق وسحب وإفلات
  c.ondragover=e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()};c.ondrop=e=>{const f=[...(e.dataTransfer?.files||[])].filter(x=>/^image\//.test(x.type));if(f.length){e.preventDefault();addFilesV(f)}};
  // سحب على الكانفس
  c.onpointerdown=e=>{if(play)return;const r=c.getBoundingClientRect(),k=c.width/r.width,px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k,u=UU(c.width,c.height),bx=c._bx;if(!bx)return;
    const loc=(g)=>{const dx=px-g.cx,dy=py-g.cy,co=Math.cos(-g.rot),si=Math.sin(-g.rot);return[dx*co-dy*si,dx*si+dy*co]};
    let hit=null;const sv=VS();
    if(sv&&sv.k==='l'&&bx.layers[sv.id]){const g=bx.layers[sv.id],[lx,ly]=loc(g);if(Math.hypot(lx-g.w/2,ly-g.h/2)<34*u)hit={k:'l',id:sv.id,mode:'size'}}
    if(!hit)for(const l of [...(s.layers||[])].reverse()){const g=bx.layers[l.id];if(!g)continue;const[lx,ly]=loc(g);if(Math.abs(lx)<=g.w/2&&Math.abs(ly)<=g.h/2){hit={k:'l',id:l.id,mode:'move'};break}}
    if(!hit)for(const key of['sub','kicker','title','body']){const b=bx.els[key];if(b&&px>=b.x0&&px<=b.x1&&py>=b.y0&&py<=b.y1){hit={k:'e',key,mode:'move'};break}}
    if(!hit){if(sv){SELV(null);ui()}return}
    e.preventDefault();c.setPointerCapture(e.pointerId);SELV(hit.k==='l'?{k:'l',id:hit.id}:{k:'e',key:hit.key});
    const l=hit.k==='l'?s.layers.find(z=>z.id===hit.id):null,g=l&&bx.layers[l.id],v=hit.k==='e'?((s.tx||{})[hit.key]||{x:0,y:0,s:100}):null;
    const st={px,py,ox:l?l.x:+v.x||0,oy:l?l.y:+v.y||0,ow:l?l.w:0,ofs:l?l.fs:0,d0:g?Math.hypot(px-g.cx,py-g.cy):1,moved:0};paint(ET());
    c.onpointermove=ev=>{const nx=(ev.clientX-r.left)*k,ny=(ev.clientY-r.top)*k,dx=nx-st.px,dy=ny-st.py;if(Math.abs(dx)+Math.abs(dy)>3)st.moved=1;if(!st.moved)return;
      if(l){if(hit.mode==='move'){let X=st.ox+dx/c.width*100,Y=st.oy+dy/c.height*100;if(!ev.altKey){if(Math.abs(X-50)<1.6)X=50;if(Math.abs(Y-50)<1.6)Y=50}l.x=+Math.min(120,Math.max(-20,X)).toFixed(2);l.y=+Math.min(120,Math.max(-20,Y)).toFixed(2)}
        else{const rt=Math.hypot(nx-g.cx,ny-g.cy)/st.d0;l.w=+Math.min(200,Math.max(3,st.ow*rt)).toFixed(2);if(l.t==='txt'&&st.ofs)l.fs=Math.round(Math.min(400,Math.max(10,st.ofs*rt)))}}
      else{s.tx=s.tx||{};s.tx[hit.key]=Object.assign({x:0,y:0,s:100},s.tx[hit.key],{x:Math.round(st.ox+dx/u),y:Math.round(st.oy+dy/u)})}
      paint(ET())};
    c.onpointerup=()=>{c.onpointermove=c.onpointerup=null;if(st.moved){save();ui()}else ui()}};
}
document.addEventListener('paste',e=>{if(!root.classList.contains('on'))return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;const f=[...(e.clipboardData?.files||[])].filter(x=>/^image\//.test(x.type));if(f.length){e.preventDefault();addFilesV(f)}});
const srvData=()=>{const d={...P,imgs:NXIMG.used(lyIids())};if(JSON.stringify(d).length<5.2e6)return d;try{status('الصور كبيرة على السيرفر: اتحفظ المشروع من غير الصور. استخدمي 💾 حفظ JSON للنسخة الكاملة.',1)}catch(e){}return P};
repaint=()=>{if(!play&&cv())paint(ET())};
fetch('/api/config').then(r=>r.json()).then(c=>{cfg=c}).catch(()=>{cfg={};});
window.speechSynthesis?.getVoices();
})();
