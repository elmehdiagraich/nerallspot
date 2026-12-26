const API_BASE_URL = "https://nerallspot-api.onrender.com";

const STORAGE_KEYS = {
  theme: "nerallspot_theme",
  lang: "nerallspot_lang",
  cart: "nerallspot_cart",
};

const SIZE_CATEGORIES = new Set(["tees", "long-sleeves", "hoodies", "sweatpants"]);

const I18N = {
  en: {
    navHome: "HOME",
    navCatalog: "CATALOG",
    navContact: "CONTACT",
    bag: "BAG",
    heroEyebrow: "NERALLSPOT STORE",
    heroTitle: "Heavyweight Essentials.",
    heroSub: "Limited streetwear drops shipped nationwide with Cash on Delivery.",
    shopAll: "SHOP COLLECTION",
    catHeading: "CATEGORIES",
    catSubheading: "EXPLORE THE COLLECTION",
    catNew: "NEW DROP",
    catTees: "TEES",
    catLongSleeves: "LONG SLEEVES",
    catHoodies: "HOODIES",
    catSweatpants: "SWEATPANTS",
    catCaps: "CAPS",
    sortLabel: "Sort",
    sortFeatured: "Featured",
    sortNewest: "Newest",
    sortLowHigh: "Price: Low to High",
    sortHighLow: "Price: High to Low",
    emptyText: "No pieces match the selected category right now.",
    resetFilters: "Show all",
    newsTitle: "Join the Drop List",
    newsSub: "Get early access to new drops, restocks, and private offers.",
    subscribeBtn: "SUBSCRIBE",
    subSuccess: "You're on the drop list.",
    subExists: "That email is already subscribed.",
    subError: "Could not subscribe right now. Try again.",
    footerNote: "NerallSPOT Cash on Delivery (COD) nationwide · Priced in MAD © 2026 NerallSPOT",
    front: "FRONT",
    back: "BACK",
    sizeLabel: "SIZE",
    addToBag: "ADD TO BAG",
    yourBag: "Your Bag",
    close: "Close",
    total: "Total",
    codTitle: "Cash on Delivery Request",
    placeOrder: "PLACE COD ORDER",
    bagEmpty: "Your bag is empty.",
    orderOk: "Order request received! ID: ",
    orderErr: "Could not send order. Please try again.",
    inStock: "IN STOCK",
    left: "LEFT",
    soldOut: "SOLD OUT",
    remove: "Remove",
    phName: "Full name",
    phPhone: "Phone number",
    phCity: "City",
    phAddress: "Delivery address",
    phNotes: "Notes (optional)",
  },
  fr: {
    navHome: "ACCUEIL",
    navCatalog: "CATALOGUE",
    navContact: "CONTACT",
    bag: "PANIER",
    heroEyebrow: "BOUTIQUE NERALLSPOT",
    heroTitle: "Essentiels Épais.",
    heroSub: "Drops streetwear en édition limitée avec paiement à la livraison.",
    shopAll: "VOIR LA COLLECTION",
    catHeading: "CATÉGORIES",
    catSubheading: "EXPLORER LA COLLECTION",
    catNew: "NOUVEAUTÉS",
    catTees: "T-SHIRTS",
    catLongSleeves: "MANCHES LONGUES",
    catHoodies: "HOODIES",
    catSweatpants: "JOGGINGS",
    catCaps: "CASQUETTES",
    sortLabel: "Trier",
    sortFeatured: "En vedette",
    sortNewest: "Plus récent",
    sortLowHigh: "Prix : croissant",
    sortHighLow: "Prix : décroissant",
    emptyText: "Aucune pièce dans cette catégorie pour le moment.",
    resetFilters: "Tout afficher",
    newsTitle: "Rejoindre la Drop List",
    newsSub: "Accès anticipé aux nouveaux drops, réassorts et offres privées.",
    subscribeBtn: "S'INSCRIRE",
    subSuccess: "Vous êtes inscrit à la drop list.",
    subExists: "Cet e-mail est déjà inscrit.",
    subError: "Impossible de s'inscrire pour le moment.",
    footerNote: "NerallSPOT Paiement à la livraison (COD) · Prix en MAD © 2026 NerallSPOT",
    front: "AVANT",
    back: "ARRIÈRE",
    sizeLabel: "TAILLE",
    addToBag: "AJOUTER AU PANIER",
    yourBag: "Votre Panier",
    close: "Fermer",
    total: "Total",
    codTitle: "Commande à la livraison",
    placeOrder: "COMMANDER (COD)",
    bagEmpty: "Votre panier est vide.",
    orderOk: "Commande reçue ! ID : ",
    orderErr: "Erreur lors de l'envoi. Réessayez.",
    inStock: "EN STOCK",
    left: "RESTANTS",
    soldOut: "ÉPUISÉ",
    remove: "Retirer",
    phName: "Nom complet",
    phPhone: "Téléphone",
    phCity: "Ville",
    phAddress: "Adresse de livraison",
    phNotes: "Notes (optionnel)",
  },
};

const CAT_KEY_MAP = {
  all: "catNew",
  tees: "catTees",
  "long-sleeves": "catLongSleeves",
  hoodies: "catHoodies",
  sweatpants: "catSweatpants",
  caps: "catCaps",
};

let state = {
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "dark",
  lang: localStorage.getItem(STORAGE_KEYS.lang) || "en",
  category: "all",
  sort: "featured",
  products: [],
  cart: JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "[]"),
  activeProduct: null,
};

function t(key) {
  return I18N[state.lang][key] || key;
}

function catLabel(cat) {
  return t(CAT_KEY_MAP[cat] || "catNew");
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = state.theme === "dark" ? "LIGHT" : "DARK";
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
}

function applyLang() {
  document.documentElement.lang = state.lang;
  const btn = document.getElementById("lang-toggle");
  if (btn) btn.textContent = state.lang === "en" ? "FR" : "EN";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  const activeLabel = document.getElementById("catalog-active-label");
  if (activeLabel) activeLabel.textContent = catLabel(state.category);

  localStorage.setItem(STORAGE_KEYS.lang, state.lang);
  renderProducts();
  renderCart();
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
  const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById("cart-count").textContent = String(count);
}

async function fetchProducts() {
  const grid = document.getElementById("product-grid");
  const empty = document.getElementById("empty-state");
  const url = `${API_BASE_URL}/api/products?category=${encodeURIComponent(state.category)}&sort=${encodeURIComponent(state.sort)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed");
    const data = await res.json();
    state.products = data.products || [];
  } catch {
    state.products = [];
  }

  empty.hidden = state.products.length > 0;
  grid.hidden = state.products.length === 0;
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  state.products.forEach((p) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.onclick = () => openModal(p);

    const media = document.createElement("div");
    media.className = "product-img-wrap";
    if (p.image_url) {
      const img = document.createElement("img");
      img.src = p.image_url;
      img.alt = p.name;
      img.loading = "lazy";
      media.appendChild(img);
    } else {
      const ph = document.createElement("span");
      ph.className = "product-placeholder";
      ph.textContent = catLabel(p.category);
      media.appendChild(ph);
    }

    const body = document.createElement("div");
    body.className = "product-body";
    body.innerHTML = `
      <span class="product-cat">${catLabel(p.category)}</span>
      <h4 class="product-name">${p.name}</h4>
      <p class="product-price">MAD ${p.price_mad}</p>
    `;

    card.appendChild(media);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function openModal(p) {
  state.activeProduct = p;
  document.getElementById("modal-category").textContent = catLabel(p.category);
  document.getElementById("modal-title").textContent = p.name;
  document.getElementById("modal-price").textContent = `MAD ${p.price_mad}`;
  document.getElementById("modal-desc").textContent = p.description || "";
  document.getElementById("modal-stock").textContent =
    p.stock > 0 ? `${t("inStock")} · ${p.stock} ${t("left")}` : t("soldOut");

  const imgEl = document.getElementById("modal-image");
  imgEl.src = p.image_url || "";
  imgEl.alt = p.name;

  const toggle = document.getElementById("modal-view-toggle");
  const frontBtn = document.getElementById("view-front");
  const backBtn = document.getElementById("view-back");
  if (p.image_back_url) {
    toggle.hidden = false;
    frontBtn.classList.add("active");
    backBtn.classList.remove("active");
    frontBtn.onclick = () => {
      imgEl.src = p.image_url || "";
      frontBtn.classList.add("active");
      backBtn.classList.remove("active");
    };
    backBtn.onclick = () => {
      imgEl.src = p.image_back_url;
      backBtn.classList.add("active");
      frontBtn.classList.remove("active");
    };
  } else {
    toggle.hidden = true;
  }

  const sizeWrap = document.getElementById("modal-size-wrap");
  sizeWrap.hidden = !SIZE_CATEGORIES.has(p.category);

  const addBtn = document.getElementById("modal-add-btn");
  addBtn.disabled = p.stock <= 0;

  document.getElementById("product-modal").hidden = false;
}

function closeModal() {
  document.getElementById("product-modal").hidden = true;
  state.activeProduct = null;
}

function addToBag() {
  const p = state.activeProduct;
  if (!p) return;
  const size = SIZE_CATEGORIES.has(p.category)
    ? document.getElementById("modal-size").value
    : null;

  const existing = state.cart.find((i) => i.product_id === p.id && i.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      product_id: p.id,
      name: p.name,
      price_mad: p.price_mad,
      qty: 1,
      size,
    });
  }

  saveCart();
  renderCart();
  closeModal();
  document.getElementById("cart-drawer").hidden = false;
}

function renderCart() {
  const wrap = document.getElementById("cart-items");
  const totalRow = document.getElementById("cart-total-row");
  const form = document.getElementById("checkout-form");

  wrap.innerHTML = "";
  if (state.cart.length === 0) {
    wrap.innerHTML = `<p class="cart-item-meta">${t("bagEmpty")}</p>`;
    totalRow.hidden = true;
    form.hidden = true;
    return;
  }

  let total = 0;
  state.cart.forEach((item, idx) => {
    total += item.price_mad * item.qty;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-meta">${item.size ? `${t("sizeLabel")}: ${item.size} · ` : ""}Qty ${item.qty} · MAD ${item.price_mad * item.qty}</div>
      </div>
      <button class="ghost-btn" type="button" data-remove="${idx}">${t("remove")}</button>
    `;
    wrap.appendChild(row);
  });

  wrap.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.onclick = () => {
      state.cart.splice(Number(btn.dataset.remove), 1);
      saveCart();
      renderCart();
    };
  });

  document.getElementById("cart-total").textContent = `MAD ${total}`;
  totalRow.hidden = false;
  form.hidden = false;
}

function updateProgressBar() {
  const strip = document.getElementById("cat-strip");
  const bar = document.getElementById("cat-progress-bar");
  if (!strip || !bar) return;

  const maxScroll = strip.scrollWidth - strip.clientWidth;
  if (maxScroll <= 0) {
    bar.style.width = "100%";
    bar.style.left = "0%";
    return;
  }
  const visibleRatio = Math.max(0.2, strip.clientWidth / strip.scrollWidth);
  const progress = strip.scrollLeft / maxScroll;
  bar.style.width = `${visibleRatio * 100}%`;
  bar.style.left = `${progress * (1 - visibleRatio) * 100}%`;
}

function setCategory(cat) {
  state.category = cat;
  document.querySelectorAll(".cat-card").forEach((btn) => {
    const active = btn.dataset.category === cat;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.getElementById("catalog-active-label").textContent = catLabel(cat);
  fetchProducts();
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  applyLang();
  saveCart();
  fetchProducts();
  updateProgressBar();

  document.getElementById("theme-toggle").onclick = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  };

  document.getElementById("lang-toggle").onclick = () => {
    state.lang = state.lang === "en" ? "fr" : "en";
    applyLang();
  };

  document.querySelectorAll(".cat-card").forEach((btn) => {
    btn.onclick = () => setCategory(btn.dataset.category);
  });

  const strip = document.getElementById("cat-strip");
  strip.addEventListener("scroll", updateProgressBar);
  window.addEventListener("resize", updateProgressBar);

  document.getElementById("cat-prev").onclick = () => {
    strip.scrollBy({ left: -280, behavior: "smooth" });
  };
  document.getElementById("cat-next").onclick = () => {
    strip.scrollBy({ left: 280, behavior: "smooth" });
  };

  document.getElementById("sort-select").onchange = (e) => {
    state.sort = e.target.value;
    fetchProducts();
  };

  document.getElementById("reset-filters").onclick = () => setCategory("all");

  document.getElementById("modal-close").onclick = closeModal;
  document.querySelector("[data-close-modal]").onclick = closeModal;
  document.getElementById("modal-add-btn").onclick = addToBag;

  document.getElementById("cart-toggle").onclick = () => {
    document.getElementById("cart-drawer").hidden = false;
  };
  document.getElementById("cart-close").onclick = () => {
    document.getElementById("cart-drawer").hidden = true;
  };
  document.querySelector("[data-close-cart]").onclick = () => {
    document.getElementById("cart-drawer").hidden = true;
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      document.getElementById("cart-drawer").hidden = true;
    }
  });

  document.getElementById("checkout-form").onsubmit = async (e) => {
    e.preventDefault();
    const msg = document.getElementById("order-msg");
    msg.textContent = "";

    const payload = {
      customer_name: document.getElementById("cust-name").value,
      phone: document.getElementById("cust-phone").value,
      city: document.getElementById("cust-city").value,
      address: document.getElementById("cust-address").value,
      notes: document.getElementById("cust-notes").value,
      items: state.cart,
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Order failed");
      const data = await res.json();
      state.cart = [];
      saveCart();
      renderCart();
      e.target.reset();
      msg.textContent = `${t("orderOk")}${data.id}`;
    } catch {
      msg.textContent = t("orderErr");
    }
  };

  document.getElementById("newsletter-form").onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletter-email").value.trim();
    const msg = document.getElementById("newsletter-msg");
    msg.textContent = "";

    try {
      const res = await fetch(`${API_BASE_URL}/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang: state.lang }),
      });
      const data = await res.json();
      if (data.status === "exists") {
        msg.textContent = t("subExists");
      } else if (res.ok) {
        msg.textContent = t("subSuccess");
        e.target.reset();
      } else {
        msg.textContent = t("subError");
      }
    } catch {
      msg.textContent = t("subError");
    }
  };
});