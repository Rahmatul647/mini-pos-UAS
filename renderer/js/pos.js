const user = requireLogin();
document.getElementById('whoami').textContent = user ? `${user.username} (${user.role})` : '';

let products = [];
let categories = [];
let activeCategoryId = 'ALL';
let cart = []; // { productId, name, price, qty }
let selectedCustomer = null; // hasil dari /api/customers
let pointsToRedeem = 0;
let lastPreview = null; // hasil dari /api/loyalty/preview

async function init() {
  try {
    [products, categories] = await Promise.all([api.get('/api/products'), api.get('/api/categories')]);
    renderTabs();
    renderGrid();
    renderCart();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderTabs() {
  const tabs = document.getElementById('tabs');
  const all = [{ id: 'ALL', name: 'Semua' }, ...categories];
  tabs.innerHTML = all
    .map(
      (c) =>
        `<div class="tab ${activeCategoryId === c.id ? 'active' : ''}" data-id="${c.id}">${c.name}</div>`
    )
    .join('');
  tabs.querySelectorAll('.tab').forEach((el) => {
    el.addEventListener('click', () => {
      activeCategoryId = el.dataset.id === 'ALL' ? 'ALL' : Number(el.dataset.id);
      renderTabs();
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById('productGrid');
  const filtered =
    activeCategoryId === 'ALL' ? products : products.filter((p) => p.categoryId === activeCategoryId);

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state">Tidak ada produk di kategori ini</div>';
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p) => `
      <div class="product-card" data-id="${p.id}">
        <div class="pname">${p.name}</div>
        <div class="pprice">${formatRupiah(p.price)}</div>
        <div class="pstock ${p.stock <= 5 ? 'low' : ''}">Stok: ${p.stock}</div>
      </div>`
    )
    .join('');

  grid.querySelectorAll('.product-card').forEach((el) => {
    el.addEventListener('click', () => {
      const product = products.find((p) => p.id === Number(el.dataset.id));
      addToCart(product);
    });
  });
}

function addToCart(product) {
  if (product.stock <= 0) {
    showToast(`Stok ${product.name} habis`, true);
    return;
  }
  const existing = cart.find((c) => c.productId === product.id);
  const currentQty = existing ? existing.qty : 0;
  if (currentQty + 1 > product.stock) {
    showToast(`Stok ${product.name} tidak mencukupi`, true);
    return;
  }
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ productId: product.id, name: product.name, price: product.price, qty: 1 });
  }
  renderCart();
  refreshPreview();
}

function removeFromCart(productId) {
  cart = cart.filter((c) => c.productId !== productId);
  renderCart();
  refreshPreview();
}

function renderCart() {
  const el = document.getElementById('cartItems');
  if (cart.length === 0) {
    el.innerHTML = '<div class="empty-state">Keranjang masih kosong</div>';
  } else {
    el.innerHTML = cart
      .map(
        (c) => `
        <div class="cart-item">
          <div class="name">${c.name}</div>
          <div class="qty">${c.qty}x</div>
          <div class="amt">${formatRupiah(c.price * c.qty)}</div>
          <div class="rm" data-id="${c.productId}">&times;</div>
        </div>`
      )
      .join('');
    el.querySelectorAll('.rm').forEach((btn) => {
      btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.id)));
    });
  }
  renderTotals();
}

function subtotal() {
  return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
}

function renderTotals() {
  const el = document.getElementById('totals');
  const sub = subtotal();

  if (!selectedCustomer || sub === 0) {
    el.innerHTML = `
      <div class="line"><span>Subtotal</span><span>${formatRupiah(sub)}</span></div>
      <div class="line grand"><span>Total</span><span>${formatRupiah(sub)}</span></div>
    `;
    return;
  }

  if (!lastPreview) {
    el.innerHTML = `<div class="line"><span>Subtotal</span><span>${formatRupiah(sub)}</span></div>`;
    return;
  }

  el.innerHTML = `
    <div class="line"><span>Subtotal</span><span>${formatRupiah(lastPreview.subtotal)}</span></div>
    <div class="line"><span>Diskon Tier (${selectedCustomer.tierName})</span><span>-${formatRupiah(lastPreview.tierDiscount)}</span></div>
    <div class="line"><span>Redeem Poin</span><span>-${formatRupiah(lastPreview.pointsRedeemed)}</span></div>
    <div class="line grand"><span>Total Bayar</span><span>${formatRupiah(lastPreview.totalAfterAll)}</span></div>
    <div class="line muted" style="font-size:11px;"><span>Poin diperoleh</span><span>+${lastPreview.pointsEarned}</span></div>
  `;
}

async function refreshPreview() {
  const sub = subtotal();
  if (!selectedCustomer || sub === 0) {
    lastPreview = null;
    renderTotals();
    return;
  }
  try {
    lastPreview = await api.post('/api/loyalty/preview', {
      customerId: selectedCustomer.id,
      subtotal: sub,
      pointsToRedeem: pointsToRedeem,
    });
    renderTotals();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderMemberInfo() {
  const el = document.getElementById('memberInfo');
  if (!selectedCustomer) {
    el.innerHTML = 'Tanpa member (pelanggan umum)';
    return;
  }
  el.innerHTML = `
    <div class="row">
      <span><strong>${selectedCustomer.name}</strong></span>
      <span class="tier-badge ${selectedCustomer.tierName}">${selectedCustomer.tierName}</span>
    </div>
    <div class="row"><span>Poin</span><span>${selectedCustomer.points}</span></div>
    <div class="row">
      <span>Redeem poin</span>
      <input id="redeemInput" type="number" min="0" max="${selectedCustomer.points}" value="0" style="width:80px;padding:2px 6px;" />
    </div>
    <div class="row"><a href="#" id="clearMember" style="color:var(--danger);text-decoration:none;">Batal pilih member</a></div>
  `;
  document.getElementById('redeemInput').addEventListener('input', (e) => {
    pointsToRedeem = Number(e.target.value) || 0;
    refreshPreview();
  });
  document.getElementById('clearMember').addEventListener('click', (e) => {
    e.preventDefault();
    selectedCustomer = null;
    pointsToRedeem = 0;
    lastPreview = null;
    renderMemberInfo();
    renderTotals();
  });
}

document.getElementById('memberSearchBtn').addEventListener('click', async () => {
  const keyword = document.getElementById('memberSearch').value.trim();
  if (!keyword) return;
  try {
    const results = await api.get('/api/customers?q=' + encodeURIComponent(keyword));
    if (results.length === 0) {
      showToast('Member tidak ditemukan', true);
      return;
    }
    selectedCustomer = results[0];
    pointsToRedeem = 0;
    renderMemberInfo();
    refreshPreview();
    if (results.length > 1) {
      showToast(`Ditemukan ${results.length} member, dipilih: ${selectedCustomer.name}`);
    }
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('checkoutBtn').addEventListener('click', async () => {
  if (cart.length === 0) {
    showToast('Keranjang masih kosong', true);
    return;
  }
  const paymentMethod = document.getElementById('paymentMethod').value;
  try {
    await api.post('/api/transactions/checkout', {
      items: cart.map((c) => ({ productId: c.productId, quantity: c.qty })),
      cashierId: user.id,
      paymentMethod,
      customerId: selectedCustomer ? selectedCustomer.id : null,
      pointsToRedeem: selectedCustomer ? pointsToRedeem : 0,
    });
    showToast('Transaksi berhasil! Struk tersimpan.');
    cart = [];
    selectedCustomer = null;
    pointsToRedeem = 0;
    lastPreview = null;
    renderMemberInfo();
    renderCart();
    products = await api.get('/api/products');
    renderGrid();
  } catch (err) {
    showToast(err.message, true);
  }
});

renderMemberInfo();
init();
