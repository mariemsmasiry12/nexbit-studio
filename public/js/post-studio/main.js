// Startup. Runs last on purpose: any code that schedules async work (fonts, promises) must run
// only after every other post-studio file has defined its functions (scripts are separate now, so
// microtasks can fire between them).
document.fonts.load('900 112px Cairo').then(()=>{delete WM.d;delete WM.l;$('wm0').innerHTML=wm(false);render()});
showBk();
load();fill();document.fonts.ready.then(render);render();

