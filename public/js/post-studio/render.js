const SOCN={ig:'Instagram',fb:'Facebook',li:'LinkedIn',x:'X',tt:'TikTok',yt:'YouTube',wa:'WhatsApp',web:'Website'};
const SOCI={ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1"/>',fb:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',li:'<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',x:'<path d="M4 4l16 16M20 4L4 20"/>',tt:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',yt:'<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',wa:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',web:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'};
function socIcon(k,c){const g='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(SOCI[k]||SOCI.web)+'</svg>';return '<img alt="" src="data:image/svg+xml,'+encodeURIComponent(g)+'">'}
const WM={};
function wm(lt){const k=lt?'l':'d';if(!WM[k])WM[k]=WORDMARK[k];
  return '<img class="wmk" src="'+WM[k]+'" alt="NexBit">'}
$('wm0').innerHTML=wm(false);
function draw(p,sl,i,n){
  const t=sl.tpl,[W,h]=sl.size.split('x').map(Number),kt=kitOf(sl);
  p.className='t-'+t+(h<900&&t!=='thumb'?' wide':'')+(sl.img?' hasimg':'')+(sl.theme==='light'?' light':'')+kcls(kt);p.style.width=W+'px';p.style.height=h+'px';p.style.direction=sl.lang==='ltr'?'ltr':'rtl';
  const lt=sl.theme==='light',ks=lt?kt.l:kt.d,ac=sl.accent==='brand'?[kH(ks.a1,'#39E1C7'),kRgba(kH(ks.a1,'#39E1C7'),.35)]:(lt&&ACL[sl.accent]?[ACL[sl.accent],AC[sl.accent][1]]:(AC[sl.accent]||AC.cyan));applyKit(p,sl,kt,ks,lt);p.style.setProperty('--ts',(+sl.tscale||100)/100);p.style.setProperty('--ac',ac[0]);p.style.setProperty('--acg',ac[1]);
  const lg=(sl.theme==='light'&&BRAND.light)?BRAND.light:LOGO;
  const brandH=`${wm(lt)}<img src="${lg}" alt="">`+(sl.partner==='1'&&BRAND.partner?`<span class="sep">×</span><img class="pimg" src="${BRAND.partner}" alt="">`:'');
  const top=`<div class="top"><div class="brand">${brandH}</div><div class="chip">${esc(sl.badge)}</div></div>`;
  const num=n>1?String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'):'';
  const meta=[num,sl.handle.trim()].filter(Boolean).join(' · ');
  const foot=`<div class="foot"><div class="bar"></div><span>${esc(meta)}</span></div>`;
  const k=sl.kicker.trim()?`<div class="kicker">${esc(sl.kicker)}</div>`:'';
  const ti=sz=>`<div class="title"${sz?` style="font-size:calc(${sz}px*var(--ts,1))"`:''}>${hl(sl.title)}</div>`;
  const bo=sz=>`<div class="body"${sz?` style="font-size:calc(${sz}px*var(--bs,1))"`:''}>${hl(sl.body)}</div>`;
  const co=`<div class="code">${esc(sl.code)}</div>`;
  const cta=`<div class="cta">${esc(sl.foot)}</div>`;
  const its=(sl.items||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8),lfs=its.length>6?30:its.length>4?34:40,ck=sl.lstyle==='check';
  const lst=`<div class="lst">${its.map((x,j)=>`<div class="li${ck?' ck':''}" style="font-size:calc(${lfs}px*var(--k,1))"><span class="nb">${ck?'✓':j+1}</span><span>${hl(x)}</span></div>`).join('')}</div>`;
  const F1=esc(sl.f1),F2=esc(sl.f2),ar=sl.lang!=='ltr',okL=(sl.f2||'').trim().toUpperCase().charAt(0);
  const keys=(sl.icon||'').split(',').filter(k=>ICONS[k]);
  const ib=keys.map(k=>`<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="${ac[0]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg></div>`).concat((sl.cicons||[]).map(u=>`<div class="ico"><div class="cimg" style="background-image:url(${u})"></div></div>`));
  const ic=ib.length?`<div class="icos">${ib.join('')}</div>`:'';
  const fqs=(sl.items||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,5).map(x=>{const i=x.indexOf('|');return i<0?[x,'']:[x.slice(0,i).trim(),x.slice(i+1).trim()]});
  const faq=`<div class="fq">${fqs.map(([q,a])=>`<div class="it"><div class="q">${hl(q)}</div>${a?`<div class="a">${hl(a)}</div>`:''}</div>`).join('')}</div>`;
  const tmc=`<div class="card tm"><div class="qt">${hl(sl.body)}</div><div class="who2"><div class="av2"${sl.img?` style="background-image:url(${sl.img})"`:''}>${sl.img?'':esc((sl.f1||'?').trim().charAt(0))}</div><div><div class="nm2">${F1}</div><div class="rl">${F2}</div></div></div></div>`;
  let body={ach:k+`<div class="ach-row"><div class="ach-num">${F1}</div><div class="ach-lbl">${F2}</div></div>`+ti(76)+bo(),
    ba:k+ti(72)+`<div class="ba"><div class="card b1"><div class="lb">${ar?'قبل':'BEFORE'}</div>${hl(sl.f1)}</div><div class="card b2"><div class="lb">${ar?'بعد':'AFTER'}</div>${hl(sl.f2)}</div></div>`+bo(34),
    tweet:`<div class="card tw"><div class="who"><div class="av"><img src="${lg}" alt=""></div><div><div class="nm">${F1}</div><div class="hd">${F2}</div></div></div><div class="tx">${hl(sl.title)}</div><div class="hd" style="font-size:34px">${hl(sl.body)}</div></div>`,
    thread:`<div class="tn">${F1}</div>`+ti(80)+bo(),
    event:k+ti(80)+`<div class="ev"><div class="r"><i></i><small>${ar?'التاريخ':'Date'}</small>${F1}</div><div class="r"><i></i><small>${ar?'المكان':'Where'}</small>${F2}</div></div>`+bo(34)+cta,
    list:k+ti(72)+lst+bo(34),
    faq:k+ti(64)+faq+bo(32),
    testi:k+ti(64)+tmc,
    qa:`<div class="chip" style="align-self:flex-start">Q&amp;A</div><div class="qq">${hl(sl.f1)}</div>`+ti(72)+bo(36),
    term:k+`<div class="trm"><div class="tt">${F1}</div><div class="df">${hl(sl.title)}</div></div>`+(sl.f2?`<div class="an"><b>${ar?'تشبيه':'Analogy'}</b>${hl(sl.f2)}</div>`:'')+bo(34),
    exam:`<div class="chip" style="align-self:flex-start">${ar?'سؤال امتحان':'Exam question'}</div>`+ti(60)+`<div class="qq" style="font-size:46px">${hl(sl.f1)}</div><div class="ex">${its.slice(0,6).map((x,j)=>`<div class="opt${okL&&okL===String.fromCharCode(65+j)?' ok':''}"><span class="nb">${String.fromCharCode(65+j)}</span><span>${hl(x)}</span></div>`).join('')}</div>`+(okL?`<div class="an"><b>✓ ${ar?'الإجابة':'Answer'}: ${okL}</b>${hl(sl.body)}</div>`:bo(32)),
    how:k+ti(68)+`<div class="fl">${its.slice(0,6).map((x,j)=>(j?'<div class="arr">↓</div>':'')+`<div class="stp"><span class="nb">${j+1}</span><span>${hl(x)}</span></div>`).join('')}</div>`+bo(32),
    map:k+ti(64)+`<div class="mp">${its.slice(0,6).map((x,j)=>{const i=x.indexOf('|'),c=AXD[j%5],cv=lt?ACL[c]:AC[c][0];return `<div class="ax" style="--c:${cv}"><i>${j+1}</i><span>${esc(i<0?x:x.slice(0,i).trim())}</span><small>${esc(i<0?'':x.slice(i+1).trim())}</small></div>`}).join('')}</div>`+bo(32),
    cover:k+ti()+bo(),
    edu:k+`<div class="card" style="display:flex;flex-direction:column;gap:24px">${ti(72)}${bo()}</div>`,
    code:k+ti(72)+co+bo(34),quote:ti()+bo(),cta:k+ti()+bo()+cta,thumb:k+ti()}[t];
  if(t!=='thumb')body=ic+body;
  if(t==='thumb'){const rt=sl.lang!=='ltr';
    const pc=sl.img?`<div class="pic" style="${rt?'left':'right'}:56px;background-image:url(${sl.img})"></div>`:'';
    p.innerHTML=`<div class="mid">${body}</div><div class="brand tb" style="${rt?'right':'left'}:64px">${brandH}</div>`+pc;return}
  const pic=sl.img?`<div class="pic" style="background-image:url(${sl.img})"></div>`:'';
  const SO=BRAND.social||{},socH=sl.soc==='1'&&Object.values(SO).some(v=>v&&v.trim())?'<div class="socrow">'+Object.entries(SOCN).filter(([k])=>(SO[k]||'').trim()).map(([k,n])=>'<span title="'+n+'">'+socIcon(k,(getComputedStyle(p).getPropertyValue('--ac')||'').trim()||'#39E1C7')+esc(SO[k].trim())+'</span>').join('')+'</div>':'';
  p.innerHTML=top+`<div class="mid">${body+(t==='testi'?'':pic)}</div>`+socH+foot;
  if(sl.nmark&&sl.nmark!=='0'){const z=Math.round(Math.max(W,h)*.8);p.insertAdjacentHTML('afterbegin',`<div class="nbg" style="width:${z}px;height:${z}px;opacity:${(sl.nmark==='2'?.17:.07)*(lt?1.4:1)};background-image:url(${NBG})"></div>`)}
  if(ITM.includes(t)||t==='testi'){const m=p.querySelector('.mid'),le=p.querySelector('.lst,.fq,.tm,.ex,.fl,.mp');let k=1;while(m.scrollHeight>m.clientHeight+1&&k>.4){k-=.05;le.style.setProperty('--k',k.toFixed(2))}}
}
function labels(){const t=slides[cur].tpl,l=LAB[t]||[null,null];
  [1,2].forEach(i=>{$('w'+i).classList.toggle('hide',!l[i-1]);$('l'+i).textContent=l[i-1]||''})}
function safe(){const e=$('safe'),sl=slides[cur],[W,h]=sl.size.split('x').map(Number);e.style.width=W+'px';e.style.height=h+'px';
  if(!$('safeck').checked){e.innerHTML='';return}
  const z='background:repeating-linear-gradient(45deg,rgba(239,68,68,.25) 0 12px,rgba(239,68,68,.1) 12px 24px);position:absolute;';
  if(h===1920)e.innerHTML=`<div style="${z}left:0;right:0;top:0;height:250px"></div><div style="${z}left:0;right:0;bottom:0;height:340px"></div>`;
  else if(W===1280&&h===720)e.innerHTML=`<div style="${z}right:16px;bottom:16px;width:220px;height:64px"></div>`;
  else e.innerHTML=`<div style="position:absolute;inset:60px;border:2px dashed rgba(239,68,68,.6)"></div>`}
function render(){
  draw($('post'),slides[cur],cur,slides.length);
  $('codeBox').classList.toggle('hide',slides[cur].tpl!=='code');
  {const tp=slides[cur].tpl;$('listBox').classList.toggle('hide',!ITM.includes(tp));$('lsBox').classList.toggle('hide',tp!=='list');$('itemsLbl').textContent={faq:'الأسئلة (كل سطر: سؤال | جواب، لحد 5)',exam:'الاختيارات (كل سطر اختيار، لحد 6)',how:'الخطوات (كل سطر خطوة، لحد 6)',map:'المحاور (كل سطر: اسم المحور | السيشنات)'}[tp]||'عناصر القايمة (كل سطر عنصر، لحد 8)'}
  $('tsv').textContent=(+slides[cur].tscale||100)+'%';
  chips();icoChips();labels();fit();safe();save();commit();updUndo();kfill();kLoadFont();
}
