
(() => {
"use strict";

const API = window.GossipAPI;
const Cart = window.GossipCart;
const page = document.body.dataset.page;
if (!API || !["login", "account", "order"].includes(page)) return;

/* ─────────── helpers ─────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const shortId = (id) => String(id).slice(-6).toUpperCase();
const MAX_TABLES = 50; // matches the backend default (TABLE_COUNT); the server has the final say
const PREORDER_MIN_MINUTES = 15;
const PREORDER_MAX_DAYS = 2;
const MAX_HOSTEL_NAME = 100;
const MAX_LINES = 30; // different lines per order
const MAX_QTY = 20; // per line

const STATUS = {
  placed: { label: "Placed", tone: "placed" },
  preparing: { label: "Preparing", tone: "preparing" },
  served: { label: "Served", tone: "served" },
  paid: { label: "Paid", tone: "paid" },
  cancelled: { label: "Cancelled", tone: "cancelled" },
};
const FLOW = ["placed", "preparing", "served", "paid"];
/** Delivery orders share the "served" status, but customers know it as "Delivered". */
const statusLabel = (s, type) => (s === "served" && type === "delivery" ? "Delivered" : (STATUS[s] || {}).label || s);
const statusBadge = (s, type) => `<span class="status-badge status-${esc((STATUS[s] || {}).tone || s)}">${esc(statusLabel(s, type))}</span>`;
const payLabel = (o) => (o.paymentMethod === "upi" ? "UPI" : o.orderType === "delivery" ? "Pay on delivery" : "Pay at the counter");

const fmtDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const pad = (n) => String(n).padStart(2, "0");
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "98765 43210", "+91 98765-43210", "098765…" → "9876543210" (same rules as the backend). */
function normalizePhone(v) {
  let p = String(v || "").replace(/[\s\-()]/g, "");
  if (p.startsWith("+91")) p = p.slice(3);
  else if (p.length === 12 && p.startsWith("91")) p = p.slice(2);
  else if (p.length === 11 && p.startsWith("0")) p = p.slice(1);
  return p;
}
const validPhone = (p) => /^[6-9]\d{9}$/.test(p);
const fmtPhone = (p) => (p && p.length === 10 ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : p || "");

/** Only same-site relative paths are allowed as redirect targets. */
function safeNext(v) {
  if (!v || /^[a-z]+:|^\/\/|\\/i.test(v)) return null;
  return /^[\w\-./]+\.html(#[\w-]*)?(\?[\w=&%-]*)?$/.test(v) ? v : null;
}
const here = () => `${location.pathname.split("/").pop() || "index.html"}${location.search}${location.hash}`;
const toLogin = (msg) => location.replace(`login.html?next=${encodeURIComponent(here())}${msg ? `&msg=${msg}` : ""}`);

/** Small status messages (success / error) in the site's toast area. */
function flash(msg, type = "ok") {
  const root = $("#toast-root");
  if (!root) return alert(msg);
  const el = document.createElement("div");
  el.className = `gh-flash gh-flash--${type}`;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.classList.add("is-out"), type === "error" ? 5200 : 3200);
  setTimeout(() => el.remove(), type === "error" ? 5600 : 3600);
}

function setBusy(btn, busy, text) {
  if (!btn) return;
  if (busy) {
    btn.dataset.label = btn.innerHTML;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.innerHTML = `<span class="spinner spinner--sm" aria-hidden="true"></span>${esc(text || "Please wait…")}`;
  } else {
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
    if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
  }
}

const stateBox = (msg, { spinner = false, action = "", tone = "" } = {}) =>
  `<div class="state-box ${tone ? `state-box--${tone}` : ""}">${spinner ? '<span class="spinner" aria-hidden="true"></span>' : ""}<p>${msg}</p>${action}</div>`;

/** Show / hide PIN buttons. */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-pin-toggle]");
  if (!b) return;
  const input = document.getElementById(b.getAttribute("aria-controls"));
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  b.textContent = show ? "Hide" : "Show";
  b.setAttribute("aria-pressed", String(show));
  b.setAttribute("aria-label", show ? "Hide PIN" : "Show PIN");
});
/* PIN and phone fields only take digits. */
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.matches('input[name="pin"], input[name="pin2"], input[name="currentPin"]')) t.value = t.value.replace(/\D/g, "").slice(0, 6);
  if (t.matches('input[type="tel"]')) t.value = t.value.replace(/[^\d]/g, "").slice(0, 10);
});

/* ═══════════════ LOGIN / REGISTER ═══════════════ */
function loginPage() {
  const params = new URLSearchParams(location.search);
  const next = safeNext(params.get("next")) || "account.html";

  // Already logged in: nothing to do here.
  if (API.isCustomer()) return location.replace(next);

  const forms = { login: $("#login-form"), register: $("#register-form") };
  function showTab(which, focus = true) {
    for (const [k, f] of Object.entries(forms)) {
      f.hidden = k !== which;
      const tab = $(`#tab-${k}`);
      tab.setAttribute("aria-selected", String(k === which));
      tab.tabIndex = k === which ? 0 : -1;
    }
    if (focus) $("input", forms[which]).focus();
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-auth-tab]");
    if (t) showTab(t.dataset.authTab);
  });
  $(".auth-tabs").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") showTab(forms.login.hidden ? "login" : "register");
  });
  if (params.get("tab") === "register") showTab("register", false);

  const notices = {
    expired: "Your session has ended. Please log in again.",
    loggedout: "You've been logged out. See you soon!",
    order: "Log in or create an account to place your order. Your cart is saved.",
  };
  const notice = notices[params.get("msg")] || (params.get("next") && params.get("next").startsWith("order") ? notices.order : "");
  if (notice) {
    const p = document.createElement("p");
    p.className = "form-notice";
    p.textContent = notice;
    $("#auth-root").prepend(p);
  }

  function showErrors(form, errors, alertMsg) {
    $$("[data-error-for]", form).forEach((el) => {
      const msg = errors[el.dataset.errorFor] || "";
      el.textContent = msg;
      const input = $(`[name="${el.dataset.errorFor}"]`, form);
      if (input) {
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (msg) input.setAttribute("aria-describedby", (el.id = `${input.id}-err`));
        else input.removeAttribute("aria-describedby");
      }
    });
    const alertEl = $(".form-alert", form);
    alertEl.hidden = !alertMsg;
    alertEl.textContent = alertMsg || "";
    const first = Object.keys(errors)[0];
    if (first) $(`[name="${first}"]`, form).focus();
  }

  forms.login.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = forms.login;
    const phone = normalizePhone(f.phone.value);
    const pin = f.pin.value;
    const errors = {};
    if (!validPhone(phone)) errors.phone = "Enter a valid 10 digit mobile number";
    if (!/^\d{4,6}$/.test(pin)) errors.pin = "PIN must be 4 to 6 digits";
    showErrors(f, errors);
    if (Object.keys(errors).length) return;
    const btn = $('button[type="submit"]', f);
    setBusy(btn, true, "Logging in…");
    try {
      const { customer } = await API.login(phone, pin);
      flash(`Welcome back, ${customer.name.split(" ")[0]}!`);
      location.replace(next);
    } catch (err) {
      setBusy(btn, false);
      showErrors(f, {}, err.message);
      f.pin.value = "";
    }
  });

  forms.register.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = forms.register;
    const name = f.name.value.trim();
    const phone = normalizePhone(f.phone.value);
    const pin = f.pin.value;
    const errors = {};
    if (name.length < 2 || name.length > 60) errors.name = "Enter your name (2 to 60 characters)";
    if (!validPhone(phone)) errors.phone = "Enter a valid 10 digit mobile number";
    if (!/^\d{4,6}$/.test(pin)) errors.pin = "PIN must be 4 to 6 digits";
    else if (/^(\d)\1+$/.test(pin)) errors.pin = "Pick a PIN that isn't one digit repeated";
    if (!errors.pin && f.pin2.value !== pin) errors.pin2 = "PINs don't match";
    showErrors(f, errors);
    if (Object.keys(errors).length) return;
    const btn = $('button[type="submit"]', f);
    setBusy(btn, true, "Creating account…");
    try {
      const { customer } = await API.register(name, phone, pin);
      flash(`Welcome to Gossip Hub, ${customer.name.split(" ")[0]}!`);
      location.replace(next);
    } catch (err) {
      setBusy(btn, false);
      if (err.status === 409) {
        showErrors(f, {}, err.message);
        forms.login.phone.value = phone;
      } else showErrors(f, {}, err.message);
    }
  });
}

/* ═══════════════ ACCOUNT (protected) ═══════════════ */
function accountPage() {
  if (!API.isCustomer()) return toLogin();
  window.addEventListener("gossip:expired", (e) => e.detail.kind === "customer" && toLogin("expired"));

  const root = $("#account-root");
  let me = API.customer();
  let loyalty = null;
  let orders = [];
  let favourites = [];
  let ratedOrders = new Set();
  let tab = "current";
  let loadError = null;
  const open = new Set(); // order ids whose details are expanded

  const isRated = (o) => o.rated || ratedOrders.has(o._id);
  const isCurrent = (o) => ["placed", "preparing", "served"].includes(o.status);

  async function load(first = false) {
    try {
      const [c, l, o, f] = await Promise.all([API.me(), API.myLoyalty(), API.myOrders(), API.myFavourites()]);
      me = c; loyalty = l; orders = o; favourites = f || []; loadError = null;
      if (first && !orders.some(isCurrent) && orders.length) tab = "previous";
    } catch (err) {
      if (err.status === 401) return;
      loadError = err.message;
    }
    render();
  }

  function profileHtml() {
    const initial = esc((me && me.name ? me.name.trim()[0] : "?").toUpperCase());
    return `
      <article class="card acc-profile">
        <div class="acc-profile__head">
          <span class="acc-avatar" aria-hidden="true">${initial}</span>
          <div>
            <h2 class="acc-name">${esc(me ? me.name : "")}</h2>
            <p class="muted">${esc(fmtPhone(me && me.phone))}</p>
          </div>
        </div>
        <dl class="acc-dl">
          <div><dt>Mobile</dt><dd>${esc(fmtPhone(me && me.phone))}</dd></div>
          <div><dt>Member since</dt><dd>${me && me.createdAt ? esc(fmtDate(me.createdAt)) : "—"}</dd></div>
          <div><dt>Orders</dt><dd>${orders.length}</dd></div>
        </dl>
        <div class="acc-actions">
          <a href="favourites.html" class="btn btn-secondary">♥ Favourites</a>
          <a href="order.html" class="btn btn-primary">Order now</a>
          <button type="button" class="btn btn-secondary" data-change-pin>Change PIN</button>
          <button type="button" class="btn btn-secondary" data-logout>Log out</button>
        </div>
      </article>`;
  }

  function loyaltyHtml() {
    if (!loyalty) return "";
    const slots = loyalty.slots || 6;
    return `
      <article class="card acc-loyalty">
        <h2 class="card-title">Loyalty pass</h2>
        <p class="muted">A little thank-you for coming back. Earn one stamp for each eligible paid order (max one a day).</p>
        <ol class="stamps" aria-label="${loyalty.stamps} of ${slots} stamps">
          ${Array.from({ length: slots }, (_, i) => `<li class="stamp ${i < loyalty.stamps ? "is-on" : ""}" aria-hidden="true">${i < loyalty.stamps ? "★" : i + 1}</li>`).join("")}
        </ol>
        <div class="loyalty-progress"><span>${loyalty.stamps} of ${slots} stamps collected</span><span>${Math.round((loyalty.stamps / slots) * 100)}%</span></div>
        <div class="loyalty-track"><span style="width:${Math.min(100, (loyalty.stamps / slots) * 100)}%"></span></div>
        <p class="acc-reward">${loyalty.rewardsAvailable > 0
          ? `<strong>${loyalty.rewardsAvailable} reward${loyalty.rewardsAvailable > 1 ? "s" : ""} unlocked!</strong> Show your registered phone number at the counter to redeem.`
          : `${slots - loyalty.stamps} more stamp${slots - loyalty.stamps === 1 ? "" : "s"} until your next reward.`}</p>
      </article>`;
  }

  function trackerHtml(o) {
    if (o.status === "cancelled") return `<p class="tracker-cancelled">This order was cancelled.</p>`;
    const at = FLOW.indexOf(o.status);
    return `<ol class="tracker" aria-label="Order progress">${FLOW.map((s, i) =>
      `<li class="${i < at ? "is-done" : i === at ? "is-now" : ""}"${i === at ? ' aria-current="step"' : ""}><span class="tracker__dot" aria-hidden="true"></span>${esc(statusLabel(s, o.orderType))}</li>`).join("")}</ol>`;
  }

  function orderHtml(o) {
    const n = o.items.reduce((s, i) => s + i.quantity, 0);
    const where = o.orderType === "dinein" ? `Dine-in · Table ${o.tableNumber}`
      : o.orderType === "delivery" ? `Delivery · ${o.hostelName}`
      : `Pickup · ${fmtDateTime(o.pickupTime)}`;
    return `
      <li>
        <details class="order-card" data-order="${esc(o._id)}" ${open.has(o._id) ? "open" : ""}>
          <summary>
            <span class="order-card__main">
              <span class="order-card__id">#${shortId(o._id)}</span>
              <span class="order-card__where">${esc(where)}</span>
              <span class="muted order-card__meta">${esc(fmtDateTime(o.createdAt))} · ${n} item${n === 1 ? "" : "s"}</span>
            </span>
            <span class="order-card__side">${statusBadge(o.status, o.orderType)}<span class="price order-card__total">${rupee(o.total)}</span></span>
          </summary>
          <div class="order-card__body">
            ${trackerHtml(o)}
            <ul class="order-items">
              ${o.items.map((i) => `
                <li>
                  <span class="order-items__qty">${i.quantity}×</span>
                  <span class="order-items__name">${esc(i.name)}${i.variantLabel && i.variantLabel !== "Regular" ? ` <span class="tag">${esc(i.variantLabel)}</span>` : ""}${i.note ? `<span class="order-items__note">“${esc(i.note)}”</span>` : ""}</span>
                  <span class="price">${rupee(i.price * i.quantity)}</span>
                </li>`).join("")}
            </ul>
            ${o.note ? `<p class="order-note"><strong>Note:</strong> ${esc(o.note)}</p>` : ""}
            <div class="order-card__foot">
              <span class="muted">Payment: ${payLabel(o)}</span>
              <span class="order-card__sum">Total <span class="price">${rupee(o.total)}</span></span>
            </div>
            <div class="order-card__actions">
              ${o.status === "paid" ? `<button type="button" class="btn btn-secondary btn-sm" data-rate="${esc(o._id)}" ${isRated(o) ? "disabled" : ""}>${isRated(o) ? "Rating submitted" : "Rate this visit"}</button>` : ""}
              ${o.status === "placed" ? `<button type="button" class="btn btn-secondary btn-sm" data-cancel="${esc(o._id)}">Cancel order</button>
              <button type="button" class="btn btn-secondary btn-sm" data-edit="${esc(o._id)}">Edit order</button>` : ""}
              <button type="button" class="btn btn-primary btn-sm" data-reorder="${esc(o._id)}">Reorder</button>
            </div>
            ${o.status === "preparing" ? `<p class="muted small">The kitchen has started this order, so it can no longer be changed or cancelled.</p>` : ""}
          </div>
        </details>
      </li>`;
  }

  function ordersHtml() {
    const current = orders.filter(isCurrent);
    const previous = orders.filter((o) => !isCurrent(o));
    const list = tab === "current" ? current : previous;
    return `
      <section class="card acc-orders" aria-labelledby="orders-h">
        <div class="acc-orders__head">
          <h2 id="orders-h" class="card-title">My orders</h2>
          <button type="button" class="link-btn" data-refresh>Refresh</button>
        </div>
        <div class="seg" role="tablist" aria-label="Orders">
          <button type="button" role="tab" aria-selected="${tab === "current"}" data-tab="current">Current <span class="seg__n">${current.length}</span></button>
          <button type="button" role="tab" aria-selected="${tab === "previous"}" data-tab="previous">Previous <span class="seg__n">${previous.length}</span></button>
        </div>
        ${list.length
          ? `<ul class="order-list">${list.map(orderHtml).join("")}</ul>`
          : stateBox(tab === "current" ? "No orders in progress right now." : "No previous orders yet.", { action: '<a href="order.html" class="btn btn-primary">Start an order</a>' })}
      </section>`;
  }

  function render() {
    root.removeAttribute("aria-busy");
    if (loadError && !orders.length) {
      root.innerHTML = stateBox(esc(loadError), { tone: "error", action: '<button type="button" class="btn btn-primary" data-retry>Try again</button>' });
      return;
    }
    root.innerHTML = `<div class="acc-side">${profileHtml()}${loyaltyHtml()}</div>${ordersHtml()}`;
    if (loadError) flash(loadError, "error");
  }

  function ratingDialog(o) {
    if (isRated(o)) return;
    const dlg = document.createElement("dialog"); dlg.className = "gh-dialog gh-rating-dialog";
    const stars = (name, label) => `<fieldset class="rating-field"><legend>${label}</legend><div class="rating-stars" role="radiogroup" aria-label="${label}">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="${name}" value="${n}" ${n===5?"checked":""}><span aria-hidden="true">★</span><em class="sr-only">${n} stars</em></label>`).join("")}</div></fieldset>`;
    dlg.innerHTML = `<form class="gh-dialog__form" novalidate><p class="eyebrow">A little feedback goes a long way</p><h2 class="card-title">How was your visit?</h2><p class="muted">Order #${shortId(o._id)}</p>${stars("foodRating","Food")}${stars("musicRating","Music")}${stars("interiorRating","Interior & ambience")}<fieldset class="rating-field"><legend>Rate your dishes <span class="muted">(optional)</span></legend>${o.items.map((i,idx)=>`<div class="item-rating"><span>${esc(i.name)}</span><select name="item-${idx}" data-menu-id="${esc(i.menuItem || i.menuItemId || "")}"><option value="">Skip</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n} ★</option>`).join("")}</select></div>`).join("")}</fieldset><label class="rating-field">Anything you'd like us to know? <textarea name="comment" rows="3" maxlength="500" placeholder="Tell us what made it special…"></textarea></label><p class="form-alert" role="alert" hidden></p><div class="gh-dialog__actions"><button type="button" class="btn btn-secondary" data-close>Maybe later</button><button type="submit" class="btn btn-primary">Send my rating</button></div></form>`;
    document.body.appendChild(dlg); const form = $("form",dlg); $("[data-close]",form).onclick=()=>dlg.close(); dlg.addEventListener("close",()=>dlg.remove());
    form.addEventListener("submit",async e=>{e.preventDefault(); const btn=$('button[type="submit"]',form), alertEl=$(".form-alert",form); const itemRatings=[...form.querySelectorAll("select[data-menu-id]")].filter(x=>x.value && x.dataset.menuId).map(x=>({menuItemId:x.dataset.menuId,rating:Number(x.value)})); setBusy(btn,true,"Sending…"); try { await API.submitRating({orderId:o._id,foodRating:Number(form.foodRating.value),musicRating:Number(form.musicRating.value),interiorRating:Number(form.interiorRating.value),comment:form.comment.value.trim(),itemRatings}); ratedOrders.add(o._id); dlg.close(); flash("Thank you! Your feedback means a lot. ❤️"); render(); } catch(err) { if (err.status === 409) { ratedOrders.add(o._id); dlg.close(); flash(err.message); return render(); } setBusy(btn,false); alertEl.hidden=false; alertEl.textContent=err.message; }});
    dlg.showModal();
  }

  /* reorder dialog: the past order's details come pre-filled, so it is one tap to confirm */
  function reorderDialog(o) {
    const dlg = document.createElement("dialog");
    dlg.className = "gh-dialog";
    const pick = defaultPickup();
    dlg.innerHTML = `
      <form method="dialog" class="gh-dialog__form" novalidate>
        <h2 class="card-title">Reorder #${shortId(o._id)}</h2>
        <p class="muted">${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(", ")}</p>
        <p class="muted small">Today's prices apply. Sold-out items are skipped.</p>
        <div class="seg" role="radiogroup" aria-label="Order type">
          <label><input type="radio" name="type" value="dinein" ${o.orderType === "dinein" ? "checked" : ""} /> Dine-in</label>
          <label><input type="radio" name="type" value="preorder" ${o.orderType === "preorder" ? "checked" : ""} /> Pickup</label>
          <label><input type="radio" name="type" value="delivery" ${o.orderType === "delivery" ? "checked" : ""} /> Delivery</label>
        </div>
        <div class="field" data-for="dinein">
          <label for="ro-table">Table number</label>
          <input id="ro-table" name="table" type="number" inputmode="numeric" min="1" max="${MAX_TABLES}" value="${o.tableNumber || ""}" placeholder="1–${MAX_TABLES}" />
        </div>
        <div class="field-row" data-for="preorder">
          <div class="field"><label for="ro-date">Pickup date</label><input id="ro-date" name="date" type="date" min="${pick.min}" max="${pick.max}" value="${pick.date}" /></div>
          <div class="field"><label for="ro-time">Time</label><input id="ro-time" name="time" type="time" value="${pick.time}" /></div>
        </div>
        <div class="field" data-for="delivery">
          <label for="ro-hostel">Hostel name</label>
          <input id="ro-hostel" name="hostel" type="text" maxlength="${MAX_HOSTEL_NAME}" value="${esc(o.hostelName || "")}" placeholder="e.g. Block A" />
          <p class="muted small">We'll call ${esc(fmtPhone(me && me.phone))} when we arrive.</p>
        </div>
        <p class="form-alert" role="alert" hidden></p>
        <div class="gh-dialog__actions">
          <button type="button" class="btn btn-secondary" data-close>Close</button>
          <button type="submit" class="btn btn-primary">Place reorder</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const f = $("form", dlg);
    const sync = () => {
      const t = f.type.value;
      $$("[data-for]", f).forEach((el) => (el.hidden = el.dataset.for !== t));
    };
    sync();
    f.addEventListener("change", sync);
    $("[data-close]", f).addEventListener("click", () => dlg.close());
    dlg.addEventListener("close", () => dlg.remove());
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertEl = $(".form-alert", f);
      const details = orderDetails(f.type.value, { table: f.table.value, date: f.date.value, time: f.time.value, hostel: f.hostel.value });
      if (details.error) { alertEl.hidden = false; alertEl.textContent = details.error; return; }
      const btn = $('button[type="submit"]', f);
      setBusy(btn, true, "Placing…");
      try {
        const { order, skipped } = await API.reorder(o._id, details.body);
        dlg.close();
        flash(`Order #${shortId(order._id)} placed!${skipped.length ? ` Skipped (unavailable): ${skipped.join(", ")}` : ""}`);
        tab = "current";
        open.clear();
        open.add(order._id);
        load();
      } catch (err) {
        setBusy(btn, false);
        alertEl.hidden = false;
        alertEl.textContent = err.message;
      }
    });
    dlg.showModal();
  }

  function pinDialog() {
    const dlg = document.createElement("dialog");
    dlg.className = "gh-dialog";
    dlg.setAttribute("aria-labelledby", "cp-title");
    const field = (name, label, auto) => `
      <div class="field">
        <label for="cp-${name}">${label}</label>
        <input id="cp-${name}" name="${name}" type="password" inputmode="numeric" autocomplete="${auto}" maxlength="6" placeholder="4–6 digits" />
      </div>`;
    dlg.innerHTML = `
      <form class="gh-dialog__form" novalidate>
        <h2 class="card-title" id="cp-title">Change PIN</h2>
        ${field("currentPin", "Current PIN", "current-password")}
        ${field("pin", "New PIN", "new-password")}
        ${field("pin2", "New PIN again", "new-password")}
        <p class="muted small">You'll be logged out on your other devices.</p>
        <p class="form-alert" role="alert" hidden></p>
        <div class="gh-dialog__actions">
          <button type="button" class="btn btn-secondary" data-close>Close</button>
          <button type="submit" class="btn btn-primary">Save PIN</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const f = $("form", dlg);
    const alertEl = $(".form-alert", f);
    const fail = (name, msg) => { alertEl.hidden = false; alertEl.textContent = msg; f[name].focus(); };
    $("[data-close]", f).addEventListener("click", () => dlg.close());
    dlg.addEventListener("close", () => dlg.remove());
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const cur = f.currentPin.value, pin = f.pin.value;
      if (!/^\d{4,6}$/.test(cur)) return fail("currentPin", "Enter your current PIN.");
      if (!/^\d{4,6}$/.test(pin)) return fail("pin", "The new PIN must be 4 to 6 digits.");
      if (/^(\d)\1+$/.test(pin)) return fail("pin", "Pick a PIN that isn't one digit repeated.");
      if (pin !== f.pin2.value) return fail("pin2", "The new PINs don't match.");
      const btn = $('button[type="submit"]', f);
      setBusy(btn, true, "Saving…");
      try {
        const { customer } = await API.changePin(cur, pin);
        me = customer;
        dlg.close();
        flash("Your PIN was changed.");
        render();
      } catch (err) {
        setBusy(btn, false);
        fail("currentPin", err.message);
      }
    });
    dlg.showModal();
  }

  /* edit dialog: change quantities, notes and dishes while the order is still "placed" */
  async function editDialog(id, btn) {
    setBusy(btn, true, "Opening…");
    let o, menu;
    try {
      [o, menu] = await Promise.all([API.myOrder(id), API.getMenu()]);
    } catch (err) {
      setBusy(btn, false);
      if (err.status !== 401) flash(err.message, "error");
      return;
    }
    setBusy(btn, false);
    if (o.status !== "placed") {
      flash("The kitchen has already started this order, so it can't be changed now.", "error");
      return load();
    }

    const byId = new Map(menu.map((m) => [m._id, m]));
    // Saving re-prices the whole order from the live menu, so show live prices here too.
    const lines = o.items.map((i) => {
      const item = byId.get(i.menuItem);
      const variant = item && item.variants.find((v) => v.label === i.variantLabel);
      return {
        id: i.menuItem, label: i.variantLabel, name: item ? item.name : i.name, qty: i.quantity, note: i.note || "",
        price: variant ? variant.price : i.price,
        problem: !item || !variant ? "No longer on the menu — please remove it." : !item.available ? "Sold out right now — please remove it." : "",
      };
    });
    const priceChanged = lines.some((l, n) => !l.problem && l.price !== o.items[n].price);
    const options = menu.filter((m) => m.available).flatMap((m) => m.variants.map((v) => ({ m, v })));

    const dlg = document.createElement("dialog");
    dlg.className = "gh-dialog gh-dialog--wide";
    dlg.setAttribute("aria-labelledby", "ed-title");
    dlg.innerHTML = `
      <form method="dialog" class="gh-dialog__form" novalidate>
        <h2 class="card-title" id="ed-title">Edit order #${shortId(o._id)}</h2>
        <p class="muted small">You can make changes until the kitchen starts.${priceChanged ? " Some prices have changed since you ordered; saving uses today's prices." : ""}</p>
        <ul class="co-lines" data-lines></ul>
        <div class="field">
          <label for="ed-add">Add a dish</label>
          <div class="ed-add">
            <select id="ed-add">
              <option value="">Choose from the menu…</option>
              ${options.map(({ m, v }, n) => `<option value="${n}">${esc(m.name)}${m.variants.length > 1 ? ` (${esc(v.label)})` : ""} · ${rupee(v.price)}</option>`).join("")}
            </select>
            <button type="button" class="btn btn-secondary btn-sm" data-ed-add>Add</button>
          </div>
        </div>
        <div class="field">
          <label for="ed-note">Note for the kitchen <span class="muted">(optional)</span></label>
          <textarea id="ed-note" rows="2" maxlength="300">${esc(o.note)}</textarea>
        </div>
        <p class="ed-total" aria-live="polite">Total <span class="price" data-total></span></p>
        <p class="form-alert" role="alert" hidden></p>
        <div class="gh-dialog__actions">
          <button type="button" class="btn btn-secondary" data-close>Close</button>
          <button type="submit" class="btn btn-primary">Save changes</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const f = $("form", dlg);
    const listEl = $("[data-lines]", dlg);
    const alertEl = $(".form-alert", dlg);
    const submit = $('button[type="submit"]', dlg);
    let saving = false;
    const showAlert = (msg) => { alertEl.hidden = !msg; alertEl.textContent = msg || ""; };

    function draw() {
      listEl.innerHTML = lines.map((l, n) => `
        <li class="co-line ${l.problem ? "has-problem" : ""}" data-n="${n}">
          <div class="co-line__top">
            <p class="co-line__name">${esc(l.name)}${l.label !== "Regular" ? ` <span class="tag">${esc(l.label)}</span>` : ""}</p>
            <span class="price">${rupee(l.price * l.qty)}</span>
          </div>
          ${l.problem ? `<p class="co-line__problem">${esc(l.problem)}</p>` : `
          <div class="field ed-note"><input type="text" maxlength="200" value="${esc(l.note)}" placeholder="Customisation, e.g. no onion" aria-label="Customisation for ${esc(l.name)}" data-line-note /></div>`}
          <div class="co-line__bottom">
            <div class="stepper stepper--sm">
              <button type="button" data-qty="-1" aria-label="Decrease ${esc(l.name)}" ${l.qty <= 1 || l.problem ? "disabled" : ""}>−</button>
              <span>${l.qty}</span>
              <button type="button" data-qty="1" aria-label="Increase ${esc(l.name)}" ${l.qty >= MAX_QTY || l.problem ? "disabled" : ""}>+</button>
            </div>
            <button type="button" class="link-btn link-btn--danger" data-line-remove aria-label="Remove ${esc(l.name)}">Remove</button>
          </div>
        </li>`).join("") || `<li class="muted small">No dishes left. Add one, or close this and cancel the order instead.</li>`;
      $("[data-total]", dlg).textContent = rupee(lines.reduce((s, l) => s + (l.problem ? 0 : l.price * l.qty), 0));
      submit.disabled = !lines.length || lines.some((l) => l.problem);
    }
    draw();

    listEl.addEventListener("input", (e) => {
      if (e.target.matches("[data-line-note]")) lines[Number(e.target.closest("[data-n]").dataset.n)].note = e.target.value;
    });
    dlg.addEventListener("keydown", (e) => {
      // Enter in a text box shouldn't submit the whole order by accident
      if (e.key === "Enter" && e.target.matches("[data-line-note]")) e.preventDefault();
    });
    dlg.addEventListener("click", (e) => {
      if (saving) return;
      if (e.target.closest("[data-close]")) return dlg.close();
      if (e.target.closest("[data-ed-add]")) {
        const sel = $("#ed-add", dlg);
        const pick = options[sel.value === "" ? -1 : Number(sel.value)];
        if (!pick) return sel.focus();
        const same = lines.find((l) => l.id === pick.m._id && l.label === pick.v.label && !l.note.trim() && l.qty < MAX_QTY);
        if (same) same.qty++;
        else if (lines.length >= MAX_LINES) return showAlert(`An order can have at most ${MAX_LINES} different items.`);
        else lines.push({ id: pick.m._id, label: pick.v.label, name: pick.m.name, qty: 1, note: "", price: pick.v.price, problem: "" });
        sel.value = "";
        showAlert("");
        return draw();
      }
      const row = e.target.closest("[data-n]");
      if (!row) return;
      const n = Number(row.dataset.n);
      const q = e.target.closest("[data-qty]");
      if (q) {
        lines[n].qty = Math.min(MAX_QTY, Math.max(1, lines[n].qty + Number(q.dataset.qty)));
        draw();
        const again = $(`[data-n="${n}"] [data-qty="${q.dataset.qty}"]`, listEl);
        (again.disabled ? $(`[data-n="${n}"] [data-qty]:not(:disabled)`, listEl) : again).focus();
      } else if (e.target.closest("[data-line-remove]")) {
        lines.splice(n, 1);
        draw();
        ($(`[data-n="${Math.min(n, lines.length - 1)}"] [data-line-remove]`, listEl) || $("#ed-add", dlg)).focus();
      }
    });
    dlg.addEventListener("cancel", (e) => saving && e.preventDefault());
    dlg.addEventListener("close", () => dlg.remove());
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (saving || submit.disabled) return;
      saving = true;
      showAlert("");
      setBusy(submit, true, "Saving…");
      try {
        await API.replaceOrderItems(
          o._id,
          lines.map((l) => ({ menuItemId: l.id, variantLabel: l.label, quantity: l.qty, note: l.note.trim() })),
          $("#ed-note", dlg).value.trim()
        );
        dlg.close();
        flash("Your order was updated.");
        open.add(o._id);
      } catch (err) {
        saving = false;
        setBusy(submit, false);
        showAlert(err.message);
      }
      load(); // on failure too: the kitchen may have just started the order
    });
    dlg.showModal();
  }

  root.addEventListener("toggle", (e) => {
    const d = e.target.closest && e.target.closest("details[data-order]");
    if (d) d.open ? open.add(d.dataset.order) : open.delete(d.dataset.order);
  }, true);

  root.addEventListener("click", async (e) => {
    const t = e.target;
    if (t.closest("[data-retry]")) { root.innerHTML = stateBox("Loading…", { spinner: true }); return load(true); }
    if (t.closest("[data-refresh]")) return load();
    const tb = t.closest("[data-tab]");
    if (tb) { tab = tb.dataset.tab; return render(); }
    if (t.closest("[data-change-pin]")) return pinDialog();
    if (t.closest("[data-logout]")) {
      API.logout();
      return location.replace("login.html?msg=loggedout");
    }
    const c = t.closest("[data-cancel]");
    if (c) {
      if (!confirm("Cancel this order? This can't be undone.")) return;
      setBusy(c, true, "Cancelling…");
      try {
        await API.cancelOrder(c.dataset.cancel);
        flash("Your order was cancelled.");
      } catch (err) {
        flash(err.message, "error");
      }
      return load();
    }
    const rate = t.closest("[data-rate]");
    if (rate) { const o = orders.find(x => x._id === rate.dataset.rate); if (o) ratingDialog(o); return; }
    const ed = t.closest("[data-edit]");
    if (ed) return editDialog(ed.dataset.edit, ed);
    const r = t.closest("[data-reorder]");
    if (r) {
      const o = orders.find((x) => x._id === r.dataset.reorder);
      if (o) reorderDialog(o);
    }
  });

  load(true);
  // keep the status of open orders fresh while the page is visible
  setInterval(() => {
    if (document.visibilityState === "visible" && orders.some(isCurrent) && !$("dialog[open]")) load();
  }, 30000);
}

/* ─────────── order details (dine-in table / pickup time / hostel) ─────────── */
function defaultPickup() {
  const now = new Date();
  const t = new Date(now.getTime() + 30 * 60000);
  t.setMinutes(Math.ceil(t.getMinutes() / 15) * 15, 0, 0);
  const max = new Date(now.getTime() + PREORDER_MAX_DAYS * 86400000);
  return { date: localDate(t), time: `${pad(t.getHours())}:${pad(t.getMinutes())}`, min: localDate(now), max: localDate(max) };
}

/** Validates and builds the order-type part of the request body. */
function orderDetails(type, { table, date, time, hostel }) {
  if (type === "dinein") {
    const n = Number(table);
    if (!table || !Number.isInteger(n) || n < 1 || n > MAX_TABLES) return { error: `Enter your table number (1 to ${MAX_TABLES}).` };
    return { body: { orderType: "dinein", tableNumber: n } };
  }
  if (type === "delivery") {
    const hostelName = String(hostel || "").trim();
    if (!hostelName) return { error: "Enter your hostel name." };
    if (hostelName.length > MAX_HOSTEL_NAME) return { error: `Hostel name must be at most ${MAX_HOSTEL_NAME} characters.` };
    return { body: { orderType: "delivery", hostelName } };
  }
  if (!date || !time) return { error: "Choose a pickup date and time." };
  const when = new Date(`${date}T${time}`);
  if (isNaN(when)) return { error: "Choose a valid pickup date and time." };
  const now = Date.now();
  if (when.getTime() < now + PREORDER_MIN_MINUTES * 60000) return { error: `Pickup must be at least ${PREORDER_MIN_MINUTES} minutes from now.` };
  if (when.getTime() > now + PREORDER_MAX_DAYS * 86400000) return { error: `You can pre-order up to ${PREORDER_MAX_DAYS} days ahead.` };
  return { body: { orderType: "preorder", pickupTime: when.toISOString() } };
}

/* ═══════════════ ORDER (menu → cart → checkout) ═══════════════ */
function orderPage() {
  const listEl = $("#ord-list");
  const catsEl = $("#ord-cats");
  const aside = $("#checkout");
  const DRAFT = "gossiphub-order-draft";
  const params = new URLSearchParams(location.search);

  let menu = [];
  let favouriteIds = new Set();
  let menuError = null;
  let byId = new Map();
  const find = { q: "", diet: "all" };
  const chosen = new Map(); // item id → selected variant label
  let editing = null; // cart line key whose note is being edited
  let submitting = false;
  let checkoutError = "";

  // order details survive reloads and the trip to the login page
  let draft = { type: "dinein", table: "", date: "", time: "", hostel: "", payment: "counter", note: "" };
  try { draft = { ...draft, ...JSON.parse(sessionStorage.getItem(DRAFT) || "{}") }; } catch {}
  const tableParam = params.get("table");
  if (tableParam && /^\d{1,3}$/.test(tableParam)) { draft.type = "dinein"; draft.table = tableParam; }
  if (params.get("type") === "pickup") draft.type = "preorder";
  if (params.get("type") === "delivery") draft.type = "delivery";
  const pickDefault = defaultPickup();
  if (!draft.date || draft.date < pickDefault.min || draft.date > pickDefault.max) { draft.date = pickDefault.date; draft.time = pickDefault.time; }
  const saveDraft = () => { try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch {} };

  const foodDot = (t) => `<span class="food-dot food-dot--${t === "nonveg" ? "nonveg" : t === "both" ? "both" : "veg"}" title="${t === "nonveg" ? "Non-vegetarian" : t === "both" ? "Veg and non-veg options" : "Vegetarian"}"></span>`;
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  /* ── menu ── */
  async function loadMenu() {
    listEl.setAttribute("aria-busy", "true");
    try {
      if (API.isCustomer()) { try { favouriteIds = new Set((await API.myFavourites()).map(x => String(x._id))); } catch {} }
      menu = await API.getMenu();
      byId = new Map(menu.map((m) => [m._id, m]));
      menuError = null;
    } catch (err) {
      menuError = err.message;
    }
    listEl.removeAttribute("aria-busy");
    renderMenu();
    renderCheckout();
  }

  function matches(m) {
    if (find.diet === "veg" && m.foodType === "nonveg") return false;
    if (find.diet === "nonveg" && m.foodType === "veg") return false;
    if (find.q) {
      const hay = `${m.name} ${m.description || ""} ${m.category}`.toLowerCase();
      return find.q.split(/\s+/).every((w) => hay.includes(w));
    }
    return true;
  }

  const catId = (c) => `cat-${norm(c)}`;

  function itemHtml(m) {
    const label = chosen.get(m._id) || m.variants[0].label;
    const v = m.variants.find((x) => x.label === label) || m.variants[0];
    const line = Cart.lines.find((l) => l.key === `m:${m._id}:${v.label}`);
    const multi = m.variants.length > 1;
    return `
      <article class="ord-item ${m.available ? "" : "is-out"}" data-item="${esc(m._id)}">
        ${m.image ? `<div class="ord-item__img"><img src="${esc(m.image)}" alt="" loading="lazy" onerror="this.parentNode.remove()" /></div>` : ""}
        <div class="ord-item__body">
          <h3 class="ord-item__name">${foodDot(m.foodType)}${esc(m.name)}</h3>
          ${m.description ? `<p class="ord-item__desc">${esc(m.description)}</p>` : ""}
          ${multi
            ? `<div class="variant-group" role="radiogroup" aria-label="Options for ${esc(m.name)}">${m.variants.map((x) =>
                `<button type="button" role="radio" class="variant ${x.label === v.label ? "is-on" : ""}" aria-checked="${x.label === v.label}" data-variant="${esc(x.label)}" ${m.available ? "" : "disabled"}>${esc(x.label)} · ${rupee(x.price)}</button>`).join("")}</div>`
            : `<p class="price ord-item__price">${rupee(v.price)}</p>`}
        </div>
        <div class="ord-item__act">
          <button type="button" class="ord-fav ${favouriteIds.has(m._id) ? "is-saved" : ""}" data-favourite="${esc(m._id)}" aria-label="${favouriteIds.has(m._id) ? "Remove from" : "Add to"} favourites" aria-pressed="${favouriteIds.has(m._id)}">${favouriteIds.has(m._id) ? "♥" : "♡"}</button>
          ${!m.available
            ? `<span class="sold-out">Sold out</span>`
            : line
              ? `<div class="stepper" aria-label="Quantity of ${esc(m.name)}">
                  <button type="button" data-step="-1" aria-label="Remove one ${esc(m.name)}">−</button>
                  <span aria-live="polite">${line.qty}</span>
                  <button type="button" data-step="1" aria-label="Add one more ${esc(m.name)}" ${line.qty >= 20 ? "disabled" : ""}>+</button>
                </div>`
              : `<button type="button" class="btn btn-primary btn-sm" data-add>Add</button>`}
        </div>
      </article>`;
  }

  function renderMenu() {
    if (menuError) {
      catsEl.innerHTML = "";
      listEl.innerHTML = stateBox(`Couldn't load the menu. ${esc(menuError)}`, { tone: "error", action: '<button type="button" class="btn btn-primary" data-menu-retry>Try again</button>' });
      return;
    }
    if (!menu.length) {
      catsEl.innerHTML = "";
      listEl.innerHTML = stateBox("The online menu is empty right now. Please check back soon.");
      return;
    }
    const groups = new Map();
    for (const m of menu) if (matches(m)) (groups.get(m.category) || groups.set(m.category, []).get(m.category)).push(m);
    catsEl.innerHTML = [...groups.keys()].map((c) => `<a href="#${catId(c)}" class="chip">${esc(c)} <span class="chip__n">${groups.get(c).length}</span></a>`).join("");
    listEl.innerHTML = groups.size
      ? [...groups].map(([c, items]) => `
          <section class="ord-cat" id="${catId(c)}" aria-labelledby="${catId(c)}-h">
            <h2 class="ord-cat__title" id="${catId(c)}-h">${esc(c)}</h2>
            <div class="ord-grid">${items.map(itemHtml).join("")}</div>
          </section>`).join("")
      : stateBox("No dishes match your search.", { action: '<button type="button" class="btn btn-secondary" data-clear-search>Clear filters</button>' });
  }

  /** Re-draw just one item card (keeps scroll position and focus). */
  function refreshItem(id) {
    const el = $(`[data-item="${CSS.escape(id)}"]`, listEl);
    const m = byId.get(id);
    if (!el || !m) return;
    const focusedStep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.step : null;
    el.outerHTML = itemHtml(m);
    const fresh = $(`[data-item="${CSS.escape(id)}"]`, listEl);
    const target = (focusedStep && $(`[data-step="${focusedStep}"]`, fresh)) || $("[data-add], [data-step]", fresh);
    if (document.activeElement === document.body && target) target.focus();
  }

  listEl.addEventListener("click", async (e) => {
    const t = e.target;
    const fav = t.closest("[data-favourite]");
    if (fav) {
      if (!API.isCustomer()) return toLogin("favourites");
      const id = fav.dataset.favourite; fav.disabled = true;
      try { if (favouriteIds.has(id)) { await API.removeFavourite(id); favouriteIds.delete(id); } else { await API.addFavourite(id); favouriteIds.add(id); } renderMenu(); }
      catch (err) { flash(err.message, "error"); fav.disabled = false; }
      return;
    }
    if (t.closest("[data-menu-retry]")) { listEl.innerHTML = stateBox("Loading the menu…", { spinner: true }); return loadMenu(); }
    if (t.closest("[data-clear-search]")) {
      find.q = ""; find.diet = "all"; $("#ord-q").value = "";
      $$("[data-diet]").forEach((b) => { b.classList.toggle("is-on", b.dataset.diet === "all"); b.setAttribute("aria-pressed", String(b.dataset.diet === "all")); });
      return renderMenu();
    }
    const card = t.closest("[data-item]");
    if (!card) return;
    const m = byId.get(card.dataset.item);
    if (!m || !m.available) return;
    const vb = t.closest("[data-variant]");
    if (vb) { chosen.set(m._id, vb.dataset.variant); return refreshItem(m._id); }
    const label = chosen.get(m._id) || m.variants[0].label;
    const v = m.variants.find((x) => x.label === label) || m.variants[0];
    if (t.closest("[data-add]")) {
      Cart.addLiveItem(m, v, { from: card });
      return;
    }
    const st = t.closest("[data-step]");
    if (st) {
      const key = `m:${m._id}:${v.label}`;
      const line = Cart.lines.find((l) => l.key === key);
      if (line) Cart.setQty(key, line.qty + Number(st.dataset.step));
    }
  });

  let qTimer = 0;
  $("#ord-q").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { find.q = e.target.value.trim().toLowerCase(); renderMenu(); }, 150);
  });
  $$("[data-diet]").forEach((b) => b.addEventListener("click", () => {
    find.diet = b.dataset.diet;
    $$("[data-diet]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    renderMenu();
  }));

  /* ── cart lines checked against the live menu ── */
  /** Returns { line, item, problem } for every cart line. Lines added from the showcase menu
      (no menuItemId) are matched to the live menu by name; if that fails they can't be ordered online. */
  function resolveLines() {
    const patches = [];
    const out = Cart.lines.map((l) => {
      if (l.parts) return { line: l, problem: "Combos can't be ordered online yet — please order the items one by one." };
      let item = l.menuItemId ? byId.get(l.menuItemId) : null;
      if (!l.menuItemId) {
        item = menu.find((m) => norm(m.name) === norm(l.name));
        if (!item) return { line: l, problem: "Not on the online menu — remove it to continue." };
      }
      if (!item) return { line: l, problem: "No longer on the menu — please remove it." };
      let variant = l.variantLabel
        ? item.variants.find((v) => v.label === l.variantLabel)
        : item.variants.find((v) => l.size && norm(v.label) === norm(l.size)) || (item.variants.length === 1 ? item.variants[0] : null);
      if (!variant) return { line: l, item, problem: l.variantLabel
        ? "This option isn't available any more — please remove it."
        : `Choose an option for ${item.name}: remove this and add it again from the menu below.` };
      if (!item.available) return { line: l, item, problem: "Sold out right now — please remove it." };
      if (l.menuItemId !== item._id || l.variantLabel !== variant.label || l.unitPrice !== variant.price || l.name !== item.name) {
        patches.push([l.key, { menuItemId: item._id, variantLabel: variant.label, unitPrice: variant.price, name: item.name, size: item.variants.length > 1 ? variant.label : undefined }]);
      }
      return { line: { ...l, unitPrice: variant.price }, item };
    });
    // keep the stored cart in step with live prices / ids (once; the next pass finds nothing to change)
    if (patches.length) setTimeout(() => patches.forEach(([k, p]) => Cart.update(k, p)), 0);
    return out;
  }

  function lineHtml({ line: l, problem }) {
    const isEditing = editing === l.key;
    return `
      <li class="co-line ${problem ? "has-problem" : ""}" data-key="${esc(l.key)}">
        <div class="co-line__top">
          <p class="co-line__name">${esc(l.name)}${l.size ? ` <span class="tag">${esc(l.size)}</span>` : ""}</p>
          <span class="price">${rupee(l.unitPrice * l.qty)}</span>
        </div>
        ${problem ? `<p class="co-line__problem" role="note">${esc(problem)}</p>` : ""}
        ${isEditing
          ? `<div class="co-note-edit">
              <label class="sr-only" for="note-${esc(l.key)}">Customisation for ${esc(l.name)}</label>
              <input id="note-${esc(l.key)}" type="text" maxlength="200" value="${esc(l.note || "")}" placeholder="e.g. no onion, extra spicy" data-note-input />
              <button type="button" class="btn btn-primary btn-sm" data-note-save>Save</button>
            </div>`
          : l.note ? `<p class="co-line__note">“${esc(l.note)}”</p>` : ""}
        <div class="co-line__bottom">
          <div class="stepper stepper--sm">
            <button type="button" data-qty="-1" aria-label="Decrease ${esc(l.name)}">−</button>
            <span>${l.qty}</span>
            <button type="button" data-qty="1" aria-label="Increase ${esc(l.name)}" ${l.qty >= 20 || problem ? "disabled" : ""}>+</button>
          </div>
          <span class="co-line__tools">
            ${problem || isEditing ? "" : `<button type="button" class="link-btn" data-note-edit>${l.note ? "Edit note" : "Add note"}</button>`}
            <button type="button" class="link-btn link-btn--danger" data-remove>Remove</button>
          </span>
        </div>
      </li>`;
  }

  function renderCheckout() {
    if (!aside || aside.dataset.mode === "done") return;
    const lines = menu.length ? resolveLines() : Cart.lines.map((l) => ({ line: l }));
    const problems = lines.filter((x) => x.problem).length;
    const subtotal = lines.filter((x) => !x.problem).reduce((s, x) => s + x.line.unitPrice * x.line.qty, 0);
    const count = Cart.count;
    const loggedIn = API.isCustomer();
    const who = API.customer();
    const canPlace = count > 0 && !problems && menu.length > 0 && !submitting;

    aside.innerHTML = `
      <div class="co-card">
        <div class="co-head">
          <h2 id="checkout-h" class="card-title">Your order</h2>
          <span class="muted">${count} item${count === 1 ? "" : "s"}</span>
        </div>

        <div class="seg" role="radiogroup" aria-label="How would you like it?">
          <button type="button" role="radio" aria-checked="${draft.type === "dinein"}" data-type="dinein">Dine-in</button>
          <button type="button" role="radio" aria-checked="${draft.type === "preorder"}" data-type="preorder">Pickup</button>
          <button type="button" role="radio" aria-checked="${draft.type === "delivery"}" data-type="delivery">Delivery</button>
        </div>
        ${draft.type === "dinein"
          ? `<div class="field">
              <label for="co-table">Table number</label>
              <input id="co-table" type="number" inputmode="numeric" min="1" max="${MAX_TABLES}" value="${esc(draft.table)}" placeholder="Find it on your table (1–${MAX_TABLES})" data-draft="table" />
            </div>`
          : draft.type === "delivery"
          ? `<div class="field">
              <label for="co-hostel">Hostel name</label>
              <input id="co-hostel" type="text" maxlength="${MAX_HOSTEL_NAME}" value="${esc(draft.hostel)}" placeholder="e.g. Block A" data-draft="hostel" />
            </div>
            <p class="muted small">Hostel delivery only. We'll call ${who && who.phone ? esc(fmtPhone(who.phone)) : "your registered number"} when we arrive.</p>`
          : `<div class="field-row">
              <div class="field"><label for="co-date">Pickup date</label><input id="co-date" type="date" min="${pickDefault.min}" max="${pickDefault.max}" value="${esc(draft.date)}" data-draft="date" /></div>
              <div class="field"><label for="co-time">Pickup time</label><input id="co-time" type="time" value="${esc(draft.time)}" data-draft="time" /></div>
            </div>
            <p class="muted small">At least ${PREORDER_MIN_MINUTES} minutes from now, up to ${PREORDER_MAX_DAYS} days ahead.</p>`}

        ${count
          ? `<ul class="co-lines">${lines.map(lineHtml).join("")}</ul>`
          : `<div class="co-empty"><p><strong>Your cart is empty.</strong></p><p class="muted">Add dishes from the menu to get started.</p></div>`}

        ${count ? `
          <div class="field">
            <label for="co-note">Note for the kitchen <span class="muted">(optional)</span></label>
            <textarea id="co-note" rows="2" maxlength="300" placeholder="Allergies, celebrations, anything we should know" data-draft="note">${esc(draft.note)}</textarea>
          </div>
          <fieldset class="field">
            <legend>Payment</legend>
            <div class="seg seg--sm" role="radiogroup" aria-label="Payment">
              <button type="button" role="radio" aria-checked="${draft.payment === "counter"}" data-pay="counter">${draft.type === "delivery" ? "Pay on delivery" : "Pay at counter"}</button>
              <button type="button" role="radio" aria-checked="${draft.payment === "upi"}" data-pay="upi">UPI</button>
            </div>
          </fieldset>
          <dl class="co-totals">
            <div><dt>Subtotal</dt><dd>${rupee(subtotal)}</dd></div>
            <div class="co-totals__total"><dt>Total</dt><dd class="price">${rupee(subtotal)}</dd></div>
          </dl>
          ${problems ? `<p class="form-alert">${problems} item${problems === 1 ? " needs" : "s need"} attention before you can order.</p>` : ""}
          ${checkoutError ? `<p class="form-alert" role="alert">${esc(checkoutError)}</p>` : ""}
          ${loggedIn
            ? `<button type="button" class="btn btn-primary btn-lg w-full co-place" data-place ${canPlace ? "" : "disabled"}>${submitting ? '<span class="spinner spinner--sm" aria-hidden="true"></span>Placing order…' : `Place order · ${rupee(subtotal)}`}</button>
               <p class="muted small co-who">Ordering as ${esc(who ? who.name : "")} · <a href="account.html">My account</a></p>`
            : `<a class="btn btn-primary btn-lg w-full" href="login.html?next=${encodeURIComponent("order.html#checkout")}">Log in to place order</a>
               <p class="muted small co-who">New here? <a href="login.html?tab=register&next=${encodeURIComponent("order.html#checkout")}">Create an account</a> — it takes 10 seconds.</p>`}
          <button type="button" class="link-btn co-clear" data-clear>Clear cart</button>` : ""}
      </div>`;
    if (editing) { const inp = $("[data-note-input]", aside); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
  }

  aside.addEventListener("input", (e) => {
    const k = e.target.dataset.draft;
    if (k) { draft[k] = e.target.value; saveDraft(); checkoutError = ""; }
  });
  aside.addEventListener("keydown", (e) => {
    if (e.target.matches("[data-note-input]")) {
      if (e.key === "Enter") { e.preventDefault(); $("[data-note-save]", aside).click(); }
      if (e.key === "Escape") { editing = null; renderCheckout(); }
    }
  });

  aside.addEventListener("click", async (e) => {
    const t = e.target;
    if (aside.dataset.mode === "done") return;
    const ty = t.closest("[data-type]");
    if (ty) { draft.type = ty.dataset.type; saveDraft(); checkoutError = ""; return renderCheckout(); }
    const pay = t.closest("[data-pay]");
    if (pay) { draft.payment = pay.dataset.pay; saveDraft(); return renderCheckout(); }
    if (t.closest("[data-clear]")) { if (confirm("Remove everything from your cart?")) Cart.clear(); return; }
    if (t.closest("[data-place]")) return placeOrder(t.closest("[data-place]"));
    const li = t.closest("[data-key]");
    if (!li) return;
    const key = li.dataset.key;
    const line = Cart.lines.find((l) => l.key === key);
    if (!line) return;
    const q = t.closest("[data-qty]");
    if (q) return Cart.setQty(key, line.qty + Number(q.dataset.qty));
    if (t.closest("[data-remove]")) { if (editing === key) editing = null; return Cart.remove(key); }
    if (t.closest("[data-note-edit]")) { editing = key; return renderCheckout(); }
    if (t.closest("[data-note-save]")) {
      const v = $("[data-note-input]", li).value.trim().slice(0, 200);
      editing = null;
      if (v === (line.note || "")) return renderCheckout();
      Cart.update(key, { note: v });
      flash(v ? "Customisation saved" : "Note removed");
    }
  });

  async function placeOrder(btn) {
    checkoutError = "";
    if (!API.isCustomer()) return toLogin();
    const details = orderDetails(draft.type, draft);
    if (details.error) {
      checkoutError = details.error;
      renderCheckout();
      const field = $({ dinein: "#co-table", delivery: "#co-hostel" }[draft.type] || "#co-time", aside);
      if (field) field.focus();
      return;
    }
    submitting = true;
    renderCheckout();
    try {
      // availability can change while the page is open: check against the latest menu first
      menu = await API.getMenu();
      byId = new Map(menu.map((m) => [m._id, m]));
      renderMenu();
      const lines = resolveLines();
      if (lines.some((x) => x.problem)) {
        submitting = false;
        checkoutError = "Some items changed since you added them. Please review your cart.";
        return renderCheckout();
      }
      const items = lines.map(({ line, item }) => ({
        menuItemId: item._id,
        variantLabel: line.variantLabel || (item.variants.find((v) => line.size && norm(v.label) === norm(line.size)) || item.variants[0]).label,
        quantity: line.qty,
        note: line.note || "",
      }));
      const order = await API.placeOrder({ ...details.body, items, note: draft.note.trim(), paymentMethod: draft.payment });
      submitting = false;
      Cart.clear();
      draft.note = "";
      saveDraft();
      showConfirmation(order);
    } catch (err) {
      submitting = false;
      if (err.status === 401) return toLogin("expired");
      checkoutError = err.message;
      renderCheckout();
    }
  }

  function showConfirmation(o) {
    const root = $("#order-root");
    const where = o.orderType === "dinein"
      ? `<strong>Table ${o.tableNumber}</strong> · We'll bring it to your table.`
      : o.orderType === "delivery"
      ? `<strong>Delivery to ${esc(o.hostelName)}</strong> · We'll call ${esc(fmtPhone(o.deliveryPhone))} when we arrive.`
      : `<strong>Pickup ${esc(fmtDateTime(o.pickupTime))}</strong> · Collect it at the counter.`;
    aside.dataset.mode = "done";
    root.innerHTML = `
      <section class="card confirm" aria-labelledby="confirm-h" tabindex="-1">
        <span class="confirm__tick" aria-hidden="true">✓</span>
        <h2 id="confirm-h" class="confirm__title font-display">Order placed!</h2>
        <p class="confirm__id">Order #${shortId(o._id)} · ${statusBadge(o.status)}</p>
        <p>${where}</p>
        <ul class="order-items">
          ${o.items.map((i) => `<li><span class="order-items__qty">${i.quantity}×</span><span class="order-items__name">${esc(i.name)}${i.variantLabel !== "Regular" ? ` <span class="tag">${esc(i.variantLabel)}</span>` : ""}${i.note ? `<span class="order-items__note">“${esc(i.note)}”</span>` : ""}</span><span class="price">${rupee(i.price * i.quantity)}</span></li>`).join("")}
        </ul>
        ${o.note ? `<p class="order-note"><strong>Note:</strong> ${esc(o.note)}</p>` : ""}
        <p class="confirm__total">Total <span class="price">${rupee(o.total)}</span> · ${payLabel(o)}</p>
        <div class="confirm__actions">
          <a href="account.html" class="btn btn-primary">Track my order</a>
          <a href="order.html" class="btn btn-secondary">Order something else</a>
        </div>
      </section>`;
    const sec = $(".confirm", root);
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
    sec.focus({ preventScroll: true });
  }

  const goCheckout = () => {
    aside.scrollIntoView({ behavior: "smooth", block: "start" });
    aside.focus({ preventScroll: true });
  };
  window.addEventListener("gossip:checkout", goCheckout);
  window.addEventListener("gossip:expired", () => renderCheckout());

  Cart.subscribe(() => {
    if (aside.dataset.mode === "done") return;
    renderCheckout();
    // update only the cards whose cart state changed
    $$("[data-item]", listEl).forEach((el) => {
      const m = byId.get(el.dataset.item);
      if (!m) return;
      const label = chosen.get(m._id) || m.variants[0].label;
      const line = Cart.lines.find((l) => l.key === `m:${m._id}:${label}`);
      const shown = $(".stepper span", el);
      if ((line ? String(line.qty) : null) !== (shown ? shown.textContent : null)) refreshItem(m._id);
    });
  });

  renderCheckout();
  loadMenu().then(() => { if (location.hash === "#checkout" && Cart.count) setTimeout(goCheckout, 300); });
}

if (page === "login") loginPage();
else if (page === "account") accountPage();
else if (page === "order") orderPage();
})();
