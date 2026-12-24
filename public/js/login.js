const $ = (id) => document.getElementById(id);
const MESSAGES = {
  401: 'الإيميل أو الباسورد غلط',
  429: 'محاولات كتير، استني ربع ساعة',
  503: 'قاعدة البيانات مش متظبطة',
};

function show(user) {
  $('form').hidden = !!user;
  $('account').hidden = !user;
  $('who').textContent = user ? `أهلًا ${user.name}` : '';
}

$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('message').textContent = '';
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: $('email').value, password: $('password').value }),
    });
    if (!res.ok) throw new Error(MESSAGES[res.status] || 'حصل خطأ');
    $('password').value = '';
    show((await res.json()).user);
  } catch (error) {
    $('message').textContent = error.message;
  }
});

$('logout').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  show(null);
});

fetch('/api/auth/me')
  .then(async (res) => { if (res.ok) show((await res.json()).user); });