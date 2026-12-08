
const ADMIN_NAME = "ADMIN-YAHYO";
const ADMIN_PASSWORD = "A9638686a";

// Admin tugmasi faqat shu brauzerda maxsus belgi bo‘lsa ko‘rinadi.
// Birinchi marta ochilganda admin tugmasi shu brauzerda yoqiladi.
const ADMIN_DEVICE_KEY = "vortex_admin_device";
if (!localStorage.getItem(ADMIN_DEVICE_KEY)) {
  localStorage.setItem(ADMIN_DEVICE_KEY, "yes");
}

const adminButton = document.getElementById("adminButton");
const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const adminPanel = document.getElementById("adminPanel");

if (localStorage.getItem(ADMIN_DEVICE_KEY) === "yes") {
  adminButton.style.display = "block";
}

let products = JSON.parse(localStorage.getItem("vortex_products") || "[]");
let complaints = JSON.parse(localStorage.getItem("vortex_complaints") || "[]");

let isAdmin = false;

function saveProducts() {
  localStorage.setItem("vortex_products", JSON.stringify(products));
}

function saveComplaints() {
  localStorage.setItem("vortex_complaints", JSON.stringify(complaints));
}

adminButton.addEventListener("click", () => {
  loginModal.style.display = "flex";
});

document.getElementById("closeModal").addEventListener("click", () => {
  loginModal.style.display = "none";
});

loginModal.addEventListener("click", (event) => {
  if (event.target === loginModal) {
    loginModal.style.display = "none";
  }
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("adminName").value.trim();
  const password = document.getElementById("adminPassword").value;

  if (name === ADMIN_NAME && password === ADMIN_PASSWORD) {
    isAdmin = true;
    loginModal.style.display = "none";
    adminPanel.style.display = "block";
    loginMessage.textContent = "";
    loginForm.reset();
    renderProducts();
    renderComplaints();
    adminPanel.scrollIntoView({ behavior: "smooth" });
  } else {
    loginMessage.textContent = "Admin nomi yoki parol noto‘g‘ri!";
  }
});

document.getElementById("logoutButton").addEventListener("click", () => {
  isAdmin = false;
  adminPanel.style.display = "none";
});

function renderProducts() {
  const productList = document.getElementById("productList");
  const adminList = document.getElementById("adminProductList");

  if (products.length === 0) {
    productList.innerHTML = "<p>Mahsulotlar hozircha mavjud emas.</p>";
    adminList.innerHTML = "<p>Mahsulot yo‘q.</p>";
    return;
  }

  productList.innerHTML = products.map((product) => `
    <div class="product-card">
      ${product.image ? `<img src="${escapeHTML(product.image)}" alt="">` : ""}
      <h3>${escapeHTML(product.name)}</h3>
      <p>${Number(product.price).toLocaleString("uz-UZ")} so‘m</p>
    </div>
  `).join("");

  adminList.innerHTML = products.map((product, index) => `
    <div class="admin-item">
      <span>${escapeHTML(product.name)} — ${Number(product.price).toLocaleString("uz-UZ")} so‘m</span>
      <button class="delete-btn" data-delete="${index}">O‘CHIRISH</button>
    </div>
  `).join("");

  adminList.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!isAdmin) return;
      products.splice(Number(button.dataset.delete), 1);
      saveProducts();
      renderProducts();
    });
  });
}

document.getElementById("productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAdmin) return;

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const image = document.getElementById("productImage").value.trim();

  if (!name || !Number.isFinite(price) || price <= 0) return;

  products.push({ name, price, image });
  saveProducts();
  event.target.reset();
  renderProducts();
});

document.getElementById("complaintForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("complaintName").value.trim();
  const message = document.getElementById("complaintText").value.trim();

  if (!name || !message) return;

  complaints.push({
    name,
    message,
    date: new Date().toLocaleString("uz-UZ")
  });

  saveComplaints();
  event.target.reset();
  document.getElementById("complaintMessage").textContent =
    "Shikoyatingiz ushbu brauzerda saqlandi.";
});

function renderComplaints() {
  const list = document.getElementById("complaintList");

  if (complaints.length === 0) {
    list.innerHTML = "<p>Hozircha shikoyatlar yo‘q.</p>";
    return;
  }

  list.innerHTML = complaints.map((complaint) => `
    <div class="admin-item">
      <div>
        <strong>${escapeHTML(complaint.name)}</strong>
        <p>${escapeHTML(complaint.message)}</p>
        <small>${escapeHTML(complaint.date)}</small>
      </div>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

renderProducts();
