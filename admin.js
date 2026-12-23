/* =========================================================
   Velvet & Crumb — Admin Panel Logic
   Depends on data.js
   ========================================================= */

const DEMO_PIN = "mohammed@pas";
const SESSION_KEY = "velvet_crumb_admin_auth";

// DOM
const loginScreen = document.getElementById("loginScreen");
const adminShell = document.getElementById("adminShell");
const loginForm = document.getElementById("loginForm");
const adminPassword = document.getElementById("adminPassword");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");
const resetDataBtn = document.getElementById("resetDataBtn");

const adminSidebar = document.getElementById("adminSidebar");
const openSidebarBtn = document.getElementById("openSidebarBtn");
const closeSidebarBtn = document.getElementById("closeSidebarBtn");
const sidebarLinks = document.querySelectorAll(".sidebar-link");
const adminTabs = document.querySelectorAll(".admin-tab");
const topbarTitle = document.getElementById("topbarTitle");

const toastEl = document.getElementById("adminToast");

// Modals & Forms
const cakeModal = document.getElementById("cakeModal");
const cakeForm = document.getElementById("cakeForm");
const cakeModalTitle = document.getElementById("cakeModalTitle");
const cakeImagePreset = document.getElementById("cakeImagePreset");
const cakeImageUrl = document.getElementById("cakeImageUrl");

const blogEditorModal = document.getElementById("blogEditorModal");
const blogForm = document.getElementById("blogForm");
const blogEditorTitle = document.getElementById("blogEditorTitle");
const blogImagePreset = document.getElementById("blogImagePreset");
const blogImageUrl = document.getElementById("blogImageUrl");

// Populate image presets
function populateImagePresets(selectEl) {
  selectEl.innerHTML = DEFAULT_IMAGES.map(
    (img) => `<option value="${escapeHtml(img.path)}">${escapeHtml(img.label)}</option>`
  ).join("");
}
populateImagePresets(cakeImagePreset);
populateImagePresets(blogImagePreset);

cakeImagePreset.addEventListener("change", () => {
  cakeImageUrl.value = cakeImagePreset.value;
});
blogImagePreset.addEventListener("change", () => {
  blogImageUrl.value = blogImagePreset.value;
});

// Toast
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

// Auth Gate
function checkAuth() {
  const isAuthed = sessionStorage.getItem(SESSION_KEY) === "true";
  loginScreen.hidden = isAuthed;
  adminShell.hidden = !isAuthed;
  if (isAuthed) renderAll();
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (adminPassword.value.trim() === DEMO_PIN) {
    sessionStorage.setItem(SESSION_KEY, "true");
    loginError.hidden = true;
    adminPassword.value = "";
    checkAuth();
  } else {
    loginError.hidden = false;
    loginError.textContent = "Incorrect password. Please try again.";
  }
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  checkAuth();
});

resetDataBtn.addEventListener("click", () => {
  if (!confirm("Reset all cakes, blogs, and orders back to demo defaults?")) return;
  if (!resetAllDemoData()) {
    showToast("Demo data could not be restored. Browser storage may be unavailable.");
    return;
  }
  renderAll();
  showToast("Demo data restored");
});

// Tab Switching
const TAB_TITLES = {
  overview: "Overview",
  cakes: "Manage Cakes",
  blogs: "Manage Blogs",
  orders: "Orders & Inquiries",
};

function switchTab(tabName) {
  sidebarLinks.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  adminTabs.forEach((section) => {
    section.classList.toggle("active", section.id === `tab-${tabName}`);
  });
  topbarTitle.textContent = TAB_TITLES[tabName] || "Overview";
  adminSidebar.classList.remove("open");
}

sidebarLinks.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jump));
});

// Mobile Sidebar
openSidebarBtn.addEventListener("click", () => adminSidebar.classList.add("open"));
closeSidebarBtn.addEventListener("click", () => adminSidebar.classList.remove("open"));

// Modal helpers
function openModal(id) {
  const modal = document.getElementById(id);
  modal._previousFocus = document.activeElement;
  modal.hidden = false;
  const focusTarget = modal.querySelector("input:not([type='hidden']), select, textarea, button");
  if (focusTarget) focusTarget.focus();
}
function closeModal(id) {
  const modal = document.getElementById(id);
  modal.hidden = true;
  if (modal._previousFocus) modal._previousFocus.focus();
}

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const modal = [cakeModal, blogEditorModal].find((item) => !item.hidden);
    if (modal) closeModal(modal.id);
  }

  if (e.key !== "Tab") return;
  const modal = [cakeModal, blogEditorModal].find((item) => !item.hidden);
  if (!modal) return;

  const focusable = Array.from(
    modal.querySelectorAll(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

[cakeModal, blogEditorModal].forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal(backdrop.id);
  });
});

// =========================================================
// Rendering
// =========================================================
function renderAll() {
  const cakes = getCakes();
  const blogs = getBlogs();
  const orders = getOrders();

  // Sidebar & Overview stats
  document.getElementById("navCakesCount").textContent = cakes.length;
  document.getElementById("navBlogsCount").textContent = blogs.length;
  document.getElementById("navOrdersCount").textContent = orders.length;

  document.getElementById("statTotalCakes").textContent = cakes.length;
  document.getElementById("statEgglessCakes").textContent = cakes.filter((c) => c.eggless).length;
  document.getElementById("statTotalBlogs").textContent = blogs.length;
  document.getElementById("statTotalOrders").textContent = orders.length;
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  document.getElementById("statPendingOrders").textContent = `${pendingCount} pending`;

  // Overview mini lists
  const overviewOrders = document.getElementById("overviewOrdersList");
  if (orders.length === 0) {
    overviewOrders.innerHTML = `<p class="panel-sub">No orders yet.</p>`;
  } else {
    overviewOrders.innerHTML = orders
      .slice(0, 4)
      .map(
        (o) => `
        <div class="mini-list-item">
          <div>
            <strong>${escapeHtml(o.customer)} · ${escapeHtml(o.type)}</strong>
            <span>${escapeHtml(o.summary)}</span>
          </div>
          <span class="status-badge status-${escapeHtml((o.status || "pending").toLowerCase())}">${escapeHtml(o.status)}</span>
        </div>
      `
      )
      .join("");
  }

  const overviewBlogs = document.getElementById("overviewBlogsList");
  if (blogs.length === 0) {
    overviewBlogs.innerHTML = `<p class="panel-sub">No blog posts yet.</p>`;
  } else {
    overviewBlogs.innerHTML = blogs
      .slice(0, 4)
      .map(
        (b) => `
        <div class="mini-list-item">
          <div>
            <strong>${escapeHtml(b.title)}</strong>
            <span>${escapeHtml(b.category)} · ${escapeHtml(formatDisplayDate(b.date))}</span>
          </div>
          <button type="button" class="action-btn" data-edit-blog="${escapeHtml(b.id)}">Edit</button>
        </div>
      `
      )
      .join("");
  }

  // Cakes Table
  const cakesBody = document.getElementById("cakesTableBody");
  cakesBody.innerHTML = cakes
    .map((cake) => {
      const prices = Object.values(cake.prices || {});
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const tags = [
        cake.featured ? '<span class="badge badge-featured">Bestseller</span>' : "",
        cake.eggless ? '<span class="badge badge-eggless">Eggless</span>' : "",
      ].join(" ");

      return `
        <tr>
          <td>
            <div class="item-cell">
              <img src="${escapeHtml(cake.image)}" alt="${escapeHtml(cake.name)}" />
              <div>
                <strong>${escapeHtml(cake.name)}</strong>
                <small>${escapeHtml((cake.categories || []).join(", "))}</small>
              </div>
            </div>
          </td>
          <td>${escapeHtml(cake.categoryLabel)}</td>
          <td>${tags || '<span class="panel-sub">Standard</span>'}</td>
          <td><strong>${formatINR(minPrice)}</strong></td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn" data-edit-cake="${escapeHtml(cake.id)}">Edit</button>
              <button type="button" class="action-btn delete" data-delete-cake="${escapeHtml(cake.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  // Blogs Table
  const blogsBody = document.getElementById("blogsTableBody");
  blogsBody.innerHTML = blogs
    .map(
      (post) => `
      <tr>
        <td>
          <div class="item-cell">
            <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" />
            <div>
              <strong>${escapeHtml(post.title)}</strong>
              <small>${escapeHtml(post.readTime || "3 min read")}</small>
            </div>
          </div>
        </td>
        <td><span class="badge badge-eggless">${escapeHtml(post.category)}</span></td>
        <td>${escapeHtml(post.author)}</td>
        <td>${escapeHtml(formatDisplayDate(post.date))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="action-btn" data-edit-blog="${escapeHtml(post.id)}">Edit</button>
            <button type="button" class="action-btn delete" data-delete-blog="${escapeHtml(post.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  // Orders Table
  const ordersBody = document.getElementById("ordersTableBody");
  if (orders.length === 0) {
    ordersBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No orders recorded yet.</td></tr>`;
    return;
  }

  ordersBody.innerHTML = orders
    .map(
      (order) => `
      <tr>
        <td><strong>${escapeHtml(order.id)}</strong><br/><small style="color:var(--text-muted);">${escapeHtml(order.type)}</small></td>
        <td><strong>${escapeHtml(order.customer)}</strong><br/><small style="color:var(--text-muted);">${escapeHtml(order.phone)}</small></td>
        <td>${escapeHtml(order.summary)}<br/><small style="color:var(--text-muted);">${escapeHtml(order.notes || "")}</small></td>
        <td>${escapeHtml(formatDisplayDate(order.deliveryDate))}</td>
        <td><strong>${order.amount ? formatINR(order.amount) : "Quote Req."}</strong></td>
        <td>
          <select class="status-select" data-order-status="${escapeHtml(order.id)}" aria-label="Order status for ${escapeHtml(order.id)}">
            ${["Pending", "Confirmed", "Baking", "Delivered"]
              .map(
                (st) => `<option value="${st}" ${order.status === st ? "selected" : ""}>${st}</option>`
              )
              .join("")}
          </select>
        </td>
        <td>
          <button type="button" class="action-btn delete" data-delete-order="${escapeHtml(order.id)}">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

// =========================================================
// Cake CRUD
// =========================================================
function openAddCakeModal() {
  cakeForm.reset();
  document.getElementById("cakeId").value = "";
  cakeModalTitle.textContent = "Add New Cake";
  cakeImagePreset.value = DEFAULT_IMAGES[0].path;
  cakeImageUrl.value = DEFAULT_IMAGES[0].path;
  document.getElementById("priceHalf").value = 699;
  document.getElementById("priceOne").value = 1299;
  document.getElementById("priceTwo").value = 2499;
  document.getElementById("cakeEggless").checked = true;
  openModal("cakeModal");
}

function openEditCakeModal(cakeId) {
  const cake = getCakes().find((c) => c.id === cakeId);
  if (!cake) return;

  document.getElementById("cakeId").value = cake.id;
  cakeModalTitle.textContent = "Edit Cake";
  document.getElementById("cakeName").value = cake.name;
  document.getElementById("cakeCategoryLabel").value = cake.categoryLabel || "";
  document.getElementById("cakeDesc").value = cake.description || "";
  cakeImageUrl.value = cake.image || DEFAULT_IMAGES[0].path;
  if (DEFAULT_IMAGES.some((i) => i.path === cake.image)) {
    cakeImagePreset.value = cake.image;
  }

  const prices = cake.prices || {};
  const vals = Object.values(prices);
  document.getElementById("priceHalf").value = prices["0.5 kg"] || vals[0] || 699;
  document.getElementById("priceOne").value = prices["1 kg"] || vals[1] || vals[0] || 1299;
  document.getElementById("priceTwo").value = prices["2 kg"] || vals[2] || vals[1] || 2499;

  document.querySelectorAll('input[name="cakeCats"]').forEach((cb) => {
    cb.checked = (cake.categories || []).includes(cb.value);
  });

  document.getElementById("cakeEggless").checked = Boolean(cake.eggless);
  document.getElementById("cakeFeatured").checked = Boolean(cake.featured);
  openModal("cakeModal");
}

document.getElementById("addCakeBtn").addEventListener("click", openAddCakeModal);
document.getElementById("quickAddCakeBtn").addEventListener("click", openAddCakeModal);

cakeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const cakes = getCakes();
  const existingId = document.getElementById("cakeId").value;

  const categories = Array.from(
    document.querySelectorAll('input[name="cakeCats"]:checked')
  ).map((cb) => cb.value);

  const cakeData = {
    id: existingId || `cake-${Date.now()}`,
    name: document.getElementById("cakeName").value.trim(),
    categoryLabel: document.getElementById("cakeCategoryLabel").value.trim(),
    description: document.getElementById("cakeDesc").value.trim(),
    image: cakeImageUrl.value.trim() || cakeImagePreset.value,
    categories: categories.length ? categories : ["birthday"],
    eggless: document.getElementById("cakeEggless").checked,
    featured: document.getElementById("cakeFeatured").checked,
    prices: {
      "0.5 kg": Number(document.getElementById("priceHalf").value) || 699,
      "1 kg": Number(document.getElementById("priceOne").value) || 1299,
      "2 kg": Number(document.getElementById("priceTwo").value) || 2499,
    },
  };

  if (existingId) {
    const idx = cakes.findIndex((c) => c.id === existingId);
    if (idx !== -1) cakes[idx] = cakeData;
    showToast("Cake updated successfully");
  } else {
    cakes.unshift(cakeData);
    showToast("New cake added to menu");
  }

  if (!saveCakes(cakes)) {
    showToast("Cake could not be saved. Browser storage may be unavailable.");
    return;
  }
  closeModal("cakeModal");
  renderAll();
});

// =========================================================
// Blog CRUD
// =========================================================
function openAddBlogModal() {
  blogForm.reset();
  document.getElementById("blogId").value = "";
  blogEditorTitle.textContent = "Write New Blog Post";
  document.getElementById("blogDate").value = new Date().toISOString().split("T")[0];
  document.getElementById("blogAuthor").value = "Velvet & Crumb Kitchen";
  document.getElementById("blogReadTime").value = "3 min read";
  blogImagePreset.value = DEFAULT_IMAGES[4].path;
  blogImageUrl.value = DEFAULT_IMAGES[4].path;
  openModal("blogEditorModal");
}

function openEditBlogModal(blogId) {
  const post = getBlogs().find((b) => b.id === blogId);
  if (!post) return;

  document.getElementById("blogId").value = post.id;
  blogEditorTitle.textContent = "Edit Blog Post";
  document.getElementById("blogTitle").value = post.title;
  document.getElementById("blogCategory").value = post.category || "";
  document.getElementById("blogAuthor").value = post.author || "";
  document.getElementById("blogReadTime").value = post.readTime || "3 min read";
  document.getElementById("blogDate").value = post.date || new Date().toISOString().split("T")[0];
  blogImageUrl.value = post.image || DEFAULT_IMAGES[4].path;
  if (DEFAULT_IMAGES.some((i) => i.path === post.image)) {
    blogImagePreset.value = post.image;
  }
  document.getElementById("blogExcerpt").value = post.excerpt || "";
  document.getElementById("blogContent").value = post.content || "";
  openModal("blogEditorModal");
}

document.getElementById("addBlogBtn").addEventListener("click", openAddBlogModal);
document.getElementById("quickAddBlogBtn").addEventListener("click", openAddBlogModal);

blogForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const blogs = getBlogs();
  const existingId = document.getElementById("blogId").value;

  const blogData = {
    id: existingId || `blog-${Date.now()}`,
    title: document.getElementById("blogTitle").value.trim(),
    category: document.getElementById("blogCategory").value.trim(),
    author: document.getElementById("blogAuthor").value.trim(),
    readTime: document.getElementById("blogReadTime").value.trim() || "3 min read",
    date: document.getElementById("blogDate").value,
    image: blogImageUrl.value.trim() || blogImagePreset.value,
    excerpt: document.getElementById("blogExcerpt").value.trim(),
    content: document.getElementById("blogContent").value.trim(),
  };

  if (existingId) {
    const idx = blogs.findIndex((b) => b.id === existingId);
    if (idx !== -1) blogs[idx] = blogData;
    showToast("Blog post updated");
  } else {
    blogs.unshift(blogData);
    showToast("Blog post published");
  }

  if (!saveBlogs(blogs)) {
    showToast("Blog could not be saved. Browser storage may be unavailable.");
    return;
  }
  closeModal("blogEditorModal");
  renderAll();
});

// =========================================================
// Global Table Actions (Edit / Delete / Status)
// =========================================================
document.addEventListener("click", (e) => {
  const editCake = e.target.closest("[data-edit-cake]");
  if (editCake) {
    openEditCakeModal(editCake.dataset.editCake);
    return;
  }

  const deleteCake = e.target.closest("[data-delete-cake]");
  if (deleteCake) {
    if (!confirm("Delete this cake from the menu?")) return;
    const updated = getCakes().filter((c) => c.id !== deleteCake.dataset.deleteCake);
    if (!saveCakes(updated)) {
      showToast("Cake could not be deleted. Browser storage may be unavailable.");
      return;
    }
    renderAll();
    showToast("Cake deleted");
    return;
  }

  const editBlog = e.target.closest("[data-edit-blog]");
  if (editBlog) {
    openEditBlogModal(editBlog.dataset.editBlog);
    return;
  }

  const deleteBlog = e.target.closest("[data-delete-blog]");
  if (deleteBlog) {
    if (!confirm("Delete this blog post?")) return;
    const updated = getBlogs().filter((b) => b.id !== deleteBlog.dataset.deleteBlog);
    if (!saveBlogs(updated)) {
      showToast("Blog could not be deleted. Browser storage may be unavailable.");
      return;
    }
    renderAll();
    showToast("Blog post deleted");
    return;
  }

  const deleteOrder = e.target.closest("[data-delete-order]");
  if (deleteOrder) {
    if (!confirm("Remove this order record?")) return;
    const updated = getOrders().filter((o) => o.id !== deleteOrder.dataset.deleteOrder);
    if (!saveOrders(updated)) {
      showToast("Order could not be deleted. Browser storage may be unavailable.");
      return;
    }
    renderAll();
    showToast("Order removed");
  }
});

document.addEventListener("change", (e) => {
  const statusSelect = e.target.closest("[data-order-status]");
  if (statusSelect) {
    const orders = getOrders();
    const order = orders.find((o) => o.id === statusSelect.dataset.orderStatus);
    if (order) {
      order.status = statusSelect.value;
      if (!saveOrders(orders)) {
        showToast("Order status could not be saved. Browser storage may be unavailable.");
        return;
      }
      renderAll();
      showToast(`${order.id} marked as ${order.status}`);
    }
  }
});

window.addEventListener("storage", (e) => {
  if (Object.values(STORAGE_KEYS).includes(e.key)) {
    renderAll();
  }
});

// Start
checkAuth();
