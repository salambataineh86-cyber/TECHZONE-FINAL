import { submitOrder } from '../lib/supabase.js';

function displayableImage(src) {
  if (typeof src !== 'string' || src.length === 0 || src.startsWith('data:')) return '';
  if (src.startsWith('/') || src.startsWith('https://') || src.startsWith('http://')) return src;
  return '';
}

export function mountCart({ cart, formatJod, onToast }) {
  const countEl = document.getElementById('cartCount');
  const openCart = document.getElementById('openCart');
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('overlay');
  const cartItems = document.getElementById('cartItems');
  const drawerCount = document.getElementById('drawerCount');
  const subtotal = document.getElementById('subtotal');
  const checkoutBtn = document.getElementById('checkoutBtn');

  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) document.getElementById('closeCart').focus();
    else openCart.focus();
  }

  function render() {
    const count = cart.count();
    const entries = cart.entries();

    countEl.textContent = String(count);
    openCart.setAttribute('aria-label', `Open shopping cart, ${count} ${count === 1 ? 'item' : 'items'}`);
    drawerCount.textContent = `(${count} ${count === 1 ? 'item' : 'items'})`;
    cartItems.replaceChildren();

    if (!entries.length) {
      const empty = document.createElement('div');
      empty.className = 'cart-empty';
      empty.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L22 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>';

      const title = document.createElement('strong');
      title.textContent = 'Your cart is empty.';
      empty.append(title, document.createTextNode('Products you add will show up here.'));
      cartItems.append(empty);
    } else {
      entries.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'cart-row';

        const imageSrc = displayableImage(item.image);

        if (imageSrc) {
          const image = document.createElement('img');
          image.className = 'cart-thumb';
          image.src = imageSrc;
          image.alt = '';
          row.append(image);
        } else {
          const thumb = document.createElement('div');
          thumb.className = 'cart-thumb';
          thumb.setAttribute('aria-hidden', 'true');
          row.append(thumb);
        }

        const info = document.createElement('div');
        const name = document.createElement('div');
        name.className = 'cart-row-name';
        name.textContent = item.name;

        const price = document.createElement('div');
        price.className = 'cart-row-price';
        price.textContent = formatJod(item.priceFils);

        const quantity = document.createElement('div');
        quantity.className = 'quantity';
        quantity.setAttribute('aria-label', `Quantity for ${item.name}`);

        const decrease = document.createElement('button');
        decrease.type = 'button';
        decrease.dataset.quantity = item.id;
        decrease.dataset.delta = '-1';
        decrease.setAttribute('aria-label', `Decrease ${item.name} quantity`);
        decrease.textContent = '−';

        const amount = document.createElement('span');
        amount.textContent = String(item.quantity);

        const increase = document.createElement('button');
        increase.type = 'button';
        increase.dataset.quantity = item.id;
        increase.dataset.delta = '1';
        increase.setAttribute('aria-label', `Increase ${item.name} quantity`);
        increase.textContent = '+';

        quantity.append(decrease, amount, increase);
        info.append(name, price, quantity);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-item';
        remove.dataset.remove = item.id;
        remove.setAttribute('aria-label', `Remove ${item.name}`);
        remove.textContent = 'Remove';

        row.append(info, remove);
        cartItems.append(row);
      });
    }

    subtotal.textContent = formatJod(cart.subtotalFils());
    checkoutBtn.disabled = count === 0;
  }

  function openOrderForm() {
    const oldForm = document.getElementById('orderFormOverlay');
    if (oldForm) oldForm.remove();

    const formOverlay = document.createElement('div');
    formOverlay.id = 'orderFormOverlay';

    Object.assign(formOverlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '10000',
      background: 'rgba(0,0,0,0.65)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      overflowY: 'auto'
    });

    const panel = document.createElement('div');

    Object.assign(panel.style, {
      background: '#fff',
      color: '#172033',
      width: '100%',
      maxWidth: '440px',
      padding: '24px',
      borderRadius: '16px',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxSizing: 'border-box'
    });

    panel.innerHTML = `
      <h2 style="margin:0 0 8px">Complete Your Order</h2>
      <p style="margin:0 0 18px;color:#64748b">
        Enter your details to submit your order request.
      </p>
      <form id="customerOrderForm">
        <label style="display:block;margin-bottom:6px">Full name</label>
        <input name="customerName" required maxlength="100"
          placeholder="Your full name"
          style="width:100%;padding:12px;margin-bottom:14px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box">

        <label style="display:block;margin-bottom:6px">Phone number</label>
        <input name="phone" type="tel" required maxlength="30"
          placeholder="Your phone number"
          style="width:100%;padding:12px;margin-bottom:14px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box">

        <label style="display:block;margin-bottom:6px">Location</label>
        <input name="location" required maxlength="200"
          placeholder="City / Area"
          style="width:100%;padding:12px;margin-bottom:14px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box">

        <label style="display:block;margin-bottom:6px">Notes (optional)</label>
        <textarea name="notes" maxlength="500"
          placeholder="Any additional details?"
          style="width:100%;padding:12px;margin-bottom:18px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;min-height:75px"></textarea>

        <p style="font-weight:bold;margin-bottom:16px">
          Total: ${formatJod(cart.subtotalFils())}
        </p>

        <button type="submit" id="submitOrderBtn"
          style="width:100%;padding:13px;background:#1769aa;color:white;border:0;border-radius:8px;font-weight:bold;cursor:pointer">
          Submit Order Request
        </button>

        <button type="button" id="cancelOrderBtn"
          style="width:100%;padding:12px;margin-top:8px;background:#e2e8f0;color:#172033;border:0;border-radius:8px;cursor:pointer">
          Cancel
        </button>
      </form>
    `;

    formOverlay.append(panel);
    document.body.append(formOverlay);

    document.getElementById('cancelOrderBtn').addEventListener('click', () => {
      formOverlay.remove();
    });

    formOverlay.addEventListener('click', (event) => {
      if (event.target === formOverlay) formOverlay.remove();
    });

    document.getElementById('customerOrderForm').addEventListener('submit', async (event) => {
      event.preventDefault();

      const form = event.currentTarget;
      const submitBtn = document.getElementById('submitOrderBtn');
      const formData = new FormData(form);

      const entries = cart.entries();

      if (!entries.length) {
        onToast('Your cart is empty.');
        formOverlay.remove();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        await submitOrder({
          customerName: String(formData.get('customerName')).trim(),
          phone: String(formData.get('phone')).trim(),
          location: String(formData.get('location')).trim(),
          notes: String(formData.get('notes') || '').trim(),
          items: entries.map((item) => ({
            product_id: item.id,
            name: item.name,
            price_jod: Number(item.priceFils) / 1000,
            quantity: item.quantity
          })),
          totalJod: Number((cart.subtotalFils() / 1000).toFixed(3))
        });

        entries.forEach((item) => cart.remove(item.id));
        render();
        formOverlay.remove();
        setDrawer(false);
        const paymentOverlay = document.createElement('div');

paymentOverlay.style.cssText = `
  position:fixed;
  inset:0;
  z-index:10001;
  background:rgba(0,0,0,0.7);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:16px;
`;

paymentOverlay.innerHTML = `
  <div style="background:white;color:#172033;padding:25px;border-radius:16px;width:100%;max-width:420px;text-align:center">
    <h2>Order Submitted Successfully!</h2>
    <p>Your order has been received.</p>
    <h3>Wallet Payment</h3>
    <p>Please contact the store administrator to receive the official wallet number.</p>
    <p style="color:#dc2626;font-weight:bold">
      Do not send any payment before receiving the official wallet number.
    </p>
    <button id="closePaymentInfo" style="width:100%;padding:12px;background:#1769aa;color:white;border:0;border-radius:8px;cursor:pointer">
      Close
    </button>
  </div>
`;

document.body.append(paymentOverlay);

document.getElementById('closePaymentInfo').addEventListener('click', () => {
  paymentOverlay.remove();
});

paymentOverlay.addEventListener('click', (event) => {
  if (event.target === paymentOverlay) paymentOverlay.remove();
});
      } catch (error) {
        console.error(error);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Order Request';
        onToast('Could not submit your order. Please try again.');
      }
    });
  }

  cartItems.addEventListener('click', (event) => {
    const quantityButton = event.target.closest('[data-quantity]');
    const removeButton = event.target.closest('[data-remove]');

    if (quantityButton) {
      cart.change(quantityButton.dataset.quantity, Number(quantityButton.dataset.delta));
    }

    if (removeButton) {
      cart.remove(removeButton.dataset.remove);
    }

    render();
  });

  openCart.addEventListener('click', () => setDrawer(true));
  document.getElementById('closeCart').addEventListener('click', () => setDrawer(false));
  overlay.addEventListener('click', () => setDrawer(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false);
  });

  checkoutBtn.addEventListener('click', openOrderForm);

  render();

  return { render, open: () => setDrawer(true) };
}