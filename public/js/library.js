const input = document.getElementById('files');
const list = document.getElementById('list');
const message = document.getElementById('message');

async function api(path, options) {
  const res = await fetch('/api/assets' + path, options);
  if (res.status === 401) location.replace('/login.html');
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'حصل خطأ');
  return json;
}

function card(asset) {
  const el = document.createElement('article');
  const url = `/api/assets/${asset.id}/file`;
  const img = document.createElement('img');
  img.src = url;
  img.alt = asset.originalName;
  const name = document.createElement('span');
  name.textContent = asset.originalName;
  const download = document.createElement('a');
  download.href = url;
  download.download = asset.originalName;
  download.textContent = 'تنزيل';
  const remove = document.createElement('button');
  remove.textContent = 'حذف';
  remove.onclick = async () => {
    if (!confirm(`تحذفي ${asset.originalName}؟`)) return;
    try {
      await api('/' + asset.id, { method: 'DELETE' });
      await load();
    } catch (e) {
      message.textContent = e.message;
    }
  };
  el.append(img, name, download, remove);
  return el;
}

async function load() {
  const { assets } = await api('');
  list.replaceChildren(...assets.map(card));
}

input.onchange = async () => {
  try {
    for (const file of input.files) {
      message.textContent = `بيرفع ${file.name}...`;
      await api('?name=' + encodeURIComponent(file.name), {
        method: 'POST',
        headers: { 'content-type': file.type },
        body: file,
      });
    }
    message.textContent = 'اترفعت';
  } catch (e) {
    message.textContent = e.message;
  }
  input.value = '';
  await load();
};

load().catch((e) => { message.textContent = e.message; });