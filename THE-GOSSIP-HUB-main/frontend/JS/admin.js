
(() => {
"use strict";

const API = window.GossipAPI;
if (!API) return;

/* ─────────── helpers ─────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const shortId = (id) => String(id).slice(-6).toUpperCase();
const pad = (n) => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const fmtDateTime = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
function ago(d) {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ago` : fmtDateTime(d);
}

const STATUS = {
  placed: "Placed",
  preparing: "Preparing",
  served: "Served",
  paid: "Paid",
  cancelled: "Cancelled",
};
const NEXT = {
  placed: { to: "preparing", label: "Start preparing" },
  preparing: { to: "served", label: "Mark served" },
  served: { to: "paid", label: "Mark paid" },
};
/** Delivery orders share the "served" status, shown as "Delivered". */
const statusLabel = (s, type) => (s === "served" && type === "delivery" ? "Delivered" : STATUS[s] || s);
const badge = (s, type) => `<span class="status-badge status-${esc(s)}">${esc(statusLabel(s, type))}</span>`;

function flash(msg, type = "ok") {
  const root = $("#toast-root");
  const el = document.createElement("div");
  el.className = `gh-flash gh-flash--${type}`;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.textContent = msg;
  root.appendChild(el);
  const t = type === "error" ? 5200 : 3000;
  setTimeout(() => el.classList.add("is-out"), t);
  setTimeout(() => el.remove(), t + 400);
}

function setBusy(btn, busy, text) {
  if (!btn) return;
  if (busy) {
    btn.dataset.label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner spinner--sm" aria-hidden="true"></span>${esc(text || "Saving…")}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
  }
}

const stateBox = (msg, { spinner = false, action = "", tone = "" } = {}) =>
  `<div class="state-box ${tone ? `state-box--${tone}` : ""}">${spinner ? '<span class="spinner" aria-hidden="true"></span>' : ""}<p>${msg}</p>${action}</div>`;

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-pin-toggle]");
  if (!b) return;
  const input = document.getElementById(b.getAttribute("aria-controls"));
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  b.textContent = show ? "Hide" : "Show";
  b.setAttribute("aria-pressed", String(show));
  b.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

/** A confirmation dialog that returns a Promise<boolean>. */
function confirmDialog(title, message, okLabel = "Confirm", danger = false, noLabel = "Keep it") {
  return new Promise((resolve) => {
    const dlg = document.createElement("dialog");
    dlg.className = "gh-dialog";
    dlg.innerHTML = `
      <form method="dialog" class="gh-dialog__form">
        <h2 class="card-title">${esc(title)}</h2>
        <p class="muted">${message}</p>
        <div class="gh-dialog__actions">
          <button value="no" class="btn btn-secondary">${esc(noLabel)}</button>
          <button value="yes" class="btn ${danger ? "btn-danger" : "btn-primary"}">${esc(okLabel)}</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    dlg.addEventListener("close", () => { resolve(dlg.returnValue === "yes"); dlg.remove(); });
    dlg.showModal();
    $('button[value="no"]', dlg).focus();
  });
}

/** Shows a new account's temporary password. The server never returns it again. */
function secretDialog(title, intro, secret) {
  const dlg = document.createElement("dialog");
  dlg.className = "gh-dialog";
  dlg.innerHTML = `
    <form method="dialog" class="gh-dialog__form">
      <h2 class="card-title">${esc(title)}</h2>
      <p class="muted">${esc(intro)}</p>
      <p class="adm-secret" data-secret>${esc(secret)}</p>
      <p class="muted small">This is shown only once. If it gets lost, remove the account and add it again.</p>
      <div class="gh-dialog__actions">
        <button type="button" class="btn btn-secondary" data-copy>Copy</button>
        <button class="btn btn-primary">Done</button>
      </div>
    </form>`;
  document.body.appendChild(dlg);
  $("[data-copy]", dlg).addEventListener("click", async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(secret); b.textContent = "Copied"; }
    catch { getSelection().selectAllChildren($("[data-secret]", dlg)); b.textContent = "Press Ctrl+C"; }
  });
  dlg.addEventListener("close", () => dlg.remove());
  dlg.showModal();
}

/* ═══════════════ STAFF LOGIN ═══════════════ */
const loginForm = $("#staff-login-form");
if (loginForm) {
  const next = (() => {
    const v = new URLSearchParams(location.search).get("next");
    return v && /^admin\.html(#[a-z]+)?$/.test(v) ? v : "admin.html";
  })();
  if (API.isStaff()) location.replace(next);
  const msg = new URLSearchParams(location.search).get("msg");
  if (msg === "expired") flash("Your session has ended. Please log in again.", "error");
  if (msg === "loggedout") flash("You've been logged out.");

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = loginForm;
    const username = f.username.value.trim();
    const password = f.password.value;
    const errors = {};
    if (!username) errors.username = "Enter your username";
    if (!password) errors.password = "Enter your password";
    $$("[data-error-for]", f).forEach((el) => {
      el.textContent = errors[el.dataset.errorFor] || "";
      f[el.dataset.errorFor].setAttribute("aria-invalid", errors[el.dataset.errorFor] ? "true" : "false");
    });
    const alertEl = $(".form-alert", f);
    alertEl.hidden = true;
    if (Object.keys(errors).length) return f[Object.keys(errors)[0]].focus();
    const btn = $('button[type="submit"]', f);
    setBusy(btn, true, "Logging in…");
    try {
      await API.staffLogin(username, password);
      f.dispatchEvent(new CustomEvent("staff-login:success"));
      setTimeout(() => location.replace(next), Number(f.dataset.successDelay) || 0);
    } catch (err) {
      setBusy(btn, false);
      alertEl.hidden = false;
      alertEl.textContent = err.message;
      f.password.value = "";
      f.password.focus();
      f.dispatchEvent(new CustomEvent("staff-login:error"));
    }
  });
  return;
}

/* ═══════════════ ADMIN APP (protected) ═══════════════ */
const view = $("#adm-view");
if (!view) return;

const toLogin = (msg) => location.replace(`staff-login.html?next=${encodeURIComponent(`admin.html${location.hash}`)}${msg ? `&msg=${msg}` : ""}`);
if (!API.isStaff()) return toLogin();
const staff = API.staff() || {};
// Role-based access: only accounts the backend issued a staff token to, with a known staff role.
if (staff.role && !["owner", "staff"].includes(staff.role)) { API.staffLogout(); return toLogin(); }
document.documentElement.classList.remove("adm-locked");
window.addEventListener("gossip:expired", (e) => e.detail.kind === "staff" && toLogin("expired"));

$("[data-staff-name]").textContent = staff.username || "Staff";
$("[data-staff-role]").textContent = staff.role === "owner" ? "Owner" : "Staff";
$("[data-staff-initial]").textContent = (staff.username || "S")[0].toUpperCase();

$("[data-account-label]").textContent = staff.role === "owner" ? "Staff accounts" : "My account";

if (staff.role !== "owner") $$("[data-owner-only]").forEach((el) => el.remove());

/* ── sidebar ── */
const sidebar = $("#adm-sidebar");
const scrim = $(".adm-scrim");
const burger = $("[data-open-nav]");
function setNav(open) {
  sidebar.classList.toggle("is-open", open);
  scrim.hidden = !open;
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setNav(!sidebar.classList.contains("is-open")));
scrim.addEventListener("click", () => setNav(false));
window.addEventListener("keydown", (e) => e.key === "Escape" && sidebar.classList.contains("is-open") && setNav(false));
$("[data-logout]").addEventListener("click", () => {
  API.staffLogout();
  location.replace("staff-login.html?msg=loggedout");
});

/* ── views ── */
const VIEWS = {
  dashboard: { title: "Dashboard", render: dashboardView },
  orders: { title: "Orders", render: ordersView },
  menu: { title: "Menu management", render: menuView },
  ratings: { title: "Customer ratings", render: ratingsView },
  loyalty: { title: "Loyalty rewards", render: loyaltyView },
  messages: { title: "Messages", render: messagesView },
  gallery: { title: "Gallery", render: galleryView },
  ...(staff.role === "owner" ? { cafe: { title: "Cafe info", render: cafeView } } : {}),
  leaderboard: { title: "Game leaderboard", render: leaderboardView },
  account: { title: staff.role === "owner" ? "Staff accounts" : "My account", render: accountView },
};
let current = null;
let timer = 0;
function route() {
  const name = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard";
  clearInterval(timer);
  current = name;
  $$("[data-view-link]").forEach((a) => {
    const on = a.dataset.viewLink === name;
    a.classList.toggle("is-active", on);
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  $("#adm-title").textContent = VIEWS[name].title;
  document.title = `${VIEWS[name].title} · Gossip Hub Staff`;
  setNav(false);
  view.innerHTML = stateBox("Loading…", { spinner: true });
  VIEWS[name].render();
}
window.addEventListener("hashchange", route);
$("[data-refresh]").addEventListener("click", () => VIEWS[current] && VIEWS[current].refresh && VIEWS[current].refresh());
/** Polls while the view is open, the tab is visible and no dialog is open. */
function poll(fn, ms) {
  clearInterval(timer);
  timer = setInterval(() => { if (document.visibilityState === "visible" && !$("dialog[open]")) fn(); }, ms);
}

/** Sidebar badge: number of orders still open (placed + preparing + served). */
async function updateActiveBadge() {
  try {
    const list = await API.staffOrders({ status: "placed,preparing,served", limit: 200 });
    const b = $("[data-active-count]");
    b.hidden = !list.length;
    b.textContent = list.length >= 200 ? "200+" : list.length;
  } catch {}
}

/** Sidebar badge: contact messages nobody has dealt with yet. */
async function updateMessageBadge() {
  try {
    const list = await API.messages({ status: "new", limit: 100 });
    const b = $("[data-message-count]");
    b.hidden = !list.length;
    b.textContent = list.length >= 100 ? "100+" : list.length;
  } catch {}
}

/* ─────────── shared order card ─────────── */
function orderCard(o) {
  const c = o.customer || {};
  const next = NEXT[o.status];
  const n = o.items.reduce((s, i) => s + i.quantity, 0);
  const phone = o.deliveryPhone || c.phone;
  const counterLabel = o.orderType === "delivery" ? "Pay on delivery" : "Counter";
  const where = o.orderType === "dinein"
    ? `<span class="adm-type adm-type--dinein">Dine-in</span><strong>Table ${esc(o.tableNumber)}</strong>`
    : o.orderType === "delivery"
    ? `<span class="adm-type adm-type--delivery">Delivery</span><strong>${esc(o.hostelName)}</strong>`
    : `<span class="adm-type adm-type--preorder">Pickup</span><strong>${esc(fmtDateTime(o.pickupTime))}</strong>`;
  return `
    <article class="adm-order" data-order="${esc(o._id)}">
      <header class="adm-order__head">
        <div>
          <p class="adm-order__id">#${shortId(o._id)} <span class="muted">· ${esc(ago(o.createdAt))}</span></p>
          <p class="adm-order__where">${where}</p>
        </div>
        ${badge(o.status, o.orderType)}
      </header>
      <p class="adm-order__cust">${esc(c.name || "Customer")}${phone ? ` · <a href="tel:+91${esc(phone)}">${esc(phone)}</a>` : ""}</p>
      <ul class="adm-order__items">
        ${o.items.map((i) => `
          <li>
            <span class="adm-qty">${i.quantity}×</span>
            <span>${esc(i.name)}${i.variantLabel && i.variantLabel !== "Regular" ? ` <span class="tag">${esc(i.variantLabel)}</span>` : ""}${i.note ? `<span class="adm-note">“${esc(i.note)}”</span>` : ""}</span>
            <span class="adm-money">${rupee(i.price * i.quantity)}<span class="muted small"> (${rupee(i.price)} ea)</span></span>
          </li>`).join("")}
      </ul>
      ${o.note ? `<p class="order-note"><strong>Note:</strong> ${esc(o.note)}</p>` : ""}
      <div class="adm-order__total"><span class="muted">${n} item${n === 1 ? "" : "s"} · ${o.paymentMethod === "upi" ? "UPI" : counterLabel}</span><strong>${rupee(o.total)}</strong></div>
      ${next || ["placed", "preparing"].includes(o.status) ? `
        <div class="adm-order__actions">
          ${o.status === "served" ? `
            <label class="adm-pay"><span class="sr-only">Payment method</span>
              <select data-pay>
                <option value="counter" ${o.paymentMethod === "counter" ? "selected" : ""}>${o.orderType === "delivery" ? "Paid on delivery" : "Cash / card at counter"}</option>
                <option value="upi" ${o.paymentMethod === "upi" ? "selected" : ""}>UPI</option>
              </select>
            </label>` : ""}
          ${["placed", "preparing"].includes(o.status) ? `<button type="button" class="btn btn-secondary btn-sm" data-status="cancelled">Cancel</button>` : ""}
          ${next ? `<button type="button" class="btn btn-primary btn-sm" data-status="${next.to}">${next.to === "served" && o.orderType === "delivery" ? "Mark delivered" : next.label} →</button>` : ""}
        </div>` : ""}
    </article>`;
}

/** Status buttons on order cards (dashboard + orders view). */
async function onOrderAction(e, after) {
  const b = e.target.closest("[data-status]");
  if (!b) return;
  const card = b.closest("[data-order]");
  const id = card.dataset.order;
  const status = b.dataset.status;
  if (status === "cancelled") {
    const ok = await confirmDialog("Cancel this order?", `Order #${shortId(id)} will be cancelled. This can't be undone.`, "Cancel order", true);
    if (!ok) return;
  }
  const paySel = $("[data-pay]", card);
  $$("button", card).forEach((x) => (x.disabled = true));
  setBusy(b, true, "Updating…");
  try {
    const { order, loyalty } = await API.updateOrderStatus(id, status, status === "paid" && paySel ? paySel.value : undefined);
    let msg = `Order #${shortId(order._id)} → ${statusLabel(order.status, order.orderType)}`;
    if (loyalty) msg += loyalty.stampAdded ? ` · loyalty stamp added${loyalty.rewardEarned ? " — reward earned!" : ` (${loyalty.stamps}/${loyalty.slots})`}` : loyalty.reason ? ` · no stamp: ${loyalty.reason}` : "";
    flash(msg);
  } catch (err) {
    flash(err.message, "error");
  }
  after();
  updateActiveBadge();
}

/* ═══════════════ A. DASHBOARD ═══════════════ */
function dashboardView() {
  let date = todayStr();
  const STATS = [
    { key: "total", label: "Total orders" },
    { key: "placed", label: "Pending (placed)" },
    { key: "preparing", label: "Preparing" },
    { key: "served", label: "Served" },
    { key: "paid", label: "Paid" },
  ];

  let seq = 0;
  async function load() {
    const my = ++seq;
    const params = date ? { date, limit: 200 } : { limit: 200 };
    try {
      // The API has no stats endpoint: count each status from the order list (max 200 per status).
      const statuses = ["placed", "preparing", "served", "paid", "cancelled"];
      const lists = await Promise.all(statuses.map((s) => API.staffOrders({ ...params, status: s })));
      const by = Object.fromEntries(statuses.map((s, i) => [s, lists[i]]));
      const capped = (arr) => arr.length >= 200;
      const count = (arr) => `${arr.length}${capped(arr) ? "+" : ""}`;
      const totalN = lists.reduce((s, l) => s + l.length, 0);
      const revenue = by.paid.reduce((s, o) => s + o.total, 0);
      const active = [...by.placed, ...by.preparing, ...by.served].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      if (current !== "dashboard" || my !== seq) return;
      view.innerHTML = `
        <div class="adm-toolbar">
          <div class="seg seg--sm adm-range" role="radiogroup" aria-label="Period">
            <button type="button" role="radio" aria-checked="${date === todayStr()}" data-range="today">Today</button>
            <button type="button" role="radio" aria-checked="${!date}" data-range="all">All time</button>
          </div>
          <label class="adm-date"><span class="sr-only">Pick a date</span><input type="date" value="${esc(date)}" max="${todayStr()}" data-date /></label>
        </div>
        <div class="adm-stats">
          ${STATS.map((s) => `
            <div class="adm-stat adm-stat--${s.key}">
              <p class="adm-stat__label">${s.label}</p>
              <p class="adm-stat__value">${s.key === "total" ? `${totalN}${lists.some(capped) ? "+" : ""}` : count(by[s.key])}</p>
            </div>`).join("")}
        </div>
        <p class="muted small adm-stats-note">${date ? `Orders placed on ${new Date(`${date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}` : "All orders"} · ${by.cancelled.length} cancelled · paid revenue ${rupee(revenue)}</p>
        <section class="adm-panel" aria-labelledby="queue-h">
          <div class="adm-panel__head">
            <h2 id="queue-h" class="card-title">Kitchen queue</h2>
            <a href="#orders" class="link-btn">All orders →</a>
          </div>
          ${active.length
            ? `<div class="adm-orders-grid">${active.slice(0, 6).map(orderCard).join("")}</div>${active.length > 6 ? `<p class="muted small">+${active.length - 6} more in <a href="#orders" class="link-btn">Orders</a></p>` : ""}`
            : stateBox("No orders waiting. 🎉")}
        </section>`;
    } catch (err) {
      if (err.status === 401 || current !== "dashboard" || my !== seq) return;
      view.innerHTML = stateBox(`Couldn't load the dashboard. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onclick = (e) => {
    if (e.target.closest("[data-retry]")) return load();
    const r = e.target.closest("[data-range]");
    if (r) { date = r.dataset.range === "today" ? todayStr() : ""; return load(); }
    onOrderAction(e, load);
  };
  view.onchange = (e) => {
    if (e.target.matches("[data-date]")) { date = e.target.value; load(); }
  };
  VIEWS.dashboard.refresh = load;
  load();
  poll(load, 30000);
}

/* ═══════════════ C. ORDERS ═══════════════ */
function ordersView() {
  const TABS = [
    { key: "active", label: "Active", status: "placed,preparing,served" },
    { key: "placed", label: "Placed", status: "placed" },
    { key: "preparing", label: "Preparing", status: "preparing" },
    { key: "served", label: "Served", status: "served" },
    { key: "paid", label: "Paid", status: "paid" },
    { key: "cancelled", label: "Cancelled", status: "cancelled" },
    { key: "all", label: "All", status: "" },
  ];
  const f = { tab: "active", type: "", date: todayStr() };
  let seq = 0; // only the newest request may draw the list (filters can change mid-request)

  function shell() {
    view.innerHTML = `
      <div class="adm-toolbar">
        <div class="adm-tabs no-scrollbar" role="tablist" aria-label="Order status">
          ${TABS.map((t) => `<button type="button" role="tab" class="chip ${f.tab === t.key ? "is-on" : ""}" aria-selected="${f.tab === t.key}" data-tab="${t.key}">${t.label}</button>`).join("")}
        </div>
        <div class="adm-filters">
          <label class="adm-select"><span class="sr-only">Order type</span>
            <select data-type>
              <option value="">All types</option>
              <option value="dinein" ${f.type === "dinein" ? "selected" : ""}>Dine-in</option>
              <option value="preorder" ${f.type === "preorder" ? "selected" : ""}>Pre-order / pickup</option>
              <option value="delivery" ${f.type === "delivery" ? "selected" : ""}>Hostel delivery</option>
            </select>
          </label>
          <label class="adm-date"><span class="sr-only">Date placed</span><input type="date" value="${esc(f.date)}" max="${todayStr()}" data-date /></label>
          ${f.date ? `<button type="button" class="link-btn" data-alldates>All dates</button>` : `<button type="button" class="link-btn" data-today>Today</button>`}
        </div>
      </div>
      <div id="adm-order-list">${stateBox("Loading orders…", { spinner: true })}</div>`;
  }

  async function load() {
    const my = ++seq;
    const tab = TABS.find((t) => t.key === f.tab);
    const list = () => (my === seq && current === "orders" ? $("#adm-order-list") : null);
    try {
      const orders = await API.staffOrders({ status: tab.status, orderType: f.type, date: f.date, limit: 200 });
      const listEl = list();
      if (!listEl) return;
      const label = f.date ? `on ${new Date(`${f.date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "";
      listEl.innerHTML = orders.length
        ? `<p class="muted small adm-count">${orders.length}${orders.length >= 200 ? "+" : ""} order${orders.length === 1 ? "" : "s"} ${label} · updated ${fmtTime(new Date())}</p>
           <div class="adm-orders-grid">${orders.map(orderCard).join("")}</div>`
        : stateBox(`No ${tab.key === "all" ? "" : tab.label.toLowerCase() + " "}orders ${label}.`);
    } catch (err) {
      const listEl = list();
      if (err.status !== 401 && listEl) listEl.innerHTML = stateBox(`Couldn't load orders. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onclick = (e) => {
    const t = e.target;
    if (t.closest("[data-retry]")) return load();
    const tb = t.closest("[data-tab]");
    if (tb) { f.tab = tb.dataset.tab; shell(); return load(); }
    if (t.closest("[data-alldates]")) { f.date = ""; shell(); return load(); }
    if (t.closest("[data-today]")) { f.date = todayStr(); shell(); return load(); }
    onOrderAction(e, load);
  };
  view.onchange = (e) => {
    if (e.target.matches("[data-type]")) { f.type = e.target.value; load(); }
    if (e.target.matches("[data-date]")) { f.date = e.target.value; shell(); load(); }
  };
  VIEWS.orders.refresh = load;
  shell();
  load();
  poll(load, 20000);
}

/* ═══════════════ B. MENU MANAGEMENT ═══════════════ */
function menuView() {
  let items = [];
  const f = { q: "", cat: "", avail: "" };

  async function load() {
    try {
      items = await API.getMenu();
      if (current === "menu") render();
    } catch (err) {
      view.innerHTML = stateBox(`Couldn't load the menu. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  const categories = () => [...new Set(items.map((i) => i.category))].sort((a, b) => a.localeCompare(b));
  const filtered = () => items.filter((i) =>
    (!f.cat || i.category === f.cat) &&
    (!f.avail || String(i.available) === f.avail) &&
    (!f.q || `${i.name} ${i.category} ${i.description || ""}`.toLowerCase().includes(f.q)));
  const prices = (i) => i.variants.map((v) => `${i.variants.length > 1 ? `${esc(v.label)} ` : ""}<strong>${rupee(v.price)}</strong>`).join(" · ");
  const foodDot = (t) => `<span class="food-dot food-dot--${t === "nonveg" ? "nonveg" : t === "both" ? "both" : "veg"}" title="${t}"></span>`;

  function rowsHtml() {
    const list = filtered();
    if (!items.length) return stateBox("No menu items yet. Add your first dish.", { action: '<button type="button" class="btn btn-primary" data-add>Add item</button>' });
    if (!list.length) return stateBox("No items match these filters.");
    return `
      <p class="muted small adm-count">${list.length} of ${items.length} items · ${items.filter((i) => !i.available).length} sold out</p>
      <div class="adm-table" role="table" aria-label="Menu items">
        <div class="adm-tr adm-tr--head" role="row">
          <span role="columnheader">Item</span><span role="columnheader">Category</span><span role="columnheader">Price</span><span role="columnheader">Available</span><span role="columnheader"><span class="sr-only">Actions</span></span>
        </div>
        ${list.map((i) => `
          <div class="adm-tr ${i.available ? "" : "is-off"}" role="row" data-id="${esc(i._id)}">
            <span role="cell" class="adm-td-name">${foodDot(i.foodType)}<span><strong>${esc(i.name)}</strong>${i.description ? `<span class="muted small">${esc(i.description)}</span>` : ""}</span></span>
            <span role="cell" class="adm-td-cat">${esc(i.category)}</span>
            <span role="cell" class="adm-td-price">${prices(i)}</span>
            <span role="cell" class="adm-td-avail">
              <button type="button" role="switch" class="switch" aria-checked="${i.available}" aria-label="${esc(i.name)} available" data-toggle><span></span></button>
              <span class="switch-label">${i.available ? "Available" : "Sold out"}</span>
            </span>
            <span role="cell" class="adm-td-act">
              <button type="button" class="btn btn-secondary btn-sm" data-edit>Edit</button>
              <button type="button" class="btn btn-sm btn-ghost-danger" data-delete aria-label="Delete ${esc(i.name)}">Delete</button>
            </span>
          </div>`).join("")}
      </div>`;
  }

  function render() {
    const focused = document.activeElement && document.activeElement.matches("[data-q]");
    view.innerHTML = `
      <div class="adm-toolbar">
        <label class="ord-search adm-search"><span class="sr-only">Search items</span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" placeholder="Search items…" value="${esc(f.q)}" data-q /></label>
        <div class="adm-filters">
          <label class="adm-select"><span class="sr-only">Category</span>
            <select data-cat><option value="">All categories</option>${categories().map((c) => `<option ${c === f.cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
          </label>
          <label class="adm-select"><span class="sr-only">Availability</span>
            <select data-avail>
              <option value="">Any availability</option>
              <option value="true" ${f.avail === "true" ? "selected" : ""}>Available</option>
              <option value="false" ${f.avail === "false" ? "selected" : ""}>Sold out</option>
            </select>
          </label>
          <button type="button" class="btn btn-primary btn-sm" data-add>+ Add item</button>
        </div>
      </div>
      <div data-rows>${rowsHtml()}</div>`;
    if (focused) { const q = $("[data-q]", view); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  const renderRows = () => { const r = $("[data-rows]", view); if (r) r.innerHTML = rowsHtml(); };

  /* add / edit form */
  function itemDialog(item) {
    const isNew = !item;
    const it = item || { name: "", category: f.cat || "", foodType: "veg", description: "", image: "", variants: [{ label: "Regular", price: "" }], available: true };
    const dlg = document.createElement("dialog");
    dlg.className = "gh-dialog gh-dialog--wide";
    const variantRow = (v = { label: "", price: "" }) => `
      <div class="adm-variant">
        <input type="text" aria-label="Option name" placeholder="e.g. Regular, Large, Gravy" maxlength="40" value="${esc(v.label)}" data-v-label />
        <span class="adm-variant__price"><span aria-hidden="true">₹</span><input type="number" aria-label="Price in rupees" min="0" step="1" inputmode="numeric" placeholder="0" value="${esc(v.price)}" data-v-price /></span>
        <button type="button" class="adm-variant__rm" aria-label="Remove option" data-v-rm>×</button>
      </div>`;
    dlg.innerHTML = `
      <form class="gh-dialog__form" novalidate>
        <h2 class="card-title">${isNew ? "Add menu item" : "Edit item"}</h2>
        <div class="field">
          <label for="it-name">Name *</label>
          <input id="it-name" name="name" maxlength="100" value="${esc(it.name)}" required />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="it-cat">Category *</label>
            <input id="it-cat" name="category" list="it-cats" value="${esc(it.category)}" required />
            <datalist id="it-cats">${categories().map((c) => `<option value="${esc(c)}"></option>`).join("")}</datalist>
          </div>
          <div class="field">
            <label for="it-type">Food type</label>
            <select id="it-type" name="foodType">
              <option value="veg" ${it.foodType === "veg" ? "selected" : ""}>Veg</option>
              <option value="nonveg" ${it.foodType === "nonveg" ? "selected" : ""}>Non-veg</option>
              <option value="both" ${it.foodType === "both" ? "selected" : ""}>Both (veg &amp; non-veg options)</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="it-desc">Description</label>
          <textarea id="it-desc" name="description" rows="2" maxlength="300">${esc(it.description || "")}</textarea>
        </div>
        <div class="field">
          <label for="it-img">Image URL</label>
          <input id="it-img" name="image" type="url" placeholder="https://…" value="${esc(it.image || "")}" />
        </div>
        <fieldset class="field">
          <legend>Prices *</legend>
          <div data-variants>${it.variants.map(variantRow).join("")}</div>
          <button type="button" class="link-btn adm-add-variant" data-v-add>+ Add another option (size, veg/non-veg…)</button>
        </fieldset>
        <label class="adm-check"><input type="checkbox" name="available" ${it.available ? "checked" : ""} /> Available to order</label>
        <p class="form-alert" role="alert" hidden></p>
        <div class="gh-dialog__actions">
          <button type="button" class="btn btn-secondary" data-close>Cancel</button>
          <button type="submit" class="btn btn-primary">${isNew ? "Add item" : "Save changes"}</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const form = $("form", dlg);
    const alertEl = $(".form-alert", form);
    const syncRm = () => { const rows = $$(".adm-variant", form); rows.forEach((r) => ($("[data-v-rm]", r).hidden = rows.length === 1)); };
    syncRm();
    form.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) return dlg.close();
      if (e.target.closest("[data-v-add]")) {
        $("[data-variants]", form).insertAdjacentHTML("beforeend", variantRow());
        syncRm();
        $$("[data-v-label]", form).pop().focus();
      }
      const rm = e.target.closest("[data-v-rm]");
      if (rm) { rm.closest(".adm-variant").remove(); syncRm(); }
    });
    dlg.addEventListener("close", () => dlg.remove());
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errs = [];
      const name = form.name.value.trim();
      const category = form.category.value.trim();
      const image = form.image.value.trim();
      if (!name) errs.push("Name is required.");
      if (!category) errs.push("Category is required.");
      if (image && !/^https?:\/\/\S+$/i.test(image)) errs.push("Image must be a full http(s) URL.");
      const variants = $$(".adm-variant", form).map((r) => ({ label: $("[data-v-label]", r).value.trim(), price: $("[data-v-price]", r).value }));
      const labels = new Set();
      variants.forEach((v, i) => {
        if (!v.label) { if (variants.length === 1) v.label = "Regular"; else errs.push(`Option ${i + 1} needs a name.`); }
        if (v.price === "" || !(Number(v.price) >= 0)) errs.push(`Option ${i + 1} needs a valid price.`);
        if (labels.has(v.label.toLowerCase())) errs.push(`Option "${v.label}" is listed twice.`);
        labels.add(v.label.toLowerCase());
      });
      $$("input, textarea", form).forEach((el) => el.removeAttribute("aria-invalid"));
      if (!name) form.name.setAttribute("aria-invalid", "true");
      if (!category) form.category.setAttribute("aria-invalid", "true");
      if (errs.length) { alertEl.hidden = false; alertEl.textContent = errs.join(" "); return; }
      const body = {
        name, category,
        foodType: form.foodType.value,
        description: form.description.value.trim(),
        image,
        variants: variants.map((v) => ({ label: v.label, price: Number(v.price) })),
        available: form.available.checked,
      };
      const btn = $('button[type="submit"]', form);
      setBusy(btn, true, "Saving…");
      try {
        const saved = isNew ? await API.createMenuItem(body) : await API.updateMenuItem(item._id, body);
        items = isNew ? [...items, saved] : items.map((x) => (x._id === saved._id ? saved : x));
        items.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
        dlg.close();
        flash(isNew ? `${saved.name} added to the menu` : `${saved.name} updated`);
        render();
      } catch (err) {
        setBusy(btn, false);
        alertEl.hidden = false;
        alertEl.textContent = err.status === 409 ? "An item with this name already exists in this category." : err.message;
      }
    });
    dlg.showModal();
    form.name.focus();
  }

  view.onclick = async (e) => {
    const t = e.target;
    if (t.closest("[data-retry]")) return load();
    if (t.closest("[data-add]")) return itemDialog(null);
    const row = t.closest("[data-id]");
    if (!row) return;
    const item = items.find((i) => i._id === row.dataset.id);
    if (!item) return;
    if (t.closest("[data-edit]")) return itemDialog(item);
    const sw = t.closest("[data-toggle]");
    if (sw) {
      const want = !item.available;
      sw.disabled = true;
      sw.setAttribute("aria-checked", String(want)); // optimistic
      try {
        const saved = await API.setAvailability(item._id, want);
        items = items.map((x) => (x._id === saved._id ? saved : x));
        flash(`${saved.name} is now ${saved.available ? "available" : "sold out"}`);
      } catch (err) {
        flash(err.message, "error");
      }
      return renderRows();
    }
    if (t.closest("[data-delete]")) {
      const ok = await confirmDialog("Delete item?", `<strong>${esc(item.name)}</strong> will be removed from the menu. Past orders keep their copy. To hide it for a while, mark it sold out instead.`, "Delete", true);
      if (!ok) return;
      try {
        await API.deleteMenuItem(item._id);
        items = items.filter((x) => x._id !== item._id);
        flash(`${item.name} deleted`);
      } catch (err) {
        flash(err.message, "error");
      }
      render();
    }
  };
  let qt = 0;
  view.oninput = (e) => {
    if (e.target.matches("[data-q]")) { clearTimeout(qt); qt = setTimeout(() => { f.q = e.target.value.trim().toLowerCase(); renderRows(); }, 120); }
  };
  view.onchange = (e) => {
    if (e.target.matches("[data-cat]")) { f.cat = e.target.value; renderRows(); }
    if (e.target.matches("[data-avail]")) { f.avail = e.target.value; renderRows(); }
  };
  VIEWS.menu.refresh = load;
  load();
}

/* ═══════════════ D. CUSTOMER RATINGS ═══════════════ */
function ratingsView() {
  const LIMIT = 20;
  let page = 1;
  let seq = 0;
  const ASPECTS = [["foodRating", "Food"], ["musicRating", "Music"], ["interiorRating", "Interior"]];
  const stars = (n) => `<span class="adm-stars" role="img" aria-label="${n} out of 5">${"★".repeat(n)}<span class="adm-stars__off">${"★".repeat(5 - n)}</span></span>`;

  function card(r) {
    return `
      <article class="adm-order">
        <header class="adm-order__head">
          <div>
            <p class="adm-order__id">${esc((r.customer && r.customer.name) || "Customer")}</p>
            <p class="muted small">Order #${shortId(r.order)} · ${esc(fmtDateTime(r.createdAt))}</p>
          </div>
        </header>
        <dl class="adm-scores">${ASPECTS.map(([k, label]) => `<div><dt>${label}</dt><dd>${stars(r[k])}</dd></div>`).join("")}</dl>
        ${r.itemRatings.length ? `<dl class="adm-scores adm-scores--items">${r.itemRatings.map((i) => `<div><dt>${esc(i.menuItem ? i.menuItem.name : "Removed dish")}</dt><dd>${stars(i.rating)}</dd></div>`).join("")}</dl>` : ""}
        ${r.comment ? `<p class="order-note">“${esc(r.comment)}”</p>` : ""}
      </article>`;
  }

  async function load() {
    const my = ++seq;
    try {
      const list = await API.staffRatings({ page, limit: LIMIT });
      if (current !== "ratings" || my !== seq) return;
      const avg = (k) => (list.reduce((s, r) => s + r[k], 0) / list.length).toFixed(1);
      // The API returns no total, so a full page means there may be another one.
      const pager = page > 1 || list.length === LIMIT ? `
        <nav class="adm-pager" aria-label="Rating pages">
          <button type="button" class="btn btn-secondary btn-sm" data-page="-1" ${page === 1 ? "disabled" : ""}>← Newer</button>
          <span class="muted small">Page ${page}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-page="1" ${list.length < LIMIT ? "disabled" : ""}>Older →</button>
        </nav>` : "";
      view.innerHTML = list.length ? `
        <div class="adm-stats adm-stats--ratings">
          ${ASPECTS.map(([k, label]) => `<div class="adm-stat"><p class="adm-stat__label">${label}</p><p class="adm-stat__value">${avg(k)}<span class="adm-stat__of"> / 5</span></p></div>`).join("")}
        </div>
        <p class="muted small adm-stats-note">Average of the ${list.length} rating${list.length === 1 ? "" : "s"} on this page, newest first</p>
        <div class="adm-orders-grid">${list.map(card).join("")}</div>${pager}`
        : stateBox(page > 1 ? "No older ratings." : "No customer ratings yet.") + pager;
    } catch (err) {
      if (err.status === 401 || current !== "ratings" || my !== seq) return;
      view.innerHTML = stateBox(`Couldn't load ratings. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onclick = (e) => {
    if (e.target.closest("[data-retry]")) return load();
    const p = e.target.closest("[data-page]");
    if (!p) return;
    page = Math.max(1, page + Number(p.dataset.page));
    $$("[data-page]", view).forEach((b) => (b.disabled = true));
    load().then(() => window.scrollTo({ top: 0 }));
  };
  view.onchange = view.oninput = null;
  VIEWS.ratings.refresh = load;
  load();
}

/* ═══════════════ LOYALTY REWARDS (look up a customer, redeem at the counter) ═══════════════ */
function loyaltyView() {
  let phone = "";
  let seq = 0; // only the newest request may draw the result
  view.innerHTML = `
    <section class="adm-panel adm-narrow">
      <h2 class="card-title">Find a customer</h2>
      <p class="muted small">Enter the mobile number they use to log in.</p>
      <form class="adm-inline" data-loyalty novalidate>
        <div class="field"><label for="ly-phone">Mobile number</label><input id="ly-phone" name="phone" type="tel" inputmode="tel" maxlength="16" autocomplete="off" placeholder="10 digit number" /></div>
        <button type="submit" class="btn btn-primary">Find</button>
      </form>
    </section>
    <div data-result></div>`;
  const result = $("[data-result]", view);
  const input = $("#ly-phone", view);

  function show(c) {
    const n = c.rewardsAvailable;
    result.innerHTML = `
      <section class="adm-panel adm-narrow">
        <h2 class="card-title">${esc(c.name)}</h2>
        <p class="muted small">${esc(c.phone)}</p>
        <dl class="adm-scores">
          <div><dt>Stamps</dt><dd>${c.stamps} of ${c.slots}</dd></div>
          <div><dt>Rewards available</dt><dd>${n}</dd></div>
        </dl>
        ${n > 0
          ? '<button type="button" class="btn btn-primary" data-redeem>Redeem 1 reward</button>'
          : `<p class="muted">No reward yet. ${c.slots - c.stamps} more stamp${c.slots - c.stamps === 1 ? "" : "s"} to go.</p>`}
      </section>`;
  }

  async function load() {
    if (!phone) return;
    const my = ++seq;
    const stale = () => current !== "loyalty" || my !== seq;
    result.innerHTML = stateBox("Loading…", { spinner: true });
    try {
      const c = await API.customerLoyalty(phone);
      if (!stale()) show(c);
    } catch (err) {
      if (err.status === 401 || stale()) return;
      result.innerHTML = err.status === 404
        ? stateBox("No customer has an account with this number.")
        : stateBox(`Couldn't load this customer. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onsubmit = (e) => {
    e.preventDefault();
    const digits = input.value.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) { flash("Enter a valid 10 digit mobile number", "error"); return input.focus(); }
    phone = digits;
    load();
  };
  view.onclick = async (e) => {
    if (e.target.closest("[data-retry]")) return load();
    const btn = e.target.closest("[data-redeem]");
    if (!btn) return;
    const target = phone;
    const name = $(".card-title", result).textContent;
    const ok = await confirmDialog("Redeem 1 reward?", `Give ${esc(name)} their reward now. This can't be undone.`, "Redeem reward", false, "Not now");
    if (!ok || !btn.isConnected) return;
    setBusy(btn, true, "Redeeming…");
    try {
      const c = await API.redeemReward(target);
      flash(`Reward redeemed for ${c.name}`);
    } catch (err) { flash(err.message, "error"); }
    // Reload either way, so the count shown is always what the server has.
    if (current === "loyalty" && phone === target) load();
  };
  view.onchange = view.oninput = null;
  VIEWS.loyalty.refresh = load;
  input.focus();
}

/* ═══════════════ MESSAGES (contact form inbox) ═══════════════ */
function messagesView() {
  const LIMIT = 20;
  const TABS = [["new", "New"], ["resolved", "Resolved"], ["", "All"]];
  let status = "new";
  let page = 1;
  let seq = 0;

  const card = (m) => `
    <article class="adm-order" data-message="${esc(m._id)}">
      <header class="adm-order__head">
        <div>
          <p class="adm-order__id">${esc(m.name)}</p>
          <p class="adm-order__cust"><a href="tel:+91${esc(m.phone)}">${esc(m.phone)}</a> · ${esc(ago(m.createdAt))}</p>
        </div>
        <span class="tag">${m.status === "new" ? "New" : "Resolved"}</span>
      </header>
      <p class="adm-message">${esc(m.message)}</p>
      <div class="adm-order__actions">
        <button type="button" class="btn ${m.status === "new" ? "btn-primary" : "btn-secondary"} btn-sm" data-set="${m.status === "new" ? "resolved" : "new"}">${m.status === "new" ? "Mark resolved" : "Move back to new"}</button>
      </div>
    </article>`;

  async function load() {
    const my = ++seq;
    const stale = () => current !== "messages" || my !== seq;
    try {
      const list = await API.messages({ status, page, limit: LIMIT });
      if (stale()) return;
      if (!list.length && page > 1) { page--; return load(); } // the last message on this page was just moved
      // The API returns no total, so a full page means there may be another one.
      const pager = page > 1 || list.length === LIMIT ? `
        <nav class="adm-pager" aria-label="Message pages">
          <button type="button" class="btn btn-secondary btn-sm" data-page="-1" ${page === 1 ? "disabled" : ""}>← Newer</button>
          <span class="muted small">Page ${page}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-page="1" ${list.length < LIMIT ? "disabled" : ""}>Older →</button>
        </nav>` : "";
      view.innerHTML = `
        <div class="adm-toolbar">
          <div class="adm-tabs no-scrollbar" role="tablist" aria-label="Message status">
            ${TABS.map(([k, label]) => `<button type="button" role="tab" class="chip ${status === k ? "is-on" : ""}" aria-selected="${status === k}" data-tab="${k}">${label}</button>`).join("")}
          </div>
        </div>
        ${list.length ? `<div class="adm-orders-grid">${list.map(card).join("")}</div>` : stateBox(status === "new" ? "No new messages." : "No messages here yet.")}${pager}`;
    } catch (err) {
      if (err.status === 401 || stale()) return;
      view.innerHTML = stateBox(`Couldn't load messages. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onclick = async (e) => {
    const t = e.target;
    if (t.closest("[data-retry]")) return load();
    const tab = t.closest("[data-tab]");
    if (tab) { status = tab.dataset.tab; page = 1; return load(); }
    const p = t.closest("[data-page]");
    if (p) {
      page = Math.max(1, page + Number(p.dataset.page));
      $$("[data-page]", view).forEach((b) => (b.disabled = true));
      return load().then(() => window.scrollTo({ top: 0 }));
    }
    const set = t.closest("[data-set]");
    if (!set) return;
    setBusy(set, true, "Saving…");
    try {
      await API.setMessageStatus(set.closest("[data-message]").dataset.message, set.dataset.set);
      flash(set.dataset.set === "resolved" ? "Message marked as resolved" : "Message moved back to new");
    } catch (err) { flash(err.message, "error"); }
    if (current === "messages") load();
    updateMessageBadge();
  };
  view.onchange = view.oninput = view.onsubmit = null;
  VIEWS.messages.refresh = load;
  load();
  poll(load, 60000);
}

/* ═══════════════ GALLERY (photos on the public Gallery page) ═══════════════ */
function galleryView() {
  // same limits as the backend
  const MAX_FILES = 10;
  const MAX_MB = 5;
  const TYPES = ["image/jpeg", "image/png", "image/webp"];
  let items = [];
  let seq = 0;
  view.innerHTML = `
    <section class="adm-panel adm-narrow">
      <h2 class="card-title">Add photos</h2>
      <p class="muted small">JPG, PNG or WebP, up to ${MAX_MB} MB each, ${MAX_FILES} at a time.</p>
      <form class="adm-gallery-form" data-upload novalidate>
        <div class="field"><label for="gl-files">Photos</label>
          <div class="upload-box" data-upload-box>
            <svg class="upload-box__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="M12 12v9"/><path d="m8 16 4-4 4 4"/></svg>
            <span class="upload-box__text">
              <strong class="upload-box__title">Choose Photos</strong>
              <span class="upload-box__status" id="gl-status" data-upload-status aria-live="polite">No photos selected</span>
              <span class="upload-box__names" data-upload-names hidden></span>
            </span>
            <input id="gl-files" name="images" type="file" accept="${TYPES.join(",")}" multiple aria-describedby="gl-status" />
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label for="gl-cap">Caption <span class="muted">(optional)</span></label><input id="gl-cap" name="caption" maxlength="100" /></div>
          <div class="field"><label for="gl-cat">Category <span class="muted">(optional)</span></label><input id="gl-cat" name="category" maxlength="40" placeholder="e.g. Interior, Food, Events" /></div>
        </div>
        <p class="form-alert" role="alert" hidden></p>
        <button type="submit" class="btn btn-primary">Upload</button>
      </form>
    </section>
    <div data-result>${stateBox("Loading photos…", { spinner: true })}</div>`;
  const result = $("[data-result]", view);

  /** Shows how many photos are chosen, and their names. */
  function paintChosen() {
    const files = [...$("#gl-files", view).files];
    const names = $("[data-upload-names]", view);
    $("[data-upload-box]", view).classList.toggle("has-files", files.length > 0);
    $("[data-upload-status]", view).textContent = files.length ? `${files.length} photo${files.length === 1 ? "" : "s"} selected` : "No photos selected";
    names.hidden = !files.length;
    names.textContent = files.map((x) => x.name).join(", ");
  }

  const card = (g) => `
    <article class="adm-photo" data-id="${esc(g._id)}">
      <img src="${esc(g.thumbUrl || g.imageUrl)}" alt="${esc(g.caption || "Gallery photo")}" loading="lazy" />
      <div class="field"><label for="cap-${esc(g._id)}">Caption</label><input id="cap-${esc(g._id)}" data-caption maxlength="100" value="${esc(g.caption)}" /></div>
      <div class="field"><label for="cat-${esc(g._id)}">Category</label><input id="cat-${esc(g._id)}" data-category maxlength="40" value="${esc(g.category)}" /></div>
      <div class="adm-order__actions">
        <button type="button" class="btn btn-ghost-danger btn-sm" data-remove>Delete</button>
        <button type="button" class="btn btn-secondary btn-sm" data-save>Save</button>
      </div>
    </article>`;
  function draw() {
    result.innerHTML = items.length
      ? `<p class="muted small adm-count">${items.length} photo${items.length === 1 ? "" : "s"}, newest first</p><div class="adm-photos">${items.map(card).join("")}</div>`
      : stateBox("No uploaded photos yet. The Gallery page is showing the built-in ones.");
  }
  async function load() {
    const my = ++seq;
    const stale = () => current !== "gallery" || my !== seq;
    try {
      const list = await API.gallery({ limit: 200 });
      if (stale()) return;
      items = list;
      draw();
    } catch (err) {
      if (stale()) return;
      result.innerHTML = stateBox(`Couldn't load the photos. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const files = [...f.images.files];
    const alertEl = $(".form-alert", f);
    const fail = (msg) => { alertEl.hidden = false; alertEl.textContent = msg; };
    alertEl.hidden = true;
    if (!files.length) return fail("Choose at least one photo.");
    if (files.length > MAX_FILES) return fail(`Choose up to ${MAX_FILES} photos at a time.`);
    const wrong = files.find((x) => !TYPES.includes(x.type));
    if (wrong) return fail(`${wrong.name} is not a JPG, PNG or WebP photo.`);
    const big = files.find((x) => x.size > MAX_MB * 1024 * 1024);
    if (big) return fail(`${big.name} is larger than ${MAX_MB} MB.`);
    const btn = $('button[type="submit"]', f);
    setBusy(btn, true, "Uploading…");
    try {
      const added = await API.uploadGallery(new FormData(f));
      f.reset();
      if (f.isConnected) paintChosen();
      flash(`${added.length} photo${added.length === 1 ? "" : "s"} added`);
      if (current === "gallery") load();
    } catch (err) { fail(err.message); }
    setBusy(btn, false);
  };
  view.onclick = async (e) => {
    const t = e.target;
    if (t.closest("[data-retry]")) return load();
    const el = t.closest("[data-id]");
    const save = t.closest("[data-save]");
    const remove = t.closest("[data-remove]");
    if (!el || !(save || remove)) return;
    const id = el.dataset.id;
    if (remove && !(await confirmDialog("Delete this photo?", "It will be removed from the website. This can't be undone.", "Delete photo", true))) return;
    setBusy(save || remove, true, save ? "Saving…" : "Deleting…");
    try {
      if (save) {
        const saved = await API.updateGalleryItem(id, { caption: $("[data-caption]", el).value, category: $("[data-category]", el).value });
        items = items.map((x) => (x._id === id ? saved : x));
        flash("Photo saved");
      } else {
        await API.deleteGalleryItem(id);
        items = items.filter((x) => x._id !== id);
        flash("Photo deleted");
      }
    } catch (err) { flash(err.message, "error"); }
    // Touch only this card, so unsaved captions on the others are kept.
    if (!el.isConnected) return;
    if (remove && !items.some((x) => x._id === id)) {
      el.remove();
      if (!items.length) return draw();
      $(".adm-count", result).textContent = `${items.length} photo${items.length === 1 ? "" : "s"}, newest first`;
    } else setBusy(save || remove, false);
  };
  view.onchange = (e) => { if (e.target.id === "gl-files") { $("[data-upload] .form-alert", view).hidden = true; paintChosen(); } };
  view.oninput = null;
  VIEWS.gallery.refresh = load;
  load();
}

/* ═══════════════ CAFE INFO (owner only) ═══════════════ */
function cafeView() {
  let doc = {};
  let seq = 0;
  const field = (id, label, value, attrs = "", hint = "") => `
    <div class="field"><label for="ci-${id}">${label}</label><input id="ci-${id}" name="${id}" value="${esc(value)}" ${attrs} />${hint ? `<p class="muted small">${hint}</p>` : ""}</div>`;

  async function load() {
    const my = ++seq;
    const stale = () => current !== "cafe" || my !== seq;
    view.innerHTML = stateBox("Loading…", { spinner: true });
    try {
      doc = await API.cafe();
    } catch (err) {
      if (stale()) return;
      // Only "nothing saved yet" may open an empty form: saving replaces everything on the server.
      if (err.status !== 404) {
        view.innerHTML = stateBox(`Couldn't load the cafe info. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
        return;
      }
      doc = {};
    }
    if (stale()) return;
    const c = API.cafeDetails(doc); // what the website shows right now
    view.innerHTML = `
      <form class="adm-panel adm-narrow adm-cafe" data-cafe novalidate>
        <h2 class="card-title">Cafe info</h2>
        <p class="muted small">Shown on the Contact and About pages and at the bottom of every page.</p>
        ${field("address", "Address", c.address, 'maxlength="300"')}
        <div class="field-row">
          ${field("phone", "Phone", c.phone, 'type="tel" maxlength="16" placeholder="10 digit mobile number"')}
          ${field("email", 'Email <span class="muted">(optional)</span>', c.email, 'type="email" maxlength="254"')}
        </div>
        <div class="field-row">
          ${field("hours", "Opening hours", c.hours, 'maxlength="160" placeholder="e.g. Mon–Sun, 11 AM – 11 PM"')}
          ${field("instagram", "Instagram", c.instagramHandle, 'maxlength="31" placeholder="@yourcafe" autocapitalize="none" spellcheck="false"')}
        </div>
        ${field("map", "Google Maps embed", c.mapEmbedUrl, "", "In Google Maps: Share → Embed a map → Copy HTML, then paste it here.")}
        ${field("directions", "Directions link", c.mapLink, "", "Opened by the “Get directions” button.")}
        <div class="field"><label for="ci-story">Our story</label><textarea id="ci-story" name="story" rows="8">${esc((doc.story || []).join("\n\n"))}</textarea><p class="muted small">Leave an empty line between paragraphs.</p></div>
        <p class="form-alert" role="alert" hidden></p>
        <button type="submit" class="btn btn-primary">Save</button>
      </form>`;
  }

  view.onclick = (e) => { if (e.target.closest("[data-retry]")) load(); };
  view.onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const v = (name) => f.elements[name].value.trim();
    const alertEl = $(".form-alert", f);
    const fail = (name, msg) => { alertEl.hidden = false; alertEl.textContent = msg; if (name) f.elements[name].focus(); };
    alertEl.hidden = true;

    const phone = v("phone").replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
    if (v("phone") && !/^[6-9]\d{9}$/.test(phone)) return fail("phone", "Enter a valid 10 digit mobile number.");
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) return fail("email", "Enter a valid email address.");
    const insta = v("instagram").replace(/^@/, "");
    if (insta && !/^[\w.]{1,30}$/.test(insta)) return fail("instagram", "Enter only the Instagram username, like @yourcafe.");
    // People paste the whole <iframe> code: take the address out of it.
    const src = v("map").match(/src="([^"]+)"/);
    const map = (src ? src[1] : v("map")).replace(/&amp;/g, "&");
    if (map && !/^https:\/\/(www|maps)\.google\.[a-z.]+\/maps/.test(map)) return fail("map", "Paste the “Embed a map” code from Google Maps.");
    if (v("directions") && !/^https:\/\/\S+$/.test(v("directions"))) return fail("directions", "The directions link must start with https://");
    const story = v("story").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (story.length > 10 || story.some((p) => p.length > 1000)) return fail("story", "The story can have up to 10 paragraphs of 1000 characters each.");

    const btn = $('button[type="submit"]', f);
    setBusy(btn, true, "Saving…");
    try {
      // The server replaces the whole record, so fields without a box here are sent back unchanged.
      doc = await API.updateCafe({
        name: doc.name || "Gossip Hub",
        tagline: doc.tagline || "Good Food. Great Vibes. Better Conversations.",
        headline: doc.headline || "MORE THAN JUST FOOD. IT'S A WHOLE VIBE.",
        story,
        openingHours: v("hours"),
        address: v("address"),
        contact: { phone, email: v("email"), mapEmbedUrl: map, mapLink: v("directions") },
        social: {
          instagramHandle: insta ? `@${insta}` : null,
          instagramUrl: insta ? `https://www.instagram.com/${insta}/` : null,
          facebookUrl: (doc.social || {}).facebookUrl,
        },
      });
      flash("Cafe info saved");
    } catch (err) { fail(null, err.message); }
    setBusy(btn, false);
  };
  view.onchange = view.oninput = null;
  VIEWS.cafe.refresh = load;
  load();
}

/* ═══════════════ E. GAME LEADERBOARD (moderation) ═══════════════ */
function leaderboardView() {
  let rows = [];
  let seq = 0;
  async function load() {
    const my = ++seq;
    try {
      const list = await API.gameScores({ limit: 50 });
      if (current !== "leaderboard" || my !== seq) return;
      rows = list;
      view.innerHTML = rows.length ? `
        <p class="muted small adm-count">Top ${rows.length} score${rows.length === 1 ? "" : "s"}. The website shows the first 10, without names or numbers.</p>
        <ul class="adm-list">${rows.map((r, i) => `
          <li class="adm-list__row" data-id="${esc(r.id)}">
            <span class="adm-list__main"><strong>${i + 1}. ${esc(r.nickname)}</strong><span class="muted small">${r.bestScore} bean${r.bestScore === 1 ? "" : "s"} · ${r.customer ? `${esc(r.customer.name)}, ${esc(r.customer.phone)}` : "Deleted customer"}</span></span>
            <span class="adm-list__actions">
              <button type="button" class="btn btn-secondary btn-sm" data-nick>Reset nickname</button>
              <button type="button" class="btn btn-ghost-danger btn-sm" data-remove>Remove score</button>
            </span>
          </li>`).join("")}</ul>` : stateBox("No game scores yet.");
    } catch (err) {
      if (err.status === 401 || current !== "leaderboard" || my !== seq) return;
      view.innerHTML = stateBox(`Couldn't load the scores. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }
  view.onclick = async (e) => {
    if (e.target.closest("[data-retry]")) return load();
    const li = e.target.closest("[data-id]");
    const nick = e.target.closest("[data-nick]");
    const remove = e.target.closest("[data-remove]");
    if (!li || !(nick || remove)) return;
    const r = rows.find((x) => x.id === li.dataset.id);
    const ok = nick
      ? await confirmDialog("Reset this nickname?", `“${esc(r.nickname)}” will become “Bean Catcher”. The score stays.`, "Reset nickname")
      : await confirmDialog("Remove this score?", `“${esc(r.nickname)}” with ${r.bestScore} beans will be removed. This can't be undone.`, "Remove score", true);
    if (!ok) return;
    try {
      if (nick) await API.resetNickname(r.id); else await API.deleteGameScore(r.id);
      flash(nick ? "Nickname reset" : "Score removed");
    } catch (err) { flash(err.message, "error"); }
    if (current === "leaderboard") load();
  };
  view.onchange = view.oninput = view.onsubmit = null;
  VIEWS.leaderboard.refresh = load;
  load();
}

/* ═══════════════ F. STAFF ACCOUNTS / MY ACCOUNT ═══════════════ */
function accountView() {
  const isOwner = staff.role === "owner";
  let list = [];
  const temporary = () => (API.staff() || {}).passwordIsTemporary;
  view.innerHTML = `
    ${isOwner ? `
    <section class="adm-panel adm-narrow">
      <h2 class="card-title">Staff</h2>
      <p class="muted small">Staff can manage orders, the menu, ratings, loyalty rewards and the leaderboard. Only owners can manage staff and the cafe info.</p>
      <div data-staff-list>${stateBox("Loading…", { spinner: true })}</div>
      <form class="adm-inline" data-add-staff novalidate>
        <div class="field"><label for="ns-user">New staff username</label><input id="ns-user" name="username" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="e.g. riya" /></div>
        <button type="submit" class="btn btn-primary">Add staff</button>
      </form>
    </section>` : ""}
    <section class="adm-panel adm-narrow">
      <h2 class="card-title">Change my password</h2>
      <p class="form-notice" data-temp ${temporary() ? "" : "hidden"}>You're using a temporary password. Please choose your own.</p>
      <form class="adm-pass" data-pass novalidate>
        <input type="text" name="username" autocomplete="username" value="${esc(staff.username)}" hidden />
        <div class="field"><label for="pw-cur">Current password</label><input id="pw-cur" name="cur" type="password" autocomplete="current-password" /></div>
        <div class="field"><label for="pw-new">New password</label><input id="pw-new" name="pw" type="password" autocomplete="new-password" placeholder="At least 8 characters" /></div>
        <div class="field"><label for="pw-new2">New password again</label><input id="pw-new2" name="pw2" type="password" autocomplete="new-password" /></div>
        <p class="form-alert" role="alert" hidden></p>
        <button type="submit" class="btn btn-primary">Change password</button>
      </form>
    </section>`;

  async function load() {
    if (!isOwner) return;
    try {
      const l = await API.listStaff();
      const el = $("[data-staff-list]", view);
      if (!el) return;
      list = l;
      el.innerHTML = `<ul class="adm-list">${list.map((s) => `
        <li class="adm-list__row" data-id="${esc(s.id)}">
          <span class="adm-list__main"><strong>${esc(s.username)}</strong><span class="muted small">${s.role === "owner" ? "Owner" : "Staff"}${s.passwordIsTemporary ? " · temporary password not changed yet" : ""}</span></span>
          ${s.role === "staff" ? `<span class="adm-list__actions"><button type="button" class="btn btn-ghost-danger btn-sm" data-remove>Remove</button></span>` : ""}
        </li>`).join("")}</ul>`;
    } catch (err) {
      const el = $("[data-staff-list]", view);
      if (err.status !== 401 && el) el.innerHTML = stateBox(`Couldn't load staff. ${esc(err.message)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
    }
  }

  view.onclick = async (e) => {
    if (e.target.closest("[data-retry]")) return load();
    const li = e.target.closest("[data-id]");
    if (!li || !e.target.closest("[data-remove]")) return;
    const s = list.find((x) => x.id === li.dataset.id);
    const ok = await confirmDialog("Remove this account?", `${esc(s.username)} will lose access straight away.`, "Remove", true);
    if (!ok) return;
    try {
      await API.deleteStaff(s.id);
      flash(`${s.username} removed`);
    } catch (err) { flash(err.message, "error"); }
    load();
  };

  view.onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = $('button[type="submit"]', f);
    if (f.matches("[data-add-staff]")) {
      const username = f.username.value.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) { flash("Username must be 3 to 30 letters, numbers, dots, dashes or underscores", "error"); return f.username.focus(); }
      setBusy(btn, true, "Adding…");
      try {
        const r = await API.createStaff(username);
        f.reset();
        secretDialog(`${r.staff.username} added`, "Give them this username and temporary password. They log in on the same page as you.", r.temporaryPassword);
        load();
      } catch (err) { flash(err.message, "error"); }
      return setBusy(btn, false);
    }
    const alertEl = $(".form-alert", f);
    const fail = (name, msg) => { alertEl.hidden = false; alertEl.textContent = msg; f[name].focus(); };
    if (!f.cur.value) return fail("cur", "Enter your current password.");
    if (f.pw.value.length < 8) return fail("pw", "The new password must be at least 8 characters.");
    if (f.pw.value !== f.pw2.value) return fail("pw2", "The new passwords don't match.");
    alertEl.hidden = true;
    setBusy(btn, true, "Saving…");
    try {
      await API.changeStaffPassword(f.cur.value, f.pw.value);
      f.reset();
      const note = $("[data-temp]", view);
      if (note) note.hidden = true;
      flash("Password changed. Your other sessions were logged out.");
      load();
    } catch (err) { fail("cur", err.message); }
    setBusy(btn, false);
  };
  view.onchange = view.oninput = null;
  VIEWS.account.refresh = load;
  load();
}

route();
if (staff.passwordIsTemporary) flash("You're using a temporary password. Please change it in the account page.");
updateActiveBadge();
updateMessageBadge();
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  updateActiveBadge();
  updateMessageBadge();
}, 60000);
})();
