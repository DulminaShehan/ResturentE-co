document.addEventListener('DOMContentLoaded', async () => {
  const productView = document.getElementById('productView');
  const reviewsList = document.getElementById('reviewsList');
  const reviewsEmpty = document.getElementById('reviewsEmpty');
  const reviewForm = document.getElementById('reviewForm');
  const reviewMsg = document.getElementById('reviewMsg');
  const reviewWrap = document.getElementById('reviewFormWrap');

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    productView.innerHTML = '<div class="empty">Missing product id.</div>';
    return;
  }

  const renderReviews = (reviews) => {
    if (!reviews.length) {
      reviewsList.innerHTML = '';
      reviewsEmpty.classList.remove('hidden');
      return;
    }

    reviewsEmpty.classList.add('hidden');
    reviewsList.innerHTML = reviews.map((review) => `
      <article class="review-card">
        <div class="review-row">
          <strong>${review.userId?.name || 'Guest'}</strong>
          <span>${new Date(review.createdAt).toLocaleDateString()}</span>
        </div>
        <div class="status-row">
          <div>${RestoApp.stars(review.rating)}</div>
          <span class="small">${review.rating}/5</span>
        </div>
        <p>${review.comment}</p>
      </article>
    `).join('');
  };

  try {
    const productResponse = await RestoApp.apiFetch(`/api/products/${productId}`);
    const product = productResponse.data;
    const reviews = product.reviews || [];

    productView.innerHTML = `
      <div class="checkout-grid">
        <div>
          <img class="product-image" src="${product.image}" alt="${product.name}">
        </div>
        <div>
          <div class="hero-kicker">Product details</div>
          <h1 class="section-title">${product.name}</h1>
          <div class="status-row">
            <span class="tag tag-${product.isAvailable ? 'confirmed' : 'cancelled'}">${product.isAvailable ? 'Available' : 'Unavailable'}</span>
            <strong>${RestoApp.money(product.price)}</strong>
          </div>
          <p>${product.description}</p>
          <div class="row">
            <div>
              <div class="small">Category</div>
              <strong>${product.category}</strong>
            </div>
            <div>
              <div class="small">Average rating</div>
              <strong>${product.averageRating ?? 'No ratings yet'}</strong>
            </div>
            <div>
              <div class="small">Reviews</div>
              <strong>${product.reviewCount || 0}</strong>
            </div>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary" id="addToCartBtn">Add to cart</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('addToCartBtn').addEventListener('click', () => {
      RestoApp.saveCartItem(product, 1);
    });

    renderReviews(reviews);

    if (!RestoApp.storage.getToken()) {
      reviewWrap.querySelector('form').classList.add('hidden');
      reviewMsg.textContent = 'Please log in to submit a review.';
    }

    reviewForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      reviewMsg.textContent = '';

      try {
        await RestoApp.apiFetch(`/api/products/${productId}/reviews`, {
          method: 'POST',
          body: JSON.stringify({
            rating: Number(document.getElementById('reviewRating').value),
            comment: document.getElementById('reviewComment').value.trim()
          })
        });

        reviewForm.reset();
        const refreshed = await RestoApp.apiFetch(`/api/products/${productId}/reviews`);
        renderReviews(refreshed.data || []);
        reviewMsg.textContent = 'Review submitted successfully.';
      } catch (error) {
        reviewMsg.textContent = error.message;
      }
    });
  } catch (error) {
    productView.innerHTML = `<div class="empty">${error.message}</div>`;
  }
});
