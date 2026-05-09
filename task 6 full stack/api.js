/* ============================================================
   NEXMART — api.js  (Task 6)
   All HTTP calls live here. UI code only calls these functions.
   Supports FakeStoreAPI AND local JSON Server (db.json).
   ============================================================ */

/* ── Switch between FakeStoreAPI (live) or JSON Server (local)
      Set USE_LOCAL = true if you run: npx json-server --watch data/products.json --port 3000
      Set USE_LOCAL = false to use FakeStoreAPI online                             ── */
const USE_LOCAL = false;

const BASE_URL = USE_LOCAL
  ? 'http://localhost:3000'          // JSON Server
  : 'https://fakestoreapi.com';      // FakeStoreAPI

/* ── Helper: unified fetch with error checking ── */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  return res.json();
}

/* ════════════════════════════
   GET — Fetch all products
   ════════════════════════════ */
async function fetchProducts() {
  const data = await apiFetch('/products');

  /* Normalise FakeStoreAPI shape → NEXMART shape */
  if (!USE_LOCAL) {
    return data.map(p => ({
      id:            p.id,
      title:         p.title,
      price:         Math.round(p.price * 83),          // USD → INR
      originalPrice: Math.round(p.price * 83 * 1.2),    // synthetic original
      category:      capitalise(p.category),
      rating:        p.rating?.rate ?? 4.0,
      reviews:       p.rating?.count ?? 100,
      badge:         pickBadge(p.id),
      desc:          p.description,
      image:         p.image,
    }));
  }

  return data; // JSON Server already uses NEXMART shape
}

/* ════════════════════════════
   POST — Add a product
   ════════════════════════════ */
async function addProduct(product) {
  const created = await apiFetch('/products', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(product),
  });

  /* FakeStoreAPI echoes back the product with a fake id.
     We inject the real fields so the card renders correctly. */
  return {
    id:            created.id || Date.now(),
    title:         product.title,
    price:         product.price,
    originalPrice: Math.round(product.price * 1.2),
    category:      product.category,
    rating:        4.0,
    reviews:       0,
    badge:         'new',
    desc:          product.desc || 'Newly added product.',
    image:         product.image || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500&q=80',
  };
}

/* ════════════════════════════
   DELETE — Remove a product
   ════════════════════════════ */
async function deleteProduct(id) {
  await apiFetch(`/products/${id}`, { method: 'DELETE' });
}

/* ════════════════════════════
   Helpers
   ════════════════════════════ */
function capitalise(str) {
  return str
    .split(/[\s/]+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function pickBadge(id) {
  const map = { 0: '', 1: 'hot', 2: 'new', 3: 'sale' };
  return map[id % 4];
}