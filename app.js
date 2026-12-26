const API_BASE_URL = "https://nerallspot-api.onrender.com";
const TEE_SIZES = ["S", "M", "L", "XL"];

const STORAGE_KEYS = {
  theme: "nerallspot_theme",
  lang: "nerallspot_lang",
  cart: "nerallspot_cart",
};

const I18N = {
  en: {
    navHome: "Home",
    navCatalog: "Catalog",
    navContact: "Contact",
    navBag: "Bag",
    shopAll: "Shop all",
    dropsHeading: "Heavyweight Tees & Wall Art",
    filterAll: "All",
    filterTees: "Heavyweight Tees",
    filterWallArt: "Wall Art",
    sortLabel: "Sort",
    sortFeatured: "Featured",
    sortPriceAsc: "Price: Low to High (MAD)",
    sortPriceDesc: "Price: High to Low (MAD)",
    emptyState: "No pieces match the selected filter right now.",
    resetFilters: "Reset filters",
    addToBag: "Add to Bag",
    sizeLabel: "Size",
    viewFront: "Front",
    viewBack: "Back",
    inStock: (n) => `In stock · ${n} left`,
    soldOut: "Sold out",
    codNote: "Cash on Delivery (COD) nationwide · Priced in MAD",
    newsletterTitle: "Join the Drop List",
    newsletterSub: "Get early access to new drops, restocks, and private offers.",
    newsletterPlaceholder: "you@example.com",
    newsletterBtn: "Subscribe",
    newsletterSaving: "Saving...",
    newsletterInvalid: "Enter a valid email address.",
    newsletterSuccess: "You're on the list! We'll email you before the next drop.",
    newsletterAlready: "That email is already on our drop list.",
    followUs: "Follow NerallSPOT",
    remove: "Remove",
    clearBag: "Clear bag",
    loading: "Loading drops...",
    showingCount: (n) => `Showing ${n} ${n === 1 ? "piece" : "pieces"} in MAD.`,
    footerShipping: "Cash on Delivery (COD) nationwide · Priced in MAD",
    bagTitle: "Your Bag",
    closeBtn: "Close",
    bagEmpty: "Your bag is empty. Add a piece from Drops to request an order.",
    subtotal: "Subtotal",
    orderHeading: "Order Request",
    labelName: "Full name",
    labelCity: "City",
    labelContact: "Phone (+212 / 06 / 07) or Email",
    labelNote: "Delivery note (optional)",
    submitOrder: "Submit Order Request",
    errName: "Enter your full name.",
    errCity: "Enter your city.",
    errContact: "Enter a valid Moroccan phone number or email.",
    errEmptyBag: "Add at least one piece to your bag first.",
    orderSuccess: (ref, name, city, total, contact) =>
      `Order request ${ref} received for ${name} (${city}) · ${total}. We'll confirm COD via ${contact}.`,
    themeToLight: "Light",
    themeToDark: "Dark",
    langSwitchLabel: "FR",
    catTees: "Heavyweight Tees",
    catWallArt: "Wall Art",
  },
  fr: {
    navHome: "Accueil",
    navCatalog: "Catalogue",
    navContact: "Contact",
    navBag: "Panier",
    shopAll: "Voir tout",
    dropsHeading: "T-shirts épais & Affiches",
    filterAll: "Tout",
    filterTees: "T-shirts épais",
    filterWallArt: "Affiches",
    sortLabel: "Trier",
    sortFeatured: "En vedette",
    sortPriceAsc: "Prix : croissant (MAD)",
    sortPriceDesc: "Prix : décroissant (MAD)",
    emptyState: "Aucune pièce ne correspond au filtre sélectionné.",
    resetFilters: "Réinitialiser",
    addToBag: "Ajouter",
    sizeLabel: "Taille",
    viewFront: "Avant",
    viewBack: "Arrière",
    inStock: (n) => `En stock · ${n} restant${n > 1 ? "s" : ""}`,
    soldOut: "Épuisé",
    codNote: "Paiement à la livraison (COD) partout au Maroc · Prix en MAD",
    newsletterTitle: "Rejoindre la liste des drops",
    newsletterSub: "Accès anticipé aux nouveaux drops, réassorts et offres privées.",
    newsletterPlaceholder: "vous@exemple.com",
    newsletterBtn: "S'inscrire",
    newsletterSaving: "Envoi...",
    newsletterInvalid: "Entrez une adresse email valide.",
    newsletterSuccess: "Vous êtes inscrit ! Nous vous préviendrons avant le prochain drop.",
    newsletterAlready: "Cet email est déjà inscrit sur notre liste.",
    followUs: "Suivre NerallSPOT",
    remove: "Retirer",
    clearBag: "Vider le panier",
    loading: "Chargement...",
    showingCount: (n) => `${n} ${n === 1 ? "pièce affichée" : "pièces affichées"} en MAD.`,
    footerShipping: "Paiement à la livraison (COD) partout au Maroc · Prix en MAD",
    bagTitle: "Votre Panier",
    closeBtn: "Fermer",
    bagEmpty: "Votre panier est vide. Ajoutez une pièce pour passer une demande de commande.",
    subtotal: "Sous-total",
    orderHeading: "Demande de commande",
    labelName: "Nom complet",
    labelCity: "Ville",
    labelContact: "Téléphone (+212 / 06 / 07) ou Email",
    labelNote: "Note de livraison (optionnel)",
    submitOrder: "Envoyer la commande",
    errName: "Entrez votre nom complet.",
    errCity: "Entrez votre ville.",
    errContact: "Entrez un numéro marocain ou un email valide.",
    errEmptyBag: "Ajoutez au moins une pièce à votre panier.",
    orderSuccess: (ref, name, city, total, contact) =>
      `Commande ${ref} reçue pour ${name} (${city}) · ${total}. Confirmation COD via ${contact}.`,
    themeToLight: "Clair",
    themeToDark: "Sombre",
    langSwitchLabel: "EN",
    catTees: "T-shirts épais",
    catWallArt: "Affiches",
  },
};

const createArtworkDataUri = (title, subtitle, accent = "#a3532c") => {
  const safeTitle = String(title || "NerallSPOT").replace(/[<>&"]/g, "");
  const safeSub = String(subtitle || "").replace(/[<>&"]/g, "");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
      <defs>
        <radialGradient id="g" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#141412" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="#050505" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="640" height="800" fill="url(#g)"/>
      <circle cx="320" cy="340" r="165" fill="none" stroke="#e3e4d7" stroke-opacity="0.22" stroke-width="1.2"/>
      <circle cx="320" cy="340" r="118" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.2"/>
      <line x1="120" y1="620" x2="520" y2="620" stroke="#e3e4d7" stroke-opacity="0.18" stroke-width="1"/>
      <text x="320" y="668" text-anchor="middle" fill="#e3e4d7" font-family="Georgia, serif" font-size="24">${safeTitle}</text>
      <text x="320" y="704" text-anchor="middle" fill="#a8a99e" font-family="sans-serif" font-size="13" letter-spacing="3">${safeSub.toUpperCase()}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const api = {
  async listProducts() {
    const res = await fetch(`${API_BASE_URL}/api/products`);
    if (!res.ok) throw new Error("Failed to load products from backend.");
    const rows = await res.json();

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      priceMad: Number(row.price_mad) || 0,
      stockQty: Number(row.stock_qty) || 0,
      badge: row.stock_qty > 0 ? null : { en: "Sold out", fr: "Épuisé" },
      description: {
        en: row.description,
        fr: row.description,
      },
      image: row.image_url || createArtworkDataUri(row.title, row.category),
      imageBack: row.image_back_url || "",
    }));
  },

  async createOrder(payload) {
    const res = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Could not submit order request.");
    }
    return data;
  },

  async subscribe(email, lang) {
    const res = await fetch(`${API_BASE_URL}/api/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, lang }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Could not subscribe right now.");
    }
    return data;
  },
};

const state = {
  theme: "dark",
  lang: "en",
  status: "loading",
  products: [],
  activeCategory: "all",
  sortBy: "featured",
  cart: [],
  isCartOpen: false,
  activeProductId: null,
  modalView: "front",
  error: "",
};

const t = () => I18N[state.lang];

const formatMad = (amount) => {
  try {
    return new Intl.NumberFormat(state.lang === "fr" ? "fr-MA" : "en-MA", {
      style: "currency",
      currency: "MAD",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${Math.round(amount)} MAD`;
  }
};

const makeCartKey = (productId, size) => (size ? `${productId}__${size}` : productId);

const loadStorage = (key, fallback) => {
  try {
    const val = window.localStorage.getItem(key);
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
};

const dom = {
  header: document.getElementById("site-header"),
  starCanvas: document.getElementById("starfield-3d"),
  langToggle: document.getElementById("lang-toggle"),
  themeToggle: document.getElementById("theme-toggle"),
  productGrid: document.getElementById("product-grid"),
  statusMessage: document.getElementById("status-message"),
  errorMessage: document.getElementById("error-message"),
  emptyState: document.getElementById("empty-state"),
  resetFilters: document.getElementById("reset-filters"),
  filterButtons: Array.from(document.querySelectorAll(".filter-btn[data-filter]")),
  sortSelect: document.getElementById("sort-select"),
  cartToggle: document.getElementById("cart-toggle"),
  cartCount: document.getElementById("cart-count"),
  cartDrawer: document.getElementById("cart-drawer"),
  cartClose: document.getElementById("cart-close"),
  drawerBackdrop: document.getElementById("drawer-backdrop"),
  cartItems: document.getElementById("cart-items"),
  cartEmpty: document.getElementById("cart-empty"),
  cartSubtotal: document.getElementById("cart-subtotal"),
  cartClear: document.getElementById("cart-clear"),
  checkoutForm: document.getElementById("checkout-form"),
  customerName: document.getElementById("customer-name"),
  customerNameError: document.getElementById("customer-name-error"),
  customerCity: document.getElementById("customer-city"),
  customerCityError: document.getElementById("customer-city-error"),
  customerContact: document.getElementById("customer-contact"),
  customerContactError: document.getElementById("customer-contact-error"),
  deliveryNote: document.getElementById("delivery-note"),
  checkoutStatus: document.getElementById("checkout-status"),
  copyrightYear: document.getElementById("copyright-year"),
  productModal: document.getElementById("product-modal"),
  modalBackdrop: document.getElementById("modal-backdrop"),
  modalClose: document.getElementById("modal-close"),
  modalImage: document.getElementById("modal-image"),
  modalViewToggle: document.getElementById("modal-view-toggle"),
  modalViewFront: document.getElementById("modal-view-front"),
  modalViewBack: document.getElementById("modal-view-back"),
  modalCategory: document.getElementById("modal-category"),
  modalTitle: document.getElementById("modal-title"),
  modalPrice: document.getElementById("modal-price"),
  modalStock: document.getElementById("modal-stock"),
  modalDescription: document.getElementById("modal-description"),
  modalSizeWrap: document.getElementById("modal-size-wrap"),
  modalSizeSelect: document.getElementById("modal-size-select"),
  modalAddBtn: document.getElementById("modal-add-btn"),
  newsletterForm: document.getElementById("newsletter-form"),
  newsletterEmail: document.getElementById("newsletter-email"),
  newsletterSubmit: document.getElementById("newsletter-submit"),
  newsletterStatus: document.getElementById("newsletter-status"),
};

let redrawStarfield = () => {};

const applyTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  const isDark = state.theme === "dark";
  if (dom.themeToggle) {
    dom.themeToggle.textContent = isDark ? t().themeToLight : t().themeToDark;
    dom.themeToggle.setAttribute("aria-pressed", String(isDark));
  }
  redrawStarfield();
};

const renderModal = () => {
  if (!state.activeProductId) return;
  const product = state.products.find((p) => p.id === state.activeProductId);
  if (!product) return;

  const dict = t();
  const showBack = state.modalView === "back" && Boolean(product.imageBack);
  dom.modalImage.src = showBack ? product.imageBack : product.image;
  dom.modalImage.alt = showBack ? `${product.title} back` : product.title;

  dom.modalViewToggle.hidden = !product.imageBack;
  dom.modalViewFront.classList.toggle("is-active", !showBack);
  dom.modalViewBack.classList.toggle("is-active", showBack);

  dom.modalCategory.textContent = product.category === "tees" ? dict.catTees : dict.catWallArt;
  dom.modalTitle.textContent = product.title;
  dom.modalPrice.textContent = formatMad(product.priceMad);
  dom.modalDescription.textContent = product.description[state.lang] || product.description.en;

  const inStock = product.stockQty > 0;
  dom.modalStock.textContent = inStock ? dict.inStock(product.stockQty) : dict.soldOut;
  dom.modalStock.classList.toggle("is-out", !inStock);
  dom.modalAddBtn.disabled = !inStock;

  dom.modalSizeWrap.hidden = product.category !== "tees";
};

const openProductModal = (productId, initialSize = "L") => {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  state.activeProductId = productId;
  state.modalView = "front";

  if (product.category === "tees") {
    dom.modalSizeSelect.innerHTML = TEE_SIZES.map(
      (s) => `<option value="${s}" ${s === initialSize ? "selected" : ""}>${s}</option>`
    ).join("");
  }

  renderModal();
  dom.productModal.hidden = false;
  dom.productModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const closeProductModal = () => {
  state.activeProductId = null;
  dom.productModal.hidden = true;
  dom.productModal.setAttribute("aria-hidden", "true");
  if (!state.isCartOpen) {
    document.body.style.overflow = "";
  }
};

const applyLanguage = () => {
  document.documentElement.lang = state.lang;
  const dict = t();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === "string") {
      el.textContent = dict[key];
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (typeof dict[key] === "string") {
      el.setAttribute("placeholder", dict[key]);
    }
  });
  if (dom.langToggle) {
    dom.langToggle.textContent = dict.langSwitchLabel;
    dom.langToggle.setAttribute(
      "aria-label",
      state.lang === "en" ? "Passer en français" : "Switch to English"
    );
  }
  applyTheme();
  renderProducts();
  renderCart();
  if (state.activeProductId) renderModal();
};

const getVisibleProducts = () => {
  const list =
    state.activeCategory === "all"
      ? [...state.products]
      : state.products.filter((p) => p.category === state.activeCategory);

  if (state.sortBy === "price-asc") list.sort((a, b) => a.priceMad - b.priceMad);
  if (state.sortBy === "price-desc") list.sort((a, b) => b.priceMad - a.priceMad);
  return list;
};

const renderProducts = () => {
  const dict = t();
  const items = getVisibleProducts();

  dom.filterButtons.forEach((btn) => {
    const active = btn.dataset.filter === state.activeCategory;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  if (state.status === "loading") {
    dom.statusMessage.textContent = dict.loading;
    dom.errorMessage.hidden = true;
    dom.emptyState.hidden = true;
    return;
  }

  if (state.status === "error") {
    dom.statusMessage.textContent = "";
    dom.errorMessage.hidden = false;
    dom.errorMessage.textContent = state.error;
    dom.emptyState.hidden = true;
    dom.productGrid.innerHTML = "";
    return;
  }

  dom.errorMessage.hidden = true;
  if (items.length === 0) {
    dom.statusMessage.textContent = "";
    dom.emptyState.hidden = false;
    dom.productGrid.innerHTML = "";
    return;
  }

  dom.emptyState.hidden = true;
  dom.statusMessage.textContent = dict.showingCount(items.length);
  dom.productGrid.innerHTML = items
    .map(
      (p) => `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-media ${p.imageBack ? "has-back" : ""}" data-action="open-product" data-product-id="${p.id}">
          <img class="img-front" src="${p.image}" alt="${p.title}" loading="lazy" />
          ${p.imageBack ? `<img class="img-back" src="${p.imageBack}" alt="${p.title} back" loading="lazy" />` : ""}
          ${p.badge ? `<span class="product-badge">${p.badge[state.lang] || p.badge.en}</span>` : ""}
        </div>
        <div class="product-body">
          <p class="product-category">${p.category === "tees" ? dict.catTees : dict.catWallArt}</p>
          <h3 class="product-title" data-action="open-product" data-product-id="${p.id}">${p.title}</h3>
          <p class="product-description">${p.description[state.lang] || p.description.en}</p>
          <div class="product-footer">
            <span class="product-price">${formatMad(p.priceMad)}</span>
            <div class="product-actions">
              ${
                p.category === "tees"
                  ? `<select class="size-select" aria-label="${dict.sizeLabel}">
                      ${TEE_SIZES.map((s) => `<option value="${s}" ${s === "L" ? "selected" : ""}>${s}</option>`).join("")}
                    </select>`
                  : ""
              }
              <button type="button" class="product-add-btn" data-action="add-to-cart" data-product-id="${p.id}">${dict.addToBag}</button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");
};

const renderCart = () => {
  const dict = t();
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.priceMad * item.quantity, 0);

  dom.cartCount.textContent = String(count);
  dom.cartSubtotal.textContent = formatMad(subtotal);
  dom.cartEmpty.hidden = state.cart.length > 0;
  dom.cartClear.disabled = state.cart.length === 0;

  dom.cartItems.innerHTML = state.cart
    .map(
      (item) => `
      <li class="cart-item">
        <img class="cart-item-thumb" src="${item.image}" alt="${item.title}" />
        <div>
          <p class="cart-item-title">${item.title}</p>
          ${item.size ? `<p class="cart-item-meta">${dict.sizeLabel}: ${item.size}</p>` : ""}
          <p class="cart-item-price">${formatMad(item.priceMad * item.quantity)}</p>
          <div class="cart-item-qty">
            <button type="button" class="qty-btn" data-action="decrement" data-cart-key="${item.cartKey}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" class="qty-btn" data-action="increment" data-cart-key="${item.cartKey}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button type="button" class="cart-item-remove" data-action="remove" data-cart-key="${item.cartKey}">${dict.remove}</button>
      </li>
    `
    )
    .join("");
};

const setDrawerOpen = (open) => {
  state.isCartOpen = open;
  dom.cartDrawer.setAttribute("aria-hidden", String(!open));
  dom.cartToggle.setAttribute("aria-expanded", String(open));
  dom.drawerBackdrop.hidden = !open;
  document.body.style.overflow = open || state.activeProductId ? "hidden" : "";
};

const saveCart = () => saveStorage(STORAGE_KEYS.cart, JSON.stringify(state.cart));

const addToCart = (productId, size = "") => {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  const cartKey = makeCartKey(productId, size);
  const existing = state.cart.find((item) => item.cartKey === cartKey);

  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      cartKey,
      id: product.id,
      title: product.title,
      size,
      priceMad: product.priceMad,
      quantity: 1,
      image: product.image,
    });
  }
  saveCart();
  dom.checkoutStatus.textContent = "";
  renderCart();
  setDrawerOpen(true);
};

const initStarfield = () => {
  if (!dom.starCanvas) return;
  const ctx = dom.starCanvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;

  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random() + 0.2,
    r: Math.random() * 1.4 + 0.4,
  }));

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  const resize = () => {
    width = dom.starCanvas.width = window.innerWidth;
    height = dom.starCanvas.height = window.innerHeight;
  };

  const rotate = ([x, y, z], ax, ay) => {
    const cosY = Math.cos(ay), sinY = Math.sin(ay);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const cosX = Math.cos(ax), sinX = Math.sin(ax);
    return [x1, y * cosX - z1 * sinX, y * sinX + z1 * cosX];
  };

  let angle = 0;
  const drawFrame = () => {
    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.documentElement);
    const starRgb = styles.getPropertyValue("--star-rgb").trim() || "255, 255, 255";
    const wireStroke = styles.getPropertyValue("--wire-stroke").trim() || "rgba(255, 255, 255, 0.24)";

    for (const s of stars) {
      ctx.fillStyle = `rgba(${starRgb}, ${0.25 + s.z * 0.45})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const radius = Math.min(width, height) * 0.27;
    const cx = width / 2;
    const cy = height / 2;
    const projected = rawVerts.map((v) => {
      const [rx, ry, rz] = rotate(v, angle * 0.7, angle);
      const scale = 600 / (600 + rz * radius);
      return { x: cx + rx * radius * scale, y: cy + ry * radius * scale };
    });

    ctx.strokeStyle = wireStroke;
    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(projected[a].x, projected[a].y);
      ctx.lineTo(projected[b].x, projected[b].y);
      ctx.stroke();
    }
  };

  const loop = () => {
    angle += 0.004;
    drawFrame();
    requestAnimationFrame(loop);
  };

  redrawStarfield = drawFrame;

  window.addEventListener("resize", () => {
    resize();
    drawFrame();
  });
  resize();
  drawFrame();
  if (!reducedMotion) requestAnimationFrame(loop);
};

const bindEvents = () => {
  window.addEventListener(
    "scroll",
    () => dom.header.classList.toggle("is-scrolled", window.scrollY > 40),
    { passive: true }
  );

  if (dom.themeToggle) {
    dom.themeToggle.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveStorage(STORAGE_KEYS.theme, state.theme);
      applyTheme();
    });
  }

  if (dom.langToggle) {
    dom.langToggle.addEventListener("click", () => {
      state.lang = state.lang === "en" ? "fr" : "en";
      saveStorage(STORAGE_KEYS.lang, state.lang);
      applyLanguage();
    });
  }

  dom.filterButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.filter;
      renderProducts();
    })
  );

  dom.resetFilters.addEventListener("click", () => {
    state.activeCategory = "all";
    state.sortBy = "featured";
    dom.sortSelect.value = "featured";
    renderProducts();
  });

  dom.sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderProducts();
  });

  dom.productGrid.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-action='add-to-cart']");
    if (addBtn) {
      const card = addBtn.closest(".product-card");
      const sizeSelect = card ? card.querySelector(".size-select") : null;
      const selectedSize = sizeSelect ? sizeSelect.value : "";
      addToCart(addBtn.dataset.productId, selectedSize);
      return;
    }

    const openTrigger = e.target.closest("[data-action='open-product']");
    if (openTrigger) {
      const card = openTrigger.closest(".product-card");
      const sizeSelect = card ? card.querySelector(".size-select") : null;
      const selectedSize = sizeSelect ? sizeSelect.value : "L";
      openProductModal(openTrigger.dataset.productId, selectedSize);
    }
  });

  dom.modalClose.addEventListener("click", closeProductModal);
  dom.modalBackdrop.addEventListener("click", closeProductModal);
  dom.modalViewFront.addEventListener("click", () => {
    state.modalView = "front";
    renderModal();
  });
  dom.modalViewBack.addEventListener("click", () => {
    state.modalView = "back";
    renderModal();
  });
  dom.modalAddBtn.addEventListener("click", () => {
    if (!state.activeProductId) return;
    const product = state.products.find((p) => p.id === state.activeProductId);
    if (!product || product.stockQty <= 0) return;
    const selectedSize = product.category === "tees" ? dom.modalSizeSelect.value : "";
    const idToAdd = state.activeProductId;
    closeProductModal();
    addToCart(idToAdd, selectedSize);
  });

  dom.cartToggle.addEventListener("click", () => setDrawerOpen(!state.isCartOpen));
  dom.cartClose.addEventListener("click", () => setDrawerOpen(false));
  dom.drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.activeProductId) closeProductModal();
      else if (state.isCartOpen) setDrawerOpen(false);
    }
  });

  dom.cartItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, cartKey } = btn.dataset;
    const item = state.cart.find((entry) => entry.cartKey === cartKey);
    if (!item) return;

    if (action === "increment") item.quantity += 1;
    if (action === "decrement") item.quantity -= 1;
    if (action === "remove") item.quantity = 0;

    state.cart = state.cart.filter((entry) => entry.quantity > 0);
    saveCart();
    renderCart();
  });

  dom.cartClear.addEventListener("click", () => {
    state.cart = [];
    saveCart();
    renderCart();
  });

  if (dom.newsletterForm) {
    dom.newsletterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const dict = t();
      const email = dom.newsletterEmail.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        dom.newsletterStatus.classList.add("is-error");
        dom.newsletterStatus.textContent = dict.newsletterInvalid;
        return;
      }

      dom.newsletterSubmit.disabled = true;
      dom.newsletterSubmit.textContent = dict.newsletterSaving;
      dom.newsletterStatus.classList.remove("is-error");
      dom.newsletterStatus.textContent = "";

      try {
        const result = await api.subscribe(email, state.lang);
        dom.newsletterStatus.textContent = result.already_subscribed
          ? dict.newsletterAlready
          : dict.newsletterSuccess;
        if (!result.already_subscribed) dom.newsletterForm.reset();
      } catch (err) {
        dom.newsletterStatus.classList.add("is-error");
        dom.newsletterStatus.textContent =
          err instanceof Error ? err.message : "Subscription failed.";
      } finally {
        dom.newsletterSubmit.disabled = false;
        dom.newsletterSubmit.textContent = dict.newsletterBtn;
      }
    });
  }

  dom.checkoutForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const dict = t();
    const name = dom.customerName.value.trim();
    const city = dom.customerCity.value.trim();
    const contact = dom.customerContact.value.trim();
    const userNote = dom.deliveryNote.value.trim();
    const digits = contact.replace(/[\s\-().]/g, "");
    const okContact =
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact) ||
      /^(\+212|00212|0)[5-7]\d{8}$/.test(digits);

    dom.customerNameError.textContent = name.length < 2 ? dict.errName : "";
    dom.customerCityError.textContent = city.length < 2 ? dict.errCity : "";
    dom.customerContactError.textContent = okContact ? "" : dict.errContact;

    if (state.cart.length === 0) {
      dom.checkoutStatus.textContent = dict.errEmptyBag;
      return;
    }
    if (name.length < 2 || city.length < 2 || !okContact) return;

    const sizesSummary = state.cart
      .filter((item) => item.size)
      .map((item) => `${item.title} [${item.size}] x${item.quantity}`)
      .join(" | ");
    const combinedNote = [sizesSummary, userNote].filter(Boolean).join(" — ");

    try {
      const result = await api.createOrder({
        customer_name: name,
        city,
        contact,
        note: combinedNote,
        items: state.cart.map((item) => ({
          product_id: item.id,
          qty: item.quantity,
        })),
      });

      dom.checkoutStatus.textContent = dict.orderSuccess(
        result.order_id,
        name,
        city,
        formatMad(result.total_mad),
        contact
      );
      dom.checkoutForm.reset();
      state.cart = [];
      saveCart();
      renderCart();
    } catch (err) {
      dom.checkoutStatus.textContent = err instanceof Error ? err.message : "Order failed.";
    }
  });
};

const init = async () => {
  if (dom.copyrightYear) {
    dom.copyrightYear.textContent = String(new Date().getFullYear());
  }
  state.theme = loadStorage(STORAGE_KEYS.theme, "dark") === "light" ? "light" : "dark";
  state.lang = loadStorage(STORAGE_KEYS.lang, "en") === "fr" ? "fr" : "en";
  try {
    const saved = JSON.parse(loadStorage(STORAGE_KEYS.cart, "[]"));
    state.cart = Array.isArray(saved)
      ? saved
          .filter((i) => i && i.id && Number(i.quantity) > 0)
          .map((i) => ({
            ...i,
            size: i.size || "",
            cartKey: i.cartKey || makeCartKey(i.id, i.size || ""),
          }))
      : [];
  } catch {
    state.cart = [];
  }

  bindEvents();
  initStarfield();
  applyLanguage();

  try {
    state.products = await api.listProducts();
    state.status = "ready";
  } catch (err) {
    state.status = "error";
    state.error = err instanceof Error ? err.message : "Unable to load catalog pieces.";
  }
  renderProducts();
};

init();