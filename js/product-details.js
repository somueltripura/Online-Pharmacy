/**
 * + Pharmacy — Product Details Page Logic
 * Reads ?id=<productId> from URL, renders full product details & related items,
 * and syncs cart state with index.html via localStorage.
 */

const STORAGE_KEYS = {
  CART: 'pharmacy_cart_v1',
};

let cart = loadFromStorage(STORAGE_KEYS.CART, []);
let selectedQty = 1;

const detailContainer = document.getElementById('product-detail-container');
const relatedGrid = document.getElementById('related-products-grid');
const breadcrumbName = document.getElementById('breadcrumb-name');

const cartBtn = document.getElementById('cart-btn');
const cartBadge = document.getElementById('cart-badge');
const cartBackdrop = document.getElementById('cart-backdrop');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

const toastEl = document.getElementById('toast');
const toastMsg = document.getElementById('toast-message');
let toastTimer = null;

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
    // Ignore storage errors
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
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

// ==================== PRODUCT DETAILS RENDER ====================

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get('id')) || 1;
}

function renderProductDetails() {
  const productId = getProductIdFromUrl();
  const product = PRODUCTS.find((p) => p.id === productId);

  if (!product) {
    breadcrumbName.textContent = 'Not Found';
    detailContainer.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
        <h1 class="text-xl font-bold text-slate-900">Product not found</h1>
        <p class="text-sm text-slate-500">The medicine you are looking for is unavailable or removed.</p>
        <a href="index.html" class="inline-block px-6 py-2.5 rounded-xl bg-pharmacy-600 text-white text-sm font-semibold">Back to Home</a>
      </div>
    `;
    return;
  }

  document.title = `${product.name} — + Pharmacy`;
  breadcrumbName.textContent = product.name;

  const highlightsHtml = product.highlights
    .map(
      (point) => `
      <li class="flex items-start gap-2.5 text-sm text-slate-700">
        <span class="w-5 h-5 rounded-full bg-pharmacy-100 text-pharmacy-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">✓</span>
        <span>${escapeHtml(point)}</span>
      </li>
    `
    )
    .join('');

  detailContainer.innerHTML = `
    <div class="space-y-8">
      <!-- Top Main Card -->
      <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left: Product Image -->
        <div class="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 flex items-center justify-center min-h-[300px] sm:min-h-[360px]">
          <img
            src="${product.image}"
            alt="${escapeHtml(product.name)}"
            class="max-h-72 w-auto object-contain"
          />
        </div>

        <!-- Right: Product Info & Actions -->
        <div class="lg:col-span-7 space-y-5">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-pharmacy-50 text-pharmacy-700 text-xs font-semibold border border-emerald-200">${escapeHtml(product.categoryLabel)}</span>
              <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">In Stock • Fast Delivery</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">${escapeHtml(product.name)}</h1>
            <p class="text-sm text-slate-500">
              By <span class="font-semibold text-slate-700">${escapeHtml(product.manufacturer)}</span> • ${escapeHtml(product.packSize)}
            </p>
          </div>

          <!-- Rating -->
          <div class="flex items-center gap-2 text-sm">
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-700 font-bold border border-amber-200">
              ★ ${product.rating}
            </span>
            <span class="text-slate-500">${product.reviews} verified ratings</span>
          </div>

          <!-- Price -->
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-baseline gap-3">
            <span class="text-3xl font-extrabold text-slate-900">৳${product.price}</span>
            <span class="text-base text-slate-400 line-through">MRP ৳${product.oldPrice}</span>
            <span class="px-2.5 py-1 rounded-md bg-pharmacy-600 text-white text-xs font-bold">${product.discount}</span>
            <span class="text-xs text-slate-500 w-full sm:w-auto sm:ml-auto">Inclusive of all taxes</span>
          </div>

          <!-- Quantity + Add to Cart / Buy Now -->
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <div class="flex items-center border border-slate-300 rounded-xl bg-white">
              <button id="detail-qty-minus" type="button" class="px-3.5 py-2.5 text-slate-700 hover:bg-slate-100 rounded-l-xl font-bold cursor-pointer">−</button>
              <span id="detail-qty-val" class="w-10 text-center text-sm font-bold text-slate-900">1</span>
              <button id="detail-qty-plus" type="button" class="px-3.5 py-2.5 text-slate-700 hover:bg-slate-100 rounded-r-xl font-bold cursor-pointer">+</button>
            </div>

            <button
              id="detail-add-cart-btn"
              type="button"
              class="flex-1 min-w-[160px] py-3 px-6 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272" />
              </svg>
              Add to Cart
            </button>

            <button
              id="detail-buy-now-btn"
              type="button"
              class="py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer transition-all"
            >
              Buy Now
            </button>
          </div>

          <!-- Trust Badges -->
          <div class="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
            <div class="p-2 rounded-lg bg-pharmacy-50/60 font-medium">100% Genuine</div>
            <div class="p-2 rounded-lg bg-pharmacy-50/60 font-medium">Express Delivery</div>
            <div class="p-2 rounded-lg bg-pharmacy-50/60 font-medium">Easy Returns</div>
          </div>
        </div>
      </div>

      <!-- Detailed Info Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
          <h2 class="text-base font-bold text-slate-900">Product Description</h2>
          <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(product.description)}</p>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
          <h2 class="text-base font-bold text-slate-900">Key Highlights</h2>
          <ul class="space-y-2">${highlightsHtml}</ul>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div>
            <h2 class="text-base font-bold text-slate-900 mb-1">Directions for Use</h2>
            <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(product.dosage)}</p>
          </div>
          <div class="pt-3 border-t border-slate-100">
            <h3 class="text-sm font-bold text-amber-700 mb-1">Safety Advice</h3>
            <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(product.safety)}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Quantity controls
  const qtyValEl = document.getElementById('detail-qty-val');
  document.getElementById('detail-qty-minus').addEventListener('click', () => {
    if (selectedQty > 1) {
      selectedQty -= 1;
      qtyValEl.textContent = selectedQty;
    }
  });

  document.getElementById('detail-qty-plus').addEventListener('click', () => {
    selectedQty += 1;
    qtyValEl.textContent = selectedQty;
  });

  document.getElementById('detail-add-cart-btn').addEventListener('click', () => {
    addToCart(product.id, selectedQty);
  });

  document.getElementById('detail-buy-now-btn').addEventListener('click', () => {
    addToCart(product.id, selectedQty);
    openCart();
  });

  renderRelatedProducts(product.id);
}

function renderRelatedProducts(currentId) {
  const related = PRODUCTS.filter((p) => p.id !== currentId).slice(0, 4);

  relatedGrid.innerHTML = related
    .map(
      (product) => `
      <article class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-emerald-200 transition-all">
        <div>
          <a href="product.html?id=${product.id}" class="block relative bg-white rounded-xl h-40 flex items-center justify-center overflow-hidden mb-3 border border-slate-100 group">
            <img src="${product.image}" alt="${escapeHtml(product.name)}" class="max-h-36 w-auto object-contain transition-transform duration-300 group-hover:scale-105" loading="lazy" />
          </a>
          <a href="product.html?id=${product.id}" class="block group">
            <h3 class="text-sm font-bold text-slate-900 group-hover:text-pharmacy-700">${escapeHtml(product.name)}</h3>
          </a>
          <div class="flex items-center gap-2 mt-2">
            <span class="text-base font-extrabold text-slate-900">৳${product.price}</span>
            <span class="text-xs text-slate-400 line-through">৳${product.oldPrice}</span>
            <span class="px-2 py-0.5 rounded-md bg-pharmacy-600 text-white text-[10px] font-bold">${product.discount}</span>
          </div>
        </div>
        <button
          type="button"
          data-rel-add="${product.id}"
          class="rel-add-btn mt-3 w-full py-2 px-3 rounded-xl bg-pharmacy-600 hover:bg-pharmacy-700 text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          Add to Cart
        </button>
      </article>
    `
    )
    .join('');

  relatedGrid.querySelectorAll('.rel-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(Number(btn.dataset.relAdd), 1);
    });
  });
}

// ==================== CART LOGIC (SHARED VIA LOCALSTORAGE) ====================

function addToCart(productId, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
    });
  }

  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast(`${product.name} (×${qty}) added to cart`);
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

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

// Initialize
renderProductDetails();
renderCart();
