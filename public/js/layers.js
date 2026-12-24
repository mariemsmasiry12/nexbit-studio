// NexBit Studio — M2: طبقات الصور والنصوص الحرة + تحكم في مكان وحجم الكلام (Post Studio)
// - slide.ly  = JSON string لمصفوفة الطبقات (string عشان أي نسخ سطحي للسلايد يفضل آمن)
// - slide.tx  = JSON string لإزاحة/حجم عناصر القالب {title:{x,y,s,a}, ...}
// - الصور نفسها بتتخزن في IndexedDB (مش في localStorage) وبتتشارك مع Video Studio عن طريق window.NXIMG
(()=>{
'use strict';
const $=id=>document.getElementById(id),uid=()=>Math.random().toString(36).slice(2,8);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(+v)?+v:d;

/* ================= مخزن الصور المشترك (IndexedDB) ================= */
const IM={},IMG={};let db=null;
const idb=(mode,fn)=>new Promise(res=>{if(!db)return res(null);try{const t=db.transaction('i',mode),r=fn(t.objectStore('i'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>res(null)}catch(e){res(null)}});
const ready=(async()=>{
  try{db=await new Promise(res=>{const r=indexedDB.open('nexus-studio-imgs',1);r.onupgradeneeded=()=>r.result.createObjectStore('i');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)})}catch(e){db=null}
  if(db){await new Promise(res=>{try{const t=db.transaction('i'),s=t.objectStore('i'),q=s.openCursor();q.onsuccess=()=>{const c=q.result;if(c){IM[c.key]=c.value;c.continue()}};t.oncomplete=res;t.onerror=res}catch(e){res()}})}
})();
const readFile=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
// بيصغّر الصورة (أقصى 1600px) ويحافظ على الشفافية للـ PNG/WebP/SVG
async function addFile(f){
  const raw=await readFile(f),im=await loadImg(raw),keep=/png|webp|svg|gif/.test(f.type),
    s=Math.min(1,1600/Math.max(im.naturalWidth||1,im.naturalHeight||1)),w=Math.max(1,Math.round((im.naturalWidth||800)*s)),h=Math.max(1,Math.round((im.naturalHeight||800)*s));
  let src=raw;
  if(!/svg/.test(f.type)){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);src=c.toDataURL(keep?'image/png':'image/jpeg',.86)}
  const iid='i'+uid()+uid();IM[iid]=src;idb('readwrite',s=>s.put(src,iid));
  return{iid,ar:+(w/h).toFixed(4)}
}
function putRaw(iid,src){IM[iid]=src;idb('readwrite',s=>s.put(src,iid))}
// صورة محمّلة جاهزة للرسم على canvas (للفيديو)
function imgEl(iid){if(!IM[iid])return null;let e=IMG[iid];if(!e){e=IMG[iid]=new Image();e.src=IM[iid]}return e.complete&&e.naturalWidth?e:null}
window.NXIMG={ready,addFile,src:iid=>IM[iid]||'',has:iid=>!!IM[iid],put:putRaw,img:imgEl,all:()=>IM,
  used(iids){const o={};iids.forEach(k=>{if(IM[k])o[k]=IM[k]});return o}};

/* ================= موديل الطبقات ================= */
const getL=sl=>{try{const a=JSON.parse(sl.ly||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
const getT=sl=>{try{const o=JSON.parse(sl.tx||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const setL=(sl,a)=>{sl.ly=JSON.stringify(a)},setT=(sl,o)=>{sl.tx=JSON.stringify(o)};
const ELS={all:['كل الكلام (مجموعة واحدة)','.mid'],kicker:['العنوان الصغير','.kicker'],title:['العنوان','.title'],body:['النص','.body'],code:['الكود','.code']};
const COL={tx:'var(--tx)',ac:'var(--ac)',w:'#ffffff',k:'#0f172a'};
let SEL=null; // {k:'l',id} | {k:'e',key}
const curSl=()=>slides[cur];
const selLayer=()=>{if(!SEL||SEL.k!=='l')return null;return getL(curSl()).find(o=>o.id===SEL.id)||null};

/* ================= الرسم داخل البوست (بيشتغل في المعاينة والتصدير) ================= */
function apply(p,sl){
  p.querySelectorAll(':scope>.lyr').forEach(e=>e.remove());
  const exp=!(p.parentElement&&p.parentElement.id==='wrap'),L=getL(sl);
  L.forEach((o,idx)=>{
    const d=document.createElement('div');d.className='lyr'+(o.t==='txt'?' lyt':'');d.dataset.id=o.id;
    let st=`position:absolute;left:${o.x}%;top:${o.y}%;width:${o.w}%;opacity:${num(o.op,100)/100};transform:translate(-50%,-50%) rotate(${num(o.rot,0)}deg);z-index:${o.z==='b'?0:2+idx};pointer-events:none;`;
    if(o.t==='img'){
      st+=`aspect-ratio:${o.ar||1};border-radius:${num(o.rad,0)}%;overflow:hidden;`+(o.bd?'border:4px solid var(--ac);':'');
      const src=IM[o.iid];
      d.innerHTML=src?`<img src="${src}" alt="" style="width:100%;height:100%;display:block;object-fit:fill">`:(exp?'':'<div class="lymiss">الصورة مش موجودة على الجهاز ده</div>');
      if(!src&&exp)return;
    }else{
      const bgm=o.bg==='pill'?'background:var(--ac);color:#0f172a;padding:.28em .9em;border-radius:999px;':o.bg==='card'?'background:var(--cardbg,rgba(30,41,59,.72));border:1px solid var(--bd);padding:.5em .8em;border-radius:calc(24px*var(--rad,1));':'';
      st+=`font-size:${num(o.fs,48)}px;font-weight:${o.wt||700};text-align:${o.al||'center'};line-height:1.45;color:${COL[o.col]||o.col||'var(--tx)'};${bgm}`;
      d.innerHTML=hl(o.text||'');
    }
    d.style.cssText=st;p.appendChild(d)
  });
  // إزاحة/حجم/محاذاة عناصر القالب نفسها
  const T=getT(sl),kt=kitOf(sl);
  Object.keys(ELS).forEach(k=>{const v=T[k];if(!v)return;const x=num(v.x,0),y=num(v.y,0),s=num(v.s,100)/100;
    p.querySelectorAll(ELS[k][1]).forEach(el=>{
      if(x||y)el.style.transform=`translate(${x}px,${y}px)`;
      if(k==='title')el.style.setProperty('--ts',((+sl.tscale||100)/100*s).toFixed(3));
      if(k==='body')el.style.setProperty('--bs',(((+kt.fs||100)/100)*s).toFixed(3));
      if(k==='kicker')el.style.setProperty('--ks',s);
      if(k==='code')el.style.setProperty('--cs',s);
      if(v.a&&k!=='all')el.style.textAlign=v.a;
    })})
}
const _draw=window.draw;
window.draw=function(p,sl,i,n){_draw(p,sl,i,n);try{apply(p,sl)}catch(e){console.error('layers',e)}};
const _render=window.render;
window.render=function(){_render();try{after()}catch(e){console.error('layers.after',e)}};

/* ================= الأوفرلاي (مربعات السحب والتحجيم) ================= */
let drag=null;
function scaleK(){const w=$('wrap').getBoundingClientRect().width,p=$('post').offsetWidth;return w/p||1}
function ov(){let o=$('lov');if(!o){o=document.createElement('div');o.id='lov';$('wrap').appendChild(o)}return o}
function buildOverlay(){
  const p=$('post'),o=ov(),sl=curSl(),k=scaleK(),pr=p.getBoundingClientRect();
  o.style.cssText=`position:absolute;left:0;top:0;width:${p.offsetWidth}px;height:${p.offsetHeight}px;pointer-events:none;z-index:60`;
  let h='';
  // عناصر القالب (قابلة للسحب)
  Object.keys(ELS).forEach(key=>{if(key==='all')return;const el=p.querySelector(ELS[key][1]);if(!el)return;const r=el.getBoundingClientRect();
    h+=`<div class="lbx el${SEL&&SEL.k==='e'&&SEL.key===key?' on':''}" data-el="${key}" style="left:${(r.left-pr.left)/k}px;top:${(r.top-pr.top)/k}px;width:${r.width/k}px;height:${r.height/k}px"></div>`});
  // الطبقات
  getL(sl).forEach(l=>{const el=p.querySelector(`.lyr[data-id="${l.id}"]`);if(!el)return;const on=SEL&&SEL.k==='l'&&SEL.id===l.id;
    h+=`<div class="lbx${on?' on':''}" data-id="${l.id}" style="left:${l.x}%;top:${l.y}%;width:${el.offsetWidth}px;height:${el.offsetHeight}px;transform:translate(-50%,-50%) rotate(${num(l.rot,0)}deg)">${on?'<i class="lh" data-h="1"></i>':''}</div>`});
  h+='<div class="lgx" id="lgx" style="display:none"></div><div class="lgy" id="lgy" style="display:none"></div>';
  o.innerHTML=h
}
function guides(x,y){const gx=$('lgx'),gy=$('lgy');if(gx){gx.style.display=x?'block':'none'}if(gy){gy.style.display=y?'block':'none'}}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('#lov .lbx');if(!b){return}
  e.preventDefault();const sl=curSl(),k=scaleK(),p=$('post'),pr=p.getBoundingClientRect(),W=p.offsetWidth,H=p.offsetHeight;
  if(b.dataset.el){SEL={k:'e',key:b.dataset.el};const T=getT(sl),v=T[SEL.key]||{};
    drag={type:'el',key:SEL.key,sx:e.clientX,sy:e.clientY,ox:num(v.x,0),oy:num(v.y,0),moved:0};}
  else{const id=b.dataset.id;SEL={k:'l',id};const l=getL(sl).find(z=>z.id===id);if(!l)return;
    const cx=pr.left+(l.x/100)*W*k,cy=pr.top+(l.y/100)*H*k;
    drag={type:e.target.dataset.h?'size':'move',id,sx:e.clientX,sy:e.clientY,ox:l.x,oy:l.y,ow:l.w,ofs:l.fs,d0:Math.hypot(e.clientX-cx,e.clientY-cy)||1,cx,cy,moved:0}}
  try{b.setPointerCapture(e.pointerId)}catch(_){}
  buildOverlay();panel(true)
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;const sl=curSl(),k=scaleK(),p=$('post'),W=p.offsetWidth,H=p.offsetHeight,dx=(e.clientX-drag.sx)/k,dy=(e.clientY-drag.sy)/k;
  if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=1;if(!drag.moved)return;
  if(drag.type==='el'){const T=getT(sl);T[drag.key]=Object.assign({x:0,y:0,s:100},T[drag.key],{x:Math.round(drag.ox+dx),y:Math.round(drag.oy+dy)});setT(sl,T);
    const el=p.querySelector(ELS[drag.key][1]),bx=$('lov').querySelector(`[data-el="${drag.key}"]`);
    if(el)el.style.transform=`translate(${T[drag.key].x}px,${T[drag.key].y}px)`;if(bx)bx.style.transform=`translate(${T[drag.key].x-drag.ox}px,${T[drag.key].y-drag.oy}px)`;return}
  const L=getL(sl),l=L.find(z=>z.id===drag.id);if(!l)return;
  if(drag.type==='move'){let nx=drag.ox+dx/W*100,ny=drag.oy+dy/H*100,gx=0,gy=0;
    if(!e.altKey){if(Math.abs(nx-50)<1.6){nx=50;gx=1}if(Math.abs(ny-50)<1.6){ny=50;gy=1}}
    l.x=+clamp(nx,-20,120).toFixed(2);l.y=+clamp(ny,-20,120).toFixed(2);guides(gx,gy)}
  else{const d=Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy),r=d/drag.d0;l.w=+clamp(drag.ow*r,3,200).toFixed(2);if(l.t==='txt'&&drag.ofs)l.fs=Math.round(clamp(drag.ofs*r,10,400))}
  setL(sl,L);
  const el=p.querySelector(`.lyr[data-id="${l.id}"]`),bx=$('lov').querySelector(`.lbx[data-id="${l.id}"]`);
  [el,bx].forEach(n=>{if(!n)return;n.style.left=l.x+'%';n.style.top=l.y+'%'});
  if(el){el.style.width=l.w+'%';if(l.t==='txt')el.style.fontSize=l.fs+'px'}
  if(bx&&el){bx.style.width=el.offsetWidth+'px';bx.style.height=el.offsetHeight+'px'}
});
document.addEventListener('pointerup',()=>{if(!drag)return;const m=drag.moved;drag=null;guides(0,0);if(m){window.render()}else{buildOverlay();panel(true)}});
// دوس برّه أي عنصر = إلغاء التحديد
document.addEventListener('pointerdown',e=>{if(!SEL)return;if(e.target.closest&&(e.target.closest('#lov')||e.target.closest('#lyBox')||e.target.closest('#txBox')))return;
  if(e.target.closest&&e.target.closest('main')){SEL=null;buildOverlay();panel(true)}},true);
document.addEventListener('keydown',e=>{
  const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;
  const l=selLayer();if(!l)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delLayer();return}
  const st=e.shiftKey?5:.5,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(mv){e.preventDefault();const sl=curSl(),L=getL(sl),z=L.find(q=>q.id===l.id);z.x=+(z.x+mv[0]).toFixed(2);z.y=+(z.y+mv[1]).toFixed(2);setL(sl,L);window.render()}
});

/* ================= إضافة / حذف / ترتيب ================= */
function newImgLayer(m,i){const n=getL(curSl()).length;return{id:'l'+uid(),t:'img',iid:m.iid,ar:m.ar,x:50+(n%4)*3,y:58+(n%4)*3,w:m.ar>1.6?62:m.ar<.7?34:46,rot:0,op:100,rad:0,sh:0,bd:0,z:'f'}}
async function addFiles(files){
  const sl=curSl(),L=getL(sl);let last=null;
  for(const f of files){if(!/^image\//.test(f.type))continue;try{const m=await addFile(f),o=newImgLayer(m);o.x+=L.length%4*3;L.push(o);last=o}catch(e){alert('تعذّر قراءة الصورة: '+f.name)}}
  if(last){setL(sl,L);SEL={k:'l',id:last.id};window.render()}
}
function addText(){const sl=curSl(),L=getL(sl),o={id:'l'+uid(),t:'txt',text:'نص جديد',x:50,y:50+(L.length%5)*5,w:70,fs:56,wt:800,al:'center',col:'tx',bg:'none',rot:0,op:100,z:'f'};L.push(o);setL(sl,L);SEL={k:'l',id:o.id};window.render()}
function delLayer(){const l=selLayer();if(!l)return;const sl=curSl();setL(sl,getL(sl).filter(z=>z.id!==l.id));SEL=null;window.render()}
function dupLayer(){const l=selLayer();if(!l)return;const sl=curSl(),L=getL(sl),c={...l,id:'l'+uid(),x:l.x+4,y:l.y+4};L.push(c);setL(sl,L);SEL={k:'l',id:c.id};window.render()}
function moveZ(d){const l=selLayer();if(!l)return;const sl=curSl(),L=getL(sl),i=L.findIndex(z=>z.id===l.id),j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];setL(sl,L);window.render()}

/* ================= اللوحة الجانبية ================= */
const css=document.createElement('style');css.textContent=`
#lov .lbx{position:absolute;pointer-events:auto;cursor:move;border:2px dashed transparent;touch-action:none}
#lov .lbx:hover{border-color:rgba(57,225,199,.55)}#lov .lbx.on{z-index:9;border:3px solid #39E1C7;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
#lov .lbx.el{cursor:grab;border-radius:8px}#lov .lbx.el.on{border-style:dashed;border-color:#a78bfa}
#lov .lh{position:absolute;right:-16px;bottom:-16px;width:32px;height:32px;border-radius:50%;background:#39E1C7;border:4px solid #0f172a;cursor:nwse-resize}
#lov .lgx,#lov .lgy{position:absolute;background:#f472b6;pointer-events:none}#lov .lgx{left:50%;top:0;bottom:0;width:2px}#lov .lgy{top:50%;left:0;right:0;height:2px}
.lymiss{font-size:22px;color:#fca5a5;border:3px dashed #fca5a5;padding:30px;text-align:center;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.lyt em{font-style:normal;color:var(--ac)}
.kicker{font-size:calc(32px*var(--ks,1))}.wide .kicker{font-size:calc(24px*var(--ks,1))}.t-thumb .kicker{font-size:calc(34px*var(--ks,1))}
.code{font-size:calc(32px*var(--cs,1))}.wide .code{font-size:calc(22px*var(--cs,1))}
#lyList{display:flex;flex-wrap:wrap;gap:6px}#lyList button{padding:5px 10px;font-size:13px;background:var(--bg2);border:1px solid var(--bd)}#lyList button.on{background:linear-gradient(135deg,#6346F8,#4a34d6)}
.lyrow{display:grid;grid-template-columns:86px 1fr 46px;gap:8px;align-items:center;margin-top:6px}.lyrow label{margin:0}.lyrow output{font-size:12px;color:var(--mu);direction:ltr;text-align:end}
.lyrow input[type=range]{padding:0;height:22px}.lyhint{font-size:12px;color:var(--mu);line-height:1.6}`;
document.head.append(css);

const anchor=[...document.querySelectorAll('aside h2')].find(h=>h.textContent.includes('لوحة الهوية'));
function sect(id,title,html){const h=document.createElement('h2');h.textContent=title;const d=document.createElement('div');d.id=id;d.innerHTML=html;anchor.before(h,d)}
sect('lyBox','🖼️ الصور والعناصر',`
<div class="lyhint">كل صورة طبقة مستقلة: اسحبيها بالماوس في المعاينة، وكبّريها من الدايرة الخضرا، وAlt بيلغي الالتصاق بالنص. الأسهم بتحرّك الطبقة المحددة (Shift = أسرع) وDelete بيحذفها. تقدري كمان تلزقي صورة (Ctrl+V) أو تسحبيها على المعاينة.</div>
<div class="row"><button class="sec" id="lyAddImg">+ أضيفي صور</button><button class="sec" id="lyAddTxt">+ نص حر</button></div>
<input type="file" id="lyFile" accept="image/*" multiple hidden>
<div id="lyList"></div><div id="lyEd"></div>`);
sect('txBox','🔠 مكان وحجم الكلام',`
<div class="lyhint">اختاري عنصر وحرّكيه بالسحب في المعاينة (المربع المنقّط البنفسجي) أو بالسلايدرز هنا.</div>
<select id="txEl">${Object.entries(ELS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select>
<div class="lyrow"><label>أفقي</label><input type="range" id="txX" min="-700" max="700" step="2"><output id="txXo"></output></div>
<div class="lyrow"><label>رأسي</label><input type="range" id="txY" min="-900" max="900" step="2"><output id="txYo"></output></div>
<div class="lyrow"><label>الحجم</label><input type="range" id="txS" min="40" max="250" step="5"><output id="txSo"></output></div>
<div class="lyrow"><label>محاذاة</label><select id="txA"><option value="">افتراضي</option><option value="right">يمين</option><option value="center">وسط</option><option value="left">شمال</option></select><span></span></div>
<button class="sec" id="txReset" style="margin-top:8px">رجّعي العنصر ده لمكانه</button>`);

// الحقل القديم: الصورة بقت طبقة
(()=>{const old=$('img');if(!old)return;const lb=old.parentElement.querySelector('label');if(lb)lb.textContent='صورة (بتتضاف كطبقة تتحرك وتتكبّر — وفي "رأي طالب" هي صورة الطالب)';
  old.onchange=async e=>{const f=[...e.target.files];e.target.value='';if(!f.length)return;if(curSl().tpl==='testi'){const m=await addFile(f[0]);curSl().img=IM[m.iid];window.render()}else addFiles(f)};
  const no=$('noimg');if(no)no.onclick=()=>{curSl().img='';window.render()}})();

$('lyAddImg').onclick=()=>$('lyFile').click();
$('lyFile').onchange=e=>{const f=[...e.target.files];e.target.value='';addFiles(f)};
$('lyAddTxt').onclick=addText;
// لزق وسحب وإفلات
document.addEventListener('paste',e=>{const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;const f=[...(e.clipboardData?.files||[])].filter(x=>/^image\//.test(x.type));if(f.length){e.preventDefault();addFiles(f)}});
const mainEl=document.querySelector('main');
mainEl.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()});
mainEl.addEventListener('drop',e=>{const f=[...(e.dataTransfer?.files||[])].filter(x=>/^image\//.test(x.type));if(f.length){e.preventDefault();addFiles(f)}});

// ---- محرر الطبقة المحددة
const sld=(k,l,min,max,step,v,u='')=>`<div class="lyrow"><label>${l}</label><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}"><output>${v}${u}</output></div>`;
let sig='';
function panel(force){
  const sl=curSl(),L=getL(sl),l=selLayer(),s2=JSON.stringify([L.map(z=>z.id+z.t+(z.z||'')),SEL]);
  if(force||s2!==sig){sig=s2;
    $('lyList').innerHTML=L.map((z,i)=>`<button data-sel="${z.id}" class="${l&&l.id===z.id?'on':''}">${z.t==='img'?'🖼':'T'} ${i+1}</button>`).join('')||'<span class="lyhint">لسه مفيش طبقات. أضيفي صورة أو نص.</span>';
    const ed=$('lyEd');
    if(!l)ed.innerHTML='';
    else{
      ed.innerHTML=(l.t==='txt'?`<label style="margin-top:8px">النص (*كلمة* = بتتلوّن)</label><textarea data-k="text">${esc(l.text||'')}</textarea>
        ${sld('fs','حجم الخط',16,300,2,l.fs,'px')}${sld('w','عرض الصندوق',10,100,1,l.w,'%')}
        <div class="row" style="margin-top:6px"><div><label>اللون</label><select data-k="col"><option value="tx">لون النص</option><option value="ac">لون التمييز</option><option value="w">أبيض</option><option value="k">غامق</option></select></div><div><label>الخلفية</label><select data-k="bg"><option value="none">بدون</option><option value="pill">كبسولة</option><option value="card">كارت</option></select></div></div>
        <div class="row" style="margin-top:6px"><div><label>السُمك</label><select data-k="wt"><option value="400">عادي</option><option value="700">عريض</option><option value="900">أعرض</option></select></div><div><label>محاذاة</label><select data-k="al"><option value="right">يمين</option><option value="center">وسط</option><option value="left">شمال</option></select></div></div>`
        :`${sld('w','الحجم (العرض)',3,200,1,l.w,'%')}${sld('rad','استدارة الحواف',0,50,1,num(l.rad,0),'%')}
        <div class="row" style="margin-top:6px"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" style="width:auto" data-k="bd"> إطار ملوّن</label></div>`)
        +sld('x','أفقي',-20,120,.5,l.x,'%')+sld('y','رأسي',-20,120,.5,l.y,'%')+sld('rot','دوران',-180,180,1,num(l.rot,0),'°')+sld('op','الشفافية',5,100,1,num(l.op,100),'%')
        +`<div class="row" style="margin-top:6px"><div><label>مكانها</label><select data-k="z"><option value="f">قدّام الكلام</option><option value="b">ورا الكلام</option></select></div><div><label>ترتيب</label><div class="row"><button class="sec" data-a="up" title="قدّم">⬆</button><button class="sec" data-a="dn" title="أخّر">⬇</button></div></div></div>
        <div class="row" style="margin-top:6px"><button class="sec" data-a="dup">تكرار</button><button class="sec" data-a="del" style="color:#f87171">حذف</button></div>`}
  }
  syncVals();
}
function syncVals(){
  const l=selLayer(),ed=$('lyEd');
  if(l){ed.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k;if(document.activeElement===i)return;const v=l[k];
    if(i.type==='checkbox')i.checked=!!v;else if(v!=null||k==='z')i.value=v==null?'f':v;if(i.type==='range'&&i.nextElementSibling){const u=i.nextElementSibling.textContent.replace(/^-?[\d.]+/,'');i.nextElementSibling.textContent=i.value+u}})}
  // تحكم عناصر القالب
  const key=$('txEl').value,v=getT(curSl())[key]||{};
  const set=(id,val,u)=>{const e=$(id);if(document.activeElement!==e)e.value=val;$(id+'o').textContent=e.value+u};
  set('txX',num(v.x,0),'');set('txY',num(v.y,0),'');set('txS',num(v.s,100),'%');
  if(document.activeElement!==$('txA'))$('txA').value=v.a||'';$('txA').disabled=key==='all'||key==='code'
}
$('lyList').onclick=e=>{const id=e.target.closest('[data-sel]')?.dataset.sel;if(!id)return;SEL={k:'l',id};buildOverlay();panel(true)};
$('lyEd').addEventListener('input',e=>{const i=e.target,k=i.dataset.k;if(!k)return;const sl=curSl(),L=getL(sl),l=L.find(z=>z.id===SEL?.id);if(!l)return;
  l[k]=i.type==='checkbox'?(i.checked?1:0):(i.type==='range'?+i.value:(k==='wt'||k==='z'||k==='al'||k==='col'||k==='bg'||k==='text')?i.value:i.value);
  setL(sl,L);window.render()});
$('lyEd').addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;({del:delLayer,dup:dupLayer,up:()=>moveZ(1),dn:()=>moveZ(-1)})[a]()});
function txSet(patch){const sl=curSl(),T=getT(sl),k=$('txEl').value;T[k]=Object.assign({x:0,y:0,s:100,a:''},T[k],patch);setT(sl,T);SEL={k:'e',key:k};window.render()}
$('txEl').onchange=()=>{SEL={k:'e',key:$('txEl').value};buildOverlay();syncVals()};
$('txX').oninput=e=>txSet({x:+e.target.value});$('txY').oninput=e=>txSet({y:+e.target.value});$('txS').oninput=e=>txSet({s:+e.target.value});$('txA').onchange=e=>txSet({a:e.target.value});
$('txReset').onclick=()=>{const sl=curSl(),T=getT(sl);delete T[$('txEl').value];setT(sl,T);window.render()};

function after(){
  if(SEL&&SEL.k==='l'&&!selLayer())SEL=null;
  if(SEL&&SEL.k==='e'&&$('txEl').value!==SEL.key)$('txEl').value=SEL.key;
  buildOverlay();panel(false)
}

/* ================= نقل صور السلايدات القديمة لطبقات + النسخ الاحتياطي ================= */
async function migrate(){
  await ready;let ch=0;
  for(const sl of slides){if(!sl.img||sl.tpl==='testi'||!/^data:image/.test(sl.img))continue;
    let ar=1;try{const im=await loadImg(sl.img);ar=(im.naturalWidth||1)/(im.naturalHeight||1)}catch(e){}
    const iid='i'+uid()+uid();putRaw(iid,sl.img);const L=getL(sl),thumb=sl.tpl==='thumb';
    L.push({id:'l'+uid(),t:'img',iid,ar:+ar.toFixed(4),x:thumb?79:50,y:thumb?50:68,w:thumb?36:80,rot:0,op:100,rad:6,sh:0,bd:0,z:'f'});setL(sl,L);sl.img='';ch=1}
  window.render()
}
const usedIds=()=>{const s=new Set();const scan=a=>(a||[]).forEach(sl=>{if(sl&&sl.ly)getL(sl).forEach(l=>l.iid&&s.add(l.iid))});scan(slides);try{scan(saved);cal.forEach(r=>r.sl&&scan([r.sl]))}catch(e){}return[...s]};
// النسخة الاحتياطية بتشمل الصور
$('bk').onclick=()=>{const d=pack();d.imgs=NXIMG.used(usedIds());
  const url=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));save_('nexbit-backup-'+new Date().toISOString().slice(0,10)+'.json',url);setTimeout(()=>URL.revokeObjectURL(url),4000);
  try{localStorage.setItem('nexus-last-bk',Date.now())}catch(e){}showBk()};
$('rs').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='nexus-post-studio'||!Array.isArray(d.slides)||!d.slides.length)throw new Error('الملف ده مش نسخة احتياطية من الأداة');
    if(!confirm('هيستبدل شغلك الحالي (السلايدات والقوالب والتقويم والهوية) بالنسخة دي. متأكدة؟'))return;
    if(d.imgs)Object.entries(d.imgs).forEach(([k,v])=>putRaw(k,v));
    applyData(d);alert('تم الاسترجاع ✅')}catch(err){alert('تعذّر الاسترجاع: '+err.message)}};
// تكرار السلايد: النسخة بتاخد نفس الطبقات (الـ string آمن للنسخ السطحي)
migrate();
})();
