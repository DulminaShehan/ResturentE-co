const API_BASE = '';

const storage = {
  getToken: () => localStorage.getItem('token'),
  setToken: (token) => localStorage.setItem('token', token),
  clearToken: () => localStorage.removeItem('token'),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
  getCart: () => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]');
    } catch {
      return [];
    }
  },
  setCart: (cart) => localStorage.setItem('cart', JSON.stringify(cart)),
  clearCart: () => localStorage.removeItem('cart')
};

function money(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount || 0));
}

function stars(rating) {
  const value = Math.round(Number(rating || 0));
  return Array.from({ length: 5 }, (_, index) => `<span class="star">${index < value ? '★' : '☆'}</span>`).join('');
}

function setAuthUI() {
  const token = storage.getToken();
  document.querySelectorAll('[data-auth-only]').forEach((el) => {
    el.classList.toggle('hidden', !token);
  });
  document.querySelectorAll('[data-guest-only]').forEach((el) => {
    el.classList.toggle('hidden', !!token);
  });
}

function setNavActive() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === page);
  });
}

function renderHeader() {
  setAuthUI();
  setNavActive();
  const cartCount = storage.getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cartCount;
  });

  document.querySelectorAll('#logoutBtn').forEach((button) => {
    button.onclick = () => {
      storage.clearToken();
      storage.setUser(null);
      window.location.href = 'index.html';
    };
  });
}

function updateCartCount() {
  const cartCount = storage.getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cartCount;
  });
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = storage.getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = payload?.message || payload?.error || 'Request failed';
    throw new Error(message);
  }

  return payload;
}

function saveCartItem(product, quantity = 1) {
  const cart = storage.getCart();
  const existing = cart.find((item) => item.productId === product._id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity
    });
  }

  storage.setCart(cart);
  updateCartCount();
}

function removeCartItem(productId) {
  const cart = storage.getCart().filter((item) => item.productId !== productId);
  storage.setCart(cart);
  updateCartCount();
}

function updateCartQuantity(productId, quantity) {
  const cart = storage.getCart();
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return;
  item.quantity = Math.max(1, quantity);
  storage.setCart(cart);
  updateCartCount();
}

window.RestoApp = {
  apiFetch,
  storage,
  money,
  stars,
  renderHeader,
  saveCartItem,
  removeCartItem,
  updateCartQuantity,
  updateCartCount
};

document.addEventListener('DOMContentLoaded', renderHeader);
