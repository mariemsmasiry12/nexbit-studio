/* ===== brand kit ===== */
function toPng(file,max){return new Promise(res=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const w=im.width||max,h=im.height||max,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/png'))};im.onerror=()=>res('');im.src=fr.result};fr.readAsDataURL(file)})}
$('lgp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=await toPng(f,400);if(!u){alert('الصورة دي مش بتتفتح');return}BRAND.partner=u;put('nexus-brand',BRAND);slides[cur].partner='1';fill();render()};
$('lgl').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=await toPng(f,400);if(!u){alert('الصورة دي مش بتتفتح');return}BRAND.light=u;put('nexus-brand',BRAND);render()};
$('rmp').onclick=()=>{BRAND.partner='';put('nexus-brand',BRAND);render()};
$('socBox').innerHTML=Object.entries(SOCN).map(([k,n])=>`<div><label>${n}</label><input data-sk="${k}" dir="ltr" placeholder="@handle أو لينك"></div>`).join('');
document.querySelectorAll('[data-sk]').forEach(i=>{i.value=(BRAND.social||{})[i.dataset.sk]||'';i.oninput=()=>{BRAND.social={...(BRAND.social||{}),[i.dataset.sk]:i.value};put('nexus-brand',BRAND);render()}});
$('rml').onclick=()=>{BRAND.light='';put('nexus-brand',BRAND);render()};
/* ===== brand kit (colors / fonts / background / shape) ===== */
const kH=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:d;
const kRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const kRgba=(c,a)=>{const [r,g,b]=kRGB(c);return 'rgba('+r+','+g+','+b+','+a+')'};
const kMix=(a,b,t)=>{const x=kRGB(a),y=kRGB(b);return '#'+x.map((v,i)=>Math.round(v*t+y[i]*(1-t)).toString(16).padStart(2,'0')).join('')};
const kSafeImg=u=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||'')?u:'';
const BGM=['glow','solid','grad','img','dots','grid'];
const KD=()=>({d:{bg:'#0f172a',bg2:'#1e293b',tx:'#f8fafc',a1:'#39E1C7',a2:'#6647FB',g1:'#0f172a',g2:'#1d2a6b'},l:{bg:'#f8fafc',bg2:'#e2e8f0',tx:'#0f172a',a1:'#0c8576',a2:'#4a34d6',g1:'#f8fafc',g2:'#dbeafe'},font:'cairo',fs:100,ffs:100,bgm:'glow',gang:135,dim:55,bgimg:'',rad:100,pad:100,lg:100,lpos:'l'});
const mk=o=>{const b=KD();if(!o||typeof o!=='object')return b;const r={...b,...o};r.d={...b.d,...(o.d||{})};r.l={...b.l,...(o.l||{})};return r};
let KIT=mk(get('nexus-kit',null));
let KP=get('nexus-kit-presets',[]);if(!Array.isArray(KP))KP=[];
const kitOf=sl=>sl&&sl.kit?mk(sl.kit):KIT;
const putKit=()=>put('nexus-kit',KIT);
const kmode=kt=>BGM.includes(kt.bgm)?(kt.bgm==='img'&&!kSafeImg(kt.bgimg)?'solid':kt.bgm):'glow';
const kcls=kt=>' bg-'+kmode(kt)+(kt.lpos==='r'?' lpr':'');
const kBgOf=sl=>{const kt=kitOf(sl),lt=sl.theme==='light';return kH((lt?kt.l:kt.d).bg,lt?'#f8fafc':'#0f172a')};
const FONTS={cairo:{n:'Cairo',q:''},tajawal:{n:'Tajawal',q:'Tajawal:wght@400;500;700;800;900'},plex:{n:'IBM Plex Sans Arabic',q:'IBM+Plex+Sans+Arabic:wght@400;500;600;700'},almarai:{n:'Almarai',q:'Almarai:wght@400;700;800'},readex:{n:'Readex Pro',q:'Readex+Pro:wght@400;500;600;700'}};
const FLp={},FLd={};
function loadFont(k){const f=FONTS[k]||FONTS.cairo;if(!f.q)return Promise.resolve();
  if(!FLp[k])FLp[k]=new Promise(res=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f.q+'&display=swap';
    const fin=()=>Promise.all([400,700,800].map(w=>document.fonts.load(w+' 24px "'+f.n+'"','مرحبا Abc 123'))).then(()=>res(),()=>res());
    l.onload=fin;l.onerror=()=>res();document.head.appendChild(l);setTimeout(res,6000)});
  return FLp[k]}
function kLoadFont(){const k=kitOf(slides[cur]).font;if(FONTS[k]&&FONTS[k].q&&!FLd[k]){FLd[k]=1;loadFont(k).then(()=>render())}}
function applyKit(p,sl,kt,ks,lt){
  const sp=(k,v)=>v==null?p.style.removeProperty(k):p.style.setProperty(k,String(v));
  const bg=kH(ks.bg,lt?'#f8fafc':'#0f172a'),bg2=kH(ks.bg2,lt?'#e2e8f0':'#1e293b'),tx=kH(ks.tx,lt?'#0f172a':'#f8fafc'),a2=sl.accent==='brand'?kH(ks.a2,'#6346F8'):null;
  sp('--bg',bg);sp('--bg2',bg2);sp('--tx',tx);sp('--mu',kMix(tx,bg,.6));sp('--sub',kMix(tx,bg,.82));
  sp('--cardbg',lt?'rgba(255,255,255,.9)':kRgba(bg2,.72));
  sp('--pu',a2);sp('--acg2',a2?kRgba(a2,.3):null);
  sp('--bs',(+kt.fs||100)/100);sp('--fs',(+kt.ffs||100)/100);sp('--rad',(+kt.rad>=0?+kt.rad:100)/100);sp('--pad',(+kt.pad||100)/100);sp('--lg',(+kt.lg||100)/100);
  const f=FONTS[kt.font]||FONTS.cairo;p.style.fontFamily='"'+f.n+'",Cairo,sans-serif';
  const m=kmode(kt);p.style.background='';
  if(m==='grad')p.style.background='linear-gradient('+(+kt.gang||0)+'deg,'+kH(ks.g1,bg)+','+kH(ks.g2,bg)+')';
  else if(m==='img'){p.style.background='url("'+kSafeImg(kt.bgimg)+'") center/cover no-repeat '+bg;sp('--dimc',kRgba(bg,Math.min(.9,Math.max(0,(+kt.dim||0)/100))))}
  sp('--pat',lt?'rgba(15,23,42,.14)':'rgba(255,255,255,.14)');
}
const KPRE={nexus:{n:'NexBit',k:KD()},
  classic:{n:'كلاسيك',k:{...KD(),d:{bg:'#0f172a',bg2:'#1e293b',tx:'#f8fafc',a1:'#00d2ff',a2:'#7000ff',g1:'#0f172a',g2:'#1d2a6b'},l:{bg:'#f8fafc',bg2:'#e2e8f0',tx:'#0f172a',a1:'#0891b2',a2:'#6d28d9',g1:'#f8fafc',g2:'#dbeafe'}}},
  minimal:{n:'مينيمال',k:{...KD(),bgm:'solid',d:{bg:'#0a0a0a',bg2:'#171717',tx:'#fafafa',a1:'#e5e7eb',a2:'#9ca3af',g1:'#0a0a0a',g2:'#262626'},l:{bg:'#ffffff',bg2:'#f1f5f9',tx:'#111827',a1:'#111827',a2:'#6b7280',g1:'#ffffff',g2:'#e5e7eb'}}}};
const KC=['bg','bg2','tx','a1','a2','g1','g2'],KR={fs:'%',ffs:'%',gang:'°',dim:'%',rad:'%',pad:'%',lg:'%'};
function kpreDraw(){$('kpre').innerHTML=Object.entries(KPRE).map(([k,v])=>'<button data-b="'+k+'">'+v.n+'</button>').join('')+KP.map((q,i)=>'<button data-p="'+i+'">'+esc(String(q.name||''))+'</button><button data-x="'+i+'" title="حذف">×</button>').join('')}
function kfill(){const sl=slides[cur],t=kitOf(sl),lt=sl.theme==='light',s=lt?t.l:t.d;
  $('kscope').value=sl.kit?'one':'all';$('kmode').textContent=(lt?'الوضع الفاتح':'الوضع الغامق')+(sl.kit?' · السلايد ده بس':' · كل السلايدات');
  KC.forEach(c=>{$('k_'+c).value=kH(s[c],'#000000')});
  $('k_font').value=t.font;$('k_bgm').value=BGM.includes(t.bgm)?t.bgm:'glow';$('k_lpos').value=t.lpos==='r'?'r':'l';
  Object.keys(KR).forEach(k=>{$('k_'+k).value=t[k];$('v_'+k).textContent=t[k]+KR[k]});
  $('kgrad').classList.toggle('hide',t.bgm!=='grad');$('kimg').classList.toggle('hide',t.bgm!=='img');kpreDraw()}
function kcur(){const sl=slides[cur];if(sl.kit)sl.kit=mk(sl.kit);return sl.kit||KIT}
function kdone(){if(!slides[cur].kit)putKit();render()}
KC.forEach(c=>$('k_'+c).addEventListener('input',()=>{const t=kcur(),m=slides[cur].theme==='light'?'l':'d';t[m][c]=$('k_'+c).value;kdone()}));
[['font','k_font'],['bgm','k_bgm'],['lpos','k_lpos']].concat(Object.keys(KR).map(k=>[k,'k_'+k])).forEach(([k,id])=>$(id).addEventListener('input',()=>{const v=$(id).value;kcur()[k]=KR[k]?+v:v;kdone()}));
$('kscope').onchange=()=>{const sl=slides[cur];
  if($('kscope').value==='one'){if(!sl.kit)sl.kit=JSON.parse(JSON.stringify(KIT))}
  else if(sl.kit){if(!confirm('هترجّعي السلايد ده لهوية الكل وتمسحي تخصيصه. تكمّلي؟')){$('kscope').value='one';return}delete sl.kit}
  render()};
$('k_bgimg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const w=im.width||1080,h=im.height||1080,s=Math.min(1,1600/Math.max(w,h)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const t=kcur();t.bgimg=c.toDataURL('image/jpeg',.78);t.bgm='img';kdone()};im.onerror=()=>alert('الصورة دي مش بتتفتح');im.src=r.result};r.readAsDataURL(f)};
$('k_rmimg').onclick=()=>{const t=kcur();t.bgimg='';if(t.bgm==='img')t.bgm='solid';kdone()};
$('kpre').onclick=e=>{const d=e.target.dataset;let k=null;
  if(d.b)k=KPRE[d.b]&&KPRE[d.b].k;
  else if(d.p!==undefined)k=KP[+d.p]&&KP[+d.p].kit;
  else if(d.x!==undefined){KP.splice(+d.x,1);put('nexus-kit-presets',KP);kpreDraw();return}
  if(!k)return;const o=mk(JSON.parse(JSON.stringify(k)));o.bgimg=kcur().bgimg;if(o.bgm==='img'&&!kSafeImg(o.bgimg))o.bgm='solid';
  if(slides[cur].kit)slides[cur].kit=o;else{KIT=o;putKit()}render()};
$('ksave').onclick=()=>{const n=$('kname').value.trim();if(!n)return;const o=JSON.parse(JSON.stringify(kcur()));o.bgimg='';if(o.bgm==='img')o.bgm='solid';
  KP.push({name:n.slice(0,20),kit:o});put('nexus-kit-presets',KP);$('kname').value='';kpreDraw()};
$('kapply').onclick=()=>{if(!confirm('كل السلايدات هتستخدم "ألوان الهوية" كلون تمييز. تكمّلي؟'))return;slides.forEach(x=>{x.accent='brand'});fill();render()};
$('kreset').onclick=()=>{if(!confirm('هترجّعي الهوية الافتراضية (NexBit) للنطاق الحالي. تكمّلي؟'))return;if(slides[cur].kit)slides[cur].kit=KD();else{KIT=KD();putKit()}render()};
