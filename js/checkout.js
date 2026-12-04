/**
 * + Pharmacy — Checkout & Payment Gateway Logic
 * Handles 3-step checkout flow:
 *   1. Customer Details
 *   2. Payment Method (Mastercard, VISA, PayPal, Cash on Delivery)
 *   3. Order Confirmation & Cart Clearing
 */

const CART_STORAGE_KEY = 'pharmacy_cart_v1';
const DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 500;

let cart = loadCart();
let customerInfo = {};

const emptyCheckout = document.getElementById('empty-checkout');
const checkoutCard = document.getElementById('checkout-card');

const step1Panel = document.getElementById('step-1-panel');
const step2Panel = document.getElementById('step-2-panel');
const step3Panel = document.getElementById('step-3-panel');

const stepCircles = [
  document.getElementById('step-circle-1'),
  document.getElementById('step-circle-2'),
  document.getElementById('step-circle-3'),
];
const stepLabels = [
  document.getElementById('step-label-1'),
  document.getElementById('step-label-2'),
  document.getElementById('step-label-3'),
];
const stepLines = [
  document.getElementById('step-line-1'),
  document.getElementById('step-line-2'),
];

const cardFields = document.getElementById('card-fields');
const paypalFields = document.getElementById('paypal-fields');
const codFields = document.getElementById('cod-fields');

const cardNumberInput = document.getElementById('card-number');
const cardHolderInput = document.getElementById('card-holder');
const cardMonthSelect = document.getElementById('card-month');
const cardYearSelect = document.getElementById('card-year');
const cardCvcInput = document.getElementById('card-cvc');
const paypalEmailInput = document.getElementById('paypal-email');

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ==================== STEPPER UI ====================

function setStep(activeStep) {
  step1Panel.classList.toggle('hidden', activeStep !== 1);
  step2Panel.classList.toggle('hidden', activeStep !== 2);
  step3Panel.classList.toggle('hidden', activeStep !== 3);

  stepCircles.forEach((circle, idx) => {
    const stepNum = idx + 1;
    const label = stepLabels[idx];

    if (stepNum < activeStep) {
      // Completed step
      circle.innerHTML = '✓';
      circle.className = 'w-8 h-8 rounded-full border-2 border-pharmacy-500 bg-pharmacy-500 text-white text-xs font-bold flex items-center justify-center transition-colors';
      label.className = 'text-[11px] sm:text-xs font-bold tracking-wide uppercase text-slate-700';
    } else if (stepNum === activeStep) {
      // Current step
      circle.textContent = String(stepNum);
      circle.className = 'w-8 h-8 rounded-full border-2 border-pharmacy-500 bg-white text-pharmacy-600 text-xs font-bold flex items-center justify-center ring-4 ring-pharmacy-100 transition-colors';
      label.className = 'text-[11px] sm:text-xs font-bold tracking-wide uppercase text-slate-900';
    } else {
      // Upcoming step
      circle.textContent = String(stepNum);
      circle.className = 'w-8 h-8 rounded-full border-2 border-slate-300 bg-white text-slate-400 text-xs font-bold flex items-center justify-center transition-colors';
      label.className = 'text-[11px] sm:text-xs font-semibold tracking-wide uppercase text-slate-400';
    }
  });

  stepLines[0].className = activeStep >= 2 ? 'flex-1 h-0.5 bg-pharmacy-500 mx-2 sm:mx-4 -mt-5 transition-colors' : 'flex-1 h-0.5 bg-slate-200 mx-2 sm:mx-4 -mt-5 transition-colors';
  stepLines[1].className = activeStep >= 3 ? 'flex-1 h-0.5 bg-pharmacy-500 mx-2 sm:mx-4 -mt-5 transition-colors' : 'flex-1 h-0.5 bg-slate-200 mx-2 sm:mx-4 -mt-5 transition-colors';
}

// ==================== ORDER TOTALS & SELECTS ====================

function getOrderTotals() {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  return { itemCount, subtotal, delivery, total };
}

function renderTotals() {
  const { itemCount, subtotal, delivery, total } = getOrderTotals();
  document.getElementById('step1-item-count').textContent = `${itemCount} item${itemCount === 1 ? '' : 's'}`;
  document.getElementById('summary-item-count').textContent = String(itemCount);
  document.getElementById('summary-subtotal').textContent = `৳${subtotal}`;
  document.getElementById('summary-delivery').textContent = delivery === 0 ? 'FREE' : `৳${delivery}`;
  document.getElementById('summary-total').textContent = `৳${total}`;
}

function populateExpiryOptions() {
  for (let m = 1; m <= 12; m += 1) {
    const opt = document.createElement('option');
    const val = String(m).padStart(2, '0');
    opt.value = val;
    opt.textContent = val;
    cardMonthSelect.appendChild(opt);
  }

  const currentYear = new Date().getFullYear();
  for (let y = 0; y <= 10; y += 1) {
    const opt = document.createElement('option');
    const yr = String(currentYear + y);
    opt.value = yr;
    opt.textContent = yr;
    cardYearSelect.appendChild(opt);
  }
}

// ==================== PAYMENT METHOD SWITCHING ====================

function updatePaymentMethodUI() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'visa';

  document.querySelectorAll('.payment-option').forEach((label) => {
    const radio = label.querySelector('input[type="radio"]');
    const box = label.querySelector('div');
    if (radio.checked) {
      box.classList.add('border-2', 'border-pharmacy-500', 'bg-pharmacy-50/30');
      box.classList.remove('border', 'border-slate-200', 'bg-white');
    } else {
      box.classList.remove('border-2', 'border-pharmacy-500', 'bg-pharmacy-50/30');
      box.classList.add('border', 'border-slate-200', 'bg-white');
    }
  });

  const isCard = selected === 'mastercard' || selected === 'visa';
  cardFields.classList.toggle('hidden', !isCard);
  paypalFields.classList.toggle('hidden', selected !== 'paypal');
  codFields.classList.toggle('hidden', selected !== 'cod');

  cardNumberInput.required = isCard;
  cardHolderInput.required = isCard;
  cardMonthSelect.required = isCard;
  cardYearSelect.required = isCard;
  cardCvcInput.required = isCard;
  paypalEmailInput.required = selected === 'paypal';
}

document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
  radio.addEventListener('change', updatePaymentMethodUI);
});

// Format card number as XXXX XXXX XXXX XXXX
cardNumberInput.addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
});

cardCvcInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
});

// ==================== FORM SUBMISSIONS ====================

step1Panel.addEventListener('submit', (e) => {
  e.preventDefault();
  customerInfo = {
    name: document.getElementById('cust-name').value.trim(),
    phone: document.getElementById('cust-phone').value.trim(),
    email: document.getElementById('cust-email').value.trim(),
    city: document.getElementById('cust-city').value.trim(),
    address: document.getElementById('cust-address').value.trim(),
  };

  if (!cardHolderInput.value) {
    cardHolderInput.value = customerInfo.name;
  }

  setStep(2);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('back-to-step1-btn').addEventListener('click', () => {
  setStep(1);
});

step2Panel.addEventListener('submit', (e) => {
  e.preventDefault();

  const method = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'visa';
  const methodLabels = {
    mastercard: 'Mastercard',
    visa: 'VISA Card',
    paypal: 'PayPal',
    cod: 'Cash on Delivery',
  };

  const { itemCount, total } = getOrderTotals();
  const orderId = `PHM-${Math.floor(100000 + Math.random() * 900000)}`;

  document.getElementById('confirmation-details').innerHTML = `
    <div class="flex justify-between">
      <span class="text-slate-500">Order ID</span>
      <span class="font-bold text-slate-900">#${orderId}</span>
    </div>
    <div class="flex justify-between">
      <span class="text-slate-500">Customer</span>
      <span class="font-semibold text-slate-800">${escapeHtml(customerInfo.name || 'Customer')}</span>
    </div>
    <div class="flex justify-between">
      <span class="text-slate-500">Delivery To</span>
      <span class="font-semibold text-slate-800 text-right">${escapeHtml(customerInfo.city || '')}</span>
    </div>
    <div class="flex justify-between">
      <span class="text-slate-500">Payment Method</span>
      <span class="font-semibold text-pharmacy-700">${methodLabels[method]}</span>
    </div>
    <div class="flex justify-between pt-2 border-t border-slate-200">
      <span class="font-bold text-slate-900">Total Paid (${itemCount} items)</span>
      <span class="font-extrabold text-slate-900">৳${total}</span>
    </div>
  `;

  // Clear cart after confirmed payment
  cart = [];
  saveCart(cart);
  setStep(3);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ==================== INIT ====================

if (cart.length === 0) {
  emptyCheckout.classList.remove('hidden');
  checkoutCard.classList.add('hidden');
} else {
  populateExpiryOptions();
  renderTotals();
  updatePaymentMethodUI();
  setStep(1);
}
