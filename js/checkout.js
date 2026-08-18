/* ==========================================================================
   MSUNK — checkout.js
   Checkout form validation + order summary + place order flow
   ========================================================================== */

function renderOrderSummary(){
  const wrap = document.getElementById('order-summary-items');
  if(!wrap) return;
  const lines = Cart.lines();
  if(!lines.length){
    window.location.href = 'cart.html';
    return;
  }
  wrap.innerHTML = lines.map(l => `
    <div class="order-item">
      <img src="${l.product.image}" alt="${l.product.name}">
      <div>
        <div class="oi-name">${l.product.name}</div>
        <div class="oi-qty">Qty ${l.qty} ${l.size ? '• ' + l.size : ''} ${l.color ? '• ' + l.color : ''}</div>
      </div>
      <div class="oi-price">$${(l.product.price * l.qty).toFixed(2)}</div>
    </div>`).join('');

  const t = Cart.totals();
  document.getElementById('co-subtotal').textContent = `$${t.subtotal.toFixed(2)}`;
  document.getElementById('co-shipping').textContent = t.shipping === 0 ? 'Free' : `$${t.shipping.toFixed(2)}`;
  document.getElementById('co-tax').textContent = `$${t.tax.toFixed(2)}`;
  document.getElementById('co-total').textContent = `$${t.total.toFixed(2)}`;
  const discountRow = document.getElementById('co-discount-row');
  if(t.discount > 0){
    discountRow.style.display = 'flex';
    document.getElementById('co-discount').textContent = `-$${t.discount.toFixed(2)}`;
  } else {
    discountRow.style.display = 'none';
  }
}

function validateField(field){
  const wrapper = field.closest('.form-field');
  if(!wrapper) return true;
  let valid = true;

  if(field.hasAttribute('required') && !field.value.trim()) valid = false;
  if(field.type === 'email' && field.value){
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
  }
  if(field.name === 'cardNumber' && field.value){
    valid = /^[\d\s]{13,19}$/.test(field.value.trim());
  }
  if(field.name === 'cardExpiry' && field.value){
    valid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(field.value.trim());
  }
  if(field.name === 'cardCvc' && field.value){
    valid = /^\d{3,4}$/.test(field.value.trim());
  }
  if(field.name === 'zip' && field.value){
    valid = field.value.trim().length >= 3;
  }
  if(field.name === 'phone' && field.value){
    valid = field.value.replace(/\D/g,'').length >= 7;
  }

  wrapper.classList.toggle('error', !valid);
  return valid;
}

function initPaymentToggle(){
  const options = document.querySelectorAll('.pay-option');
  options.forEach(opt => {
    opt.addEventListener('click', (e) => {
      // If click is inside the detail form fields, let the browser handle focus/input normally
      if (e.target.closest('.pay-detail')) {
        return;
      }
      options.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      opt.querySelector('input[type="radio"]').checked = true;
    });
  });
}

function initCardFormatting(){
  const cardNum = document.getElementById('cardNumber');
  if(cardNum){
    cardNum.addEventListener('input', () => {
      cardNum.value = cardNum.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
    });
  }
  const expiry = document.getElementById('cardExpiry');
  if(expiry){
    expiry.addEventListener('input', () => {
      let v = expiry.value.replace(/\D/g,'').slice(0,4);
      if(v.length > 2) v = v.slice(0,2) + '/' + v.slice(2);
      expiry.value = v;
    });
  }
}

function initCheckoutForm(){
  const form = document.getElementById('checkout-form');
  if(!form) return;

  renderOrderSummary();
  initPaymentToggle();
  initCardFormatting();

  form.querySelectorAll('input,select,textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input,select,textarea')].filter(f => {
      // skip validation for fields inside inactive payment methods
      const payBlock = f.closest('.pay-detail');
      if(payBlock && !payBlock.closest('.pay-option').classList.contains('active')) return false;
      return true;
    });
    let allValid = true;
    fields.forEach(f => { if(!validateField(f)) allValid = false; });

    if(!allValid){
      Toast.show('Please fix the highlighted fields', 'err');
      const firstError = form.querySelector('.form-field.error');
      if(firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Simulate order placement
    const orderNum = 'MSK-' + Math.floor(100000 + Math.random()*900000);
    document.getElementById('order-number').textContent = orderNum;
    document.getElementById('success-overlay').classList.add('show');
    Cart.clear();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  Catalog.ready().then(initCheckoutForm);
});
