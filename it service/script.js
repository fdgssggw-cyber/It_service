const DEFAULT_LANG = "ru";
const DEFAULT_THEME = "dark";

const LS_KEYS = {
  lang: "nx_lang",
  theme: "nx_theme",
  cart: "nx_cart_v1",
  reviews: "it_reviews",
};

const API_BASE = (() => {
  // If you host Django elsewhere, set window.NX_API_BASE before script loads.
  // Example: <script>window.NX_API_BASE="http://127.0.0.1:8000"</script>
  return window.NX_API_BASE || "http://127.0.0.1:8000";
})();

let i18n = {};
let currentLang = DEFAULT_LANG;

// Fallback translations (works even when opening without a local server).
// JSON files are still used when available.
const TRANSLATIONS_FALLBACK = {
  ru: {
    meta: { title: "Айти‑Техно Сервис — ремонт ПК, ноутбуков и печать" },
    brand: { name: "Айти‑Техно Сервис" },
    ui: { theme: "Тема", menu: "Меню" },
    nav: {
      home: "Главная",
      services: "Услуги",
      pricing: "Прайс",
      shop: "Магазин",
      contacts: "Контакты",
      about: "О нас",
      faq: "FAQ",
      gallery: "Галерея",
    },
    hero: {
      badge: "Премиальный сервис • Ремонт • Печать • Магазин",
      title: "Компьютерные услуги нового уровня",
      subtitle: "Премиум‑качество: точная диагностика, аккуратная работа, прозрачные цены и удобный онлайн‑заказ.",
      cta: { order: "Заказать", shop: "Магазин" },
      stats: { turnaround: "Средний срок", diagnostics: "Диагностика", rating: "Рейтинг" },
    },
    services: {
      title: "Услуги",
      subtitle: "Точная работа, чистый результат, аккуратный сервис.",
      items: {
        pc: { title: "Ремонт ПК", desc: "Сборка, апгрейд, диагностика, замена комплектующих." },
        laptop: { title: "Ремонт ноутбуков", desc: "Петли, клавиатуры, матрицы, охлаждение, питание." },
        printer: { title: "Ремонт принтеров", desc: "Профилактика, ролики, печатающие узлы, прошивка." },
        windows: { title: "Установка Windows", desc: "Драйверы, оптимизация, перенос данных, настройки." },
        av: { title: "Антивирус", desc: "Удаление вирусов, защита, обучение безопасной работе." },
        cleaning: { title: "Чистка", desc: "Термопаста, пыль, вентиляторы — тише и холоднее." },
      },
    },
    about: {
      title: "О нас",
      subtitle: "Сервис, где важны детали: от диагностики до выдачи устройства.",
      bullets: {
        b1: "Премиальная сборка и ремонт без «колхоза».",
        b2: "Чистая работа: кабель‑менеджмент, термоинтерфейсы, тесты.",
        b3: "Честная коммуникация: согласование цены до начала работ.",
      },
    },
    features: {
      title: "Почему выбирают нас",
      subtitle: "Скорость, качество и забота — в каждой заявке.",
      items: {
        f1: { title: "Точная диагностика", desc: "Находим причину, а не симптомы." },
        f2: { title: "Аккуратный ремонт", desc: "ESD‑безопасность, чистка, тестирование." },
        f3: { title: "Прозрачные цены", desc: "Согласование и фиксация стоимости." },
        f4: { title: "Гарантия", desc: "Даем гарантию на работы и комплектующие." },
      },
    },
    process: {
      title: "Как мы работаем",
      steps: {
        s1: { title: "Заявка", desc: "Оставляете заявку онлайн или по телефону." },
        s2: { title: "Диагностика", desc: "Проверяем и даём план работ." },
        s3: { title: "Ремонт", desc: "Делаем аккуратно и тестируем." },
        s4: { title: "Выдача", desc: "Показываем результат и рекомендации." },
      },
    },
    testimonials: { title: "Отзывы", subtitle: "Рейтинг — результат стабильного качества." },
    faq: {
      title: "FAQ",
      subtitle: "Частые вопросы",
      q1: "Сколько занимает ремонт?",
      a1: "Обычно 24–48 часов, зависит от сложности и наличия деталей.",
      q2: "Как оставить отзыв?",
      a2: "Напишите нам через раздел «Контакты» — мы добавим ваш отзыв на сайт.",
    },
    gallery: { title: "Галерея", subtitle: "Реальные фото и атмосфера сервиса" },
    pricing: {
      title: "Прайс",
      subtitle: "Прозрачные цены. Без сюрпризов.",
      print: { title: "Печать", items: { a4bw: "ч/б A4", color: "цветные", photo: "фото", gloss115: "глянцевая 115", gloss150: "150", gloss230: "230", gloss300: "300", a3: "A3", a3gloss: "A3 глянец" } },
      repair: { title: "Ремонт", items: { diag: "диагностика", diagValue: "бесплатно", clean: "чистка", windows: "Windows", virus: "вирусы" } },
    },
    print: {
      title: "Заказ печати",
      subtitle: "Загрузите файл — мы подготовим всё аккуратно и вовремя.",
      paper: "Тип бумаги",
      qty: "Количество",
      file: "Файл",
      readyDate: "Дата готовности",
      submit: "Отправить в печать",
      hint: "Мы свяжемся с вами для подтверждения.",
      paperOptions: { a4bw: "ч/б A4", color: "цветные", photo: "фото", gloss115: "глянцевая 115", gloss150: "150", gloss230: "230", gloss300: "300", a3: "A3", a3gloss: "A3 глянец" },
    },
    repair: { title: "Запись на ремонт", subtitle: "Опишите проблему — мастер подготовится заранее.", name: "Имя", phone: "Телефон", problem: "Проблема", date: "Дата", submit: "Записаться", admin: "Админ" },
    shop: { title: "Магазин", subtitle: "Аксессуары и расходники. Доставка по городу.", addToCart: "В корзину" },
    cart: { title: "Корзина", clear: "Очистить", total: "Итого", empty: "Корзина пуста" },
    checkout: { name: "Имя", phone: "Телефон", address: "Адрес", submit: "Оформить заказ", emptyCart: "Добавьте товары в корзину.", success: "Заказ отправлен. Мы свяжемся с вами.", fail: "Не удалось отправить заказ. Проверьте сервер." },
    contacts: { title: "Контакты", subtitle: "Мы рядом. Построить маршрут — в один клик.", infoTitle: "Сервисный центр", coordsLabel: "Координаты", hoursLabel: "График", hours: "Пн–Сб 09:00–19:00", route: "Маршрут", backTop: "Наверх" },
    footer: { tagline: "Премиальный сервисный центр компьютерных услуг.", links: "Ссылки", social: "Соцсети", admin: "Админ", phpAdmin: "PHP заявки", djangoAdmin: "Django админ", rights: "Все права защищены" },
  },
};

function qs(sel, root = document) {
  return root.querySelector(sel);
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

function formatMoney(value) {
  const n = Number(value || 0);
  return `${n.toFixed(0)} сом`;
}

async function loadTranslations(lang) {
  try {
    const res = await fetch(`./i18n/${lang}.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load translations: ${lang}`);
    return await res.json();
  } catch (e) {
    const fb = TRANSLATIONS_FALLBACK[lang] || TRANSLATIONS_FALLBACK[DEFAULT_LANG];
    console.warn("i18n fallback in use. Tip: open site via local server (python -m http.server).", e);
    return fb;
  }
}

function deepGet(obj, path) {
  return path.split(".").reduce((acc, key) => (acc && acc[key] != null ? acc[key] : undefined), obj);
}

function applyTranslations(dict) {
  qsa("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = deepGet(dict, key);
    if (typeof value === "string") {
      el.textContent = value;
    }
  });
  document.documentElement.lang = currentLang;
}

function setActiveLangButton(lang) {
  qsa("[data-lang]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.lang === lang));
}

async function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem(LS_KEYS.lang, lang);
  setActiveLangButton(lang);
  i18n = await loadTranslations(lang);
  applyTranslations(i18n);
  updateCartUI();
  await loadShop();
}

function setTheme(theme) {
  const t = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", t);
  localStorage.setItem(LS_KEYS.theme, t);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || DEFAULT_THEME;
  setTheme(current === "dark" ? "light" : "dark");
}

function smoothAnchors() {
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = qs(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      closeMobileNav();
    });
  });
}

function setupRevealOnScroll() {
  const els = qsa(".reveal");
  els.forEach((el, idx) => {
    el.style.setProperty("--reveal-delay", `${Math.min(idx * 45, 360)}ms`);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      });
    },
    { threshold: 0.16 }
  );
  els.forEach((el) => io.observe(el));
}

function setupParallax() {
  const wrap = qs("[data-parallax]");
  if (!wrap) return;
  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = window.scrollY || 0;
      wrap.style.transform = `translate3d(0, ${Math.min(60, y * 0.08)}px, 0)`;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function setupMobileNav() {
  const burger = qs("#burger");
  const mobileNav = qs("#mobileNav");
  if (!burger || !mobileNav) return;

  const setExpanded = (isExpanded) => {
    burger.setAttribute("aria-expanded", isExpanded ? "true" : "false");
  };

  const open = () => {
    mobileNav.removeAttribute("hidden");
    setExpanded(true);
  };

  const close = () => {
    mobileNav.setAttribute("hidden", "");
    setExpanded(false);
  };

  const toggle = () => {
    const isOpen = !mobileNav.hasAttribute("hidden");
    if (isOpen) close();
    else open();
  };

  burger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggle();
  });

  // Close buttons inside menu
  qsa("[data-menu-close]", mobileNav).forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      close();
    });
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    const isOpen = !mobileNav.hasAttribute("hidden");
    if (!isOpen) return;
    const t = e.target;
    if (t instanceof Node && (mobileNav.contains(t) || burger.contains(t))) return;
    close();
  });

  // Close on Esc
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  // Initial state for accessibility
  if (!burger.hasAttribute("aria-expanded")) setExpanded(false);
}

function closeMobileNav() {
  const mobileNav = qs("#mobileNav");
  if (!mobileNav) return;
  mobileNav.setAttribute("hidden", "");
  const burger = qs("#burger");
  if (burger) burger.setAttribute("aria-expanded", "false");
}

/* -------------------------
   CART (localStorage)
--------------------------*/

function getCart() {
  try {
    const raw = localStorage.getItem(LS_KEYS.cart);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function setCart(cart) {
  localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(product) {
  const cart = getCart();
  const id = String(product.id);
  const current = cart[id] || { id, name: product.name, price: product.price, qty: 0, image: product.image };
  current.qty += 1;
  cart[id] = current;
  setCart(cart);
}

function changeQty(productId, delta) {
  const cart = getCart();
  const id = String(productId);
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  setCart(cart);
}

function clearCart() {
  setCart({});
}

function cartTotal(cart) {
  return Object.values(cart).reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
}

function updateCartUI() {
  const cart = getCart();
  const itemsEl = qs("#cartItems");
  const totalEl = qs("#cartTotal");
  if (!itemsEl || !totalEl) return;

  const items = Object.values(cart);
  itemsEl.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted";
    empty.textContent = deepGet(i18n, "cart.empty") || "Корзина пуста";
    itemsEl.appendChild(empty);
    totalEl.textContent = formatMoney(0);
    return;
  }

  items.forEach((item) => {
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `
      <div class="cart-item__top">
        <div>
          <div class="cart-item__title">${escapeHtml(item.name || "")}</div>
          <div class="muted">${formatMoney(item.price)}</div>
        </div>
        <div class="cart-item__controls">
          <button class="qty-btn" type="button" data-qty-minus="${item.id}" aria-label="Minus">−</button>
          <div class="mono">${item.qty}</div>
          <button class="qty-btn" type="button" data-qty-plus="${item.id}" aria-label="Plus">+</button>
        </div>
      </div>
    `;
    itemsEl.appendChild(el);
  });

  totalEl.textContent = formatMoney(cartTotal(cart));

  qsa("[data-qty-minus]").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.getAttribute("data-qty-minus"), -1))
  );
  qsa("[data-qty-plus]").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.getAttribute("data-qty-plus"), +1))
  );
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* -------------------------
   SHOP (Django API)
--------------------------*/

function renderProductCard(product) {
  const el = document.createElement("article");
  el.className = "product glass reveal is-visible";
  el.innerHTML = `
    <div class="product__media">
      <img src="${escapeHtml(product.image || "")}" alt="${escapeHtml(product.name || "")}" loading="lazy" />
    </div>
    <div class="product__body">
      <div class="product__row">
        <div class="h3">${escapeHtml(product.name || "")}</div>
        <div class="product__price">${formatMoney(product.price)}</div>
      </div>
      <div class="muted">${escapeHtml(product.description || "")}</div>
      <div class="product__meta">
        ${product.category ? `<span class="pill">${escapeHtml(product.category)}</span>` : ""}
        ${product.brand ? `<span class="pill">${escapeHtml(product.brand)}</span>` : ""}
      </div>
      <button class="btn btn--primary" type="button" data-add-to-cart="${product.id}">
        ${deepGet(i18n, "shop.addToCart") || "В корзину"}
      </button>
    </div>
  `;
  return el;
}

function fallbackProducts() {
  return [
    {
      id: 1,
      name: "Мышь проводная",
      description: "Удобная мышь для работы и учёбы.",
      price: 250,
      image:
        "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1600&q=80",
      category: "мыши",
      brand: "универсальная",
    },
    {
      id: 2,
      name: "Мышь беспроводная",
      description: "Беспроводная мышь, удобно брать с собой.",
      price: 450,
      image:
        "https://images.unsplash.com/photo-1593642532973-d31b6557fa68?auto=format&fit=crop&w=1600&q=80",
      category: "мыши",
      brand: "универсальная",
    },
    {
      id: 3,
      name: "Клавиатура проводная",
      description: "Классическая клавиатура для офиса и дома.",
      price: 450,
      image:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1600&q=80",
      category: "клавиатуры",
      brand: "универсальная",
    },
    {
      id: 4,
      name: "Клавиатура беспроводная",
      description: "Беспроводная клавиатура, аккуратный дизайн.",
      price: 950,
      image:
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1600&q=80",
      category: "клавиатуры",
      brand: "универсальная",
    },
    {
      id: 5,
      name: "Флешка 4 GB",
      description: "USB‑накопитель для документов.",
      price: 250,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 6,
      name: "Флешка 8 GB",
      description: "USB‑накопитель для документов.",
      price: 300,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 7,
      name: "Флешка 16 GB",
      description: "USB‑накопитель для документов и фото.",
      price: 350,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 8,
      name: "Флешка 32 GB",
      description: "USB‑накопитель для документов и фото.",
      price: 450,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 9,
      name: "Флешка 64 GB",
      description: "USB 3.0 для быстрой записи.",
      price: 650,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 10,
      name: "Флешка 128 GB",
      description: "USB 3.0 для больших файлов.",
      price: 950,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 11,
      name: "Флешка 256 GB",
      description: "Большой объём для архивов и видео.",
      price: 1750,
      image:
        "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
      category: "флешки",
      brand: "универсальная",
    },
    {
      id: 12,
      name: "Бумага A4 (пачка)",
      description: "Пачка бумаги A4 для офиса и печати.",
      price: 350,
      image:
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80",
      category: "бумага",
      brand: "A4",
    },
    {
      id: 13,
      name: "Кабель USB для принтера (A–B)",
      description: "Классический кабель для принтера.",
      price: 250,
      image:
        "https://images.unsplash.com/photo-1580600586923-4c3b30b3b6c1?auto=format&fit=crop&w=1600&q=80",
      category: "кабели",
      brand: "USB",
    },
    {
      id: 14,
      name: "Кабель Type‑C",
      description: "Кабель для зарядки и передачи данных.",
      price: 250,
      image:
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1600&q=80",
      category: "кабели",
      brand: "Type‑C",
    },
    {
      id: 15,
      name: "Кабель HDMI",
      description: "Кабель для подключения к монитору/TV.",
      price: 350,
      image:
        "https://images.unsplash.com/photo-1580600586923-4c3b30b3b6c1?auto=format&fit=crop&w=1600&q=80",
      category: "кабели",
      brand: "HDMI",
    },
    {
      id: 16,
      name: "Кабель LAN (интернет)",
      description: "Сетевой кабель для роутера и ПК.",
      price: 200,
      image:
        "https://images.unsplash.com/photo-1581092919535-7146d64e2a7e?auto=format&fit=crop&w=1600&q=80",
      category: "кабели",
      brand: "LAN",
    },
    {
      id: 17,
      name: "Зарядка для ноутбука (универсальная)",
      description: "Зарядное устройство для ноутбуков (уточняйте разъём).",
      price: 1500,
      image:
        "https://images.unsplash.com/photo-1588508065123-287b28e622b6?auto=format&fit=crop&w=1600&q=80",
      category: "зарядки",
      brand: "ноутбук",
    },
  ];
}

async function fetchProducts() {
  const url = `${API_BASE}/api/products/`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Products API not available");
  const data = await res.json();
  return Array.isArray(data) ? data : data.results || [];
}

async function loadShop() {
  const grid = qs("#productsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  let products = [];
  try {
    products = await fetchProducts();
  } catch {
    products = fallbackProducts();
  }

  products.forEach((p) => grid.appendChild(renderProductCard(p)));

  qsa("[data-add-to-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-add-to-cart");
      const product = products.find((x) => String(x.id) === String(id));
      if (product) addToCart(product);
    });
  });
}

async function submitOrder(orderPayload) {
  const url = `${API_BASE}/api/orders/`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderPayload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Order API error");
  }
  return await res.json();
}

function setupCheckout() {
  const form = qs("#checkoutForm");
  const note = qs("#checkoutNote");
  const clearBtn = qs("#cartClear");
  if (clearBtn) clearBtn.addEventListener("click", clearCart);
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (note) {
      note.hidden = true;
      note.textContent = "";
    }

    const cart = getCart();
    const items = Object.values(cart).map((it) => ({ product: Number(it.id), quantity: Number(it.qty) }));
    if (items.length === 0) {
      if (note) {
        note.hidden = false;
        note.textContent = deepGet(i18n, "checkout.emptyCart") || "Добавьте товары в корзину.";
      }
      return;
    }

    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      address: String(fd.get("address") || "").trim(),
      items,
    };

    try {
      await submitOrder(payload);
      clearCart();
      form.reset();
      if (note) {
        note.hidden = false;
        note.textContent = deepGet(i18n, "checkout.success") || "Заказ отправлен. Мы свяжемся с вами.";
      }
    } catch (err) {
      if (note) {
        note.hidden = false;
        note.textContent =
          (deepGet(i18n, "checkout.fail") || "Не удалось отправить заказ. Проверьте сервер.") +
          ` (${String(err.message || "error")})`;
      }
    }
  });
}

/* -------------------------
   INIT
--------------------------*/

function initLanguageButtons() {
  qsa("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
}

function initThemeButton() {
  const btn = qs("#themeToggle");
  if (!btn) return;
  btn.addEventListener("click", toggleTheme);
}

function initYear() {
  const y = qs("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function setupFormAjax(formId, resultId, orderIdElId) {
  const form = qs(`#${formId}`);
  const result = qs(`#${resultId}`);
  const orderIdEl = qs(`#${orderIdElId}`);
  if (!form || !result) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form) });
      const text = await res.text();
      if (res.ok) {
        const match = text.match(/Order ID:\s*([a-f0-9]+)/i);
        const id = match ? match[1] : "";
        form.style.display = "none";
        result.style.display = "";
        if (orderIdEl) orderIdEl.textContent = id;
        window.scrollTo({ top: result.offsetTop - 120, behavior: "smooth" });
      } else {
        alert("Ошибка отправки: " + text);
      }
    } catch (err) {
      alert("Ошибка сети: " + (err && err.message ? err.message : err));
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function setupOrderToggle() {
  const btns = qsa("[data-order-type]");
  if (!btns.length) return;
  const repairForm = qs("#repairForm");
  const printForm = qs("#printForm");
  const textForm = qs("#textForm");
  if (!repairForm || !printForm) return;

  const setActive = (buttons, activeBtn) => {
    buttons.forEach((b) => {
      const isActive = b === activeBtn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  };

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-order-type");
      setActive(btns, btn);
      repairForm.style.display = type === "repair" ? "" : "none";
      printForm.style.display = type === "print" ? "" : "none";
      if (textForm) textForm.style.display = type === "text" ? "" : "none";
    });
  });

  const hash = location.hash.replace("#", "");
  if (hash === "print") {
    const printBtn = qs('[data-order-type="print"]');
    if (printBtn) printBtn.click();
  } else if (hash === "text") {
    const textBtn = qs('[data-order-type="text"]');
    if (textBtn) textBtn.click();
  }
}

function setupTextSourceToggle() {
  const btns = qsa("[data-text-source]");
  if (!btns.length) return;
  const uploadField = qs("#textUploadField");
  const manualField = qs("#textManualField");
  const sourceInput = qs("#textSourceType");
  const fileInput = qs("#textFileInput");
  if (!uploadField || !manualField || !sourceInput) return;

  const setActive = (buttons, activeBtn) => {
    buttons.forEach((b) => {
      const isActive = b === activeBtn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  };

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-text-source");
      setActive(btns, btn);
      sourceInput.value = type;
      if (type === "upload") {
        uploadField.style.display = "";
        manualField.style.display = "none";
        if (fileInput) fileInput.removeAttribute("required");
      } else {
        uploadField.style.display = "none";
        manualField.style.display = "";
      }
    });
  });
}

async function countFilePages(file) {
  const name = file.name.toLowerCase();
  const ext = name.split('.').pop();
  const buffer = await file.arrayBuffer();

  // PDF
  if (ext === 'pdf') {
    const text = new TextDecoder('latin1').decode(buffer);
    // Some PDFs encode Count as /Count 12, /Count12, or obj 0 12 /Count
    // Try to find the largest /Count value near the start/XREF area
    const counts = [];
    let m;
    const re = /\/Count\s*(\d+)/g;
    while ((m = re.exec(text)) !== null) {
      counts.push(parseInt(m[1], 10));
    }
    if (counts.length) {
      // The root Pages object usually has the highest count in a typical file
      return Math.max(...counts);
    }
    // Fallback: count /Page objects
    const pageMatches = text.match(/\/Type\s*\/Page\b/g);
    if (pageMatches) return pageMatches.length;
    return 1;
  }

  if (typeof JSZip !== 'undefined') {
    try {
      const zip = await JSZip.loadAsync(buffer);
      if (ext === 'docx') {
        // 1) Try docProps/app.xml (pages metadata saved by Word)
        const appFile = Object.keys(zip.files).find(
          (k) => k.toLowerCase() === 'docprops/app.xml'
        );
        if (appFile) {
          const appXml = await zip.files[appFile].async('text');
          const pagesMatch = appXml.match(/<Pages>(\d+)<\/Pages>/i);
          if (pagesMatch) return parseInt(pagesMatch[1], 10) || 1;
        }

        // 2) Fallback: count explicit page breaks in document.xml
        const docFile = Object.keys(zip.files).find(
          (k) => k.toLowerCase() === 'word/document.xml'
        );
        if (docFile) {
          const docXml = await zip.files[docFile].async('text');

          // <w:br w:type="page"/> OR <w:pageBreak/>
          const pageBreakRe = /<w:br\s[^>]*w:type=["']page["']\s*\/?>|<w:pageBreak\s*\/?>/gi;
          const breaks = docXml.match(pageBreakRe);
          if (breaks && breaks.length > 0) {
            return breaks.length + 1;
          }

          // <w:lastRenderedPageBreak/> inserted by Word
          const lrpBreaks = docXml.match(/<w:lastRenderedPageBreak\s*\/?>/gi);
          if (lrpBreaks && lrpBreaks.length > 0) {
            return lrpBreaks.length + 1;
          }

          // 3) Count sections — each <w:sectPr> usually starts on a new page
          const sects = docXml.match(/<w:sectPr[\s>]/gi);
          if (sects && sects.length > 0) {
            return sects.length;
          }

          // 4) Very rough fallback: ~30 paragraphs per page
          const paras = docXml.match(/<w:p[\s>]/gi);
          if (paras && paras.length > 0) {
            return Math.max(1, Math.ceil(paras.length / 30));
          }

          return 1;
        }
      }
      if (ext === 'pptx') {
        const slideFiles = Object.keys(zip.files).filter((k) =>
          /^ppt\/slides\/slide\d+\.xml$/i.test(k)
        );
        return slideFiles.length || 1;
      }
      if (ext === 'xlsx') {
        const wbFile = Object.keys(zip.files).find(
          (k) => k.toLowerCase() === 'xl/workbook.xml'
        );
        if (wbFile) {
          const wb = await zip.files[wbFile].async('text');
          const sheets = wb.match(/<sheet[\s>]/gi);
          return sheets ? sheets.length : 1;
        }
      }
    } catch (e) {
      console.warn('Page count error:', e);
    }
  }

  if (['jpg', 'jpeg', 'png'].includes(ext)) return 1;
  return 1;
}

function setupPrintCalculator() {
  const paper = qs("#paperSelect");
  const qty = qs("#printQty");
  const est = qs("#printEstPrice");
  const estHidden = qs("#printEstPriceValue");
  const kindHidden = qs("#printKind");
  const colorHidden = qs("#printColorMode");
  const colorField = qs("#colorModeField");
  const fileInput = qs('input[type="file"][name="file"]');
  const pagesHidden = qs("#pagesCount");
  const pagesInfo = qs("#filePagesInfo");

  if (!paper || !qty || !est || !estHidden || !kindHidden || !colorHidden) return;

  const PRICES = {
    a4_bw: 6,
    color: 15,
    photo: 15,
    gloss_115: 30,
    gloss_150: 40,
    gloss_230: 50,
    gloss_300: 60,
    a3: 40,
    a3_gloss: 100,
  };

  const setActive = (buttons, activeBtn) => {
    buttons.forEach((b) => {
      const isActive = b === activeBtn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  };

  const recalc = () => {
    const q = Math.max(1, Number(qty.value || 1));
    qty.value = String(q);
    const pages = Math.max(1, Number(pagesHidden?.value || 1));

    const p = String(paper.value || "a4_bw");
    const kind = String(kindHidden.value || "documents");
    const colorMode = String(colorHidden.value || "bw");

    // For "documents", allow bw/color pricing based on colorMode even if paper is a4_bw/color.
    let key = p;
    if (p === "a4_bw" || p === "color") {
      key = colorMode === "color" ? "color" : "a4_bw";
    }

    // For "photo" kind, force photo pricing and hide color mode.
    if (kind === "photo") {
      key = "photo";
    }

    const unit = PRICES[key] ?? 0;
    const total = unit * q * pages;
    est.value = `${total} сом`;
    estHidden.value = String(total);

    if (colorField) {
      colorField.style.display = kind === "photo" ? "none" : "";
    }
  };

  const manualPagesField = qs("#manualPagesField");
  const manualPagesInput = qs("#manualPagesInput");

  if (manualPagesInput) {
    manualPagesInput.addEventListener("input", () => {
      if (pagesHidden) pagesHidden.value = String(Math.max(1, Number(manualPagesInput.value || 1)));
      recalc();
    });
  }

  const dropzone = qs("#printDropzone");

  async function onFileSelected(file) {
    if (!file) {
      if (pagesHidden) pagesHidden.value = "1";
      if (pagesInfo) pagesInfo.textContent = "";
      if (manualPagesField) manualPagesField.style.display = "none";
      if (manualPagesInput) manualPagesInput.value = "1";
      if (dropzone) {
        dropzone.classList.remove("is-dropped");
        const content = dropzone.querySelector(".dropzone__content");
        if (content) {
          content.innerHTML = `<div class="dropzone__icon">📁</div><div class="dropzone__title" data-i18n="print.dropzoneTitle">Перетащите файл сюда</div><div class="dropzone__hint" data-i18n="print.dropzoneHint">или нажмите для выбора</div><p class="dropzone__formats">PDF, Word, Excel, PowerPoint, JPG, PNG</p><p class="dropzone__warning" data-i18n="print.dropzoneWarning">⚠️ Для Word укажите страницы вручную</p>`;
        }
      }
      recalc();
      return;
    }

    // Update dropzone UI with filename (keep formats and warning)
    if (dropzone) {
      dropzone.classList.add("is-dropped");
      const content = dropzone.querySelector(".dropzone__content");
      if (content) {
        content.innerHTML = `<div class="dropzone__icon">✅</div><div class="dropzone__file">📄 ${escapeHtml(file.name)}</div><p class="dropzone__formats">PDF, Word, Excel, PowerPoint, JPG, PNG</p><p class="dropzone__warning" data-i18n="print.dropzoneWarning">⚠️ Для Word укажите страницы вручную</p>`;
      }
    }

    const name = file.name.toLowerCase();
    const ext = name.split('.').pop();

    // Word files: show manual input
    if (ext === 'doc' || ext === 'docx') {
      if (manualPagesField) manualPagesField.style.display = "";
      if (pagesInfo) pagesInfo.textContent = (deepGet(i18n, 'print.wordPagesHint') || 'Введите количество страниц в файле');
      const manualVal = Math.max(1, Number(manualPagesInput?.value || 1));
      if (pagesHidden) pagesHidden.value = String(manualVal);
      recalc();
      return;
    }

    // Other files: auto-detect
    if (manualPagesField) manualPagesField.style.display = "none";
    const pages = await countFilePages(file);
    if (pagesHidden) pagesHidden.value = String(pages);
    const pagesLabel = (deepGet(i18n, 'print.filePagesLabel') || 'Страниц в файле: {pages}').replace('{pages}', pages);
    if (pagesInfo) pagesInfo.textContent = pagesLabel;
    recalc();
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => onFileSelected(fileInput.files[0]));
  }

  if (dropzone && fileInput) {
    ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, false);
    });

    ["dragenter", "dragover"].forEach((eventName) => {
      dropzone.addEventListener(eventName, () => {
        dropzone.classList.add("is-dragover");
      }, false);
    });

    ["dragleave", "drop"].forEach((eventName) => {
      dropzone.addEventListener(eventName, () => {
        dropzone.classList.remove("is-dragover");
      }, false);
    });

    dropzone.addEventListener("drop", (e) => {
      const dt = e.dataTransfer;
      const files = dt?.files;
      if (files && files.length > 0) {
        fileInput.files = files;
        onFileSelected(files[0]);
      }
    }, false);
  }

  const kindBtns = qsa("[data-print-kind]");
  kindBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      kindHidden.value = btn.getAttribute("data-print-kind") || "documents";
      setActive(kindBtns, btn);
      recalc();
    });
  });

  const colorBtns = qsa("[data-color-mode]");
  colorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      colorHidden.value = btn.getAttribute("data-color-mode") || "bw";
      setActive(colorBtns, btn);
      recalc();
    });
  });

  paper.addEventListener("change", recalc);
  qty.addEventListener("input", recalc);
  recalc();
}

// Reviews
function getReviews() {
  try {
    const data = localStorage.getItem(LS_KEYS.reviews);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveReviews(reviews) {
  localStorage.setItem(LS_KEYS.reviews, JSON.stringify(reviews));
}

function createReviewCard(name, text, rating) {
  const article = document.createElement("article");
  article.className = "card glass reveal review-card is-visible";
  article.style.opacity = "1";
  article.style.transform = "translateY(0)";
  article.innerHTML = `
    <p class="muted">"${escapeHtml(text)}"</p>
    <div class="review-author">— ${escapeHtml(name)}</div>
  `;
  return article;
}

function renderReviews() {
  const list = qs("#reviewsList");
  if (!list) return;
  const reviews = getReviews();
  reviews.forEach((r) => {
    list.appendChild(createReviewCard(r.name, r.text, r.rating));
  });
}

function setupReviews() {
  const form = qs("#reviewForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = qs("#reviewName").value.trim();
    const text = qs("#reviewText").value.trim();

    if (!name || !text) return;

    const reviews = getReviews();
    reviews.unshift({ name, text, rating: 5, date: new Date().toISOString() });
    saveReviews(reviews);

    // Append new review immediately
    const list = qs("#reviewsList");
    if (list) {
      list.appendChild(createReviewCard(name, text, 5));
    }

    // Show success message
    const successMsg = qs("#reviewSuccess");
    if (successMsg) {
      successMsg.style.display = "block";
      setTimeout(() => {
        successMsg.style.display = "none";
      }, 2000);
    }

    form.reset();
  });
}

function initStats() {
  const counters = qsa(".stat-num[data-target]");
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        if (Number.isNaN(target)) return;
        const duration = 1500;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(eased * target);
          el.textContent = current.toLocaleString();
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target.toLocaleString();
        };
        requestAnimationFrame(tick);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach((c) => observer.observe(c));
}

async function boot() {
  initYear();
  smoothAnchors();
  setupRevealOnScroll();
  setupParallax();
  setupMobileNav();
  initThemeButton();
  initLanguageButtons();
  initStats();
  setupCheckout();
  setupPrintCalculator();
  setupFormAjax("printForm", "printResult", "printOrderId");
  setupFormAjax("repairForm", "repairResult", "repairOrderId");
  setupFormAjax("textForm", "textResult", "textOrderId");
  setupOrderToggle();
  setupTextSourceToggle();
  setupReviews();
  renderReviews();

  const savedTheme = localStorage.getItem(LS_KEYS.theme) || DEFAULT_THEME;
  setTheme(savedTheme);

  const savedLang = localStorage.getItem(LS_KEYS.lang) || DEFAULT_LANG;
  await setLanguage(savedLang);

  updateCartUI();
  await loadShop();
}

boot();

