(() => {
  const style = document.createElement('style');
  style.textContent = `
    #studioMenu { position: fixed; left: 16px; bottom: 96px; z-index: 50; font-family: Cairo, system-ui, sans-serif; }
    #studioMenu summary { list-style: none; cursor: pointer; min-width: 120px; text-align: center; padding: 10px 18px; border-radius: 12px; background: #152036; border: 1px solid #27344f; color: #eef2ff; font-weight: 700; }
    #studioMenu summary::-webkit-details-marker { display: none; }
    #studioMenu summary:hover, #studioMenu[open] summary { border-color: #39e0c6; }
    #studioNav { position: absolute; left: 0; bottom: calc(100% + 8px); width: 170px; display: grid; gap: 2px; padding: 8px; border-radius: 14px; background: #152036; border: 1px solid #27344f; }
    #studioNav > * { margin: 0 !important; padding: 8px 12px !important; border: 0 !important; border-radius: 8px !important; background: transparent !important; color: #eef2ff !important; font: inherit; text-align: start; text-decoration: none; cursor: pointer; }
    #studioNav > :hover { background: #27344f !important; color: #39e0c6 !important; }
  `;
  document.head.append(style);

  const menu = document.createElement('details');
  menu.id = 'studioMenu';
  menu.dir = 'rtl';
  const toggle = document.createElement('summary');
  toggle.textContent = '☰ القائمة';
  const nav = document.createElement('nav');
  nav.id = 'studioNav';

  const links = [['/home.html', 'الرئيسية'], ['/campaigns.html', 'الحملات'], ['/calendar.html', 'التقويم'], ['/library.html', 'المكتبة'], ['/login.html', 'حسابي']];
  for (const [href, text] of links) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = text;
    nav.append(link);
  }

  menu.append(toggle, nav);
  document.body.append(menu);
  document.addEventListener('click', (event) => {
    if (!toggle.contains(event.target)) menu.open = false;
  });
})();