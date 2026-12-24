/* ===== backup ===== */
function showBk(){const t=+localStorage.getItem('nexus-last-bk'),el=$('bkinfo');
  if(!t){el.textContent='لسه ماعملتيش نسخة احتياطية. الشغل محفوظ في المتصفح بس.';el.classList.add('bad');return}
  const d=Math.floor((Date.now()-t)/864e5);el.textContent=d<1?'آخر نسخة احتياطية: النهارده':'آخر نسخة احتياطية: من '+d+' يوم';el.classList.toggle('bad',d>7)}
const pack=()=>({app:'nexus-post-studio',v:5,at:new Date().toISOString(),slides,cur,saved,cal,replies:REP,brand:BRAND,settings:ST,kit:KIT,kitPresets:KP});
function applyData(d){slides=d.slides.map(norm);cur=Math.min(d.cur||0,slides.length-1);saved=Array.isArray(d.saved)?d.saved:[];cal=Array.isArray(d.cal)?d.cal:[];REP=Array.isArray(d.replies)&&d.replies.length?d.replies:REP;
  BRAND={partner:'',light:'',...(d.brand||{})};ST={...ST,...(d.settings||{})};if(d.kit){KIT=mk(d.kit);putKit()}if(Array.isArray(d.kitPresets)){KP=d.kitPresets;put('nexus-kit-presets',KP)}
  put('nexus-brand',BRAND);put('nexus-post-settings',ST);put('nexus-post-cal',cal);put('nexus-post-replies',REP);persistSaved();
  $('link').value=ST.link;$('camp').value=ST.camp;$('q').value=ST.q;fill();render()}
$('bk').onclick=()=>{const data=pack();
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  save_('nexbit-backup-'+new Date().toISOString().slice(0,10)+'.json',url);setTimeout(()=>URL.revokeObjectURL(url),4000);
  try{localStorage.setItem('nexus-last-bk',Date.now())}catch(e){}showBk()};
$('rsb').onclick=()=>$('rs').click();
$('rs').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='nexus-post-studio'||!Array.isArray(d.slides)||!d.slides.length)throw new Error('الملف ده مش نسخة احتياطية من الأداة');
    if(!confirm('هيستبدل شغلك الحالي (السلايدات والقوالب والتقويم والهوية) بالنسخة دي. متأكدة؟'))return;
    applyData(d);alert('تم الاسترجاع ✅')
  }catch(err){alert('تعذّر الاسترجاع: '+err.message)}};
