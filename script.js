const products = [
  [1,"Terracotta water pot","Pottery",449,"🏺","#f3b08c"],
  [2,"Glazed chai cups (set of 6)","Pottery",399,"☕","#a9d6c5"],
  [3,"Block-print scarf","Textiles",599,"🧣","#f4a6bd"],
  [4,"Cotton tote bag","Textiles",299,"👜","#b9c3f5"],
  [5,"Wild forest honey","Pantry",349,"🍯","#ffd877"],
  [6,"Stone-ground spice box","Pantry",525,"🌶️","#f5a08f"],
  [7,"Bamboo basket","Home",379,"🧺","#c9dc8f"],
  [8,"Brass diya pair","Home",649,"🪔","#c8b4ec"],
].map(([id,name,cat,price,icon,color]) => ({id,name,cat,price,icon,color}));

const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const cart = new Map(); // id -> quantity
let category = "All", timer;

function renderFilters() {
  const cats = ["All", ...new Set(products.map(p => p.cat))];
  $("filters").innerHTML = cats.map(c =>
    `<button data-cat="${c}" aria-pressed="${c === category}">${c}</button>`).join("");
}

function renderProducts() {
  const q = $("search").value.trim().toLowerCase();
  const sort = $("sort").value;
  const list = products.filter(p =>
    (category === "All" || p.cat === category) && p.name.toLowerCase().includes(q));
  if (sort) list.sort((a, b) => sort === "low" ? a.price - b.price : b.price - a.price);
  $("grid").innerHTML = list.map(p => `
    <article class="card">
      <div class="art" style="--c:${p.color}" aria-hidden="true">${p.icon}</div>
      <h3>${p.name}</h3>
      <p>${money(p.price)}</p>
      <button class="btn" data-add="${p.id}">Add to cart</button>
    </article>`).join("") || "<p>No products match. Try another word or pick All.</p>";
}

function renderCart() {
  let total = 0, count = 0;
  $("items").innerHTML = [...cart].map(([id, qty]) => {
    const p = products.find(x => x.id === id);
    total += p.price * qty;
    count += qty;
    return `<div class="row"><span>${p.icon} ${p.name}</span><span>
      <button data-id="${id}" data-step="-1" aria-label="Remove one">−</button>
      ${qty}
      <button data-id="${id}" data-step="1" aria-label="Add one">+</button></span></div>`;
  }).join("") || "<p>Your cart is empty. Add something from the stalls.</p>";
  $("total").textContent = money(total);
  $("count").textContent = count;
  $("checkout").hidden = !count;
}

function change(id, step) {
  const qty = (cart.get(id) || 0) + step;
  qty > 0 ? cart.set(id, qty) : cart.delete(id);
  renderCart();
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

document.addEventListener("click", e => {
  const { add, cat, id, step } = e.target.dataset;
  if (add) { change(+add, 1); toast("Added to cart"); }
  if (cat) { category = cat; renderFilters(); renderProducts(); }
  if (step) change(+id, +step);
});
$("search").addEventListener("input", renderProducts);
$("sort").addEventListener("change", renderProducts);
$("openCart").onclick = () => $("cart").showModal();
$("closeCart").onclick = () => $("cart").close();
$("checkout").addEventListener("submit", e => {
  e.preventDefault();
  cart.clear();
  e.target.reset();
  renderCart();
  $("cart").close();
  toast("Demo order placed");
});

renderFilters();
renderProducts();
renderCart();
