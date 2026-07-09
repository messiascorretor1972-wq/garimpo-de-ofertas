// ============================================
// GARIMPO DE OFERTAS — main.js
// Renderiza produtos a partir de data/products.json,
// aplica filtros por loja/categoria e busca por texto.
// ============================================

const STORE_LABELS = {
  amazon: "Amazon",
  mercadolivre: "Mercado Livre",
  shopee: "Shopee",
  nike: "Nike (via Awin)",
  awin: "Awin",
};

let ALL_PRODUCTS = [];
let currentFilter = "todos";
let currentSearch = "";

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  try {
    const res = await fetch("data/products.json");
    if (!res.ok) throw new Error("Falha ao carregar produtos");
    ALL_PRODUCTS = await res.json();
    renderProducts();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">
      Não foi possível carregar os produtos agora.<br>
      Se você abriu o arquivo direto no navegador (file://), rode um servidor local
      (ex: <code>npx serve</code>) — o fetch de JSON não funciona em file:// por segurança do navegador.
    </div>`;
    console.error(err);
  }
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  let list = ALL_PRODUCTS.filter((p) => {
    const matchesFilter =
      currentFilter === "todos" ||
      p.category === currentFilter ||
      p.store === currentFilter;
    const matchesSearch = p.title
      .toLowerCase()
      .includes(currentSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">Nenhuma oferta encontrada com esse filtro. Tenta garimpar por outro termo.</div>`;
    return;
  }

  grid.innerHTML = list.map(renderCard).join("");
}

function renderCard(p) {
  const discount = p.priceOld
    ? Math.round(100 - (p.priceNew / p.priceOld) * 100)
    : null;

  return `
    <div class="card">
      <div class="card-media">
        <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy">
        <span class="card-store">${STORE_LABELS[p.store] || p.store}</span>
        ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ""}
      </div>
      <div class="card-body">
        <h3>${escapeHtml(p.title)}</h3>
        <div class="price-row">
          ${p.priceOld ? `<span class="price-old">R$ ${p.priceOld.toFixed(2)}</span>` : ""}
          <span class="price-new">R$ ${p.priceNew.toFixed(2)}</span>
        </div>
        <a class="btn btn-gold" href="${p.link}" target="_blank" rel="nofollow sponsored noopener">
          Ver oferta →
        </a>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function setupFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderProducts();
    });
  });

  const search = document.getElementById("search-input");
  if (search) {
    search.addEventListener("input", (e) => {
      currentSearch = e.target.value;
      renderProducts();
    });
  }
}

// Newsletter (front-end apenas — ligar a um serviço real como Mailchimp/Brevo depois)
function setupNewsletter() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input[type=email]");
    alert(
      `Valeu! Assim que conectarmos um serviço de e-mail de verdade, ${input.value} vai começar a receber os garimpos.`
    );
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  setupFilters();
  setupNewsletter();
});
