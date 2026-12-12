
const API = '/api';

let products = [];
let cart = JSON.parse(localStorage.getItem('shopeasy_cart') || '[]');
let token = localStorage.getItem('shopeasy_token') || '';
let isRegister = false;

const grid = document.getElementById('productGrid');
const message = document.getElementById('productMessage');

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`API returned HTML instead of JSON: ${url}`);
  }

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

// SECURITY
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// LOAD PRODUCTS
async function loadProducts() {
  try {
    products = await apiRequest(`${API}/products`);
    message.textContent = `${products.length} products`;
    renderProducts();
    renderCart();
  } catch (error) {
    console.error(error);
    message.textContent = error.message;
    grid.innerHTML = '<p>Products loading failed.</p>';
  }
}

// DISPLAY PRODUCTS
function renderProducts() {
  if (!products.length) {
    grid.innerHTML = '<p>No products available yet.</p>';
    return;
  }

  grid.innerHTML = products.map(p => `
    <article class="product-card">
      ${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" onerror="this.style.visibility='hidden'">` : ''}
      <div class="product-info">
        <small>${escapeHtml(p.category || 'General')}</small>
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.description || '')}</p>
        <div class="product-bottom">
          <strong>₹${Number(p.price).toFixed(2)}</strong>
          <button class="add-button" onclick="addToCart(${Number(p.id)})">
            Add to cart
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

// CART
function saveCart() {
  localStorage.setItem('shopeasy_cart', JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const item = cart.find(x => x.productId === id);

  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ productId: id, quantity: 1 });
  }

  saveCart();
  document.getElementById('cartPanel').classList.add('open');
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;

  const box = document.getElementById('cartItems');
  let total = 0;

  box.innerHTML = cart.map(item => {
    const p = products.find(x => x.id === item.productId);

    if (!p) return '';

    total += Number(p.price) * item.quantity;

    return `
      <div class="cart-row">
        <span>
          ${escapeHtml(p.name)} × ${item.quantity}<br>
          ₹${(Number(p.price) * item.quantity).toFixed(2)}
        </span>
        <button onclick="removeFromCart(${p.id})">Remove</button>
      </div>
    `;
  }).join('') || '<p>Your cart is empty.</p>';

  document.getElementById('cartTotal').textContent =
    `Total: ₹${total.toFixed(2)}`;
}

function removeFromCart(id) {
  cart = cart.filter(item => item.productId !== id);
  saveCart();
}

// PANELS
document.getElementById('cartOpen').addEventListener('click', () => {
  document.getElementById('cartPanel').classList.add('open');
});

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.remove('open');
  });
});

document.getElementById('loginOpen').addEventListener('click', () => {
  document.getElementById('loginModal').classList.add('open');
});

// MY ORDERS WITH PRODUCT DETAILS
async function loadMyOrders() {
  const list = document.getElementById('myOrdersList');

  document.getElementById('myOrdersPanel').classList.add('open');

  if (!token) {
    list.innerHTML = '<p>Please login to view your orders.</p>';
    return;
  }

  list.innerHTML = '<p>Loading your orders...</p>';

  try {
    const orders = await apiRequest(`${API}/orders/my-orders`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!orders.length) {
      list.innerHTML = '<p>No orders found.</p>';
      return;
    }

    list.innerHTML = orders.map(order => `
      <div class="order-card">
        <h3>Order #${order.id}</h3>

        <p>
          Date:
          ${order.created_at
            ? new Date(order.created_at).toLocaleDateString()
            : 'N/A'}
        </p>

        <p>
          Status: <strong>${escapeHtml(order.status)}</strong>
        </p>

        <div class="order-products">
          <h4>Products Ordered</h4>

          ${
            order.items && order.items.length
              ? order.items.map(item => `
                <div class="cart-row">
                  <div>
                    <strong>${escapeHtml(item.productName)}</strong>
                    <p>Quantity: ${Number(item.quantity)}</p>
                    <p>Price: ₹${Number(item.price).toFixed(2)}</p>
                    <p>
                      Subtotal:
                      ₹${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                    </p>
                  </div>
                </div>
              `).join('')
              : '<p>Product details unavailable.</p>'
          }
        </div>

        <h3>Total: ₹${Number(order.total_amount).toFixed(2)}</h3>
      </div>
    `).join('');

  } catch (error) {
    list.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

document.getElementById('myOrdersOpen')
  .addEventListener('click', loadMyOrders);

// LOGIN / REGISTER TOGGLE
document.getElementById('toggleAuth').addEventListener('click', () => {
  isRegister = !isRegister;

  document.getElementById('authTitle').textContent =
    isRegister ? 'Create account' : 'Login';

  document.getElementById('authName').hidden = !isRegister;
  document.getElementById('authName').required = isRegister;

  document.getElementById('authSubmit').textContent =
    isRegister ? 'Register' : 'Login';

  document.getElementById('toggleAuth').textContent =
    isRegister
      ? 'Already have an account? Login'
      : 'Create an account';
});

// LOGIN / REGISTER
document.getElementById('authForm').addEventListener('submit', async e => {
  e.preventDefault();

  const body = {
    name: document.getElementById('authName').value,
    email: document.getElementById('authEmail').value,
    password: document.getElementById('authPassword').value
  };

  try {
    const data = await apiRequest(
      `${API}/auth/${isRegister ? 'register' : 'login'}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      }
    );

    document.getElementById('authMessage').textContent = data.message;

    if (!isRegister) {
      token = data.token;
      localStorage.setItem('shopeasy_token', token);

      document.getElementById('loginOpen').textContent = data.user.name;
      document.getElementById('loginModal').classList.remove('open');
    }

  } catch (error) {
    document.getElementById('authMessage').textContent = error.message;
  }
});

// PLACE ORDER
document.getElementById('checkoutButton').addEventListener('click', async () => {
  if (!cart.length) {
    alert('Your cart is empty.');
    return;
  }

  if (!token) {
    document.getElementById('cartPanel').classList.remove('open');
    document.getElementById('loginModal').classList.add('open');
    document.getElementById('authMessage').textContent =
      'Please login before placing an order.';
    return;
  }

  try {
    const data = await apiRequest(`${API}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ items: cart })
    });

    alert(`Order placed successfully! Order ID: ${data.orderId}`);

    cart = [];
    saveCart();

    await loadProducts();

    document.getElementById('cartPanel').classList.remove('open');

    // Refresh orders after checkout
    await loadMyOrders();

  } catch (error) {
    alert(error.message);
  }
});

// INITIAL LOAD
loadProducts();
renderCart();
