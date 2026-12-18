document.documentElement.classList.add("has-js");

const products = [
  {
    id: 1,
    name: "Капучино",
    category: "coffee",
    categoryLabel: "Кофе",
    description: "Нежная молочная пенка и двойной эспрессо.",
    details: "Классический капучино на основе двойного эспрессо и молока с бархатистой пенкой.",
    price: 220,
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 2,
    name: "Айс-латте",
    category: "coffee",
    categoryLabel: "Кофе",
    description: "Холодный кофе, молоко и много свежести.",
    details: "Охлаждённый эспрессо с молоком и льдом. Мягкий вкус и освежающий характер.",
    price: 260,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 3,
    name: "Матча-латте",
    category: "coffee",
    categoryLabel: "Кофе и чай",
    description: "Японская матча с мягким сливочным вкусом.",
    details: "Нежный напиток на основе японского зелёного чая матча и молока.",
    price: 290,
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 4,
    name: "Круассан",
    category: "dessert",
    categoryLabel: "Десерт",
    description: "Слоёный, воздушный и с хрустящей корочкой.",
    details: "Свежая слоёная выпечка с тонкими хрустящими слоями и нежной серединкой.",
    price: 190,
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 5,
    name: "Чизкейк",
    category: "dessert",
    categoryLabel: "Десерт",
    description: "Сливочный чизкейк на тонкой песочной основе.",
    details: "Кремовый чизкейк на рассыпчатой основе. Хорошо сочетается с кофе и ягодами.",
    price: 320,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 6,
    name: "Брауни",
    category: "dessert",
    categoryLabel: "Десерт",
    description: "Насыщенный шоколадный десерт с мягкой серединой.",
    details: "Плотный шоколадный брауни с насыщенным вкусом какао и мягкой серединой.",
    price: 240,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85"
  }
];

const featuredProductIds = [1, 5, 4];

const featuredGrid = document.querySelector("#featuredGrid");
const productsGrid = document.querySelector("#productsGrid");
const menuItemsCount = document.querySelector("#menuItemsCount");
const productOverlay = document.querySelector("#productOverlay");
const productModalContent = document.querySelector("#productModalContent");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const cartItems = document.querySelector("#cartItems");
const cartFooter = document.querySelector("#cartFooter");
const cartCount = document.querySelector("#cartCount");
const drawerCount = document.querySelector("#drawerCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutForm = document.querySelector("#checkoutForm");
const toast = document.querySelector("#toast");
const successOverlay = document.querySelector("#successOverlay");
const successMessage = document.querySelector("#successMessage");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector("#menuToggle");
const siteNav = document.querySelector("#siteNav");
const slideNavigation = document.querySelector("#slideNavigation");
const slides = [...document.querySelectorAll(".presentation-slide")];
const slideDots = [...document.querySelectorAll("[data-slide-to]")];

// Разные настройки одного товара хранятся как отдельные позиции.
const cart = new Map();

let toastTimer;
let activeProduct = null;
let wheelLocked = false;
let wheelUnlockTimer = null;
let scrollFrameRequested = false;
let activeSlideIndex = 0;
let slideOffsets = [];

const formatPrice = (price) => `${price.toLocaleString("ru-RU")} ₽`;

function updateBodyScrollLock() {
  const shouldLock =
    productOverlay.classList.contains("is-visible") ||
    cartDrawer.classList.contains("is-open") ||
    successOverlay.classList.contains("is-visible");

  document.body.classList.toggle("no-scroll", shouldLock);
}

// НАСТРОЙКИ ТОВАРОВ

function getProductOptions(product) {
  if (product.category === "coffee") {
    return [
      {
        key: "size",
        label: "Размер напитка",
        options: [
          { label: "200 мл — маленький", value: "200 мл", price: 0 },
          { label: "300 мл — средний (+50 ₽)", value: "300 мл", price: 50 },
          { label: "400 мл — большой (+90 ₽)", value: "400 мл", price: 90 }
        ]
      },
      {
        key: "milk",
        label: "Молоко",
        options: [
          { label: "Обычное", value: "Обычное молоко", price: 0 },
          { label: "Овсяное (+50 ₽)", value: "Овсяное молоко", price: 50 },
          { label: "Безлактозное (+40 ₽)", value: "Безлактозное молоко", price: 40 }
        ]
      },
      {
        key: "sugar",
        label: "Сахар",
        options: [
          { label: "Без сахара", value: "Без сахара", price: 0 },
          { label: "1 порция сахара", value: "1 порция сахара", price: 0 },
          { label: "2 порции сахара", value: "2 порции сахара", price: 0 }
        ]
      },
      {
        key: "syrup",
        label: "Сироп",
        options: [
          { label: "Без сиропа", value: "Без сиропа", price: 0 },
          { label: "Ваниль (+35 ₽)", value: "Ванильный сироп", price: 35 },
          { label: "Карамель (+35 ₽)", value: "Карамельный сироп", price: 35 },
          { label: "Фундук (+35 ₽)", value: "Сироп фундук", price: 35 }
        ]
      }
    ];
  }

  return [
    {
      key: "portion",
      label: "Порция",
      options: [
        { label: "Обычная", value: "Обычная порция", price: 0 },
        { label: "Увеличенная (+100 ₽)", value: "Увеличенная порция", price: 100 }
      ]
    },
    {
      key: "temperature",
      label: "Подача",
      options: [
        { label: "Обычная", value: "Обычная подача", price: 0 },
        { label: "Подогреть", value: "Подогреть", price: 0 }
      ]
    },
    {
      key: "topping",
      label: "Топпинг",
      options: [
        { label: "Без топпинга", value: "Без топпинга", price: 0 },
        { label: "Карамель (+30 ₽)", value: "Карамельный топпинг", price: 30 },
        { label: "Шоколад (+30 ₽)", value: "Шоколадный топпинг", price: 30 },
        { label: "Ягоды (+45 ₽)", value: "Ягодный топпинг", price: 45 }
      ]
    }
  ];
}

function calculateOptionsPrice(basePrice, selects) {
  return basePrice + selects.reduce((sum, select) => {
    const selectedOption = select.options[select.selectedIndex];
    return sum + Number(selectedOption?.dataset.price || 0);
  }, 0);
}

function getPositionWord(number) {
  const mod10 = number % 10;
  const mod100 = number % 100;

  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";

  return "позиций";
}

// СЛАЙД 2: ТРИ ПОПУЛЯРНЫЕ ПОЗИЦИИ

function renderFeaturedProducts() {
  const featuredProducts = featuredProductIds
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean);

  featuredGrid.innerHTML = featuredProducts.map((product) => `
    <article
      class="about-pick-card"
      role="button"
      tabindex="0"
      data-open-product="${product.id}"
      aria-label="Настроить ${product.name}"
    >
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <div>
        <h3>${product.name}</h3>
        <p>${formatPrice(product.price)}</p>
      </div>
    </article>
  `).join("");
}

// СЛАЙД 4: КОМПАКТНОЕ МЕНЮ

function renderProducts(filter = "all") {
  const visibleProducts = filter === "all"
    ? products
    : products.filter((product) => product.category === filter);

  menuItemsCount.textContent =
    `${visibleProducts.length} ${getPositionWord(visibleProducts.length)}`;

  productsGrid.innerHTML = visibleProducts.map((product) => `
    <article
      class="menu-product-card"
      role="button"
      tabindex="0"
      data-open-product="${product.id}"
      aria-label="Открыть ${product.name}"
    >
      <div class="menu-product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>

      <div class="menu-product-info">
        <h3>${product.name}</h3>
        <p>${product.description}</p>

        <div class="menu-product-bottom">
          <strong>от ${formatPrice(product.price)}</strong>
          <span>Настроить ↗</span>
        </div>
      </div>
    </article>
  `).join("");
}

// ФИЛЬТРЫ МЕНЮ

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    renderProducts(button.dataset.filter);
  });
});

// КАРТОЧКА ТОВАРА

function openProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  activeProduct = product;
  const optionGroups = getProductOptions(product);

  const optionsMarkup = optionGroups.map((group) => `
    <div class="option-field">
      <label for="option-${group.key}">${group.label}</label>

      <select class="product-option" id="option-${group.key}" data-option-key="${group.key}">
        ${group.options.map((option, index) => `
          <option value="${option.value}" data-price="${option.price}" ${index === 0 ? "selected" : ""}>
            ${option.label}
          </option>
        `).join("")}
      </select>
    </div>
  `).join("");

  productModalContent.innerHTML = `
    <div class="product-modal-layout">

      <div class="product-modal-image">
        <img src="${product.image}" alt="${product.name}">
      </div>

      <div class="product-modal-details">
        <span class="product-modal-category">${product.categoryLabel}</span>
        <h2 id="productModalTitle">${product.name}</h2>
        <p class="product-modal-description">${product.details}</p>

        <div class="product-options">
          ${optionsMarkup}
        </div>

        <div class="product-modal-bottom">
          <strong class="product-modal-price" id="productModalPrice">
            ${formatPrice(product.price)}
          </strong>

          <button class="button button-primary product-modal-add" type="button" id="addConfiguredProduct">
            Добавить в заказ <span>＋</span>
          </button>
        </div>
      </div>
    </div>
  `;

  productOverlay.classList.add("is-visible");
  productOverlay.setAttribute("aria-hidden", "false");

  updateProductPrice();
  updateBodyScrollLock();

  document.querySelector("#productClose").focus();
}

function closeProduct() {
  productOverlay.classList.remove("is-visible");
  productOverlay.setAttribute("aria-hidden", "true");

  activeProduct = null;

  updateBodyScrollLock();
}

function updateProductPrice() {
  if (!activeProduct) return;

  const selects = [...productModalContent.querySelectorAll(".product-option")];

  const total = calculateOptionsPrice(activeProduct.price, selects);

  const priceElement =
    productModalContent.querySelector("#productModalPrice");

  if (priceElement) {
    priceElement.textContent = formatPrice(total);
  }
}

function handleProductActivation(event) {
  const card = event.target.closest("[data-open-product]");
  if (!card) return;

  openProduct(Number(card.dataset.openProduct));
}

[featuredGrid, productsGrid].forEach((grid) => {
  grid.addEventListener("click", handleProductActivation);

  grid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const card = event.target.closest("[data-open-product]");
    if (!card) return;

    event.preventDefault();

    openProduct(Number(card.dataset.openProduct));
  });
});

productModalContent.addEventListener("change", (event) => {
  if (event.target.matches(".product-option")) {
    updateProductPrice();
  }
});

document.querySelector("#productClose").addEventListener("click", closeProduct);

productOverlay.addEventListener("click", (event) => {
  if (event.target === productOverlay) closeProduct();
});

// ДОБАВЛЕНИЕ НАСТРОЕННОГО ТОВАРА

function addConfiguredProduct() {
  if (!activeProduct) return;

  const selects = [
    ...productModalContent.querySelectorAll(".product-option")
  ];

  const selection = {};

  selects.forEach((select) => {
    selection[select.dataset.optionKey] = select.value;
  });

  const unitPrice = calculateOptionsPrice(activeProduct.price, selects);

  const cartKey =
    `${activeProduct.id}::${JSON.stringify(selection)}`;

  const existingItem = cart.get(cartKey);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.set(cartKey, {
      key: cartKey,
      product: activeProduct,
      quantity: 1,
      selection,
      unitPrice
    });
  }

  const productName = activeProduct.name;

  renderCart();
  closeProduct();

  showToast(`${productName} добавлен в заказ`);
}

productModalContent.addEventListener("click", (event) => {
  if (event.target.closest("#addConfiguredProduct")) {
    addConfiguredProduct();
  }
});

// КОРЗИНА

function getCartQuantity() {
  let quantity = 0;

  cart.forEach((item) => {
    quantity += item.quantity;
  });

  return quantity;
}

function getCartTotal() {
  let total = 0;

  cart.forEach((item) => {
    total += item.unitPrice * item.quantity;
  });

  return total;
}

function renderCart() {
  const quantity = getCartQuantity();

  cartCount.textContent = quantity;
  drawerCount.textContent = `(${quantity})`;
  cartTotal.textContent = formatPrice(getCartTotal());

  cartFooter.classList.toggle("is-empty", quantity === 0);

  if (quantity === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">♡</div>
        <h3>Здесь пока пусто</h3>
        <p>Выбери кофе или десерт в меню — и он появится здесь.</p>
      </div>
    `;

    return;
  }

  cartItems.innerHTML = Array.from(cart.values()).map((item) => {
    const optionsText = Object.values(item.selection).join(" · ");
    const encodedKey = encodeURIComponent(item.key);

    return `
      <article class="cart-line">
        <img src="${item.product.image}" alt="${item.product.name}">

        <div>
          <h3>${item.product.name}</h3>
          <p class="cart-line-options">${optionsText}</p>

          <span class="cart-line-price">
            ${formatPrice(item.unitPrice * item.quantity)}
          </span>

          <div class="quantity-control">
            <button type="button" data-cart-action="decrease" data-key="${encodedKey}" aria-label="Уменьшить количество">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-key="${encodedKey}" aria-label="Увеличить количество">＋</button>
          </div>
        </div>

        <button class="remove-item" type="button" data-cart-action="remove" data-key="${encodedKey}" aria-label="Удалить ${item.product.name}">×</button>
      </article>
    `;
  }).join("");
}

// УВЕДОМЛЕНИЯ

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(toastTimer);

  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

// ОТКРЫТИЕ И ЗАКРЫТИЕ КОРЗИНЫ

function openCart() {
  cartDrawer.classList.add("is-open");
  drawerBackdrop.classList.add("is-visible");

  cartDrawer.setAttribute("aria-hidden", "false");

  updateBodyScrollLock();

  document.querySelector("#cartClose").focus();
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  drawerBackdrop.classList.remove("is-visible");

  cartDrawer.setAttribute("aria-hidden", "true");

  updateBodyScrollLock();

  document.querySelector("#cartOpen").focus();
}

function changeCartItem(encodedKey, action) {
  let cartKey;

  try {
    cartKey = decodeURIComponent(encodedKey);
  } catch (error) {
    console.error("Некорректный ключ товара в корзине:", error);
    return;
  }

  const item = cart.get(cartKey);
  if (!item) return;

  if (action === "increase") item.quantity += 1;
  if (action === "decrease") item.quantity -= 1;

  if (action === "remove" || item.quantity <= 0) {
    cart.delete(cartKey);
  }

  renderCart();
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  changeCartItem(button.dataset.key, button.dataset.cartAction);
});

document.querySelector("#cartOpen").addEventListener("click", openCart);
document.querySelector("#cartClose").addEventListener("click", closeCart);

drawerBackdrop.addEventListener("click", closeCart);

// ОФОРМЛЕНИЕ ЗАКАЗА

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.size === 0 || !checkoutForm.reportValidity()) return;

  const formData = new FormData(checkoutForm);
  const customerName = String(formData.get("name")).trim();
  const orderNumber = String(Math.floor(1000 + Math.random() * 9000));

  successMessage.textContent =
    `${customerName}, спасибо! Тестовый заказ №${orderNumber} принят. Данные никуда не отправлены — подключение сервера можно добавить позже.`;

  cart.clear();
  checkoutForm.reset();

  renderCart();
  closeCart();

  successOverlay.classList.add("is-visible");
  successOverlay.setAttribute("aria-hidden", "false");

  updateBodyScrollLock();
});

function closeSuccessModal() {
  successOverlay.classList.remove("is-visible");
  successOverlay.setAttribute("aria-hidden", "true");

  updateBodyScrollLock();
}

document.querySelector("#successClose").addEventListener("click", closeSuccessModal);
document.querySelector("#successOk").addEventListener("click", closeSuccessModal);

successOverlay.addEventListener("click", (event) => {
  if (event.target === successOverlay) closeSuccessModal();
});

// МОБИЛЬНАЯ НАВИГАЦИЯ

menuToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");

  menuToggle.classList.toggle("is-active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    menuToggle.classList.remove("is-active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// СОСТОЯНИЕ СЛАЙДОВ, ТОЧКИ НАВИГАЦИИ И УМЕНЬШЕНИЕ 3D-ЧАШКИ

function measureSlideOffsets() {
  // Все презентационные блоки строго равны 100dvh и идут без промежутков.
  // Поэтому их исходные позиции можно вычислить независимо от текущего sticky-состояния.
  slideOffsets = slides.map((slide, index) => index * window.innerHeight);
}

function getCurrentSlideIndex() {
  const scrollPosition = window.scrollY + 2;
  let index = 0;

  slideOffsets.forEach((offset, slideIndex) => {
    if (scrollPosition >= offset) index = slideIndex;
  });

  return index;
}

function updateSlideState() {
  const nextIndex = getCurrentSlideIndex();
  activeSlideIndex = nextIndex;

  slides.forEach((slide, index) => {
    slide.classList.toggle("is-active", index === nextIndex);
  });

  slideDots.forEach((dot, index) => {
    const isActive = index === nextIndex;

    dot.classList.toggle("is-active", isActive);

    if (isActive) {
      dot.setAttribute("aria-current", "step");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  slideNavigation.classList.toggle("is-dark", nextIndex === 2);

  const heroStart = slideOffsets[0] || 0;
  const nextSlideStart = slideOffsets[1] ?? window.innerHeight;
  const travelDistance = Math.max(nextSlideStart - heroStart, 1);

  const progress = Math.min(
    1,
    Math.max(0, (window.scrollY - heroStart) / travelDistance)
  );

  document.documentElement.style.setProperty(
    "--hero-scale",
    (1 - progress * 0.14).toFixed(3)
  );

  document.documentElement.style.setProperty(
    "--hero-brightness",
    (1 - progress * 0.22).toFixed(3)
  );

  document.documentElement.style.setProperty(
    "--hero-aura-opacity",
    (1 - progress * 0.35).toFixed(3)
  );

  document.documentElement.style.setProperty(
    "--hero-shadow-opacity",
    (1 - progress * 0.45).toFixed(3)
  );

  const shouldShowHeader =
    window.scrollY > Math.min(100, window.innerHeight * 0.14);

  siteHeader.classList.toggle("is-visible", shouldShowHeader);
}

function requestSlideStateUpdate() {
  if (scrollFrameRequested) return;

  scrollFrameRequested = true;

  window.requestAnimationFrame(() => {
    updateSlideState();
    scrollFrameRequested = false;
  });
}

window.addEventListener("scroll", requestSlideStateUpdate, {
  passive: true
});

window.addEventListener("resize", () => {
  measureSlideOffsets();
  requestSlideStateUpdate();
});

// НАВИГАЦИЯ ПО ТОЧКАМ

slideDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const targetIndex = Number(dot.dataset.slideTo);
    const targetSlide = slides[targetIndex];

    if (!targetSlide) return;

    targetSlide.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start"
    });
  });
});

// ОДИН ШАГ ЗА ОДИН ЖЕСТ КОЛЕСА НА КОМПЬЮТЕРЕ
// На телефонах остаётся нативный свайп и scroll-snap.

const desktopWheelQuery = window.matchMedia(
  "(min-width: 701px) and (hover: hover)"
);

window.addEventListener("wheel", (event) => {
  if (
    !desktopWheelQuery.matches ||
    document.body.classList.contains("no-scroll") ||
    event.ctrlKey
  ) {
    return;
  }

  if (Math.abs(event.deltaY) < 8) return;

  if (wheelLocked) {
    event.preventDefault();
    return;
  }

  const currentIndex = getCurrentSlideIndex();
  const direction = event.deltaY > 0 ? 1 : -1;
  const targetIndex = currentIndex + direction;

  if (targetIndex < 0 || targetIndex >= slides.length) return;

  event.preventDefault();
  wheelLocked = true;

  slides[targetIndex].scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  window.clearTimeout(wheelUnlockTimer);

  wheelUnlockTimer = window.setTimeout(() => {
    wheelLocked = false;
  }, 950);
}, { passive: false });

// ESC ЗАКРЫВАЕТ ВЕРХНЕЕ ОТКРЫТОЕ ОКНО

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (productOverlay.classList.contains("is-visible")) {
    closeProduct();
  } else if (cartDrawer.classList.contains("is-open")) {
    closeCart();
  } else if (successOverlay.classList.contains("is-visible")) {
    closeSuccessModal();
  }
});

// 3D-МОДЕЛЬ
// Функция загрузки, освещение, нормализация и вращение сохранены
// из предыдущей рабочей версии без изменений.

async function createCupScene() {
  const canvas = document.querySelector("#cupCanvas");
  const stage = document.querySelector("#cupStage");
  const fallback = document.querySelector("#cupFallback");

  if (!canvas || !stage || !fallback) return;

  try {
    const [THREE, loaderModule] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js")
    ]);

    const { GLTFLoader } = loaderModule;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 4.25);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.8)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene.add(new THREE.AmbientLight(0xffead8, 1.7));
    scene.add(new THREE.HemisphereLight(0xfff3e5, 0x68452f, 1.35));

    const keyLight = new THREE.DirectionalLight(0xfff0df, 3.1);
    keyLight.position.set(-3.5, 4.5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdca77d, 1.65);
    fillLight.position.set(3.5, 1.5, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
    rimLight.position.set(0, 3, -4);
    scene.add(rimLight);

    const cupRoot = new THREE.Group();
    scene.add(cupRoot);

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync("./cup.glb");
    const model = gltf.scene;

    model.traverse((object) => {
      if (!object.isMesh) return;

      object.castShadow = true;
      object.receiveShadow = true;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        if (!material) return;

        if (typeof material.metalness === "number") {
          material.metalness = Math.min(material.metalness, 0.18);
        }

        if (material.map) {
          material.map.colorSpace = THREE.SRGBColorSpace;
        }

        material.needsUpdate = true;
      });
    });

    model.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(model);

    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());

    const largestDimension = Math.max(
      size.x,
      size.y,
      size.z
    );

    if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
      throw new Error("У 3D-модели не удалось определить размеры.");
    }

    const targetSize = window.innerWidth <= 700 ? 2.0 : 2.3;
    const scale = targetSize / largestDimension;

    const normalizedModel = new THREE.Group();

    normalizedModel.scale.setScalar(scale);

    normalizedModel.position.set(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale
    );

    normalizedModel.add(model);
    cupRoot.add(normalizedModel);

    cupRoot.rotation.y = -0.22;

    function resizeScene() {
      const width = Math.max(stage.clientWidth, 1);
      const height = Math.max(stage.clientHeight, 1);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
    }

    resizeScene();

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(resizeScene);
      resizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", resizeScene);
    }

    let isDragging = false;
    let lastPointerX = 0;

    canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      isDragging = true;
      lastPointerX = event.clientX;

      canvas.classList.add("is-dragging");

      canvas.setPointerCapture?.(event.pointerId);
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!isDragging) return;

      const deltaX = event.clientX - lastPointerX;
      lastPointerX = event.clientX;

      cupRoot.rotation.y += deltaX * 0.009;
    });

    const stopDragging = () => {
      isDragging = false;
      canvas.classList.remove("is-dragging");
    };

    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
    canvas.addEventListener("lostpointercapture", stopDragging);

    const clock = new THREE.Clock();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    renderer.setAnimationLoop(() => {
      if (document.hidden) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (!isDragging && !reduceMotion) {
        cupRoot.rotation.y += delta * 0.24;
      }

      cupRoot.position.y = reduceMotion
        ? 0
        : Math.sin(elapsed * 1.15) * 0.025;

      renderer.render(scene, camera);
    });

    fallback.classList.add("is-hidden");

  } catch (error) {
    console.error("Не удалось загрузить cup.glb:", error);

    fallback.classList.remove("is-hidden");
    canvas.style.display = "none";
  }
}

// INITIALIZATION

renderFeaturedProducts();
renderProducts("all");
renderCart();
measureSlideOffsets();
updateSlideState();
createCupScene();