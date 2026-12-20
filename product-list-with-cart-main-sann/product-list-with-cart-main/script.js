// Données (copie de data.json, intégrée pour fonctionner sans serveur)
const products = [
  { id: "waffle",      name: "Waffle with Berries",         category: "Waffle",       price: 6.5 },
  { id: "creme-brulee", name: "Vanilla Bean Crème Brûlée",  category: "Crème Brûlée", price: 7.0 },
  { id: "macaron",     name: "Macaron Mix of Five",         category: "Macaron",      price: 8.0 },
  { id: "tiramisu",    name: "Classic Tiramisu",            category: "Tiramisu",     price: 5.5 },
  { id: "baklava",     name: "Pistachio Baklava",           category: "Baklava",      price: 4.0 },
  { id: "meringue",    name: "Lemon Meringue Pie",          category: "Pie",          price: 5.0 },
  { id: "cake",        name: "Red Velvet Cake",             category: "Cake",         price: 4.5 },
  { id: "brownie",     name: "Salted Caramel Brownie",      category: "Brownie",      price: 4.5 },
  { id: "panna-cotta", name: "Vanilla Panna Cotta",         category: "Panna Cotta",  price: 6.5 },
];

// Chemins des images : assets/images/image-<id>-desktop.jpg
// Adapte ici si tes fichiers portent un autre nom.
const img = (p, size = "desktop") => `./assets/images/image-${p.id}-${size}.jpg`;

const cart = {}; // { id: quantité }

const grid = document.getElementById("grid");
const cartEl = document.getElementById("cart");
const modal = document.getElementById("modal");
const modalList = document.getElementById("modal-list");

const money = (n) => "$" + n.toFixed(2);

const ICON = {
  cart: `<svg width="20" height="20" fill="none" viewBox="0 0 21 20"><g fill="#C73B0F" clip-path="url(#a)"><path d="M6.583 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM15.834 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM4.717 3.125 4.5 1.875H1.667v1.25h2.075l2.1 9.4a1.25 1.25 0 0 0 1.24.975h8.333v-1.25H7.083l-.35-1.55h9.1l1.45-7.5H4.717Zm1.89 6.25-.78-4h9.75l-.77 4h-8.2Z"/></g><defs><clipPath id="a"><path fill="#fff" d="M0 0h20v20H0z"/></clipPath></defs></svg>`,
  minus: `<svg width="10" height="2" viewBox="0 0 10 2" fill="currentColor"><rect width="10" height="2" rx="1"/></svg>`,
  plus: `<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M10 4H6V0H4v4H0v2h4v4h2V6h4z"/></svg>`,
  remove: `<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M8.375 9.375 5 6 1.625 9.375l-1-1L4 5 .625 1.625l1-1L5 4 8.375.625l1 1L6 5l3.375 3.375-1 1Z"/></svg>`,
  tree: `<svg width="21" height="20" fill="none" viewBox="0 0 21 20"><path fill="#1EA575" d="M8 18.75H6.75v-5.625L3.4 9.8a.62.62 0 0 1 .2-1.02l2.4-.96-.17-1.78a.63.63 0 0 1 .26-.58L8 4.3V1.25a.62.62 0 0 1 1.25 0v3.5l2.1 1.2c.2.12.3.35.27.58l-.18 1.74 2.4.96a.62.62 0 0 1 .2 1.02L11 13.12v5.63H9.75V13c0-.17.07-.33.18-.44L12.5 10l-1.76-.7a.63.63 0 0 1-.39-.64l.15-1.55L8 5.64 6.35 6.1Z"/></svg>`,
  empty: `<svg width="128" height="128" viewBox="0 0 128 128" fill="none"><ellipse cx="64" cy="108" rx="40" ry="6" fill="#F5EEEC"/><circle cx="52" cy="40" r="22" fill="#F5EEEC"/><path d="M30 70h56l-6 30H40z" fill="#AD8A85" opacity=".35"/><circle cx="64" cy="28" r="14" fill="#C73B0F" opacity=".25"/></svg>`,
  ok: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="10" fill="none"/><path d="M5 10l3.5 3.5L15 7" stroke="#1EA575" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// ---------- Rendu des produits ----------
function renderProducts() {
  grid.innerHTML = products
    .map((p) => {
      const q = cart[p.id] || 0;
      const control = q
        ? `<div class="qty">
             <button data-dec="${p.id}" aria-label="Diminuer">${ICON.minus}</button>
             <span>${q}</span>
             <button data-inc="${p.id}" aria-label="Augmenter">${ICON.plus}</button>
           </div>`
        : `<button class="btn-add" data-add="${p.id}">${ICON.cart} Add to Cart</button>`;

      return `
      <article class="card ${q ? "selected" : ""}">
        <div class="card-img">
          <picture>
            <source media="(min-width:1101px)" srcset="${img(p, "desktop")}" />
            <source media="(min-width:601px)" srcset="${img(p, "tablet")}" />
            <img src="${img(p, "mobile")}" alt="${p.name}" />
          </picture>
          ${control}
        </div>
        <p class="card-cat">${p.category}</p>
        <h3 class="card-name">${p.name}</h3>
        <p class="card-price">${money(p.price)}</p>
      </article>`;
    })
    .join("");
}

// ---------- Rendu du panier ----------
function renderCart() {
  const items = products.filter((p) => cart[p.id]);
  const count = items.reduce((s, p) => s + cart[p.id], 0);
  const total = items.reduce((s, p) => s + cart[p.id] * p.price, 0);

  if (!count) {
    cartEl.innerHTML = `
      <h2>Your Cart (0)</h2>
      <div class="cart-empty">
        ${ICON.empty}
        <p>Your added items will appear here</p>
      </div>`;
    return;
  }

  cartEl.innerHTML = `
    <h2>Your Cart (${count})</h2>
    ${items
      .map(
        (p) => `
      <div class="cart-item">
        <div>
          <h3>${p.name}</h3>
          <div class="line">
            <span class="n">${cart[p.id]}x</span>
            <span class="at">@ ${money(p.price)}</span>
            <span class="sub">${money(p.price * cart[p.id])}</span>
          </div>
        </div>
        <button class="btn-remove" data-remove="${p.id}" aria-label="Retirer ${p.name}">${ICON.remove}</button>
      </div>`
      )
      .join("")}
    <div class="total"><span>Order Total</span><strong>${money(total)}</strong></div>
    <div class="carbon">${ICON.tree}<span>This is a <b>carbon-neutral</b> delivery</span></div>
    <button class="btn-primary" id="confirm">Confirm Order</button>`;
}

function update() {
  renderProducts();
  renderCart();
}

// ---------- Événements ----------
grid.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { add, inc, dec } = b.dataset;
  if (add) cart[add] = 1;
  if (inc) cart[inc]++;
  if (dec) {
    cart[dec]--;
    if (cart[dec] <= 0) delete cart[dec];
  }
  update();
});

cartEl.addEventListener("click", (e) => {
  const rm = e.target.closest("[data-remove]");
  if (rm) {
    delete cart[rm.dataset.remove];
    update();
  }
  if (e.target.id === "confirm") openModal();
});

function openModal() {
  const items = products.filter((p) => cart[p.id]);
  const total = items.reduce((s, p) => s + cart[p.id] * p.price, 0);
  modalList.innerHTML =
    items
      .map(
        (p) => `
      <div class="modal-item">
        <img src="${img(p, "mobile")}" alt="" />
        <div class="info">
          <h3>${p.name}</h3>
          <span class="n">${cart[p.id]}x</span><span class="at">@ ${money(p.price)}</span>
        </div>
        <span class="sub">${money(p.price * cart[p.id])}</span>
      </div>`
      )
      .join("") +
    `<div class="modal-total"><span>Order Total</span><strong>${money(total)}</strong></div>`;
  modal.hidden = false;
}

document.getElementById("new-order").addEventListener("click", () => {
  Object.keys(cart).forEach((k) => delete cart[k]);
  modal.hidden = true;
  update();
});

update();