const fs = require('node:fs');

for (const page of ['home', 'campaigns', 'calendar', 'library', 'login']) {
  const file = `public/${page}.html`;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('/css/pages.css')) continue;
  html = html.replace('</head>', '  <link rel="stylesheet" href="/css/pages.css">\n</head>');
  html = html.replace(/<\/a>\s*\|\s*<a /g, '</a> <a ');
  if (page === 'home') html = html.replace(/<body>\s*(<a[\s\S]*?)\s*<h1>/, '<body>\n  <nav class="links">$1</nav>\n  <h1>');
  fs.writeFileSync(file, html);
  console.log('updated', file);
}