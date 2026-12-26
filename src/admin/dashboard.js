import { supabase } from '../lib/supabase.js';

const app = document.getElementById('adminApp');

function showMessage(message) {
  app.textContent = message;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function showLogin() {
  app.innerHTML = `
    <h2>Admin Login</h2>
    <p>Sign in to manage customer orders.</p>
    <form id="loginForm">
      <label>Email</label>
      <input name="email" type="email" required
        style="display:block;width:100%;padding:12px;margin:8px 0 16px">
      <label>Password</label>
      <input name="password" type="password" required
        style="display:block;width:100%;padding:12px;margin:8px 0 16px">
      <button type="submit" style="padding:12px 22px;cursor:pointer">
        Sign in
      </button>
    </form>
    <p id="loginMessage"></p>
  `;

  document.getElementById('loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const button = form.querySelector('button');
    const message = document.getElementById('loginMessage');
    const data = new FormData(form);

    button.disabled = true;
    message.textContent = 'Signing in...';

    const { error } = await supabase.auth.signInWithPassword({
      email: data.get('email'),
      password: data.get('password')
    });

    if (error) {
      message.textContent = 'Login failed. Check your email and password.';
      button.disabled = false;
      return;
    }

    await checkAdmin();
  });
}

async function checkAdmin() {
  showMessage('Checking administrator access...');

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    showLogin();
    return;
  }

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    await supabase.auth.signOut();
    showMessage('Access denied. This account is not an administrator.');
    setTimeout(showLogin, 1800);
    return;
  }

  await loadOrders();
}
async function loadProducts() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('name');

  if (error) {
    alert('Could not load products.');
    console.error(error);
    return;
  }

  renderProducts(products || []);
}

function renderProducts(products) {
  const section = document.getElementById('productsSection');
  if (!section) return;

  section.innerHTML = `
    <h2>Product Management</h2>
    <button id="addProductBtn">Add New Product</button>
    <div id="productsList"></div>
  `;

  document.getElementById('addProductBtn').onclick = () => {
    showProductForm();
  };

  const list = document.getElementById('productsList');

  products.forEach(product => {
    const card = document.createElement('div');
    card.style.cssText = 'border:1px solid #ddd;padding:15px;margin:12px 0;border-radius:10px';

    card.innerHTML = `
      <h3>${escapeHTML(product.name)}</h3>
      <p>Price: ${escapeHTML(product.price_jod)} JOD</p>
      <button class="editProduct">Edit</button>
      <button class="deleteProduct">Delete</button>
    `;

    card.querySelector('.editProduct').onclick = () => showProductForm(product);

    card.querySelector('.deleteProduct').onclick = async () => {
      if (!confirm('Delete this product?')) return;

      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', product.id);

      if (error) {
        alert('Could not delete product.');
        return;
      }

      loadProducts();
    };

    list.append(card);
  });
}

async function showProductForm(product = null) {
  const name = prompt('Product name:', product?.name || '');
  if (name === null || !name.trim()) return;

  const price = prompt('Product price in JOD:', product?.price_jod || '');
  if (price === null || price.trim() === '' || isNaN(Number(price)) || Number(price) <= 0) {
    alert('Please enter a valid price.');
    return;
  }

  const category = prompt('Product category:', product?.category || '');
  if (category === null) return;

  const description = prompt('Product description:', product?.description || '');
  if (description === null) return;

  const imageUrl = prompt('Product image URL:', product?.image_url || '');
  if (imageUrl === null) return;
  const sourceUrl = prompt('Product source URL:', product?.source_url || '');
  if (sourceUrl === null) return;

  const productData = {
    source_url: sourceUrl.trim(),
    price_checked_at: product?.price_checked_at || new Date().toISOString(),
    sku: product?.sku || 'PROD-' + Date.now(),
    name: name.trim(),
    price_jod: Number(price),
    category: category.trim(),
    description: description.trim(),
    image_url: imageUrl.trim(),
    is_active: true
  };

  let result;

  if (product) {
    result = await supabase
      .from('products')
      .update(productData)
      .eq('id', product.id);
  } else {
    result = await supabase
      .from('products')
      .insert(productData);
  }

  if (result.error) {
    alert('Could not save product: ' + result.error.message);
  
    console.error(result.error);
    return;
  }

  alert('Product saved successfully!');
  loadProducts();
}


async function loadOrders() {
  showMessage('Loading orders...');

  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    showMessage('Could not load orders. Please try again.');
    console.error(error);
    return;
  }

  renderOrders(orders || []);
  loadProducts();
}

function renderOrders(orders) {
    const pendingCount = orders.filter(order => order.status === 'pending').length;
  const confirmedCount = orders.filter(order => order.status === 'confirmed').length;
  const completedCount = orders.filter(order => order.status === 'completed').length;
  app.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div>
        <h2>Customer Orders</h2>

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:15px;margin:20px 0">

  <div style="background:#e8efff;padding:18px;border-radius:12px">
    <h3>Total Orders</h3>
    <h2>${orders.length}</h2>
  </div>

  <div style="background:#fff3d6;padding:18px;border-radius:12px">
    <h3>Pending</h3>
    <h2>${pendingCount}</h2>
  </div>

  <div style="background:#e0f2fe;padding:18px;border-radius:12px">
    <h3>Confirmed</h3>
    <h2>${confirmedCount}</h2>
  </div>

  <div style="background:#dcfce7;padding:18px;border-radius:12px">
    <h3>Completed</h3>
    <h2>${completedCount}</h2>
  </div>

</div>
      </div>
      <button id="refreshBtn" style="padding:10px 18px;cursor:pointer">
  Refresh Orders
</button>

<button id="logoutBtn" style="padding:10px 18px;cursor:pointer">
  Sign out
</button>
    </div>
    <div id="ordersList"></div>
    <section id="productsSection"></section>
  `;

  const list = document.getElementById('ordersList');

  if (!orders.length) {
    list.textContent = 'No orders have been received yet.';
  }

  orders.forEach((order) => {
    const card = document.createElement('section');
    card.style.cssText = 'border:1px solid #dbe2ea;border-radius:12px;padding:18px;margin-top:18px';

    const items = Array.isArray(order.items) ? order.items : [];

    card.innerHTML = `
      <h3>Order #${escapeHTML(order.id.slice(0, 8))}</h3>
      <p><strong>Customer:</strong> ${escapeHTML(order.customer_name)}</p>
      <p><strong>Phone:</strong> ${escapeHTML(order.phone)}</p>
      <p><strong>Location:</strong> ${escapeHTML(order.location)}</p>
      <p><strong>Notes:</strong> ${escapeHTML(order.notes || 'None')}</p>
      <p><strong>Total:</strong> ${escapeHTML(order.total_jod)} JOD</p>
      <p><strong>Date:</strong> ${escapeHTML(new Date(order.created_at).toLocaleString())}</p>
      <h4>Products</h4>
      <ul>
        ${items.map(item => `
          <li>${escapeHTML(item.name)} — Quantity: ${escapeHTML(item.quantity)}</li>
        `).join('')}
      </ul>
      <label>Status: </label>
      <select data-order-id="${escapeHTML(order.id)}">
        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
        <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
        <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
      </select>
      <span class="statusMessage" style="margin-left:10px"></span>
    `;

    list.append(card);
  });

  list.addEventListener('change', async (event) => {
    const select = event.target.closest('select[data-order-id]');
    if (!select) return;

    const message = select.parentElement.querySelector('.statusMessage');
    select.disabled = true;
    message.textContent = 'Saving...';

    const { error } = await supabase
      .from('orders')
      .update({ status: select.value })
      .eq('id', select.dataset.orderId);

    select.disabled = false;
    message.textContent = error ? 'Could not save.' : 'Saved!';
    
    if (error) console.error(error);
  });
  
  document.getElementById('refreshBtn').addEventListener('click', async () => {
    await loadOrders();
  });
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await supabase.auth.signOut();
    showLogin();
  });
}

checkAdmin();
// Trigger fresh deployment