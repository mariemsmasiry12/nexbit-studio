/* ===== publishing calendar + tracker ===== */
const PL={ig:'إنستجرام',li:'لينكدإن',x:'تويتر / X',fb:'فيسبوك',yt:'يوتيوب',other:'أخرى'},STS={draft:'مسودة',ready:'جاهز',posted:'منشور'};
const today=()=>new Date().toISOString().slice(0,10);
const sortCal=()=>cal.sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'));
const at=v=>esc(String(v??'')).replace(/"/g,'&quot;');
function calDraw(){
  const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join('');
  $('calT').innerHTML='<tr><th>التاريخ</th><th>المنصة</th><th>البوست</th><th>الحالة</th><th>مراجعة</th><th>مشاهدات</th><th>حفظ</th><th>تسجيلات</th><th>كابشن / سلايد</th><th>لينك</th><th></th></tr>'+
  (cal.length?cal.map((r,i)=>`<tr>
    <td><input type="date" data-r="${i}" data-c="d" value="${at(r.d)}"></td>
    <td><select data-r="${i}" data-c="p">${opt(PL,r.p)}</select></td>
    <td><input data-r="${i}" data-c="t" value="${at(r.t)}"></td>
    <td><select data-r="${i}" data-c="s">${opt(STS,r.s)}</select></td>
    <td><select data-r="${i}" data-c="rv">${opt({no:'لسه',ok:'اتراجع ✔'},r.rv||'no')}</select></td>
    <td><input type="number" min="0" data-r="${i}" data-c="v" value="${at(r.v)}"></td>
    <td><input type="number" min="0" data-r="${i}" data-c="sv" value="${at(r.sv)}"></td>
    <td><input type="number" min="0" data-r="${i}" data-c="r" value="${at(r.r)}"></td>
    <td style="white-space:nowrap"><button class="sec" data-cs="${i}" title="احفظي كابشن وسلايد السلايد الحالي في الصف ده">📝${r.c?' ✔':''}</button> <button class="sec" data-cc="${i}" title="نسخ الكابشن"${r.c?'':' disabled'}>📋</button> <button class="sec" data-so="${i}" title="فتح السلايد المحفوظ"${r.sl?'':' disabled'}>↗</button></td>
    <td><button class="sec" data-u="${i}" title="نسخ لينك التتبع لمنصة الصف">🔗</button></td>
    <td><button class="sec" data-x="${i}" title="حذف">×</button></td></tr>`).join(''):'<tr><td colspan="11" style="padding:18px;color:var(--mu)">لسه مفيش بوستات. دوسي "+ صف جديد" أو "+ من السلايد الحالي".</td></tr>');
  calSum()}
function calSum(){const n=k=>cal.reduce((a,r)=>a+(+r[k]||0),0),by={};
  cal.forEach(r=>{by[r.p]=(by[r.p]||0)+(+r.r||0)});
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  const posted=cal.filter(r=>r.s==='posted').length;
  $('calSum').innerHTML=`<b>الإجمالي:</b> ${cal.length} بوست (${posted} منشور) · مشاهدات ${n('v')} · حفظ ${n('sv')} · تسجيلات ${n('r')}`+(top&&top[1]>0?` — أعلى منصة تسجيلًا: <b>${PL[top[0]]}</b> (${top[1]})`:'')}
const calSave=()=>put('nexus-post-cal',cal);
$('calBtn').onclick=()=>{sortCal();calDraw();$('calDlg').showModal()};
$('calClose').onclick=()=>$('calDlg').close();
const cp=t=>{try{navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove()}};
const flash=(b,t)=>{b.textContent='✔';setTimeout(()=>{b.textContent=t},1000)};
const slim=sl=>{const {img,...r}=sl;return JSON.parse(JSON.stringify(r))};
const pk=p=>SRC[p]?p:'fb';
const plain=sl=>sl.title.replace(/\*/g,'').replace(/\n/g,' ').trim();
const newRow=sl=>({d:today(),p:'ig',t:sl?plain(sl):'',s:'draft',v:'',sv:'',r:'',rv:sl&&sl.rev==='1'?'ok':'no',c:sl?caption('ig'):'',sl:sl?slim(sl):null});
$('calAdd').onclick=()=>{cal.push(newRow());sortCal();calSave();calDraw()};
$('calCur').onclick=()=>{cal.push(newRow(slides[cur]));sortCal();calSave();calDraw()};
$('calSort').onclick=()=>{sortCal();calSave();calDraw()};
$('calT').addEventListener('change',e=>{const d=e.target.dataset;if(d.r===undefined)return;const r=cal[+d.r];
  if(d.c==='s'&&e.target.value==='posted'&&r.rv!=='ok'&&!confirm('البوست ده لسه ماتراجعش تقنيًا. تأكدي إن حد راجعه قبل النشر. تكمّلي؟')){e.target.value=r.s;return}
  r[d.c]=e.target.value;calSave();calSum()});
$('calT').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset;
  if(D.x!==undefined){cal.splice(+D.x,1);calSave();calDraw()}
  else if(D.u!==undefined){cp(utm(cal[+D.u].p));flash(b,'🔗')}
  else if(D.cs!==undefined){const r=cal[+D.cs],sl=slides[cur];r.c=caption(pk(r.p));r.sl=slim(sl);if(!r.t)r.t=plain(sl);if(sl.rev==='1')r.rv='ok';calSave();calDraw()}
  else if(D.cc!==undefined){cp(cal[+D.cc].c||'');flash(b,'📋')}
  else if(D.so!==undefined){const r=cal[+D.so];if(!r.sl)return;slides.splice(cur+1,0,norm(r.sl));cur++;fill();render();$('calDlg').close()}});
$('calCsv').onclick=()=>{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const rows=[['التاريخ','المنصة','البوست','الحالة','المراجعة','مشاهدات','حفظ','تسجيلات','الكابشن']].concat(cal.map(r=>[r.d,PL[r.p],r.t,STS[r.s],r.rv==='ok'?'اتراجع':'لسه',r.v,r.sv,r.r,r.c]));
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));
  save_('nexbit-calendar.csv',url);setTimeout(()=>URL.revokeObjectURL(url),4000)};
