const STATUS = { draft: 'مسودة', planned: 'مخططة', active: 'شغالة', paused: 'متوقفة', completed: 'خلصت', archived: 'مؤرشفة' };
const FIELDS = ['name', 'description', 'objective', 'targetAudience', 'budget', 'startDate', 'endDate', 'status'];
const form = document.getElementById('form');
const list = document.getElementById('list');
const message = document.getElementById('message');
let editing = null;

for (const [value, label] of Object.entries(STATUS)) form.elements.status.add(new Option(label, value));

async function api(path, method = 'GET', body) {
  const res = await fetch('/api/campaigns' + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) location.replace('/login.html');
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'حصل خطأ');
  return json;
}

function reset() {
  editing = null;
  form.reset();
}

function button(text, onClick) {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = () => Promise.resolve(onClick()).catch((e) => { message.textContent = e.message; });
  return b;
}

function card(c) {
  const el = document.createElement('article');
  const lines = [
    `${c.name} (${STATUS[c.status]})`,
    c.description && `الوصف: ${c.description}`,
    c.objective && `الهدف: ${c.objective}`,
    c.targetAudience && `الجمهور: ${c.targetAudience}`,
    c.budget !== null && `الميزانية: ${c.budget}`,
    (c.startDate || c.endDate) && `من ${c.startDate || '-'} إلى ${c.endDate || '-'}`,
    `الأعضاء: ${c.members.map((m) => m.name).join('، ')}`,
  ];
  el.textContent = lines.filter(Boolean).join('\n') + '\n';
  el.append(button('تعديل', () => {
    editing = c.id;
    for (const f of FIELDS) form.elements[f].value = c[f] ?? '';
    scrollTo(0, 0);
  }));
  if (c.status !== 'archived') {
    el.append(button('أرشفة', async () => {
      await api('/' + c.id, 'DELETE');
      reset();
      await load();
    }));
  }
  return el;
}

async function load() {
  const { campaigns } = await api('');
  list.replaceChildren(...campaigns.map(card));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  const body = Object.fromEntries(new FormData(form));
  try {
    await api(editing ? '/' + editing : '', editing ? 'PATCH' : 'POST', body);
    reset();
    await load();
    message.textContent = 'اتحفظت';
  } catch (error) {
    message.textContent = error.message;
  }
});

document.getElementById('clear').onclick = reset;
load().catch((e) => { message.textContent = e.message; });