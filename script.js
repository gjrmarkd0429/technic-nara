/* =========================================================
   1. 상품 및 회원 등급 데이터 배열 (DB 이전 대비 상단 배치)
   ========================================================= */
const PRODUCTS = [
  {
    id: 1,
    name: "[레고] 부가티 시론 하이퍼카",
    category: "1:8 스케일",
    brand: "부가티",
    price: 489000,
    stock: 12,
    image_url: "img/product1.png",
    desc: "3,599피스 플래그십 1:8 모델입니다. W16 엔진 피스톤과 8단 패들 시프트 변속기 기어가 실제로 맞물려 움직입니다."
  },
  {
    id: 2,
    name: "[카다] 코닉세그 제스코 앱솔루트",
    category: "1:8 스케일",
    brand: "코닉세그",
    price: 249000,
    stock: 18,
    image_url: "img/product2.png",
    desc: "코닉세그 공식 라이선스 1:8 하이퍼카입니다. 디헤드럴 싱크로-헬릭스 도어 개폐와 9단 변속 메커니즘을 구현했습니다."
  },
  {
    id: 3,
    name: "[카다] 메르세데스-AMG ONE",
    category: "1:8 스케일",
    brand: "벤츠",
    price: 329000,
    stock: 10,
    image_url: "img/product3.png",
    desc: "벤츠 공식 라이선스 F1 하이브리드 머신입니다. 전동 모터 구동과 가변 리어 윙 작동을 함께 즐길 수 있습니다."
  },
  {
    id: 4,
    name: "[레고] 포르쉐 911 RSR 레이싱카",
    category: "1:10 스케일",
    brand: "포르쉐",
    price: 219000,
    stock: 25,
    image_url: "img/product4.png",
    desc: "스완넥 리어 윙, 독립식 서스펜션, 움직이는 6기통 박서 엔진을 정밀하게 재현한 1:10 트랙 전용 모델입니다."
  },
  {
    id: 5,
    name: "[카다] 페라리 488 피스타 트랙 에디션",
    category: "1:10 스케일",
    brand: "페라리",
    price: 168000,
    stock: 20,
    image_url: "img/product5.png",
    desc: "페라리 공식 라이선스 1:10 레이싱카입니다. 조향 연동 스티어링 휠과 V8 트윈터보 엔진 디테일이 돋보입니다."
  },
  {
    id: 6,
    name: "[레고] 람보르기니 우라칸 테크니카",
    category: "1:12 스케일",
    brand: "람보르기니",
    price: 79000,
    stock: 35,
    image_url: "img/product6.png",
    desc: "시저 도어 개폐와 V10 엔진 피스톤 구동, 날렵한 공기역학 바디 라인을 담은 1:12 스케일 슈퍼카입니다."
  },
  {
    id: 7,
    name: "[라스타] 벤츠 G63 AMG 6x6 오프로더",
    category: "1:12 스케일",
    brand: "벤츠",
    price: 89000,
    stock: 22,
    image_url: "img/product7.png",
    desc: "벤츠 공식 라이선스 6륜 구동 오프로더입니다. 3축 독립 서스펜션과 견고한 섀시 구조를 조립할 수 있습니다."
  },
  {
    id: 8,
    name: "[라스타] 코닉세그 아제라 RS",
    category: "1:14 스케일",
    brand: "코닉세그",
    price: 64000,
    stock: 30,
    image_url: "img/product8.png",
    desc: "입문자도 즐겁게 완성할 수 있는 1:14 스케일 모델입니다. 탈부착식 루프와 리어 디퓨저가 정교합니다."
  }
];

const MEMBER_GRADES = [
  { code: "WELCOME", label: "1단계 · WELCOME", rate: 0.01, rateText: "1%" },
  { code: "SILVER",  label: "2단계 · SILVER",  rate: 0.03, rateText: "3%" },
  { code: "GOLD",    label: "3단계 · GOLD",    rate: 0.05, rateText: "5%" },
  { code: "VIP",     label: "4단계 · VIP",     rate: 0.07, rateText: "7%" }
];

/* =========================================================
   2. 상태 관리 및 임시 저장소 헬퍼 (추후 Supabase 교체 영역)
   ========================================================= */
const STORAGE_KEYS = {
  USERS: "technic_nara_users",
  CURRENT_USER: "technic_nara_current_user",
  CART: "technic_nara_cart",
  ORDERS: "technic_nara_orders"
};

let state = {
  category: "ALL",
  brand: "ALL",
  keyword: "",
  currentSlide: 0,
  slideTimer: null
};

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatPrice(num) {
  return Number(num).toLocaleString("ko-KR") + "원";
}

function getGradeInfo(code) {
  return MEMBER_GRADES.find((g) => g.code === code) || MEMBER_GRADES[0];
}

function getCurrentUser() {
  const email = loadData(STORAGE_KEYS.CURRENT_USER, null);
  if (!email) return null;
  const users = loadData(STORAGE_KEYS.USERS, []);
  return users.find((u) => u.email === email) || null;
}

/* =========================================================
   3. 메인 슬라이드 (4장, 6초 자동 교차)
   ========================================================= */
function showSlide(index) {
  const slides = document.querySelectorAll("#heroSlides .slide");
  const dots = document.querySelectorAll("#slideDots .dot");
  if (!slides.length) return;

  state.currentSlide = (index + slides.length) % slides.length;
  slides.forEach((el, i) => el.classList.toggle("active", i === state.currentSlide));
  dots.forEach((el, i) => el.classList.toggle("active", i === state.currentSlide));
}

function startSlideAutoPlay() {
  if (state.slideTimer) clearInterval(state.slideTimer);
  state.slideTimer = setInterval(() => {
    showSlide(state.currentSlide + 1);
  }, 6000);
}

/* =========================================================
   4. 상품 목록 · 검색 · 분류 필터 · 상세 보기
   ========================================================= */
function getFilteredProducts() {
  return PRODUCTS.filter((p) => {
    const matchCategory = state.category === "ALL" || p.category === state.category;
    const matchBrand = state.brand === "ALL" || p.brand === state.brand;
    const kw = state.keyword.trim().toLowerCase();
    const matchKeyword =
      !kw ||
      p.name.toLowerCase().includes(kw) ||
      p.brand.toLowerCase().includes(kw) ||
      p.category.toLowerCase().includes(kw);
    return matchCategory && matchBrand && matchKeyword;
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const countText = document.getElementById("productCountText");
  const heading = document.getElementById("productListHeading");

  const list = getFilteredProducts();
  countText.textContent = `총 ${list.length}개 상품`;

  const catLabel = state.category === "ALL" ? "전체 스케일" : state.category;
  const brandLabel = state.brand === "ALL" ? "" : ` · ${state.brand}`;
  heading.textContent = `${catLabel}${brandLabel} 컬렉션`;

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-box">조건에 맞는 테크닉카 상품이 없습니다. 검색어나 필터를 초기화해 보세요.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const isSoldOut = p.stock <= 0;
      return `
        <article class="product-card">
          <div class="card-thumb" data-detail-id="${p.id}">
            <img src="${p.image_url}" alt="${p.name}" />
          </div>
          <div class="card-body">
            <div class="card-tags">
              <span class="tag-scale">${p.category}</span>
              <span class="tag-brand">${p.brand} 라이선스</span>
            </div>
            <h3 class="card-title" data-detail-id="${p.id}">${p.name}</h3>
            <div class="card-price-row">
              <span class="card-price">${formatPrice(p.price)}</span>
              <span class="card-stock">${isSoldOut ? "품절" : `재고 ${p.stock}개`}</span>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-outline" data-detail-id="${p.id}">상세보기</button>
              <button type="button" class="btn btn-primary" data-add-id="${p.id}" ${isSoldOut ? "disabled" : ""}>
                ${isSoldOut ? "품절" : "장바구니 담기"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function openProductDetail(productId) {
  const product = PRODUCTS.find((p) => p.id === Number(productId));
  if (!product) return;

  const user = getCurrentUser();
  const grade = getGradeInfo(user ? user.grade : "WELCOME");
  const expectedPoint = Math.floor(product.price * grade.rate);
  const isSoldOut = product.stock <= 0;

  const body = document.getElementById("productDetailBody");
  body.innerHTML = `
    <div class="detail-grid">
      <img src="${product.image_url}" alt="${product.name}" class="detail-img" />
      <div>
        <div class="card-tags">
          <span class="tag-scale">${product.category}</span>
          <span class="tag-brand">${product.brand} 라이선스</span>
        </div>
        <h3 id="detailTitle" style="margin:10px 0 6px;">${product.name}</h3>
        <p class="card-price" style="margin:0 0 10px;">${formatPrice(product.price)}</p>
        <p class="detail-desc">${product.desc}</p>
        <p style="font-size:13px; color:#15803d; font-weight:600;">
          구매 적립 혜택: ${grade.label} 기준 ${grade.rateText} (${expectedPoint.toLocaleString()}P 적립 예정)
        </p>
        <div class="detail-qty-row">
          <label for="detailQtyInput" style="font-size:14px; font-weight:600;">수량</label>
          <input id="detailQtyInput" type="number" value="1" min="1" max="${product.stock}" style="width:72px; padding:6px; border:1px solid #d1d5db; border-radius:6px;" />
          <span class="card-stock">(재고 ${product.stock}개)</span>
        </div>
        <button type="button" class="btn btn-primary btn-full" id="detailAddCartBtn" ${isSoldOut ? "disabled" : ""}>
          ${isSoldOut ? "품절된 상품입니다" : "장바구니에 담기"}
        </button>
      </div>
    </div>
  `;

  document.getElementById("detailAddCartBtn").onclick = () => {
    const qty = Math.max(1, Math.min(product.stock, Number(document.getElementById("detailQtyInput").value) || 1));
    addToCart(product.id, qty);
    closeModal("productModal");
    openCartModal();
  };

  openModal("productModal");
}

/* =========================================================
   5. 장바구니 (수량 변경 · 삭제 · 합계) 및 체험 결제
   ========================================================= */
function getCart() {
  return loadData(STORAGE_KEYS.CART, []);
}

function saveCart(cart) {
  saveData(STORAGE_KEYS.CART, cart);
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCountBadge").textContent = totalQty;
}

function addToCart(productId, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === Number(productId));
  if (!product || product.stock <= 0) return;

  const cart = getCart();
  const existing = cart.find((item) => item.productId === product.id);
  if (existing) {
    existing.qty = Math.min(product.stock, existing.qty + qty);
  } else {
    cart.push({ productId: product.id, qty: Math.min(product.stock, qty) });
  }
  saveCart(cart);
  alert(`"${product.name}" 상품을 장바구니에 담았습니다.`);
}

function changeCartQty(productId, delta) {
  const product = PRODUCTS.find((p) => p.id === Number(productId));
  if (!product) return;

  const cart = getCart();
  const item = cart.find((c) => c.productId === Number(productId));
  if (!item) return;

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    removeCartItem(productId);
    return;
  }
  item.qty = Math.min(product.stock, nextQty);
  saveCart(cart);
  renderCartModal();
}

function removeCartItem(productId) {
  const nextCart = getCart().filter((c) => c.productId !== Number(productId));
  saveCart(nextCart);
  renderCartModal();
}

function openCartModal() {
  renderCartModal();
  openModal("cartModal");
}

function renderCartModal() {
  const body = document.getElementById("cartContentBody");
  const cart = getCart();

  if (cart.length === 0) {
    body.innerHTML = `<p style="text-align:center; padding:28px 0; color:#4b5563;">장바구니가 비어 있습니다. 마음에 드는 테크닉카를 담아보세요!</p>`;
    return;
  }

  let totalAmount = 0;
  const rowsHtml = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return "";
      const subtotal = product.price * item.qty;
      totalAmount += subtotal;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <img src="${product.image_url}" alt="${product.name}" />
            <div>
              <div style="font-weight:700; font-size:14px;">${product.name}</div>
              <div style="font-size:13px; color:#4b5563;">${formatPrice(product.price)} × ${item.qty}개 = <strong>${formatPrice(subtotal)}</strong></div>
            </div>
          </div>
          <div class="qty-control">
            <button type="button" class="qty-btn" data-qty-minus="${product.id}">-</button>
            <span style="min-width:20px; text-align:center; font-weight:700;">${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-plus="${product.id}">+</button>
            <button type="button" class="btn btn-ghost" style="padding:4px 8px; font-size:12px;" data-remove-id="${product.id}">삭제</button>
          </div>
        </div>
      `;
    })
    .join("");

  const user = getCurrentUser();
  const grade = getGradeInfo(user ? user.grade : "WELCOME");
  const earnPoints = Math.floor(totalAmount * grade.rate);

  body.innerHTML = `
    <div>${rowsHtml}</div>
    <div class="cart-summary">
      <div class="summary-row">
        <span>적용 회원 등급</span>
        <strong>${user ? `${user.name} 님 (${grade.label} · ${grade.rateText})` : "비회원 (로그인 시 적립)"}</strong>
      </div>
      <div class="summary-row">
        <span>적립 예정 포인트</span>
        <strong style="color:#15803d;">+${earnPoints.toLocaleString()}P</strong>
      </div>
      <div class="summary-row total">
        <span>총 결제 예정 금액</span>
        <span>${formatPrice(totalAmount)}</span>
      </div>
      <p style="font-size:12px; color:#4b5563; margin:8px 0 12px;">
        ※ 실제 결제는 진행되지 않으며, 주문 내역과 포인트 적립만 체험으로 기록됩니다.
      </p>
      <button type="button" class="btn btn-primary btn-full" id="checkoutBtn">체험 결제하기</button>
    </div>
  `;

  document.getElementById("checkoutBtn").onclick = () => processDemoCheckout(totalAmount, earnPoints);
}

function processDemoCheckout(totalAmount, earnPoints) {
  const user = getCurrentUser();
  if (!user) {
    alert("체험 결제를 진행하려면 먼저 로그인해 주세요.");
    closeModal("cartModal");
    openAuthModal("login");
    return;
  }

  const cart = getCart();
  const orderItems = cart
    .map((item) => {
      const p = PRODUCTS.find((prod) => prod.id === item.productId);
      return p ? { productId: p.id, name: p.name, qty: item.qty, unitPrice: p.price } : null;
    })
    .filter(Boolean);

  const orders = loadData(STORAGE_KEYS.ORDERS, []);
  const newOrder = {
    orderId: "TN-" + Date.now().toString().slice(-6),
    userEmail: user.email,
    items: orderItems,
    total: totalAmount,
    earnedPoints: earnPoints,
    status: "결제완료(체험)",
    createdAt: new Date().toLocaleString("ko-KR")
  };
  orders.unshift(newOrder);
  saveData(STORAGE_KEYS.ORDERS, orders);

  // 회원 포인트 적립 반영
  const users = loadData(STORAGE_KEYS.USERS, []);
  const idx = users.findIndex((u) => u.email === user.email);
  if (idx !== -1) {
    users[idx].points = (users[idx].points || 0) + earnPoints;
    saveData(STORAGE_KEYS.USERS, users);
  }

  saveCart([]);
  renderAuthMenu();

  document.getElementById("cartContentBody").innerHTML = `
    <div style="text-align:center; padding:20px 8px;">
      <div style="font-size:40px; margin-bottom:8px;">&#9989;</div>
      <h4 style="margin:0 0 8px; font-size:19px; color:#14532d;">체험 주문이 완료되었습니다!</h4>
      <p style="margin:4px 0;">주문 번호: <strong>${newOrder.orderId}</strong></p>
      <p style="margin:4px 0;">결제 금액: <strong>${formatPrice(totalAmount)}</strong></p>
      <p style="margin:4px 0; color:#15803d; font-weight:700;">+${earnPoints.toLocaleString()}P 적립 완료! (현재 보유: ${(users[idx].points).toLocaleString()}P)</p>
      <div style="margin-top:16px; display:flex; gap:8px; justify-content:center;">
        <button type="button" class="btn btn-outline" id="goMypageAfterOrder">마이페이지에서 내역 보기</button>
        <button type="button" class="btn btn-primary" data-close="cartModal">쇼핑 계속하기</button>
      </div>
    </div>
  `;

  document.getElementById("goMypageAfterOrder").onclick = () => {
    closeModal("cartModal");
    openMypageModal();
  };
}

/* =========================================================
   6. 회원가입 · 로그인 · 마이페이지
   ========================================================= */
function renderAuthMenu() {
  const area = document.getElementById("authMenuArea");
  const user = getCurrentUser();

  if (!user) {
    area.innerHTML = `
      <button type="button" class="btn btn-ghost" id="openLoginBtn">로그인</button>
      <button type="button" class="btn btn-primary" id="openSignupBtn">회원가입</button>
    `;
    document.getElementById("openLoginBtn").onclick = () => openAuthModal("login");
    document.getElementById("openSignupBtn").onclick = () => openAuthModal("signup");
  } else {
    area.innerHTML = `
      <span class="user-greeting">${user.name} 님 · ${user.points.toLocaleString()}P</span>
      <button type="button" class="btn btn-outline" id="openMypageBtn">마이페이지</button>
      <button type="button" class="btn btn-ghost" id="logoutBtn">로그아웃</button>
    `;
    document.getElementById("openMypageBtn").onclick = openMypageModal;
    document.getElementById("logoutBtn").onclick = () => {
      saveData(STORAGE_KEYS.CURRENT_USER, null);
      renderAuthMenu();
      alert("로그아웃 되었습니다.");
    };
  }
}

function openAuthModal(mode = "login") {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const tabLogin = document.getElementById("tabLoginBtn");
  const tabSignup = document.getElementById("tabSignupBtn");

  document.getElementById("loginErrorMsg").textContent = "";
  document.getElementById("signupErrorMsg").textContent = "";

  const isLogin = mode === "login";
  loginForm.hidden = !isLogin;
  signupForm.hidden = isLogin;
  tabLogin.classList.toggle("active", isLogin);
  tabSignup.classList.toggle("active", !isLogin);

  openModal("authModal");
}

function openMypageModal() {
  const user = getCurrentUser();
  if (!user) {
    openAuthModal("login");
    return;
  }

  const grade = getGradeInfo(user.grade);
  const allOrders = loadData(STORAGE_KEYS.ORDERS, []);
  const myOrders = allOrders.filter((o) => o.userEmail === user.email);

  const gradeRows = MEMBER_GRADES.map(
    (g) => `
      <tr style="${g.code === user.grade ? "background:#f0fdf4; font-weight:700;" : ""}">
        <td>${g.label}</td>
        <td>결제 금액의 ${g.rateText} 적립</td>
      </tr>
    `
  ).join("");

  const orderHtml =
    myOrders.length === 0
      ? `<p style="color:#4b5563; font-size:13px;">아직 체험 주문 내역이 없습니다.</p>`
      : myOrders
          .map(
            (o) => `
              <div class="order-card">
                <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:4px;">
                  <span>주문번호: ${o.orderId}</span>
                  <span style="color:#15803d;">${o.status}</span>
                </div>
                <div style="color:#4b5563; margin-bottom:6px;">주문일시: ${o.createdAt}</div>
                <ul style="margin:0 0 6px; padding-left:18px;">
                  ${o.items.map((it) => `<li>${it.name} (${it.qty}개)</li>`).join("")}
                </ul>
                <div style="font-weight:700;">총 결제금액: ${formatPrice(o.total)} (적립 +${o.earnedPoints.toLocaleString()}P)</div>
              </div>
            `
          )
          .join("");

  document.getElementById("mypageContentBody").innerHTML = `
    <div class="profile-card">
      <p style="margin:0 0 6px; font-size:16px;"><strong>${user.name}</strong> 님 (${user.email})</p>
      <p style="margin:0 0 6px; font-size:14px;">연락처: ${user.phone}</p>
      <p style="margin:0 0 6px; font-size:14px;">회원 등급: <strong style="color:#15803d;">${grade.label} (${grade.rateText} 적립)</strong></p>
      <p style="margin:0; font-size:15px;">보유 포인트: <strong style="color:#14532d;">${user.points.toLocaleString()}P</strong></p>
    </div>

    <h4 style="margin:12px 0 8px;">회원 등급 4단계 적립 안내</h4>
    <div class="grade-table-wrap">
      <table class="grade-table">
        <thead>
          <tr><th>등급 단계</th><th>구매 적립률</th></tr>
        </thead>
        <tbody>${gradeRows}</tbody>
      </table>
    </div>

    <h4 style="margin:12px 0 8px;">내 체험 주문 내역 (${myOrders.length}건)</h4>
    <div>${orderHtml}</div>
  `;

  openModal("mypageModal");
}

/* =========================================================
   7. 모달 열기/닫기 및 이벤트 연결
   ========================================================= */
function openModal(id) {
  document.getElementById(id).hidden = false;
}

function closeModal(id) {
  document.getElementById(id).hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  // 초기 렌더링
  renderAuthMenu();
  updateCartBadge();
  renderProducts();
  startSlideAutoPlay();

  // 슬라이드 버튼 및 도트
  document.getElementById("prevSlideBtn").onclick = () => {
    showSlide(state.currentSlide - 1);
    startSlideAutoPlay();
  };
  document.getElementById("nextSlideBtn").onclick = () => {
    showSlide(state.currentSlide + 1);
    startSlideAutoPlay();
  };
  document.getElementById("slideDots").onclick = (e) => {
    const dot = e.target.closest(".dot");
    if (!dot) return;
    showSlide(Number(dot.dataset.index));
    startSlideAutoPlay();
  };

  // 스케일 분류 필터
  document.getElementById("categoryNav").onclick = (e) => {
    const btn = e.target.closest(".nav-btn");
    if (!btn) return;
    document.querySelectorAll("#categoryNav .nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.category;
    renderProducts();
  };

  // 라이선스 브랜드 필터
  document.getElementById("brandFilterGroup").onclick = (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.querySelectorAll("#brandFilterGroup .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.brand = chip.dataset.brand;
    renderProducts();
  };

  // 검색 폼
  document.getElementById("searchForm").onsubmit = (e) => {
    e.preventDefault();
    state.keyword = document.getElementById("searchInput").value;
    renderProducts();
  };

  // 상품 카드 클릭 (상세 보기 / 장바구니 담기)
  document.getElementById("productGrid").onclick = (e) => {
    const detailTarget = e.target.closest("[data-detail-id]");
    if (detailTarget) {
      openProductDetail(detailTarget.dataset.detailId);
      return;
    }
    const addTarget = e.target.closest("[data-add-id]");
    if (addTarget) {
      addToCart(addTarget.dataset.addId, 1);
    }
  };

  // 장바구니 열기 및 내부 버튼
  document.getElementById("openCartBtn").onclick = openCartModal;
  document.getElementById("cartModal").onclick = (e) => {
    if (e.target.dataset.qtyMinus) changeCartQty(e.target.dataset.qtyMinus, -1);
    if (e.target.dataset.qtyPlus) changeCartQty(e.target.dataset.qtyPlus, 1);
    if (e.target.dataset.removeId) removeCartItem(e.target.dataset.removeId);
  };

  // 로그인 / 회원가입 탭 및 제출
  document.getElementById("tabLoginBtn").onclick = () => openAuthModal("login");
  document.getElementById("tabSignupBtn").onclick = () => openAuthModal("signup");

  document.getElementById("signupForm").onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const phone = document.getElementById("signupPhone").value.trim();
    const errEl = document.getElementById("signupErrorMsg");

    if (password.length < 6) {
      errEl.textContent = "비밀번호는 6자 이상으로 입력해 주세요.";
      return;
    }
    const users = loadData(STORAGE_KEYS.USERS, []);
    if (users.some((u) => u.email === email)) {
      errEl.textContent = "이미 가입된 이메일입니다. 로그인을 이용해 주세요.";
      return;
    }

    users.push({
      name,
      email,
      password,
      phone,
      grade: "WELCOME",
      points: 3000
    });
    saveData(STORAGE_KEYS.USERS, users);
    saveData(STORAGE_KEYS.CURRENT_USER, email);

    closeModal("authModal");
    renderAuthMenu();
    alert(`${name} 님, 회원가입을 환영합니다! 가입 축하 3,000P가 지급되었습니다.`);
  };

  document.getElementById("loginForm").onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const errEl = document.getElementById("loginErrorMsg");

    const users = loadData(STORAGE_KEYS.USERS, []);
    const matched = users.find((u) => u.email === email && u.password === password);
    if (!matched) {
      errEl.textContent = "이메일 또는 비밀번호가 올바르지 않습니다.";
      return;
    }

    saveData(STORAGE_KEYS.CURRENT_USER, matched.email);
    closeModal("authModal");
    renderAuthMenu();
    alert(`${matched.name} 님, 반갑습니다!`);
  };

  // 모달 닫기 공통 (X 버튼 및 배경 클릭)
  document.body.addEventListener("click", (e) => {
    if (e.target.dataset.close) {
      closeModal(e.target.dataset.close);
    }
    if (e.target.classList.contains("modal-backdrop")) {
      e.target.hidden = true;
    }
  });
});
