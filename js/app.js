/**
 * + Pharmacy — Interactive Frontend Logic
 * Handles product catalog, live search, category filtering,
 * localStorage-backed cart & medicine reminders, and service modals.
 */

// ==================== 1. STATE (Catalog loaded from js/products-data.js) ====================

const STORAGE_KEYS = {
  CART: 'pharmacy_cart_v1',
  REMINDERS: 'pharmacy_reminders_v1',
};

let activeCategory = 'all';
let searchQuery = '';
let cart = loadFromStorage(STORAGE_KEYS.CART, []);
let reminders = loadFromStorage(STORAGE_KEYS.REMINDERS, [
  { id: 101, medicine: 'Vitamin C 1000 mg', time: '09:00', note: 'After breakfast' },
]);

// ==================== 2. DOM ELEMENTS ====================

const categoryGrid = document.getElementById('category-grid');
const productGrid = document.getElementById('product-grid');
const emptyProducts = document.getElementById('empty-products');
const productsSubtitle = document.getElementById('products-subtitle');

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');

const cartBtn = document.getElementById('cart-btn');
const cartBadge = document.getElementById('cart-badge');
const cartBackdrop = document.getElementById('cart-backdrop');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

const modalBackdrop = document.getElementById('service-modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal-btn');

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const userBtn = document.getElementById('user-btn');

const toastEl = document.getElementById('toast');
const toastMsg = document.getElementById('toast-message');
let toastTimer = null;

// ==================== 3. HELPERS ====================

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function showToast(message) {
  toastMsg.textContent = message;
  toastEl.classList.remove('hidden');
  toastEl.classList.add('flex');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
    toastEl.classList.remove('flex');
  }, 2600);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ==================== 4. RENDER CATEGORIES ====================

function renderCategories() {
  categoryGrid.innerHTML = CATEGORIES.map((cat) => {
    const isActive = cat.id === activeCategory;
    const cardClasses = isActive
      ? 'bg-pharmacy-100 border-pharmacy-500 ring-2 ring-pharmacy-500/30 text-pharmacy-700'
      : 'bg-[#eef8f3] border-emerald-100 hover:border-pharmacy-500 hover:bg-pharmacy-50 text-slate-800';

    return `
      <button
        type="button"
        data-category="${cat.id}"
        class="category-card flex flex-col items-center justify-center gap-2.5 p-4 rounded-xl border transition-all cursor-pointer text-center ${cardClasses}"
      >
        <span class="w-12 h-12 rounded-full bg-white text-pharmacy-600 flex items-center justify-center shadow-2xs">
          ${cat.icon}
        </span>
        <span class="text-xs sm:text-sm font-semibold leading-snug">${cat.label}</span>
      </button>
    `;
  }).join('');

  categoryGrid.querySelectorAll('.category-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

// ==================== 5. RENDER PRODUCTS ====================

function getFilteredProducts() {
  return PRODUCTS.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || item.name.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const filtered = getFilteredProducts();
  const activeCatObj = CATEGORIES.find((c) => c.id === activeCategory);

  if (searchQuery.trim()) {
    productsSubtitle.textContent = `Showing ${filtered.length} result(s) for "${searchQuery.trim()}"`;
  } else if (activeCategory !== 'all' && activeCatObj) {
    productsSubtitle.textContent = `Category: ${activeCatObj.label} (${filtered.length} items)`;
  } else {
    productsSubtitle.textContent = `Showing all ${filtered.length} medicines & wellness products`;
  }

  if (filtered.length === 0) {
    productGrid.innerHTML = '';
    emptyProducts.classList.remove('hidden');
    return;
  }

  emptyProducts.classList.add('hidden');
  productGrid.innerHTML = filtered
    .map(
      (product) => `
      <article class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-emerald-200 transition-all">
        <div>
          <a href="product.html?id=${product.id}" class="block relative bg-white rounded-xl h-44 flex items-center justify-center overflow-hidden mb-3 border border-slate-100 group">
            <img
              src="${product.image}"
              alt="${escapeHtml(product.name)}"
              class="max-h-40 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          </a>

          <a href="product.html?id=${product.id}" class="block group">
            <h3 class="text-base font-bold text-slate-900 leading-snug group-hover:text-pharmacy-700 transition-colors">${escapeHtml(product.name)}</h3>
          </a>

          <div class="flex items-center gap-1.5 mt-1 text-xs text-slate-600">
            <span class="text-amber-400 text-sm leading-none">★</span>
            <span class="font-semibold text-slate-800">${product.rating}</span>
            <span class="text-slate-400">(${product.reviews})</span>
          </div>

          <div class="flex items-center gap-2 mt-2.5 flex-wrap">
            <span class="text-lg font-extrabold text-slate-900">৳${product.price}</span>
            <span class="text-xs text-slate-400 line-through">৳${product.oldPrice}</span>
            <span class="px-2 py-0.5 rounded-md bg-pharmacy-600 text-white text-[11px] font-bold">${product.discount}</span>
          </div>
        </div>

        <button
          type="button"
          data-add-id="${product.id}"
          class="add-to-cart-btn mt-4 w-full py-2.5 px-4 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272" />
          </svg>
          Add to Cart
        </button>
      </article>
    `
    )
    .join('');

  productGrid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(Number(btn.dataset.addId));
    });
  });
}

// ==================== 6. SHOPPING CART ====================

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }

  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast(`${product.name} added to cart`);
}

function updateCartQty(productId, delta) {
  const item = cart.find((c) => c.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== productId);
  }
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((c) => c.id !== productId);
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
}

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="text-center py-12 space-y-2">
        <p class="text-slate-500 text-sm font-medium">Your cart is currently empty.</p>
        <p class="text-slate-400 text-xs">Add medicines or health essentials to get started.</p>
      </div>
    `;
    cartSubtotalEl.textContent = '৳0';
    return;
  }

  let subtotal = 0;
  cartItemsContainer.innerHTML = cart
    .map((item) => {
      subtotal += item.price * item.qty;
      return `
        <div class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" class="w-14 h-14 object-contain rounded-lg border border-slate-100 shrink-0" />
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900 truncate">${escapeHtml(item.name)}</h4>
            <p class="text-xs font-semibold text-pharmacy-600 mt-0.5">৳${item.price} × ${item.qty} = ৳${item.price * item.qty}</p>
            <div class="flex items-center gap-2 mt-2">
              <button type="button" data-qty-id="${item.id}" data-delta="-1" class="cart-qty-btn w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 font-bold text-slate-700 cursor-pointer">−</button>
              <span class="text-xs font-bold w-5 text-center">${item.qty}</span>
              <button type="button" data-qty-id="${item.id}" data-delta="1" class="cart-qty-btn w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 font-bold text-slate-700 cursor-pointer">+</button>
            </div>
          </div>
          <button type="button" data-remove-id="${item.id}" class="cart-remove-btn p-1.5 text-slate-400 hover:text-red-500 cursor-pointer" aria-label="Remove item">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      `;
    })
    .join('');

  cartSubtotalEl.textContent = `৳${subtotal}`;

  cartItemsContainer.querySelectorAll('.cart-qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.qtyId), Number(btn.dataset.delta));
    });
  });

  cartItemsContainer.querySelectorAll('.cart-remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromCart(Number(btn.dataset.removeId));
    });
  });
}

function openCart() {
  cartBackdrop.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeCart() {
  cartBackdrop.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

// ==================== 7. INTERACTIVE SERVICE MODALS ====================

function openModal(title, htmlContent) {
  modalTitle.textContent = title;
  modalBody.innerHTML = htmlContent;
  modalBackdrop.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

function openServiceModal(serviceType) {
  if (serviceType === 'prescription') {
    openModal(
      'Upload Prescription',
      `
      <form id="rx-form" class="space-y-4">
        <p class="text-sm text-slate-600">Upload a clear photo or PDF of your doctor's prescription. Our licensed pharmacist will verify and prepare your order.</p>
        <label class="block border-2 border-dashed border-emerald-300 bg-pharmacy-50/50 rounded-xl p-5 text-center cursor-pointer hover:bg-pharmacy-50 transition-colors">
          <input id="rx-file-input" type="file" accept="image/*,.pdf" class="hidden" required />
          <span class="text-sm font-semibold text-pharmacy-700 block">Click to select Prescription (JPG, PNG, PDF)</span>
          <span id="rx-file-name" class="text-xs text-slate-500 mt-1 block">No file selected</span>
        </label>
        <div id="rx-preview-wrap" class="hidden rounded-xl border border-slate-200 p-2 bg-slate-50">
          <img id="rx-preview-img" alt="Prescription preview" class="max-h-48 mx-auto rounded-lg object-contain" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
          <input type="tel" required placeholder="+880 1XXX-XXXXXX" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">
          Submit Prescription
        </button>
      </form>
      `
    );

    const fileInput = document.getElementById('rx-file-input');
    const fileNameEl = document.getElementById('rx-file-name');
    const previewWrap = document.getElementById('rx-preview-wrap');
    const previewImg = document.getElementById('rx-preview-img');

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      fileNameEl.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          previewImg.src = ev.target.result;
          previewWrap.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      } else {
        previewWrap.classList.add('hidden');
      }
    });

    document.getElementById('rx-form').addEventListener('submit', (e) => {
      e.preventDefault();
      modalBody.innerHTML = `
        <div class="text-center py-6 space-y-3">
          <div class="w-12 h-12 mx-auto rounded-full bg-pharmacy-100 text-pharmacy-600 flex items-center justify-center font-bold text-xl">✓</div>
          <h3 class="text-base font-bold text-slate-900">Prescription Submitted!</h3>
          <p class="text-sm text-slate-600">Our pharmacist will call you shortly to confirm your medicines and delivery time.</p>
          <button type="button" id="modal-done-btn" class="px-6 py-2 rounded-xl bg-pharmacy-600 text-white text-sm font-semibold cursor-pointer">Done</button>
        </div>
      `;
      document.getElementById('modal-done-btn').addEventListener('click', closeModal);
    });
  } else if (serviceType === 'reminder') {
    renderReminderModal();
  } else if (serviceType === 'doctor') {
    openModal(
      'Online Doctor Consultation',
      `
      <form id="doctor-form" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Select Specialty</label>
          <select class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500">
            <option>General Physician</option>
            <option>Cardiologist</option>
            <option>Dermatologist</option>
            <option>Pediatrician</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Patient Name</label>
          <input type="text" required placeholder="Enter full name" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Symptoms / Notes</label>
          <textarea rows="3" required placeholder="Briefly describe your symptoms..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500"></textarea>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">
          Book Video Consultation
        </button>
      </form>
      `
    );

    document.getElementById('doctor-form').addEventListener('submit', (e) => {
      e.preventDefault();
      modalBody.innerHTML = `
        <div class="text-center py-6 space-y-3">
          <div class="w-12 h-12 mx-auto rounded-full bg-pharmacy-100 text-pharmacy-600 flex items-center justify-center font-bold text-xl">✓</div>
          <h3 class="text-base font-bold text-slate-900">Consultation Booked!</h3>
          <p class="text-sm text-slate-600">A licensed doctor will connect with you within 15 minutes.</p>
          <button type="button" id="modal-done-btn" class="px-6 py-2 rounded-xl bg-pharmacy-600 text-white text-sm font-semibold cursor-pointer">Done</button>
        </div>
      `;
      document.getElementById('modal-done-btn').addEventListener('click', closeModal);
    });
  } else if (serviceType === 'lab') {
    openModal(
      'Book Lab Tests',
      `
      <form id="lab-form" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Select Test Package</label>
          <select class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500">
            <option>Complete Blood Count (CBC) — ৳299</option>
            <option>Full Body Health Checkup — ৳999</option>
            <option>Lipid Profile — ৳449</option>
            <option>HbA1c Diabetes Screening — ৳399</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Preferred Collection Date</label>
          <input type="date" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Home Collection Address</label>
          <input type="text" required placeholder="House, Road, Area" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">
          Confirm Home Sample Collection
        </button>
      </form>
      `
    );

    document.getElementById('lab-form').addEventListener('submit', (e) => {
      e.preventDefault();
      modalBody.innerHTML = `
        <div class="text-center py-6 space-y-3">
          <div class="w-12 h-12 mx-auto rounded-full bg-pharmacy-100 text-pharmacy-600 flex items-center justify-center font-bold text-xl">✓</div>
          <h3 class="text-base font-bold text-slate-900">Lab Test Scheduled!</h3>
          <p class="text-sm text-slate-600">Our certified phlebotomist will visit your address on the selected date.</p>
          <button type="button" id="modal-done-btn" class="px-6 py-2 rounded-xl bg-pharmacy-600 text-white text-sm font-semibold cursor-pointer">Done</button>
        </div>
      `;
      document.getElementById('modal-done-btn').addEventListener('click', closeModal);
    });
  } else if (serviceType === 'profile') {
    openModal(
      'My Pharmacy Account',
      `
      <div class="space-y-4">
        <div class="flex items-center gap-3 p-3 rounded-xl bg-pharmacy-50 border border-emerald-100">
          <div class="w-12 h-12 rounded-full bg-pharmacy-600 text-white flex items-center justify-center font-bold text-lg">U</div>
          <div>
            <p class="text-sm font-bold text-slate-900">Guest User</p>
            <p class="text-xs text-slate-600">Sign in to sync orders &amp; prescriptions</p>
          </div>
        </div>
        <form id="profile-form" class="space-y-3">
          <input type="email" required placeholder="Email address" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
          <input type="password" required placeholder="Password" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
          <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">Sign In</button>
        </form>
      </div>
      `
    );

    document.getElementById('profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();
      showToast('Signed in successfully');
    });
  } else if (serviceType === 'contact') {
    openModal(
      '24/7 Helpline & Support',
      `
      <div class="space-y-4">
        <div class="p-3.5 rounded-xl bg-pharmacy-50 border border-emerald-100 text-sm space-y-1">
          <p class="font-bold text-slate-900">Need urgent medicine help?</p>
          <p class="text-slate-600">Call us anytime: <span class="font-semibold text-pharmacy-700">+880 1700-000000</span></p>
          <p class="text-slate-600">Email: <span class="font-semibold text-pharmacy-700">support@pharmacy.com</span></p>
        </div>
        <form id="contact-form" class="space-y-3">
          <input type="text" required placeholder="Your Name" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
          <input type="tel" required placeholder="Phone Number" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
          <textarea rows="3" required placeholder="How can we help you?" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500"></textarea>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">Send Message</button>
        </form>
      </div>
      `
    );

    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();
      showToast('Message sent! Our support team will contact you shortly.');
    });
  }
}

function renderReminderModal() {
  const listHtml = reminders.length
    ? reminders
        .map(
          (r) => `
          <div class="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
            <div>
              <p class="text-sm font-bold text-slate-900">${escapeHtml(r.medicine)}</p>
              <p class="text-xs text-slate-500">${escapeHtml(r.time)}${r.note ? ' • ' + escapeHtml(r.note) : ''}</p>
            </div>
            <button type="button" data-del-rem="${r.id}" class="del-rem-btn text-xs font-semibold text-red-600 hover:underline cursor-pointer">Delete</button>
          </div>
        `
        )
        .join('')
    : '<p class="text-xs text-slate-500 text-center py-3">No reminders added yet.</p>';

  openModal(
    'Medicine Reminder',
    `
    <form id="reminder-form" class="space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Medicine Name</label>
          <input id="rem-med" type="text" required placeholder="e.g. Paracetamol 500 mg" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Daily Time</label>
          <input id="rem-time" type="time" required class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Note (Optional)</label>
        <input id="rem-note" type="text" placeholder="e.g. After dinner" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-pharmacy-500" />
      </div>
      <button type="submit" class="w-full py-2.5 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-sm font-semibold cursor-pointer">
        + Add Reminder
      </button>
    </form>
    <div class="pt-3 border-t border-slate-200 space-y-2">
      <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">Your Reminders</h4>
      <div class="space-y-2 max-h-48 overflow-y-auto">${listHtml}</div>
    </div>
    `
  );

  document.getElementById('reminder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const med = document.getElementById('rem-med').value.trim();
    const time = document.getElementById('rem-time').value;
    const note = document.getElementById('rem-note').value.trim();
    if (!med || !time) return;

    reminders.push({ id: Date.now(), medicine: med, time, note });
    saveToStorage(STORAGE_KEYS.REMINDERS, reminders);
    showToast('Medicine reminder saved');
    renderReminderModal();
  });

  modalBody.querySelectorAll('.del-rem-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delRem);
      reminders = reminders.filter((r) => r.id !== id);
      saveToStorage(STORAGE_KEYS.REMINDERS, reminders);
      renderReminderModal();
    });
  });
}

// ==================== 8. EVENT LISTENERS & INIT ====================

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  searchQuery = searchInput.value;
  renderProducts();
  document.getElementById('medicines-section').scrollIntoView({ behavior: 'smooth' });
});

function resetFilters() {
  activeCategory = 'all';
  searchQuery = '';
  searchInput.value = '';
  renderCategories();
  renderProducts();
}

document.getElementById('view-all-categories').addEventListener('click', resetFilters);
document.getElementById('view-all-products').addEventListener('click', resetFilters);
document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);

cartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', (e) => {
  if (e.target === cartBackdrop) closeCart();
});

clearCartBtn.addEventListener('click', () => {
  cart = [];
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast('Cart cleared');
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Your cart is empty');
    return;
  }
  window.location.href = 'checkout.html';
});

document.querySelectorAll('.service-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    openServiceModal(btn.dataset.service);
  });
});

// Navbar dropdown filter links (Medicines & Health Care)
document.querySelectorAll('.nav-filter-link').forEach((link) => {
  link.addEventListener('click', () => {
    const cat = link.dataset.navCategory;
    const search = link.dataset.navSearch;

    if (cat) {
      activeCategory = cat;
      searchQuery = '';
      searchInput.value = '';
    } else if (search) {
      activeCategory = 'all';
      searchQuery = search;
      searchInput.value = search;
    }

    renderCategories();
    renderProducts();
    mobileMenu.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.nav-dropdown-menu').forEach((m) => m.classList.add('hidden'));
  });
});

// Click/tap toggle for desktop nav dropdowns (works alongside hover)
document.querySelectorAll('.nav-dropdown-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = btn.nextElementSibling;
    const isOpen = !menu.classList.contains('hidden');
    document.querySelectorAll('.nav-dropdown-menu').forEach((m) => {
      m.classList.add('hidden');
      m.previousElementSibling.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      menu.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

document.addEventListener('click', () => {
  document.querySelectorAll('.nav-dropdown-menu').forEach((m) => {
    m.classList.add('hidden');
    m.previousElementSibling.setAttribute('aria-expanded', 'false');
  });
});

userBtn.addEventListener('click', () => openServiceModal('profile'));
closeModalBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

mobileMenuBtn.addEventListener('click', () => {
  const isHidden = mobileMenu.classList.toggle('hidden');
  mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
});

mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    closeModal();
  }
});

// Initial render
renderCategories();
renderProducts();
renderCart();
