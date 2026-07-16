/* =========================================================================
   ORDER HISTORY PAGE LOGIC
   ========================================================================= */

const ordersList = document.getElementById('orders-list');

if (!Auth.isLoggedIn()) {
  window.location.href = 'login.html';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

async function loadOrders() {
  try {
    const orders = await apiRequest('/orders');

    if (!orders.length) {
      ordersList.innerHTML = `<p class="empty-state">You haven't placed any orders yet. <a href="index.html" style="color:var(--accent)">Start shopping →</a></p>`;
      return;
    }

    ordersList.innerHTML = orders
      .map(
        (order) => `
      <article class="order-card glass-card">
        <div class="order-card-header">
          <div>
            <p class="order-id">Order #${order._id.slice(-8).toUpperCase()}</p>
            <p class="order-id">Placed on ${formatDate(order.createdAt)}</p>
          </div>
          <span class="order-status">${order.status}</span>
        </div>
        ${order.items
          .map(
            (item) => `
          <div class="order-item-row">
            <span>${escapeHtml(item.name)} × ${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `
          )
          .join('')}
        <div class="order-total-row">
          <span>Total</span>
          <span>$${order.totalAmount.toFixed(2)}</span>
        </div>
      </article>
    `
      )
      .join('');
  } catch (error) {
    ordersList.innerHTML = `<p class="empty-state">Couldn't load your orders. Please try again.</p>`;
  }
}

document.getElementById('year').textContent = new Date().getFullYear();
loadOrders();
