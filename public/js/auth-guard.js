fetch('/api/auth/me').then((res) => {
  if (res.status === 401) location.replace('/login.html');
});