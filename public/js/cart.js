document.addEventListener('DOMContentLoaded', () => {
  const cartList = document.getElementById('cartList');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartTotal = document.getElementById('cartTotal');
  const checkoutForm = document.getElementById('checkoutForm');
  const deliveryAddress = document.getElementById('deliveryAddress');
  const checkoutMsg = document.getElementById('checkoutMsg');
  const clearCartBtn = document.getElementById('clearCartBtn');

  const render = () => {
    const cart = RestoApp.storage.getCart();
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = RestoApp.money(total);
    RestoApp.updateCartCount();

    if (!cart.length) {
      cartList.innerHTML = '';
      cartEmpty.classList.remove('hidden');
      return;
    }

    cartEmpty.classList.add('hidden');
    cartList.innerHTML = cart.map((item) => `
      <article class="cart-item">
        <div class="cart-row">
          <div class="row" style="gap: 14px; align-items: flex-start;">
            <img class="card-image" style="width:96px;height:84px;aspect-ratio:auto;" src="${item.image}" alt="${item.name}">
            <div>
              <h3>${item.name}</h3>
              <div class="small">${RestoApp.money(item.price)} each</div>
            </div>
          </div>
          <strong>${RestoApp.money(item.price * item.quantity)}</strong>
        </div>
        <div class="status-row">
          <div class="qty-control">
            <button type="button" data-dec="${item.productId}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-inc="${item.productId}">+</button>
          </div>
          <button class="btn" type="button" data-remove="${item.productId}">Remove</button>
        </div>
      </article>
    `).join('');

    cartList.querySelectorAll('[data-dec]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.getAttribute('data-dec');
        const current = RestoApp.storage.getCart().find((item) => item.productId === id);
        if (current) {
          RestoApp.updateCartQuantity(id, current.quantity - 1);
          render();
        }
      });
    });

    cartList.querySelectorAll('[data-inc]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.getAttribute('data-inc');
        const current = RestoApp.storage.getCart().find((item) => item.productId === id);
        if (current) {
          RestoApp.updateCartQuantity(id, current.quantity + 1);
          render();
        }
      });
    });

    cartList.querySelectorAll('[data-remove]').forEach((button) => {
      button.addEventListener('click', () => {
        RestoApp.removeCartItem(button.getAttribute('data-remove'));
        render();
      });
    });
  };

  clearCartBtn.addEventListener('click', () => {
    RestoApp.storage.clearCart();
    render();
  });

  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    checkoutMsg.textContent = '';

    const token = RestoApp.storage.getToken();
    if (!token) {
      checkoutMsg.textContent = 'Please log in before placing an order.';
      window.location.href = 'login.html';
      return;
    }

    const cart = RestoApp.storage.getCart();
    if (!cart.length) {
      checkoutMsg.textContent = 'Your cart is empty.';
      return;
    }

    try {
      const items = cart.map((item) => ({ productId: item.productId, quantity: item.quantity }));
      await RestoApp.apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ items, deliveryAddress: deliveryAddress.value.trim() })
      });

      RestoApp.storage.clearCart();
      checkoutForm.reset();
      checkoutMsg.textContent = 'Order placed successfully.';
      render();
    } catch (error) {
      checkoutMsg.textContent = error.message;
    }
  });

  render();
});
