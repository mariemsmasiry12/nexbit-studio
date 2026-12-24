/* ===== settings ===== */
$('link').value=ST.link;$('camp').value=ST.camp;$('q').value=ST.q;
[['link','link'],['camp','camp'],['q','q']].forEach(([id,k])=>$(id).addEventListener('input',()=>{ST[k]=$(id).value;put('nexus-post-settings',ST);$('utm').value=utm($('plat').value)}));
