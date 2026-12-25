import './styles.css';
import { createCart } from './lib/cart.js';
import { formatJod } from './lib/money.js';
import { loadProducts } from './lib/supabase.js';
import { mountCart } from './pages/cart.js';
import { mountCatalog } from './pages/catalog.js';

const cart = createCart();
let products = [];

const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
let toastTimer;

function showToast(message) {
  toastMessage.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

const catalog = mountCatalog({
  getProducts: () => products,
  formatJod,
  onAdd(product) {
    cart.add(product);
    cartView.render();
    showToast(`${product.name} added to your cart`);
  },
  onWish(selected) {
    showToast(selected ? 'Saved on this page' : 'Removed from this page');
  }
});

const cartView = mountCart({ cart, formatJod, onToast: showToast });

async function start() {
  const loaded = await loadProducts();
  products = Array.isArray(loaded) ? loaded : [];
  catalog.render();
}

start();
