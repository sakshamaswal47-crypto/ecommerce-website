/* =========================================================================
   STOREFRONT PAGE LOGIC
   Handles fetching, rendering, filtering, searching, and add-to-cart.
   ========================================================================= */

const productGrid = document.getElementById('product-grid');
const categoryBar = document.getElementById('category-bar');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');

let currentCategory = 'all';
let currentSearch = '';

/* ----------------------------- Render products ---------------------------- */
function renderProducts(products) {
  if (!products.length) {
    productGrid.innerHTML = `<p class="empty-state">No products found. Try a different search or category.</p>`;
    return;
  }

  productGrid.innerHTML = products
    .map(
      (p) => `
    <article class="product-card glass-card">
      <div class="product-thumb" aria-hidden="true">${p.image || '📦'}</div>
      <div class="product-body">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        <span class="product-rating">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))} <span style="color:var(--text-muted)">(${p.rating})</span></span>
        <p class="product-desc">${escapeHtml(p.description)}</p>
        <div class="product-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="btn btn-primary btn-sm" data-add-to-cart="${p._id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `
    )
    .join('');

  // Attach add-to-cart listeners after rendering
  document.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.getAttribute('data-add-to-cart'), btn));
  });
}

/* Basic HTML escaping to keep product text safe when injected via innerHTML */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ----------------------------- Fetch products ------------------------------ */
async function loadProducts() {
  productGrid.innerHTML = `<div class="loading-spinner">Loading products...</div>`;

  const params = new URLSearchParams();
  if (currentCategory !== 'all') params.set('category', currentCategory);
  if (currentSearch) params.set('search', currentSearch);

  try {
    const products = await apiRequest(`/products?${params.toString()}`);
    renderProducts(products);
  } catch (error) {
    productGrid.innerHTML = `<p class="empty-state">Couldn't load products. Is the backend server running?</p>`;
  }
}

/* ----------------------------- Add to cart ---------------------------------- */
async function addToCart(productId, btnEl) {
  if (!Auth.isLoggedIn()) {
    showToast('Please log in to add items to your cart.', 'error');
    setTimeout(() => (window.location.href = 'login.html'), 900);
    return;
  }

  const originalText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = 'Adding...';

  try {
    await apiRequest('/cart', { method: 'POST', body: { productId, quantity: 1 } });
    showToast('Added to cart!');
    refreshCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = originalText;
  }
}

/* ----------------------------- Category filter ------------------------------ */
categoryBar.addEventListener('click', (e) => {
  const pill = e.target.closest('.category-pill');
  if (!pill) return;

  document.querySelectorAll('.category-pill').forEach((p) => p.classList.remove('active'));
  pill.classList.add('active');
  currentCategory = pill.getAttribute('data-category');
  loadProducts();
});

/* ----------------------------- Search ---------------------------------- */
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  currentSearch = searchInput.value.trim();
  loadProducts();
});

/* ----------------------------- Init ---------------------------------- */
document.getElementById('year').textContent = new Date().getFullYear();
loadProducts();
