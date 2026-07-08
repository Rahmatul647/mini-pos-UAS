const user = requireLogin();
document.getElementById('whoami').textContent = user ? `${user.username} (${user.role})` : '';

async function loadTopCustomers() {
  try {
    const top = await api.get('/api/customers/top?limit=10');
    const tbody = document.getElementById('topRows');
    if (top.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada data</td></tr>';
      return;
    }
    tbody.innerHTML = top
      .map(
        (c, idx) => `
        <tr>
          <td class="rank">${idx + 1}</td>
          <td>${c.name}</td>
          <td><span class="tier-badge ${c.tier}">${c.tier}</span></td>
          <td>${formatRupiah(c.totalSpending)}</td>
          <td>${c.points}</td>
        </tr>`
      )
      .join('');
  } catch (err) {
    showToast(err.message, true);
  }
}

loadTopCustomers();
