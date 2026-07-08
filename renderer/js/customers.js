const user = requireLogin();
document.getElementById('whoami').textContent = user ? `${user.username} (${user.role})` : '';

async function loadCustomers(keyword) {
  const query = keyword ? '?q=' + encodeURIComponent(keyword) : '';
  const customers = await api.get('/api/customers' + query);
  renderCustomers(customers);
}

function renderCustomers(customers) {
  const tbody = document.getElementById('customerRows');
  if (customers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada member</td></tr>';
    return;
  }
  tbody.innerHTML = customers
    .map(
      (c) => `
      <tr data-id="${c.id}" style="cursor:pointer;">
        <td>${c.name}</td>
        <td>${c.phone}</td>
        <td><span class="tier-badge ${c.tierName}">${c.tierName}</span></td>
        <td>${c.points}</td>
        <td>${formatRupiah(c.totalSpending)}</td>
      </tr>`
    )
    .join('');
  tbody.querySelectorAll('tr').forEach((tr) => {
    tr.addEventListener('click', () => showDetail(Number(tr.dataset.id)));
  });
}

async function showDetail(customerId) {
  try {
    const [customer, history] = await Promise.all([
      api.get('/api/customers/' + customerId),
      api.get('/api/transactions/customer/' + customerId),
    ]);
    document.getElementById('detailCard').style.display = 'block';
    document.getElementById('detailTitle').textContent =
      `Riwayat Belanja - ${customer.name} (${customer.tierName}, ${customer.points} poin)`;

    const tbody = document.getElementById('historyRows');
    if (history.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Belum ada transaksi</td></tr>';
      return;
    }
    tbody.innerHTML = history
      .map(
        (t) => `
        <tr>
          <td>${new Date(t.createdAt).toLocaleString('id-ID')}</td>
          <td>${t.paymentMethod}</td>
          <td>${formatRupiah(t.subtotal)}</td>
          <td>${formatRupiah(t.discountAmount)}</td>
          <td>${formatRupiah(t.totalAmount)}</td>
          <td>+${t.pointsEarned}</td>
        </tr>`
      )
      .join('');
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById('addBtn').addEventListener('click', async () => {
  const name = document.getElementById('newName').value.trim();
  const phone = document.getElementById('newPhone').value.trim();
  const email = document.getElementById('newEmail').value.trim();
  try {
    await api.post('/api/customers', { name, phone, email: email || null });
    showToast('Member baru berhasil ditambahkan');
    document.getElementById('newName').value = '';
    document.getElementById('newPhone').value = '';
    document.getElementById('newEmail').value = '';
    loadCustomers();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('searchBtn').addEventListener('click', () => {
  loadCustomers(document.getElementById('searchInput').value.trim());
});

document.getElementById('resetBtn').addEventListener('click', () => {
  document.getElementById('searchInput').value = '';
  loadCustomers();
});

loadCustomers();
