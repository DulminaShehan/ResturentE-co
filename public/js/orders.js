document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('ordersList');
  const empty = document.getElementById('ordersEmpty');

  const token = RestoApp.storage.getToken();
  if (!token) {
    empty.textContent = 'Please log in to view your orders.';
    empty.classList.remove('hidden');
    return;
  }

  try {
    const response = await RestoApp.apiFetch('/api/orders/my');
    const orders = response.data || [];

    if (!orders.length) {
      empty.classList.remove('hidden');
      return;
    }

    list.innerHTML = orders.map((order) => `
      <article class="order-card">
        <div class="status-row">
          <div>
            <strong>Order ${order._id.slice(-6).toUpperCase()}</strong>
            <div class="small">${new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <span class="status-badge status-${order.status}">${order.status}</span>
        </div>
        <div class="small" style="margin: 10px 0;">Delivery: ${order.deliveryAddress}</div>
        <div class="review-list">
          ${(order.items || []).map((item) => `
            <div class="review-card">
              <div class="row">
                <div>
                  <strong>${item.name}</strong>
                  <div class="small">Qty ${item.quantity}</div>
                </div>
                <strong>${RestoApp.money(item.price * item.quantity)}</strong>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="status-row" style="margin-top: 12px;">
          <span class="small">Total</span>
          <strong>${RestoApp.money(order.totalAmount)}</strong>
        </div>
      </article>
    `).join('');
  } catch (error) {
    empty.textContent = error.message;
    empty.classList.remove('hidden');
  }
});
