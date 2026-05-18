# RestoLite

Restaurant e-commerce starter built with Express, MongoDB, and a static frontend.

## Run

```bash
npm install
npm run dev
```

Open the app at `http://localhost:5000`.

## Pages

- `index.html` - home page with hero section and featured items
- `menu.html` - searchable, filterable menu with add-to-cart buttons
- `cart.html` - cart management and checkout form
- `orders.html` - customer order history
- `product-detail.html?id=<productId>` - product details and reviews
- `login.html` - sign in
- `register.html` - sign up

## Notes

- JWT tokens are stored in `localStorage`.
- Frontend requests use the backend REST API under `/api`.
- Product images uploaded by admin are served from `/public/uploads/`.
