// Helper kecil untuk memanggil REST API backend & menampilkan toast notifikasi.
const API_BASE = '';

const api = {
  async get(path) {
    const res = await fetch(API_BASE + path);
    return handleResponse(res);
  },
  async post(path, body) {
    const res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    return handleResponse(res);
  },
};

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data && data.error ? data.error.message : `Terjadi kesalahan (${res.status})`;
    throw new Error(message);
  }
  return data;
}

function showToast(message, isError) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.className = 'toast';
  }, 2600);
}

function formatRupiah(value) {
  return 'Rp' + Math.round(value).toLocaleString('id-ID');
}

function getCurrentUser() {
  const raw = localStorage.getItem('minipos_user');
  return raw ? JSON.parse(raw) : null;
}

function requireLogin() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
  }
  return user;
}

function logout() {
  localStorage.removeItem('minipos_user');
  window.location.href = 'index.html';
}
