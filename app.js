// app.js — ক্যাটালগ রেন্ডার, লগইন/সেশন, ওয়ালেট, অর্ডার ও অ্যাডমিন কন্ট্রোল

let activeView = "storefront";

function escText(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(APP_CONFIG.SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(APP_CONFIG.SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(APP_CONFIG.SESSION_KEY);
  switchView("storefront");
  renderUI();
}

function getUserWallet(email) {
  const target = String(email || "").trim().toLowerCase();
  let balance = 0;

  for (const order of cloudState.orders || []) {
    if (String(order.customerEmail || "").trim().toLowerCase() !== target) continue;

    if (order.service === "Admin Wallet Set") {
      balance = Math.max(0, Number(order.price) || 0);
    } else if (order.service === "Add Money" && order.status === "Completed") {
      balance += Number(order.price) || 0;
    } else if (order.service !== "Add Money") {
      if (order.status === "Cancelled") {
        balance += Number(order.price) || 0;
      } else if (String(order.senderPhone || "").startsWith("Wallet")) {
        balance = Math.max(0, balance - (Number(order.price) || 0));
      }
    }
  }

  return Math.round(balance);
}

function switchView(view) {
  const session = getSession();
  if ((view === "orders" || view === "account") && !session) {
    openAuthModal(() => switchView(view));
    return;
  }

  activeView = view;
  document.getElementById("storefrontView")?.classList.toggle("hidden", view !== "storefront");
  document.getElementById("ordersView")?.classList.toggle("hidden", view !== "orders");
  document.getElementById("accountView")?.classList.toggle("hidden", view !== "account");

  document.querySelectorAll(".dock-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
}

function openModal(html) {
  const box = document.getElementById("modalContainer");
  if (!box) return;
  box.innerHTML = `<div class="modal-sheet">${html}</div>`;
  box.classList.remove("hidden");
}

function closeModal() {
  const box = document.getElementById("modalContainer");
  if (!box) return;
  box.classList.add("hidden");
  box.innerHTML = "";
}

function renderCatalog() {
  const fallbackList = typeof DEFAULT_CATALOG !== "undefined" ? DEFAULT_CATALOG : [];
  const q = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  const list = (cloudState.catalog && cloudState.catalog.length ? cloudState.catalog : fallbackList).filter(
    (item) =>
      !q ||
      String(item.name || "").toLowerCase().includes(q) ||
      String(item.sub || "").toLowerCase().includes(q)
  );

  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  grid.innerHTML = list.length
    ? list
        .map(
          (item) => `
      <div class="pkg-card ${item.soldout ? "soldout" : ""}" data-id="${escText(item.id)}">
        <div>
          <div style="font-size:22px;">${escText(item.icon || "💎")}</div>
          <div style="font-weight:800; font-size:13px; margin-top:4px;">${escText(item.name)}</div>
          <div class="panel-sub">${escText(item.sub || "")}</div>
        </div>
        <div class="pkg-cost">${item.soldout ? `Sold Out — ৳${item.price}` : `৳${item.price}`}</div>
      </div>
    `
        )
        .join("")
    : `<p class="panel-sub">কোনো প্যাকেজ পাওয়া যায়নি।</p>`;

  grid.querySelectorAll(".pkg-card:not(.soldout)").forEach((card) => {
    card.addEventListener("click", () => openOrderModal(card.dataset.id));
  });
}

function openOrderModal(pkgId) {
  const session = getSession();
  if (!session) {
    openAuthModal(() => openOrderModal(pkgId));
    return;
  }

  const fallbackList = typeof DEFAULT_CATALOG !== "undefined" ? DEFAULT_CATALOG : [];
  const item = (cloudState.catalog && cloudState.catalog.length ? cloudState.catalog : fallbackList).find(
    (p) => p.id === pkgId
  );
  if (!item) return;

  const wallet = getUserWallet(session.email);

  openModal(`
    <h2 style="margin:0 0 6px;">${escText(item.name)} — ৳${item.price}</h2>
    <p class="panel-sub">বিকাশ: ${escText(cloudState.config.bkash)} | রকেট: ${escText(cloudState.config.rocket)}</p>
    <form id="orderCheckoutForm">
      <label style="display:block; margin:10px 0 5px; font-size:13px;">Free Fire UID / Account Info</label>
      <input type="text" id="orderUid" required placeholder="যেমন: 6817246793" />
      <label style="display:block; margin:10px 0 5px; font-size:13px;">পেমেন্ট মাধ্যম</label>
      <select id="orderMethod">
        ${wallet >= item.price ? `<option value="Wallet">Wallet (৳${wallet})</option>` : ""}
        <option value="bKash">bKash Send Money</option>
        <option value="Rocket">Rocket Send Money</option>
      </select>
      <div id="trxFields">
        <label style="display:block; margin:10px 0 5px; font-size:13px;">Sender Number</label>
        <input type="text" id="orderSender" placeholder="01xxxxxxxxx" />
        <label style="display:block; margin:10px 0 5px; font-size:13px;">Transaction ID (TrxID)</label>
        <input type="text" id="orderTrx" placeholder="TrxID" />
      </div>
      <div style="display:flex; gap:8px; margin-top:12px;">
        <button type="button" class="btn-ghost" onclick="closeModal()">বাতিল</button>
        <button type="submit" id="orderSubmitBtn" class="btn-ok">অর্ডার করুন</button>
      </div>
    </form>
  `);

  const methodEl = document.getElementById("orderMethod");
  const trxBox = document.getElementById("trxFields");
  const senderInput = document.getElementById("orderSender");
  const trxInput = document.getElementById("orderTrx");

  const toggleTrx = () => {
    const isWallet = methodEl.value === "Wallet";
    trxBox.classList.toggle("hidden", isWallet);
    senderInput.required = !isWallet;
    trxInput.required = !isWallet;
  };
  methodEl.addEventListener("change", toggleTrx);
  toggleTrx();

  document.getElementById("orderCheckoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("orderSubmitBtn");
    const uid = document.getElementById("orderUid").value.trim();
    const method = methodEl.value;
    const sender =
      method === "Wallet" ? "Wallet Balance" : `${method}: ${senderInput.value.trim()}`;
    const trx =
      method === "Wallet"
        ? "WALLET-" + Date.now().toString().slice(-6)
        : trxInput.value.trim().toUpperCase();

    submitBtn.disabled = true;
    submitBtn.textContent = "সাবমিট হচ্ছে...";

    try {
      const state = await fetchCloudState();
      if (method === "Wallet" && getUserWallet(session.email) < Number(item.price)) {
        alert("ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই!");
        submitBtn.disabled = false;
        submitBtn.textContent = "অর্ডার করুন";
        return;
      }

      const newOrder = {
        id: "ORD" + Date.now(),
        customerEmail: session.email,
        service: item.cat || "topup",
        package: item.name,
        price: Number(item.price) || 0,
        uid,
        senderPhone: sender,
        trxId: trx,
        status: "Pending",
        createdAt: new Date().toISOString()
      };

      state.orders.push(newOrder);
      await saveCloudState(state);
      await notifyTelegram(
        `🛒 নতুন অর্ডার: ${newOrder.id} | ${session.email} | ${item.name} (৳${item.price}) | UID: ${uid}`
      );
      closeModal();
      switchView("orders");
      renderUI();
    } catch (err) {
      alert("সেভ করা যায়নি: " + err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "অর্ডার করুন";
    }
  });
}

function openAddMoneyModal() {
  const session = getSession();
  if (!session) {
    openAuthModal(() => openAddMoneyModal());
    return;
  }

  openModal(`
    <h2 style="margin:0 0 6px;">Add Money</h2>
    <p class="panel-sub">বিকাশ: ${escText(cloudState.config.bkash)} | রকেট: ${escText(cloudState.config.rocket)}</p>
    <form id="addMoneyForm">
      <label style="display:block; margin:10px 0 5px; font-size:13px;">টাকার পরিমাণ</label>
      <input type="number" id="amAmount" min="10" required placeholder="100" />
      <label style="display:block; margin:10px 0 5px; font-size:13px;">Sender Number</label>
      <input type="text" id="amSender" required placeholder="01xxxxxxxxx" />
      <label style="display:block; margin:10px 0 5px; font-size:13px;">TrxID</label>
      <input type="text" id="amTrx" required placeholder="TrxID" />
      <div style="display:flex; gap:8px; margin-top:12px;">
        <button type="button" class="btn-ghost" onclick="closeModal()">বাতিল</button>
        <button type="submit" id="amSubmitBtn" class="btn-ok">সাবমিট</button>
      </div>
    </form>
  `);

  document.getElementById("addMoneyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("amSubmitBtn");
    const amt = Number(document.getElementById("amAmount").value) || 0;
    const sender = document.getElementById("amSender").value.trim();
    const trx = document.getElementById("amTrx").value.trim().toUpperCase();

    submitBtn.disabled = true;
    submitBtn.textContent = "সাবমিট হচ্ছে...";

    try {
      const state = await fetchCloudState();
      state.orders.push({
        id: "ADD" + Date.now(),
        customerEmail: session.email,
        service: "Add Money",
        package: `${amt} TK Wallet`,
        price: amt,
        uid: "N/A",
        senderPhone: sender,
        trxId: trx,
        status: "Pending",
        createdAt: new Date().toISOString()
      });
      await saveCloudState(state);
      await notifyTelegram(`💰 Add Money: ${session.email} | ৳${amt} | ${trx}`);
      closeModal();
      switchView("orders");
      renderUI();
    } catch (err) {
      alert("Add Money সাবমিট করা যায়নি: " + err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "সাবমিট";
    }
  });
}

function openAuthModal(onDone) {
  openModal(`
    <h2 style="margin:0 0 8px;">Login / Register</h2>
    <form id="authForm">
      <label style="display:block; margin:10px 0 5px; font-size:13px;">Gmail / Admin Email</label>
      <input type="text" id="authEmail" required placeholder="example@gmail.com" />
      <label style="display:block; margin:10px 0 5px; font-size:13px;">Password</label>
      <input type="password" id="authPass" minlength="6" required placeholder="******" />
      <div style="display:flex; gap:8px; margin-top:12px;">
        <button type="button" class="btn-ghost" onclick="closeModal()">বন্ধ</button>
        <button type="submit" id="authSubmitBtn" class="btn-ok">প্রবেশ করুন</button>
      </div>
    </form>
  `);

  document.getElementById("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("authSubmitBtn");
    const email = document.getElementById("authEmail").value.trim().toLowerCase();
    const pass = document.getElementById("authPass").value;

    if (email === APP_CONFIG.ADMIN_EMAIL.toLowerCase() && pass === APP_CONFIG.ADMIN_PASSWORD) {
      saveSession({ role: "admin", email });
      closeModal();
      renderUI();
      if (typeof onDone === "function") onDone();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "যাচাই হচ্ছে...";

    try {
      const state = await fetchCloudState();
      const existing = state.users.find((u) => u.email === email);
      if (existing && existing.password && existing.password !== pass) {
        alert("পাসওয়ার্ড ভুল হয়েছে!");
        submitBtn.disabled = false;
        submitBtn.textContent = "প্রবেশ করুন";
        return;
      }

      if (!existing) {
        state.users.push({ email, password: pass, createdAt: new Date().toISOString() });
        await saveCloudState(state);
      }

      saveSession({ role: "customer", email });
      closeModal();
      renderUI();
      if (typeof onDone === "function") onDone();
    } catch (err) {
      alert("লগইন করা যায়নি: " + err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "প্রবেশ করুন";
    }
  });
}

function renderOrders() {
  const session = getSession();
  const listEl = document.getElementById("ordersList");
  if (!session || !listEl) return;

  const isAdmin = session.role === "admin";
  document.getElementById("ordersHeading").textContent = isAdmin ? "সকল অর্ডার" : "আমার অর্ডারসমূহ";

  const rows = (cloudState.orders || []).filter(
    (o) => o.service !== "Admin Wallet Set" && (isAdmin || o.customerEmail === session.email)
  );

  listEl.innerHTML = rows.length
    ? rows
        .slice()
        .reverse()
        .map(
          (o) => `
          <div class="order-box">
            <div style="display:flex; justify-content:space-between; gap:8px;">
              <strong>${escText(o.id)} — ${escText(o.package)} (৳${o.price})</strong>
              <span class="tag ${o.status === "Completed" ? "tag-done" : o.status === "Cancelled" ? "tag-cancel" : "tag-pending"}">${escText(o.status)}</span>
            </div>
            <div class="panel-sub">UID: ${escText(o.uid)} | TrxID: ${escText(o.trxId)}</div>
            ${
              isAdmin && o.status === "Pending"
                ? `<div style="display:flex; gap:8px; margin-top:8px;">
                    <button type="button" class="btn-ok btn-mini" onclick="updateStatus('${escText(o.id)}','Completed')">Completed</button>
                    <button type="button" class="btn-no btn-mini" onclick="updateStatus('${escText(o.id)}','Cancelled')">Cancel</button>
                   </div>`
                : ""
            }
          </div>
        `
        )
        .join("")
    : "<p class='panel-sub'>কোনো অর্ডার নেই।</p>";
}

async function updateStatus(orderId, status) {
  try {
    const state = await fetchCloudState();
    state.orders = state.orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    await saveCloudState(state);
    renderUI();
  } catch (err) {
    alert("স্ট্যাটাস আপডেট করা যায়নি: " + err.message);
  }
}

function renderUI() {
  const session = getSession();
  document.getElementById("liveNoticeText").textContent =
    cloudState.config.notice || APP_CONFIG.DEFAULT_NOTICE;
  document.getElementById("headerAuthBtn")?.classList.toggle("hidden", Boolean(session));
  document.getElementById("logoutBtn")?.classList.toggle("hidden", !session);

  if (session && session.role === "customer") {
    const wallet = getUserWallet(session.email);
    document.getElementById("miniWalletDisplay").textContent = `৳${wallet}`;
    document.getElementById("miniWalletDisplay")?.classList.remove("hidden");
    document.getElementById("accountEmailTitle").textContent = session.email;
    document.getElementById("accountWalletBox").innerHTML = `ওয়ালেট ব্যালেন্স: <strong>৳${wallet}</strong>`;
  } else if (session && session.role === "admin") {
    document.getElementById("miniWalletDisplay")?.classList.add("hidden");
    document.getElementById("accountEmailTitle").textContent = `${session.email} (Admin)`;
    document.getElementById("accountWalletBox").innerHTML = `অ্যাডমিন প্যানেল সক্রিয়`;
  } else {
    document.getElementById("miniWalletDisplay")?.classList.add("hidden");
  }

  renderCatalog();
  renderOrders();
}

async function initApp() {
  if (!Array.isArray(cloudState.catalog) || !cloudState.catalog.length) {
    cloudState.catalog = typeof DEFAULT_CATALOG !== "undefined" ? [...DEFAULT_CATALOG] : [];
  }

  const cached = loadLocalCache();
  if (cached) {
    cloudState = { ...cloudState, ...cached };
    if (!Array.isArray(cloudState.catalog) || !cloudState.catalog.length) {
      cloudState.catalog = typeof DEFAULT_CATALOG !== "undefined" ? [...DEFAULT_CATALOG] : [];
    }
    renderUI();
  }

  try {
    await fetchCloudState();
    document.getElementById("storeStatus").textContent = "";
  } catch (err) {
    document.getElementById("storeStatus").textContent = "লোকাল ক্যাশ মোড: " + err.message;
  }

  renderUI();
}

document.getElementById("searchInput")?.addEventListener("input", renderCatalog);
document.getElementById("refreshOrdersBtn")?.addEventListener("click", initApp);
document.getElementById("brandHomeBtn")?.addEventListener("click", () => switchView("storefront"));
document.getElementById("modalContainer")?.addEventListener("click", (e) => {
  if (e.target.id === "modalContainer") closeModal();
});
document.querySelectorAll(".dock-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.view === "addmoney") openAddMoneyModal();
    else switchView(btn.dataset.view);
  });
});

initApp();
