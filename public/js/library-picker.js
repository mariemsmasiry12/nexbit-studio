(() => {
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(90vw,640px);max-height:80vh;background:#111827;color:#fff;border:1px solid #444;border-radius:12px';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'إغلاق';
  close.onclick = () => dialog.close();
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:12px';
  dialog.append(close, grid);
  document.body.append(dialog);

  async function choose(input, asset) {
    const res = await fetch(`/api/assets/${asset.id}/file`);
    if (!res.ok) throw new Error('الصورة مش متاحة');
    const files = new DataTransfer();
    files.items.add(new File([await res.blob()], asset.originalName, { type: asset.mimeType }));
    input.files = files.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    dialog.close();
  }

  async function open(input) {
    const res = await fetch('/api/assets');
    if (!res.ok) throw new Error('المكتبة مش متاحة');
    const { assets } = await res.json();
    grid.replaceChildren(...assets.map((asset) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.style.cssText = 'padding:6px;background:#1f2937;color:#fff;border:1px solid #444;border-radius:8px;cursor:pointer';
      const img = document.createElement('img');
      img.src = `/api/assets/${asset.id}/file`;
      img.alt = asset.originalName;
      img.style.cssText = 'width:100%;height:100px;object-fit:contain';
      item.append(img);
      item.onclick = () => choose(input, asset).catch((e) => alert(e.message));
      return item;
    }));
    if (!assets.length) grid.textContent = 'المكتبة فاضية';
    dialog.showModal();
  }

  for (const id of ['img', 'k_bgimg', 'lgp', 'lgl', 'cico']) {
    const input = document.getElementById(id);
    if (!input) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sec';
    button.textContent = 'من المكتبة';
    button.style.cssText = 'margin-top:6px;padding:6px';
    button.onclick = () => open(input).catch((e) => alert(e.message));
    input.after(button);
  }
})();