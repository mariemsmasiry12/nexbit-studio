(() => {
  const KEY = 'nexbit-open-post';
  let open = null;
  try { open = JSON.parse(localStorage.getItem(KEY)); } catch {}

  const remember = (value) => {
    open = value;
    localStorage.setItem(KEY, JSON.stringify(value));
  };

  async function api(path, method = 'GET', body) {
    const res = await fetch('/api/projects' + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'حصل خطأ');
    return json;
  }

  function button(text, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.style.cssText = 'padding:8px 12px;margin:4px;border-radius:8px;border:1px solid #444;background:#1f2937;color:#fff;cursor:pointer';
    b.onclick = () => Promise.resolve(onClick()).catch((e) => alert(e.message));
    return b;
  }

  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(90vw,520px);max-height:80vh;background:#111827;color:#fff;border:1px solid #444;border-radius:12px';
  const title = document.createElement('p');
  const list = document.createElement('div');

  async function saveNew() {
    const name = prompt('اسم البوست:');
    if (!name || !name.trim()) return;
    const p = await api('', 'POST', { kind: 'post', name: name.trim(), data: { slides, cur } });
    remember({ id: p.id, rev: p.rev, name: p.name });
    alert('اتحفظ');
    await refresh();
  }

  async function saveCurrent() {
    if (!open) return saveNew();
    if (!confirm(`تحفظي فوق «${open.name}»؟`)) return;
    const p = await api('/' + open.id, 'PUT', { rev: open.rev, data: { slides, cur } });
    remember({ id: p.id, rev: p.rev, name: p.name });
    alert('اتحفظ');
    await refresh();
  }

  async function load(id) {
    if (!confirm('الشغل اللي قدامك هيتبدل. لو مش محفوظ دوسي Cancel واحفظيه الأول.')) return;
    const p = await api('/' + id);
    slides = p.data.slides.map(norm);
    cur = Math.min(p.data.cur || 0, slides.length - 1);
    fill();
    render();
    save();
    remember({ id: p.id, rev: p.rev, name: p.name });
    dialog.close();
  }

  async function refresh() {
    const { projects } = await api('?kind=post');
    title.textContent = open ? `المفتوح: ${open.name}` : 'بوست جديد لسه متحفظش';
    list.replaceChildren(...projects.map((p) => {
      const row = document.createElement('div');
      row.append(p.name, button('فتح', () => load(p.id)), button('حذف', async () => {
        if (!confirm(`تحذفي «${p.name}» نهائيًا؟`)) return;
        await api('/' + p.id, 'DELETE');
        if (open && open.id === p.id) remember(null);
        await refresh();
      }));
      return row;
    }));
    if (!projects.length) list.textContent = 'مفيش بوستات محفوظة';
  }

  dialog.append(title, button('حفظ', saveCurrent), button('حفظ كبوست جديد', saveNew), button('إغلاق', () => dialog.close()), list);
  document.body.append(dialog);

  const opener = button('بوستاتي', async () => {
    await refresh();
    dialog.showModal();
  });
  (document.getElementById('studioNav') || document.body).prepend(opener);
})();