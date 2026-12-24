/* ===== ready replies ===== */
function repDraw(){$('repList').innerHTML=REP.map((r,i)=>`<div class="card2"><div class="row" style="grid-template-columns:1fr auto auto"><input data-ri="${i}" data-rk="t" value="${at(r.t)}" placeholder="عنوان الرد"><button class="sec" data-rc="${i}">نسخ</button><button class="sec" data-rx="${i}">×</button></div><textarea data-ri="${i}" data-rk="x">${esc(r.x)}</textarea></div>`).join('')||'<div class="note" style="margin-top:10px">مفيش ردود. دوسي "+ رد جديد".</div>'}
$('repBtn').onclick=()=>{repDraw();$('repDlg').showModal()};
$('repClose').onclick=()=>$('repDlg').close();
$('repAdd').onclick=()=>{REP.push({t:'',x:''});put('nexus-post-replies',REP);repDraw()};
$('repReset').onclick=()=>{if(confirm('هترجّعي الردود الافتراضية وتمسحي تعديلاتك. متأكدة؟')){REP=JSON.parse(JSON.stringify(DEFREP));put('nexus-post-replies',REP);repDraw()}};
$('repList').addEventListener('input',e=>{const d=e.target.dataset;if(d.ri===undefined)return;REP[+d.ri][d.rk]=e.target.value;put('nexus-post-replies',REP)});
$('repList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.rc!==undefined){cp(REP[+b.dataset.rc].x);flash(b,'نسخ')}
  else if(b.dataset.rx!==undefined){REP.splice(+b.dataset.rx,1);put('nexus-post-replies',REP);repDraw()}});
