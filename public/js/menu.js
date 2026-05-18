document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('menuGrid');
  const empty = document.getElementById('menuEmpty');
  const searchInput = document.getElementById('searchInput');
  const filters = document.getElementById('categoryFilters');

  let allProducts = [];
  let activeCategory = 'all';
  let searchTerm = '';

  const render = () => {
    const filtered = allProducts.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const haystack = `${product.name} ${product.description} ${product.category}`.toLowerCase();
      const matchesSearch = haystack.includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = filtered.map((product) => `
      <article class="card menu-card">
        <img class="menu-card-image" src="${product.image}" alt="${product.name}">
        <div class="card-top">
          <div>
            <h3>${product.name}</h3>
            <div class="small">${product.category}</div>
          </div>
          <strong>${RestoApp.money(product.price)}</strong>
        </div>
        <p class="small">${product.description}</p>
        <div class="card-meta">
          <a class="btn btn-primary" href="product-detail.html?id=${product._id}">Details</a>
          <button class="btn" data-add-to-cart="${product._id}">Add to cart</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-add-to-cart]').forEach((button) => {
      button.addEventListener('click', () => {
        const productId = button.getAttribute('data-add-to-cart');
        const product = allProducts.find((item) => item._id === productId);
        if (product) {
          RestoApp.saveCartItem(product, 1);
          button.textContent = 'Added';
          setTimeout(() => {
            button.textContent = 'Add to cart';
          }, 900);
        }
      });
    });
  };

  try {
    const response = await RestoApp.apiFetch('/api/products?limit=1000&page=1');
    allProducts = response.data || [];

    const categories = ['all', ...new Set(allProducts.map((product) => product.category))];
    filters.innerHTML = categories.map((category) => `
      <button class="filter-btn ${category === 'all' ? 'active' : ''}" data-category="${category}">${category}</button>
    `).join('');

    filters.querySelectorAll('[data-category]').forEach((button) => {
      button.addEventListener('click', () => {
        activeCategory = button.getAttribute('data-category');
        filters.querySelectorAll('.filter-btn').forEach((item) => item.classList.remove('active'));
        button.classList.add('active');
        render();
      });
    });

    searchInput.addEventListener('input', () => {
      searchTerm = searchInput.value;
      render();
    });

    render();
  } catch (error) {
    empty.textContent = error.message;
    empty.classList.remove('hidden');
  }
});
