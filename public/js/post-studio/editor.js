/* ===== reorder ===== */
function moveSlide(a,b){if(a===b||b<0||b>=slides.length)return;const [x]=slides.splice(a,1);slides.splice(b,0,x);cur=b;fill();render()}
let dragI=null;
$('chips').addEventListener('dragstart',e=>{const i=e.target.dataset.i;if(i===undefined)return;dragI=+i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',i)});
$('chips').addEventListener('dragover',e=>{if(dragI!==null&&e.target.dataset.i!==undefined)e.preventDefault()});
$('chips').addEventListener('drop',e=>{e.preventDefault();const j=e.target.dataset.i;if(dragI===null||j===undefined)return;moveSlide(dragI,+j);dragI=null});
$('chips').addEventListener('dragend',()=>{dragI=null});
$('mvf').onclick=()=>moveSlide(cur,cur-1);$('mvb').onclick=()=>moveSlide(cur,cur+1);
function fit(){
  const p=$('post'),w=$('wrap'),W=p.offsetWidth,s=Math.min(innerWidth-(innerWidth>900?340:0)-48,W)/W;
  w.style.transform=`scale(${s})`;w.style.width=W+'px';w.style.height=(p.offsetHeight*s)+'px';
}
F.forEach(f=>$(f).addEventListener('input',()=>{slides[cur][f]=$(f).value;
  if(f==='tpl'){const sl=slides[cur],t=sl.tpl;
    if(t==='thumb'){sl.size='1280x720';$('size').value='1280x720'}
    if(t==='faq'&&!(sl.items||'').trim()){sl.items=sl.lang==='ltr'?'Do I need experience? | No, we start from zero\nIs it online? | [Answer here]\nHow do I register? | Use the link in bio':'محتاج خبرة قبل ما أبدأ؟ | لا، بنبدأ من الصفر\nالورشة أونلاين؟ | [اكتبي الإجابة هنا]\nأسجّل إزاي؟ | من اللينك في البايو';fill()}
    if(t==='list'&&!(sl.items||'').trim()){sl.items=sl.lang==='ltr'?'Understand the problem\nBreak it into steps\nWrite the code\nTest and fix':'افهم المشكلة\nقسّمها لخطوات\nاكتب الكود\nجرّب وصلّح';fill()}
    if(DI[t]&&!(sl.items||'').trim()){sl.items=DI[t][sl.lang==='ltr'?1:0];fill()}
    const stale=!sl.f1&&!sl.f2||Object.values(DEF).some(x=>[0,2].some(o=>sl.f1===x[o]&&sl.f2===x[o+1]));
    const d=DEF[t];if(stale){if(!d){sl.f1=sl.f2='';fill()}else{const o=sl.lang==='ltr'?2:0;sl.f1=d[o];sl.f2=d[o+1];fill()}}}
  render()}));
$('chips').onclick=e=>{const i=e.target.dataset.i;if(i!==undefined){cur=+i;fill();render()}};
$('add').onclick=()=>{slides.splice(cur+1,0,{...slides[cur]});cur++;fill();render()};
$('del').onclick=()=>{if(slides.length<2)return;slides.splice(cur,1);cur=Math.min(cur,slides.length-1);fill();render()};
$('sug').onclick=()=>{const l=slides[cur].lang==='ltr'?PRE_EN:PRE;slides[cur]={...blank(),...l[pi%l.length]};pi++;fill();render()};
$('series').onclick=()=>{if(confirm('هيستبدل كل السلايدات الحالية بسلسلة التسجيل الجاهزة (7 سلايدات). متأكدة؟')){const l=slides[cur].lang==='ltr'?PRE_EN:PRE;slides=[0,1,2,3,4,5,8].map(i=>({...blank(),...l[i]}));cur=0;fill();render()}};
$('reset').onclick=()=>{if(confirm('مسح كل السلايدات؟')){slides=[blank()];cur=0;fill();render()}};
$('img').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);slides[cur].img=c.toDataURL('image/jpeg',.82);render()};im.src=r.result};
  r.readAsDataURL(f);e.target.value=''};
$('noimg').onclick=()=>{slides[cur].img='';render()};
function icoChips(){const on=(slides[cur].icon||'').split(',');
  $('icochips').innerHTML=Object.keys(ICONS).map(k=>`<button data-k="${k}" class="${on.includes(k)?'on':''}">${ICON_AR[k]}</button>`).join('')}
$('icochips').onclick=e=>{const k=e.target.dataset.k;if(!k)return;
  const on=(slides[cur].icon||'').split(',').filter(Boolean),i=on.indexOf(k);i<0?on.push(k):on.splice(i,1);
  slides[cur].icon=on.join(',');render()};
$('cico').onchange=async e=>{const fs=[...e.target.files].slice(0,6);e.target.value='';const out=[];
  for(const f of fs){const u=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});
    await new Promise(r=>{const im=new Image();im.onload=()=>{const k=Math.min(1,160/Math.max(im.width||160,im.height||160)),c=document.createElement('canvas');
      c.width=Math.max(1,(im.width||160)*k);c.height=Math.max(1,(im.height||160)*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);out.push(c.toDataURL('image/png'));r()};im.onerror=r;im.src=u})}
  slides[cur].cicons=[...(slides[cur].cicons||[]),...out].slice(0,8);render()};
$('nocico').onclick=()=>{slides[cur].cicons=[];render()};
$('safeck').onchange=safe;
const TK='nexus-post-tpls';let saved=[];
saved=get(TK,[]);
function drawSaved(){$('saved').innerHTML=saved.map((t,i)=>`<button data-t="${i}">${esc(t.name)}</button><button data-x="${i}" title="حذف">×</button>`).join('')||'<span style="font-size:12px;color:var(--mu)">لسه مفيش قوالب محفوظة</span>'}
function persistSaved(){put(TK,saved);drawSaved()}
$('savetpl').onclick=()=>{const {img,...rest}=slides[cur];saved.push({name:(rest.title.replace(/\*/g,'').slice(0,14)||rest.tpl)+' · '+rest.tpl,...rest});persistSaved()};
$('saved').onclick=e=>{const d=e.target.dataset;
  if(d.t!==undefined){const {name,...o}=saved[+d.t];slides[cur]={...blank(),...o,img:slides[cur].img};fill();render()}
  else if(d.x!==undefined){saved.splice(+d.x,1);persistSaved()}};
drawSaved();
const SRC={ig:'instagram',li:'linkedin',x:'x',fb:'facebook',yt:'youtube'};
function utm(pl){const b=(ST.link||'').trim();if(!b||!SRC[pl])return b;return b+(b.includes('?')?'&':'?')+'utm_source='+SRC[pl]+'&utm_medium=social&utm_campaign='+encodeURIComponent((ST.camp||'nexbit').trim())}
const TAGS={ar:['#NexBit','#برمجة','#تعلم_البرمجة','#هندسة_البرمجيات','#Programming','#SoftwareEngineering','#WebDevelopment','#CodingForBeginners'],ltr:['#NexBit','#Programming','#LearnToCode','#SoftwareEngineering','#WebDevelopment','#CodingForBeginners','#TechEducation','#Developers']};
function caption(pl){const sl=slides[cur],ar=sl.lang!=='ltr',st=t=>t.replace(/\*/g,'').replace(/\n/g,' ').trim(),
  ti=st(sl.title),bo=[st(sl.body),ITM.includes(sl.tpl)?(sl.items||'').split('\n').map(x=>x.trim()).filter(Boolean).map((x,i)=>(i+1)+'. '+st(x).replace('|','—')).join('\n'):''].filter(Boolean).join('\n\n'),LINK=utm(pl),tg=n=>(ar?TAGS.ar:TAGS.ltr).slice(0,n).join(' '),
  cta=ar?'سجّل من اللينك واحجز مقعدك في الدفعة القادمة':'Register via the link and reserve your seat in the next cohort';
  const J=a=>a.filter(Boolean).join('\n\n');
  if(pl==='ig')return J([ti,bo,cta+'\n'+(ar?'اللينك في البايو':'Link in bio'),tg(8)]);
  if(pl==='li')return J([ti,bo,cta+'\n'+LINK,tg(4)]);
  if(pl==='fb')return J([ti,bo,cta+'\n'+LINK,tg(2)]);
  if(pl==='yt')return J([ti,bo,(ar?'التسجيل: ':'Register: ')+LINK,tg(3)]);
  let b=bo,x=()=>ti+'\n'+b+'\n'+LINK+'\n'+tg(2);
  while(x().length>280&&b.length>10)b=b.slice(0,-6).trim()+'…';
  return x()}
$('mkcap').onclick=()=>{const c=caption($('plat').value);$('cap').value=c;$('utm').value=utm($('plat').value);$('cnt').textContent=c.length+' حرف'+($('plat').value==='x'?' / 280':'')};
$('plat').onchange=()=>{$('utm').value=utm($('plat').value)};
$('cputm').onclick=()=>{$('utm').select();try{navigator.clipboard.writeText($('utm').value)}catch(e){document.execCommand('copy')}};
$('cpcap').onclick=()=>{const c=$('cap');c.select();try{navigator.clipboard.writeText(c.value)}catch(e){document.execCommand('copy')}};
addEventListener('resize',fit);
async function snap(sl,i,n){
  const st=document.createElement('div');st.style.cssText='position:fixed;left:-99999px;top:0';
  const p=document.createElement('div');p.id='post';st.appendChild(p);document.body.appendChild(st);
  try{await loadFont(kitOf(sl).font);await document.fonts.ready;draw(p,sl,i,n);await document.fonts.ready;return(await html2canvas(p,{scale:+ST.q||1,backgroundColor:kBgOf(sl),useCORS:true})).toDataURL('image/png')}
  finally{st.remove()}
}
function save_(name,href){const a=document.createElement('a');a.download=name;a.href=href;a.click()}
$('dl').onclick=async()=>{if(!chkRev([slides[cur]]))return;try{save_('nexbit-'+String(cur+1).padStart(2,'0')+'.png',await snap(slides[cur],cur,slides.length))}catch(e){alert('تعذّر التصدير: '+e.message)}};
$('dlall').onclick=async()=>{
  if(!chkRev(slides))return;
  const b=$('dlall'),old=b.textContent;
  try{const z=new JSZip();
    for(let i=0;i<slides.length;i++){b.textContent=`جاري التصدير ${i+1}/${slides.length}…`;
      z.file('nexbit-'+String(i+1).padStart(2,'0')+'.png',(await snap(slides[i],i,slides.length)).split(',')[1],{base64:true})}
    save_('nexbit-slides.zip',URL.createObjectURL(await z.generateAsync({type:'blob'})));
  }catch(e){alert('تعذّر التصدير: '+e.message)}
  b.textContent=old;
};
$('dlpdf').onclick=async()=>{
  if(!chkRev(slides))return;
  const b=$('dlpdf'),old=b.textContent;
  try{let doc;
    for(let i=0;i<slides.length;i++){b.textContent=`جاري التصدير ${i+1}/${slides.length}…`;
      const [w,h]=slides[i].size.split('x').map(Number),o=w>h?'l':'p',img=await snap(slides[i],i,slides.length);
      if(i===0)doc=new window.jspdf.jsPDF({unit:'px',format:[w,h],orientation:o,compress:true,hotfixes:['px_scaling']});else doc.addPage([w,h],o);
      doc.addImage(img,'PNG',0,0,w,h)}
    doc.save('nexbit-carousel.pdf');
  }catch(e){alert('تعذّر التصدير: '+e.message)}
  b.textContent=old;
};

