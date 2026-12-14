const MENU = [
  { id: "rm-1", category: "Rice Meals", name: "Buffalo Wings (5pcs w/ Rice)", price: 99, icon: "🍗", desc: "Crispy glazed buffalo wings paired with steamed rice." },
  { id: "rm-2", category: "Rice Meals", name: "Chicken Poppers (100g w/ Rice)", price: 99, icon: "🍿", desc: "Crunchy bite-sized chicken poppers served with rice." },
  { id: "rm-3", category: "Rice Meals", name: "Spicy Angry Buffalo (5pcs w/ Rice)", price: 99, icon: "🔥", desc: "Extra fiery buffalo wings for true spice lovers.", spicy: true },
  { id: "rm-4", category: "Rice Meals", name: "Chowpan Siomai (w/ 3pcs of Siomai)", price: 79, icon: "🥟", desc: "Savory fried rice topped with 3 pieces of steamed siomai." },
  { id: "rm-5", category: "Rice Meals", name: "Pork Tongkatsu Rice Meal", price: 180, icon: "🥩", desc: "Golden crispy breaded pork cutlet served with rice." },
  { id: "rm-6", category: "Rice Meals", name: "Sizzling Sisig Rice Meal (without egg)", price: 130, icon: "🍳", desc: "Flavorful sizzling sisig rice meal, crispy and savory." },
  { id: "pl-1", category: "Platters", name: "Sizzling Sisig (w/ egg)", price: 150, icon: "🍳", desc: "Classic sharing platter of sizzling sisig topped with egg." },
  { id: "pl-2", category: "Platters", name: "Buffalo Wings (10pcs)", price: 170, icon: "🍗", desc: "10 pieces of signature buffalo wings, great for sharing." },
  { id: "pl-3", category: "Platters", name: "Spicy Angry Buffalo (10pcs)", price: 170, icon: "🌶️", desc: "10 pieces of fiery angry buffalo wings for the barkada.", spicy: true },
  { id: "pl-4", category: "Platters", name: "Chicken Poppers (10pcs)", price: 150, icon: "🍗", desc: "10 pieces of crispy golden chicken poppers platter." },
  { id: "pl-5", category: "Platters", name: "Pork Tongkatsu", price: 180, icon: "🥩", desc: "Crispy pork tongkatsu sharing platter." },
  { id: "ad-1", category: "Add-ons & Drinks", name: "Flavored Fries", price: 50, icon: "🍟", desc: "Crispy golden fries tossed in tasty seasoning." },
  { id: "ad-2", category: "Add-ons & Drinks", name: "Egg", price: 15, icon: "🥚", desc: "Freshly cooked sunny-side-up egg add-on." },
  { id: "ad-3", category: "Add-ons & Drinks", name: "Mountain Dew", price: 25, icon: "🥤", desc: "Ice-cold refreshing Mountain Dew." },
  { id: "ad-4", category: "Add-ons & Drinks", name: "Extra Rice", price: 15, icon: "🍚", desc: "Steamed fluffy white rice add-on." },
];

const CATEGORIES = ["All", ...new Set(MENU.map((item) => item.category))];
const DELIVERY_FEE = 30;
const cart = new Map();
let activeCategory = "All";
let searchQuery = "";
let toastTimer;

const byId = (id) => document.getElementById(id);
const peso = (amount) => `₱${amount.toLocaleString("en-PH")}`;

function renderCategories() {
  byId("categories").innerHTML = CATEGORIES.map((category) => `
    <button class="category-button" type="button" aria-pressed="${category === activeCategory}" data-category="${category}">
      ${category}
    </button>
  `).join("");
}

function renderMenu() {
  const query = searchQuery.trim().toLocaleLowerCase();
  const filtered = MENU.filter((item) => {
    const categoryMatch = activeCategory === "All" || item.category === activeCategory;
    const searchMatch = !query || `${item.name} ${item.category} ${item.desc}`.toLocaleLowerCase().includes(query);
    return categoryMatch && searchMatch;
  });

  byId("result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;
  byId("empty-state").hidden = filtered.length !== 0;
  byId("menu-grid").innerHTML = filtered.map((item) => {
    const quantity = cart.get(item.id) || 0;
    const control = quantity === 0
      ? `<button class="add-button" type="button" data-add="${item.id}" aria-label="Add ${item.name} to cart">+ Add</button>`
      : `<div class="quantity-control" aria-label="${item.name}, quantity ${quantity}">
          <button type="button" data-change="${item.id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button>
          <output>${quantity}</output>
          <button type="button" data-change="${item.id}" data-delta="1" aria-label="Add one ${item.name}">+</button>
        </div>`;
    return `<article class="menu-card">
      <div>
        <div class="menu-card-top"><span class="food-icon" aria-hidden="true">${item.icon}</span><span class="food-category">${item.category}</span></div>
        <h3>${item.name}</h3>
        <p>${item.desc}${item.spicy ? " 🌶️ Spicy" : ""}</p>
      </div>
      <div class="menu-card-bottom"><span class="price">${peso(item.price)}</span>${control}</div>
    </article>`;
  }).join("");
}

function totals() {
  let count = 0;
  let subtotal = 0;
  for (const [id, quantity] of cart) {
    const item = MENU.find((entry) => entry.id === id);
    if (item) {
      count += quantity;
      subtotal += item.price * quantity;
    }
  }
  const delivery = count > 0 && orderType() === "Delivery" ? DELIVERY_FEE : 0;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

function orderType() {
  return document.querySelector('input[name="order-type"]:checked')?.value || "Delivery";
}

function renderCart() {
  const { count, subtotal, delivery, total } = totals();
  byId("cart-count").textContent = count;
  byId("mobile-count").textContent = count;
  byId("mobile-total").textContent = peso(total);
  byId("mobile-cart").hidden = count === 0;
  byId("subtotal").textContent = peso(subtotal);
  byId("delivery-fee").textContent = delivery ? peso(delivery) : "Free";
  byId("total").textContent = peso(total);
  byId("checkout-total").textContent = peso(total);
  byId("checkout-open").disabled = count === 0;
  byId("cart-items").innerHTML = count === 0
    ? '<p class="empty-cart">Your cart is empty. Add a favorite from the menu!</p>'
    : [...cart.entries()].map(([id, quantity]) => {
      const item = MENU.find((entry) => entry.id === id);
      return `<div class="cart-line">
        <span class="cart-line-icon" aria-hidden="true">${item.icon}</span>
        <div><div class="cart-line-name">${item.name}</div><div class="cart-line-price">${peso(item.price)} × ${quantity} = ${peso(item.price * quantity)}</div></div>
        <div class="cart-quantity">
          <button type="button" data-change="${id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button>
          <output>${quantity}</output>
          <button type="button" data-change="${id}" data-delta="1" aria-label="Add one ${item.name}">+</button>
        </div>
      </div>`;
    }).join("");
}

function updateCart(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next < 1) cart.delete(id);
  else cart.set(id, next);
  renderMenu();
  renderCart();
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function buildOrderSummary(form) {
  const values = new FormData(form);
  const { subtotal, delivery, total } = totals();
  const items = [...cart.entries()].map(([id, quantity]) => {
    const item = MENU.find((entry) => entry.id === id);
    return `${quantity}x ${item.name} — ${peso(item.price * quantity)}`;
  }).join("\n");
  const notes = String(values.get("notes") || "").trim() || "None";
  return [
    "FOODHUB — HOUSE OF SILOG STREET",
    `Customer: ${String(values.get("name")).trim()}`,
    `Contact: ${String(values.get("phone")).trim()}`,
    `Order type: ${orderType()}`,
    `Payment: ${values.get("payment")}`,
    `Address / notes: ${notes}`,
    "------------------------------",
    items,
    "------------------------------",
    `Subtotal: ${peso(subtotal)}`,
    `Delivery fee: ${delivery ? peso(delivery) : "Free"}`,
    `TOTAL: ${peso(total)}`,
  ].join("\n");
}

byId("categories").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderMenu();
});

byId("search").addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderMenu();
});

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const changeButton = event.target.closest("[data-change]");
  if (addButton) {
    updateCart(addButton.dataset.add, 1);
    const item = MENU.find((entry) => entry.id === addButton.dataset.add);
    showToast(`${item.name} added`);
  } else if (changeButton) {
    updateCart(changeButton.dataset.change, Number(changeButton.dataset.delta));
  }

  const closeButton = event.target.closest("[data-close]");
  if (closeButton) byId(closeButton.dataset.close).close();
});

byId("cart-open").addEventListener("click", () => byId("cart-dialog").showModal());
byId("mobile-cart-open").addEventListener("click", () => byId("cart-dialog").showModal());
document.querySelectorAll('input[name="order-type"]').forEach((input) => {
  input.addEventListener("change", () => {
    renderCart();
    renderMenu();
  });
});
byId("checkout-open").addEventListener("click", () => {
  if (totals().count === 0) return;
  byId("cart-dialog").close();
  byId("checkout-form").hidden = false;
  byId("order-result").hidden = true;
  byId("checkout-dialog").showModal();
});

byId("checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  byId("order-summary").textContent = buildOrderSummary(event.currentTarget);
  byId("checkout-form").hidden = true;
  byId("order-result").hidden = false;
  byId("copy-order").focus();
});

byId("send-order").addEventListener("click", () => {
  const summary = byId("order-summary").textContent;
  window.location.href = `sms:09491529616?body=${encodeURIComponent(summary)}`;
});

byId("copy-order").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("order-summary").textContent);
    showToast("Order summary copied");
  } catch {
    showToast("Copy unavailable. Select and copy the order summary above.");
  }
});

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  byId("install-button").hidden = false;
});

byId("install-button").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  byId("install-button").hidden = true;
});

window.addEventListener("appinstalled", () => {
  byId("install-button").hidden = true;
  showToast("FoodHub added to your home screen");
});

renderCategories();
renderMenu();
renderCart();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Could not register the offline app worker:", error);
    });
  });
}
