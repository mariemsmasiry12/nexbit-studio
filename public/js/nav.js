const nav = document.createElement('nav');
nav.id = 'studioNav';
nav.style.cssText = 'position:fixed;left:16px;bottom:96px;z-index:50;display:grid;gap:8px';

for (const [href, text] of [['/home.html', 'الرئيسية'], ['/campaigns.html', 'الحملات'], ['/calendar.html', 'التقويم'], ['/library.html', 'المكتبة'], ['/login.html', 'حسابي']]) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  link.style.cssText = 'padding:8px 14px;border-radius:10px;background:#1c2740;color:#fff;text-decoration:none;text-align:center';
  nav.append(link);
}

document.body.append(nav);