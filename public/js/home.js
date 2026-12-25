async function api(path) {
  const res = await fetch('/api' + path);
  if (res.status === 401) location.replace('/login.html');
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'حصل خطأ');
  return json;
}

function show(id, lines) {
  const items = (lines.length ? lines : ['مفيش']).map((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  });
  document.getElementById(id).replaceChildren(...items);
}

const describe = (i) => {
  const kind = i.kind === 'post' ? 'بوست' : 'فيديو';
  const date = i.scheduledAt ? ` - ${new Date(i.scheduledAt).toLocaleString('ar-EG')}` : '';
  return `${kind}: ${i.name}${date}`;
};

async function start() {
  const [{ items }, { campaigns }] = await Promise.all([api('/content'), api('/campaigns')]);
  const now = Date.now();
  const weekEnd = now + 7 * 24 * 60 * 60 * 1000;
  const pending = items.filter((i) => i.contentStatus !== 'published');
  const time = (i) => new Date(i.scheduledAt).getTime();

  show('late', pending.filter((i) => i.scheduledAt && time(i) < now).map(describe));
  show('week', pending.filter((i) => i.scheduledAt && time(i) >= now && time(i) <= weekEnd).map(describe));
  show('unscheduled', pending.filter((i) => !i.scheduledAt).map(describe));
  show('campaigns', campaigns.filter((c) => c.status === 'active').map((c) => c.name));
}

start().catch((e) => { document.getElementById('message').textContent = e.message; });