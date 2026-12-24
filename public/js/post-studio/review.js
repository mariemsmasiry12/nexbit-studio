/* ===== review guard ===== */
const REVT=['edu','code','list','qa','ba','faq','term','exam','how','map'];
function chkRev(a){const n=a.filter(x=>REVT.includes(x.tpl)&&x.rev!=='1').length;return !n||confirm('فيه '+n+' سلايد تعليمي لسه ماتراجعش تقنيًا (خانة "مراجعة المحتوى"). أكمّل التصدير؟')}
