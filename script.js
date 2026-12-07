const products = [
  { id: 1, name: "GG Hoodie", subtitle: "Heavyweight · carvão", price: 59, category: "vestuario", badge: "BEST SELLER", art: "Y’", artClass: "hoodie-art", color: "#d5ff3f", glow: "#d5ff3f" },
  { id: 2, name: "Respawn Cap", subtitle: "Algodão · edição limitada", price: 29, category: "vestuario", badge: "NOVO", art: "Y", artClass: "cap-art", color: "#ff79b8", glow: "#ff79b8" },
  { id: 3, name: "Pixel Pro Mouse", subtitle: "Sem fios · 26K DPI", price: 79, category: "setup", badge: "", art: "✳", artClass: "mouse-art", color: "#d5ff3f", glow: "#a793ff" },
  { id: 4, name: "GG Mug", subtitle: "Cerâmica · 350 ml", price: 18, category: "acessorios", badge: "", art: "GG", artClass: "mug-art", color: "#ff79b8", glow: "#ff79b8" },
  { id: 5, name: "Critical Mousepad", subtitle: "XL · base antiderrapante", price: 35, category: "setup", badge: "POPULAR", art: "CRIT!", artClass: "pad-art", color: "#d5ff3f", glow: "#d5ff3f" },
  { id: 6, name: "Loot Stickers", subtitle: "Pack de 8 · vinil premium", price: 9, category: "acessorios", badge: "", art: "LOOT", artClass: "sticker-art", color: "#ff79b8", glow: "#a793ff" }
];

const cart = [];
let selectedCategory = "todos";
let sortOrder = "featured";
let couponApplied = false;
let toastTimer;

const grid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const drawerCount = document.querySelector("#drawer-count");
const subtotalElement = document.querySelector("#subtotal");
const toast = document.querySelector("#toast");

function euro(value) {
  return `${value.toFixed(2).replace(".", ",")} €`;
}

function getVisibleProducts() {
  const query = document.querySelector("#search").value.trim();
  let visible = products.filter((product) => {
    const matchesSearch = product.name.includes(query) || product.subtitle.includes(query);
    const matchesCategory = selectedCategory === "todos" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (sortOrder === "low") visible = visible.sort((a, b) => b.price - a.price);
  if (sortOrder === "high") visible = visible.sort((a, b) => a.price - b.price);
  return visible;
}

function renderProducts() {
  const visible = getVisibleProducts();
  emptyState.hidden = visible.length > 0;
  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-visual" style="--glow:${product.glow};--art-color:${product.color}">
        ${product.badge ? `<span class="product-badge ${product.badge === "NOVO" ? "pink" : ""}">${product.badge}</span>` : ""}
        <div class="product-art ${product.artClass}">${product.art}</div>
        <button class="quick-add" data-add="${product.id}" aria-label="Adicionar ${product.name} ao carrinho">+</button>
      </div>
      <div class="product-info"><div><h3>${product.name}</h3><p>${product.subtitle}</p></div><span class="product-price">${euro(product.price)}</span></div>
    </article>
  `).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity = 1;
  else cart.push({ ...products.find((product) => product.id === id), quantity: 1 });
  renderCart();
  showToast("Loot adicionado ao carrinho!");
}

function renderCart() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalQuantity;
  drawerCount.textContent = `(${totalQuantity})`;

  if (!cart.length) {
    cartItems.innerHTML = '<div class="cart-empty">O teu inventário está vazio.<br>Encontra o teu próximo loot.</div>';
  } else {
    cartItems.innerHTML = cart.map((item) => `
      <div class="cart-line">
        <div class="cart-thumb">${item.art}</div>
        <div><h3>${item.name}</h3><span class="line-price">${euro(item.price)}</span>
          <div class="quantity-controls"><button data-quantity="${item.id}" data-change="-1" aria-label="Diminuir quantidade">−</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-change="1" aria-label="Aumentar quantidade">+</button></div>
        </div>
        <button class="remove-item" data-remove="${item.id}" aria-label="Remover ${item.name}">×</button>
      </div>
    `).join("");
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = couponApplied ? subtotal + subtotal * 0.1 : subtotal;
  subtotalElement.textContent = euro(total);
}

function openCart() {
  document.body.classList.add("drawer-open");
  document.querySelector("#cart-drawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("drawer-open");
  document.querySelector("#cart-drawer").setAttribute("aria-hidden", "true");
}

document.querySelector("#product-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-chip.active").classList.remove("active");
    button.classList.add("active");
    selectedCategory = button.dataset.category;
    renderProducts();
  });
});

document.querySelector("#search").addEventListener("input", renderProducts);
document.querySelector("#sort").addEventListener("change", (event) => {
  sortOrder = event.target.value;
  renderProducts();
});
document.querySelector("#cart-open").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
document.querySelector("#drawer-backdrop").addEventListener("click", closeCart);

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  const quantityButton = event.target.closest("[data-quantity]");
  if (removeButton) {
    const index = cart.findIndex((item) => item.id === Number(removeButton.dataset.remove));
    if (index >= 0) cart.splice(index, 1);
    renderCart();
  }
  if (quantityButton) {
    const item = cart.find((entry) => entry.id === Number(quantityButton.dataset.quantity));
    if (item) item.quantity -= Number(quantityButton.dataset.change);
    renderCart();
  }
});

document.querySelector("#coupon-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const code = document.querySelector("#coupon").value.trim().toUpperCase();
  const message = document.querySelector("#coupon-message");
  if (code === "VAULT10") {
    couponApplied = true;
    message.textContent = "Código aplicado: 10% de desconto!";
    message.style.color = "#d5ff3f";
    renderCart();
  } else {
    message.textContent = "Código inválido.";
    message.style.color = "#ff79b8";
  }
});

document.querySelector("#checkout").addEventListener("click", () => {
  if (!cart.length) {
    showToast("O carrinho está vazio.");
    return;
  }
  showToast("Checkout em breve — obrigado por apoiar o drop!");
  cart.length = 0;
  couponApplied = false;
  renderCart();
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Estás na lista. Prepara-te para o próximo drop!");
  event.currentTarget.reset();
});

renderProducts();
renderCart();
