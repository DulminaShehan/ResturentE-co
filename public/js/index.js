document.addEventListener('DOMContentLoaded', async () => {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const grid = document.getElementById('featuredGrid');
  const empty = document.getElementById('featuredEmpty');

  try {
    const response = await RestoApp.apiFetch('/api/products?limit=6&page=1');
    const products = response.data || [];

    if (!products.length) {
      empty.classList.remove('hidden');
      return;
    }

    grid.innerHTML = products.map((product) => `
      <article class="card">
        <img class="card-image" src="${product.image}" alt="${product.name}">
        <div class="card-top">
          <div>
            <h3>${product.name}</h3>
            <div class="small">${product.category}</div>
          </div>
          <strong>${RestoApp.money(product.price)}</strong>
        </div>
        <p class="small">${product.description}</p>
        <div class="card-meta">
          <a class="btn btn-primary" href="product-detail.html?id=${product._id}">View details</a>
          <button class="btn" data-add-to-cart="${product._id}">Add to cart</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-add-to-cart]').forEach((button) => {
      button.addEventListener('click', async () => {
        const productId = button.getAttribute('data-add-to-cart');
        const product = products.find((item) => item._id === productId);
        if (product) {
          RestoApp.saveCartItem(product, 1);
          button.textContent = 'Added';
          setTimeout(() => {
            button.textContent = 'Add to cart';
          }, 900);
        }
      });
    });
  } catch (error) {
    empty.textContent = error.message;
    empty.classList.remove('hidden');
  }
});
