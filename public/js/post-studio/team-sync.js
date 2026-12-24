/* ===== team sync (needs the Vercel deployment) ===== */
if(/^https?:/.test(location.protocol))$('syncBox').classList.remove('hide');
$('tk').value=localStorage.getItem('nexus-team-key')||'';$('tk').oninput=()=>{try{localStorage.setItem('nexus-team-key',$('tk').value)}catch(e){}};
const syH=()=>({'x-team-key':$('tk').value,'content-type':'application/json'});
async function syGet(){const r=await fetch('/api/state',{headers:syH()});if(r.status===401)throw new Error('مفتاح الفريق غلط');if(!r.ok)throw new Error('السيرفر رد '+r.status);return r.json()}
const syPack=()=>{const d=pack();d.slides=d.slides.map(x=>({...x,img:'',...(x.kit?{kit:{...x.kit,bgimg:''}}:{})}));d.kit={...d.kit,bgimg:''};d.cal=d.cal.map(r=>r);return d};
$('syUp').onclick=async()=>{try{const sv=await syGet(),last=+localStorage.getItem('nexus-last-sync')||0;
  if(sv.at&&sv.at>last&&!confirm('فيه نسخة أحدث على السيرفر اترفعت من حد تاني. لو رفعتي هتستبدليها. تكمّلي؟'))return;
  const at2=Date.now(),body=JSON.stringify({at:at2,data:syPack()});if(body.length>900000)throw new Error('الحجم كبير (أكتر من 900KB). امسحي الأيقونات المرفوعة الكبيرة أو قلّلي السلايدات');
  const r=await fetch('/api/state',{method:'POST',headers:syH(),body});if(!r.ok)throw new Error('السيرفر رد '+r.status);
  localStorage.setItem('nexus-last-sync',at2);$('syInfo').textContent='اترفع ✔ '+new Date(at2).toLocaleString('ar-EG')}catch(e){alert('تعذّر الرفع: '+e.message)}};
$('syDn').onclick=async()=>{try{const sv=await syGet();if(!sv.data){alert('لسه مفيش حاجة على السيرفر');return}
  if(!confirm('هيستبدل شغلك الحالي بنسخة السيرفر (الصور مش هتتنقل). تكمّلي؟'))return;
  applyData(sv.data);localStorage.setItem('nexus-last-sync',sv.at||Date.now());$('syInfo').textContent='اتسحب ✔ '+new Date(sv.at||Date.now()).toLocaleString('ar-EG')}catch(e){alert('تعذّر السحب: '+e.message)}};
