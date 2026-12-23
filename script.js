/* =========================================================
   Velvet & Crumb — Storefront Logic (Menu, Blogs, Cart & Orders)
   Depends on data.js
   ========================================================= */

// Replace with your bakery's WhatsApp number (country code + number, digits only)
const WHATSAPP_NUMBER = "917600905153";

// Load dynamic data from localStorage (seeded with defaults from data.js)
let cakes = getCakes();
let blogs = getBlogs();

// App State
let activeFilter = "all";
let selectedWeights = {};
let cart = readStorage(STORAGE_KEYS.CART, []);

// DOM Elements
const cakeGrid = document.getElementById("cakeGrid");
const blogsGrid = document.getElementById("blogsGrid");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartCountEl = document.getElementById("cartCount");
const cartItemSummaryEl = document.getElementById("cartItemSummary");
const cartItemsEl = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartFooterEl = document.getElementById("cartFooter");
const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const whatsappCheckoutBtn = document.getElementById("whatsappCheckoutBtn");
const cartNoteInput = document.getElementById("cartNote");
const customOrderForm = document.getElementById("customOrderForm");
const formFeedback = document.getElementById("formFeedback");
const deliveryDateInput = document.getElementById("deliveryDate");
const toastEl = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const yearEl = document.getElementById("year");

// Blog Modal Elements
const blogModalBackdrop = document.getElementById("blogModalBackdrop");
const closeBlogModalBtn = document.getElementById("closeBlogModalBtn");
const blogModalImage = document.getElementById("blogModalImage");
const blogModalCategory = document.getElementById("blogModalCategory");
const blogModalDate = document.getElementById("blogModalDate");
const blogModalReadTime = document.getElementById("blogModalReadTime");
const blogModalTitle = document.getElementById("blogModalTitle");
const blogModalAuthor = document.getElementById("blogModalAuthor");
const blogModalBody = document.getElementById("blogModalBody");

// Initialize defaults
yearEl.textContent = new Date().getFullYear();

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const todayStr = getLocalDateString();
deliveryDateInput.setAttribute("min", todayStr);
deliveryDateInput.value = todayStr;

function syncSelectedWeights() {
  cakes.forEach((cake) => {
    const weights = Object.keys(cake.prices || {});
    if (weights.length === 0) return;
    if (!selectedWeights[cake.id] || !cake.prices[selectedWeights[cake.id]]) {
      selectedWeights[cake.id] = weights.includes("1 kg") ? "1 kg" : weights[0];
    }
  });
}
syncSelectedWeights();

// Save Cart helper
function persistCart() {
  if (!writeStorage(STORAGE_KEYS.CART, cart)) {
    showToast("Cart could not be saved. Browser storage may be unavailable.");
    return false;
  }
  return true;
}

function syncCartWithCakes() {
  let changed = false;
  const nextCart = [];

  cart.forEach((item) => {
    const cake = cakes.find((entry) => entry.id === item.id);
    const price = cake?.prices?.[item.weight];

    if (!cake || !Number.isFinite(price)) {
      changed = true;
      return;
    }

    const nextItem = {
      ...item,
      name: cake.name,
      price,
      image: cake.image,
      eggless: Boolean(cake.eggless),
    };

    if (JSON.stringify(nextItem) !== JSON.stringify(item)) changed = true;
    nextCart.push(nextItem);
  });

  if (changed) {
    cart = nextCart;
    persistCart();
  }
}

// Toast Notification
let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

let cartPreviousFocus = null;
let blogPreviousFocus = null;

function trapFocus(event, container) {
  if (event.key !== "Tab") return;
  const focusable = Array.from(
    container.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

// Render Cake Cards
function renderCakes() {
  cakes = getCakes();
  syncSelectedWeights();

  const filtered =
    activeFilter === "all"
      ? cakes
      : cakes.filter((cake) => (cake.categories || []).includes(activeFilter));

  if (filtered.length === 0) {
    cakeGrid.innerHTML = `<p class="section-subtitle" style="grid-column: 1 / -1; text-align:center; margin: 1rem auto;">No cakes found in this category yet. Check back soon or add one from the Admin Panel!</p>`;
    return;
  }

  cakeGrid.innerHTML = filtered
    .map((cake) => {
      const weights = Object.keys(cake.prices || {});
      const currentWeight = selectedWeights[cake.id] || weights[0];
      const currentPrice = cake.prices[currentWeight] || 0;

      const badgesHtml = `
        <div class="cake-badges">
          ${cake.featured ? '<span class="badge badge-featured">Bestseller</span>' : ""}
          ${cake.eggless ? '<span class="badge badge-eggless">Eggless</span>' : ""}
        </div>
      `;

      const weightsHtml = weights
        .map(
          (w) => `
          <button
            type="button"
            class="weight-pill ${w === currentWeight ? "active" : ""}"
            data-cake-id="${escapeHtml(cake.id)}"
            data-weight="${escapeHtml(w)}"
            aria-label="Select ${escapeHtml(w)} for ${escapeHtml(cake.name)}"
          >
            ${escapeHtml(w)}
          </button>
        `
        )
        .join("");

      return `
        <article class="cake-card">
          <div class="cake-image-wrap">
            <img src="${escapeHtml(cake.image)}" alt="${escapeHtml(cake.name)}" loading="lazy" />
            ${badgesHtml}
          </div>
          <div class="cake-body">
            <span class="cake-category-label">${escapeHtml(cake.categoryLabel || "Artisan Cake")}</span>
            <h3 class="cake-title">${escapeHtml(cake.name)}</h3>
            <p class="cake-desc">${escapeHtml(cake.description)}</p>
            <div class="weight-selector">${weightsHtml}</div>
            <div class="cake-footer">
              <span class="cake-price">${formatINR(currentPrice)}</span>
              <button
                type="button"
                class="add-to-cart-btn"
                data-add-id="${escapeHtml(cake.id)}"
              >
                + Add to Cart
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Render Blog Cards
function renderBlogs() {
  blogs = getBlogs();

  if (blogs.length === 0) {
    blogsGrid.innerHTML = `<p class="section-subtitle" style="grid-column: 1 / -1; text-align:center; margin: 1rem auto;">No journal articles published yet. Write your first post from the Admin Panel!</p>`;
    return;
  }

  blogsGrid.innerHTML = blogs
    .map(
      (post) => `
      <article class="blog-card" data-blog-id="${escapeHtml(post.id)}" tabindex="0" role="button" aria-label="Read ${escapeHtml(post.title)}">
        <div class="blog-image-wrap">
          <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy" />
        </div>
        <div class="blog-card-body">
          <div class="blog-meta-row">
            <span class="badge badge-eggless">${escapeHtml(post.category || "Journal")}</span>
            <span>${escapeHtml(formatDisplayDate(post.date))}</span>
            <span>•</span>
            <span>${escapeHtml(post.readTime || "3 min read")}</span>
          </div>
          <h3 class="blog-card-title">${escapeHtml(post.title)}</h3>
          <p class="blog-card-excerpt">${escapeHtml(post.excerpt)}</p>
          <span class="blog-read-more">Read Article →</span>
        </div>
      </article>
    `
    )
    .join("");
}

// Blog Modal Open / Close
function openBlogModal(blogId) {
  const post = blogs.find((b) => b.id === blogId);
  if (!post) return;

  blogModalImage.src = post.image;
  blogModalImage.alt = post.title;
  blogModalCategory.textContent = post.category || "Journal";
  blogModalDate.textContent = formatDisplayDate(post.date);
  blogModalReadTime.textContent = post.readTime || "3 min read";
  blogModalTitle.textContent = post.title;
  blogModalAuthor.textContent = `By ${post.author || "Velvet & Crumb Kitchen"}`;
  blogModalBody.textContent = post.content || post.excerpt;

  blogPreviousFocus = document.activeElement;
  blogModalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  closeBlogModalBtn.focus();
}

function closeBlogModal() {
  blogModalBackdrop.hidden = true;
  document.body.style.overflow = "";
  if (blogPreviousFocus) blogPreviousFocus.focus();
}

blogsGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".blog-card");
  if (card) openBlogModal(card.dataset.blogId);
});

blogsGrid.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const card = e.target.closest(".blog-card");
    if (card) {
      e.preventDefault();
      openBlogModal(card.dataset.blogId);
    }
  }
});

closeBlogModalBtn.addEventListener("click", closeBlogModal);
blogModalBackdrop.addEventListener("click", (e) => {
  if (e.target === blogModalBackdrop) closeBlogModal();
});

// Filter Events
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
      b.tabIndex = -1;
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    btn.tabIndex = 0;
    cakeGrid.setAttribute("aria-labelledby", btn.id);
    activeFilter = btn.dataset.filter;
    renderCakes();
  });

  btn.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const currentIndex = Array.from(filterBtns).indexOf(btn);
    let nextIndex = currentIndex;

    if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + filterBtns.length) % filterBtns.length;
    if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % filterBtns.length;
    if (e.key === "Home") nextIndex = 0;
    if (e.key === "End") nextIndex = filterBtns.length - 1;

    filterBtns.forEach((item, index) => {
      item.tabIndex = index === nextIndex ? 0 : -1;
    });
    filterBtns[nextIndex].focus();
    filterBtns[nextIndex].click();
  });
});

// Cake Grid Click Delegation
cakeGrid.addEventListener("click", (e) => {
  const weightBtn = e.target.closest(".weight-pill");
  if (weightBtn) {
    const { cakeId, weight } = weightBtn.dataset;
    selectedWeights[cakeId] = weight;
    renderCakes();
    return;
  }

  const addBtn = e.target.closest(".add-to-cart-btn");
  if (addBtn) {
    const cakeId = addBtn.dataset.addId;
    const cake = cakes.find((c) => c.id === cakeId);
    if (!cake) return;

    const weight = selectedWeights[cakeId];
    const price = cake.prices[weight];
    addToCart(cake, weight, price);
  }
});

// Cart Operations
function addToCart(cake, weight, price) {
  const key = `${cake.id}__${weight}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      id: cake.id,
      name: cake.name,
      weight,
      price,
      image: cake.image,
      eggless: cake.eggless,
      qty: 1,
    });
  }

  if (!persistCart()) return;
  renderCart();
  showToast(`Added ${cake.name} (${weight}) to cart`);
}

function updateQty(key, delta) {
  const item = cart.find((i) => i.key === key);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.key !== key);
  }

  if (!persistCart()) return;
  renderCart();
}

function removeItem(key) {
  cart = cart.filter((i) => i.key !== key);
  if (!persistCart()) return;
  renderCart();
}

function renderCart() {
  syncCartWithCakes();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartItemSummaryEl.textContent =
    totalCount === 1 ? "1 item selected" : `${totalCount} items selected`;
  cartSubtotalEl.textContent = formatINR(subtotal);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <strong>Your cart is empty</strong>
        <p>Explore our handcrafted cakes and add your favorites to begin your order.</p>
      </div>
    `;
    cartFooterEl.style.display = "none";
    return;
  }

  cartFooterEl.style.display = "block";
  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-item-info">
          <h4>${escapeHtml(item.name)}</h4>
          <p class="cart-item-meta">${escapeHtml(item.weight)}${item.eggless ? " · Eggless" : ""}</p>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button type="button" data-qty-key="${escapeHtml(item.key)}" data-delta="-1" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-key="${escapeHtml(item.key)}" data-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-item-price">${formatINR(item.price * item.qty)}</span>
          </div>
          <button type="button" class="remove-item-btn" data-remove-key="${escapeHtml(item.key)}">Remove</button>
        </div>
      </div>
    `
    )
    .join("");
}

cartItemsEl.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty-key]");
  if (qtyBtn) {
    updateQty(qtyBtn.dataset.qtyKey, Number(qtyBtn.dataset.delta));
    return;
  }

  const removeBtn = e.target.closest("[data-remove-key]");
  if (removeBtn) {
    removeItem(removeBtn.dataset.removeKey);
  }
});

// Cart Drawer Open / Close
function openCart() {
  cartPreviousFocus = document.activeElement;
  cartBackdrop.hidden = false;
  requestAnimationFrame(() => {
    cartBackdrop.classList.add("open");
    cartDrawer.classList.add("open");
  });
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeCartBtn.focus();
}

function closeCart() {
  cartBackdrop.classList.remove("open");
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (cartPreviousFocus) cartPreviousFocus.focus();
  setTimeout(() => {
    cartBackdrop.hidden = true;
  }, 260);
}

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", (e) => {
  if (cartDrawer.classList.contains("open")) trapFocus(e, cartDrawer);
  if (!blogModalBackdrop.hidden) trapFocus(e, blogModalBackdrop);

  if (e.key === "Escape") {
    if (cartDrawer.classList.contains("open")) closeCart();
    if (!blogModalBackdrop.hidden) closeBlogModal();
  }
});

clearCartBtn.addEventListener("click", () => {
  cart = [];
  if (!persistCart()) return;
  renderCart();
  showToast("Cart cleared");
});

// WhatsApp Checkout from Cart (also logs order to Admin Panel)
whatsappCheckoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const note = cartNoteInput.value.trim();

  const summary = cart
    .map((item) => `${item.name} (${item.weight}) × ${item.qty}`)
    .join(", ");

  const savedOrder = addOrderRecord({
    type: "Cart Order",
    customer: "Website Customer",
    phone: "Via WhatsApp",
    summary,
    deliveryDate: todayStr,
    amount: subtotal,
    notes: note || "No special note added.",
  });

  if (!savedOrder) {
    showToast("Order could not be saved. Please try again.");
    return;
  }

  const lines = [
    "Hello *Velvet & Crumb*! I would like to place a cake order:",
    "",
    ...cart.map(
      (item, index) =>
        `${index + 1}. *${item.name}* (${item.weight}) × ${item.qty} — ${formatINR(item.price * item.qty)}`
    ),
    "",
    `*Subtotal:* ${formatINR(subtotal)}`,
  ];

  if (note) {
    lines.push(`*Note / Cake Message:* ${note}`);
  }

  lines.push("", "Please confirm availability and delivery details. Thank you!");

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  const popup = window.open(url, "_blank");
  if (!popup) {
    showToast("WhatsApp did not open. Allow popups and try again.");
    return;
  }
  popup.opener = null;
  showToast("Order saved & opening WhatsApp");
});

// Custom Cake Order Form Submission (also logs order to Admin Panel)
customOrderForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const occasion = document.getElementById("occasion").value;
  const flavor = document.getElementById("flavor").value;
  const weight = document.getElementById("customWeight").value;
  const deliveryDate = document.getElementById("deliveryDate").value;
  const message = document.getElementById("cakeMessage").value.trim();
  const designNotes = document.getElementById("designNotes").value.trim();
  const isEggless = document.getElementById("isEggless").checked;

  const phoneDigits = phone.replace(/\D/g, "");

  if (!name || !phone || !deliveryDate) {
    formFeedback.hidden = false;
    formFeedback.className = "form-feedback error";
    formFeedback.textContent = "Please fill in your name, phone number, and delivery date.";
    return;
  }

  if (deliveryDate < todayStr) {
    formFeedback.hidden = false;
    formFeedback.className = "form-feedback error";
    formFeedback.textContent = "Delivery date cannot be in the past.";
    return;
  }

  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    formFeedback.hidden = false;
    formFeedback.className = "form-feedback error";
    formFeedback.textContent = "Please enter a valid phone number with 10 to 15 digits.";
    return;
  }

  const noteParts = [];
  if (message) noteParts.push(`Message: ${message}`);
  if (designNotes) noteParts.push(`Design: ${designNotes}`);

  const savedOrder = addOrderRecord({
    type: "Custom Cake",
    customer: name,
    phone,
    summary: `${flavor} · ${weight} · ${isEggless ? "Eggless" : "Classic"} · ${occasion}`,
    deliveryDate,
    amount: null,
    notes: noteParts.join(" | ") || "Standard artisan finish.",
  });

  if (!savedOrder) {
    formFeedback.hidden = false;
    formFeedback.className = "form-feedback error";
    formFeedback.textContent =
      "Your inquiry could not be saved. Please check browser storage and try again.";
    return;
  }

  const lines = [
    "Hello *Velvet & Crumb*! I'd like to request a *Custom Cake Order*:",
    "",
    `*Name:* ${name}`,
    `*Phone:* ${phone}`,
    `*Occasion:* ${occasion}`,
    `*Flavor:* ${flavor}`,
    `*Weight:* ${weight}`,
    `*Preference:* ${isEggless ? "100% Eggless" : "Classic (With Egg)"}`,
    `*Delivery Date:* ${deliveryDate}`,
  ];

  if (message) lines.push(`*Message on Cake:* ${message}`);
  if (designNotes) lines.push(`*Design Notes:* ${designNotes}`);

  lines.push("", "Please share a quote and confirmation. Thank you!");

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

  formFeedback.hidden = false;
  formFeedback.className = "form-feedback";
  formFeedback.textContent =
    "Thank you! Your inquiry is saved in the Admin Panel and WhatsApp is opening with your details.";

  const popup = window.open(url, "_blank");
  if (!popup) {
    formFeedback.className = "form-feedback error";
    formFeedback.textContent =
      "Your inquiry was saved, but WhatsApp did not open. Allow popups and try again.";
  } else {
    popup.opener = null;
  }
});

// Mobile Nav Toggle
function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("click", (e) => {
  if (navLinks.classList.contains("open") && !e.target.closest(".nav-inner")) {
    closeMenu();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navLinks.classList.contains("open")) {
    closeMenu();
    menuToggle.focus();
  }
});

// Live sync if Admin Panel updates localStorage in another tab
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEYS.CAKES) renderCakes();
  if (e.key === STORAGE_KEYS.BLOGS) renderBlogs();
  if (e.key === STORAGE_KEYS.CART) {
    cart = readStorage(STORAGE_KEYS.CART, []);
    renderCart();
  }
});

// Initial Render
renderCakes();
renderBlogs();
renderCart();
