/* =========================================================================
   AESTHETIC ENHANCEMENTS — JS
   Powers the cursor-spotlight effect on product cards (see aesthetic.css,
   section 3). Safe to include on every page — it simply does nothing on
   pages without .product-card elements.
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Re-run this whenever new product cards get added to the page
  // (e.g. after a category filter or search re-renders the grid).
  function attachSpotlightListeners() {
    document.querySelectorAll('.product-card').forEach((card) => {
      // Avoid attaching the same listener twice if this runs again
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x}%`);
        card.style.setProperty('--my', `${y}%`);
      });
    });
  }

  attachSpotlightListeners();

  // The product grid on index.html gets re-rendered dynamically (filters,
  // search, add-to-cart re-renders). Watch for that and re-bind each time.
  const grid = document.getElementById('product-grid');
  if (grid) {
    const observer = new MutationObserver(attachSpotlightListeners);
    observer.observe(grid, { childList: true });
  }
});
