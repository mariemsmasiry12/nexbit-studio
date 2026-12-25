const PLATFORMS = { '': 'بدون منصة', facebook: 'فيسبوك', instagram: 'إنستجرام', linkedin: 'لينكدإن', youtube: 'يوتيوب', tiktok: 'تيك توك' };
const STATUSES = { idea: 'فكرة', draft: 'مسودة', review: 'مراجعة', approved: 'معتمد', published: 'منشور' };
const filter = document.getElementById('filter');
const list = document.getElementById('list');
const message = document.getElementById('message');

async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) location.replace('/login.html');
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'حصل خطأ');
  return json;
}

function toLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function select(options, value) {
  const el = document.createElement('select');
  for (const [v, label] of Object.entries(options)) el.add(new Option(label, v));
  el.value = value;
  return el;
}

function card(item) {
  const el = document.createElement('article');
  const title = document.createElement('strong');
  title.textContent = `${item.kind === 'post' ? 'بوست' : 'فيديو'}: ${item.name}`;
  const date = document.createElement('input');
  date.type = 'datetime-local';
  date.value = toLocal(item.scheduledAt);
  const platform = select(PLATFORMS, item.platform || '');
  const status = select(STATUSES, item.contentStatus);
  const save = document.createElement('button');
  save.textContent = 'حفظ';
  save.onclick = async () => {
    try {
      await api('/content/' + item.id, 'PATCH', {
        scheduledAt: date.value ? new Date(date.value).toISOString() : null,
        platform: platform.value,
        contentStatus: status.value,
      });
      await load();
      message.textContent = 'اتحفظت';
    } catch (e) {
      message.textContent = e.message;
    }
  };
  el.append(title, date, platform, status, save);
  return el;
}

async function load() {
  const { items } = await api('/content');
  const shown = items.filter((i) => !filter.value || i.campaignId === filter.value);
  list.replaceChildren(...shown.map(card));
  if (!shown.length) list.textContent = 'مفيش فيديوهات';
}

async function start() {
  const { campaigns } = await api('/campaigns');
  filter.add(new Option('كل الحملات', ''));
  for (const c of campaigns) filter.add(new Option(c.name, c.id));
  filter.onchange = () => load().catch((e) => { message.textContent = e.message; });
  await load();
}

start().catch((e) => { message.textContent = e.message; });