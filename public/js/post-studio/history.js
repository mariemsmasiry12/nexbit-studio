/* ===== history (undo / redo) ===== */
let hist=[],hi=-1,lastT=0,restoring=false;
function commit(){if(restoring)return;const s=JSON.stringify({slides,cur,kit:KIT});if(hist[hi]===s)return;const now=Date.now();
  if(hi===hist.length-1&&hi>0&&now-lastT<700)hist[hi]=s;
  else{hist=hist.slice(0,hi+1);hist.push(s);hi++;
    while(hist.length>40||(hist.length>3&&hist.reduce((a,x)=>a+x.length,0)>40e6)){hist.shift();hi--}}
  lastT=now}
function updUndo(){$('undo').disabled=hi<=0;$('redo').disabled=hi>=hist.length-1}
function goHist(d){const n=hi+d;if(n<0||n>=hist.length)return;hi=n;const o=JSON.parse(hist[hi]);slides=o.slides;if(o.kit){KIT=mk(o.kit);putKit()}cur=Math.min(o.cur,slides.length-1);restoring=true;fill();render();restoring=false;updUndo()}
$('undo').onclick=()=>goHist(-1);$('redo').onclick=()=>goHist(1);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const t=e.target;
  if(/INPUT|TEXTAREA|SELECT/.test(t.tagName)&&t.type!=='range'&&t.type!=='checkbox')return;
  const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();goHist(-1)}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();goHist(1)}});
