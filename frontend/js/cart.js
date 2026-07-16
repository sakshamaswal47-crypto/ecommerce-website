/* =========================================================================
   CART PAGE LOGIC
   Renders cart items, handles quantity changes, removal, and checkout.
   ========================================================================= */

const cartItemsEl = document.getElementById('cart-items');
const summarySubtotal = document.getElementById('summary-subtotal');
const summaryTotal = document.getElementById('summary-total');
const checkoutForm = document.getElementById('checkout-form');
const checkoutBtn = document.getElementById('checkout-btn');

let currentCart = [];

/* Redirect to login if not authenticated — cart requires an account */
if (!Auth.isLoggedIn()) {
  window.location.href = 'login.html';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ----------------------------- Render cart ---------------------------- */
function renderCart() {
  if (!currentCart.length) {
    cartItemsEl.innerHTML = `<p class="empty-state">Your cart is empty. <a href="index.html" style="color:var(--accent)">Go shopping →</a></p>`;
    checkoutBtn.disabled = true;
    updateSummary();
    return;
  }

  checkoutBtn.disabled = false;

  cartItemsEl.innerHTML = currentCart
    .map((item) => {
      const product = item.product;
      if (!product) return ''; // product may have been deleted from catalog
      return `
      <div class="cart-item glass-card" data-id="${product._id}">
        <div class="cart-item-thumb" aria-hidden="true">${product.image || '📦'}</div>
        <div class="cart-item-info">
          <h3>${escapeHtml(product.name)}</h3>
          <p class="cart-item-price">$${product.price.toFixed(2)} each</p>
        </div>
        <div class="qty-control">
          <button data-action="decrease" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-action="increase" aria-label="Increase quantity">+</button>
        </div>
        <div class="cart-item-total">$${(product.price * item.quantity).toFixed(2)}</div>
        <button class="remove-btn" data-action="remove">Remove</button>
      </div>
    `;
    })
    .join('');

  updateSummary();
}

function updateSummary() {
  const subtotal = currentCart.reduce((sum, item) => {
    return item.product ? sum + item.product.price * item.quantity : sum;
  }, 0);
  summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
  summaryTotal.textContent = `$${subtotal.toFixed(2)}`;
}

/* ----------------------------- Load cart ---------------------------- */
async function loadCart() {
  try {
    currentCart = await apiRequest('/cart');
    renderCart();
  } catch (error) {
    cartItemsEl.innerHTML = `<p class="empty-state">Couldn't load your cart. Please try again.</p>`;
  }
}

/* ----------------------------- Item actions (qty / remove) ------------------ */
cartItemsEl.addEventListener('click', async (e) => {
  const actionBtn = e.target.closest('[data-action]');
  if (!actionBtn) return;

  const itemEl = e.target.closest('.cart-item');
  const productId = itemEl.getAttribute('data-id');
  const action = actionBtn.getAttribute('data-action');
  const cartItem = currentCart.find((i) => i.product && i.product._id === productId);
  if (!cartItem) return;

  try {
    if (action === 'increase') {
      currentCart = await apiRequest(`/cart/${productId}`, {
        method: 'PUT',
        body: { quantity: cartItem.quantity + 1 },
      });
    } else if (action === 'decrease') {
      if (cartItem.quantity <= 1) {
        currentCart = await apiRequest(`/cart/${productId}`, { method: 'DELETE' });
      } else {
        currentCart = await apiRequest(`/cart/${productId}`, {
          method: 'PUT',
          body: { quantity: cartItem.quantity - 1 },
        });
      }
    } else if (action === 'remove') {
      currentCart = await apiRequest(`/cart/${productId}`, { method: 'DELETE' });
    }
    renderCart();
    refreshCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

/* ----------------------------- Checkout ---------------------------- */
checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const shippingAddress = {
    fullName: document.getElementById('fullName').value.trim(),
    addressLine: document.getElementById('addressLine').value.trim(),
    city: document.getElementById('city').value.trim(),
    postalCode: document.getElementById('postalCode').value.trim(),
    phone: document.getElementById('phone').value.trim(),
  };

  checkoutBtn.disabled = true;
  checkoutBtn.textContent = 'Placing order...';

  try {
    await apiRequest('/orders', { method: 'POST', body: { shippingAddress } });
    showToast('Order placed successfully!');
    setTimeout(() => (window.location.href = 'orders.html'), 900);
  } catch (error) {
    showToast(error.message, 'error');
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Place Order';
  }
});

/* ----------------------------- Init ---------------------------- */
document.getElementById('year').textContent = new Date().getFullYear();
loadCart();
