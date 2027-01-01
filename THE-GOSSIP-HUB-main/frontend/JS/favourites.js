/* Saved favourites page. Adding to the cart uses the site's own cart (GossipCart in script.js). */
(() => {
"use strict";
const API = window.GossipAPI, Cart = window.GossipCart, root = document.getElementById("favourites-root");
if (!API || !Cart || !root) return;
const toLogin = (msg) => location.replace(`login.html?next=favourites.html&msg=${msg}`);
if (!API.isCustomer()) return toLogin("favourites");

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 8.5 3c0 6.3-8.5 11.2-8.5 11.2Z"/></svg>';
let items = [];
const chosen = new Map(); // dish id → selected option, for dishes with more than one
const variantOf = (d) => d.variants.find((v) => v.label === chosen.get(d._id)) || d.variants[0];

function cardHtml(d) {
  const v = variantOf(d);
  return `
    <article class="gh-fav-card" data-dish="${esc(d._id)}">
      <div class="gh-fav-photo">
        ${d.image ? `<img src="${esc(d.image)}" alt="${esc(d.name)}" loading="lazy">` : '<div class="gh-fav-placeholder"><img src="images/logo-the.png" alt="" loading="lazy"></div>'}
        <button type="button" class="gh-fav-remove" data-remove aria-label="Remove ${esc(d.name)} from favourites">${HEART}<span>Remove</span></button>
      </div>
      <div class="gh-fav-card-body">
        <p class="gh-fav-category">${esc(d.category || "Gossip Hub menu")}</p>
        <h2>${esc(d.name)}</h2>
        ${d.description ? `<p class="gh-fav-desc">${esc(d.description)}</p>` : ""}
        ${d.variants.length > 1 ? `<div class="variant-group" role="radiogroup" aria-label="Options for ${esc(d.name)}">${d.variants.map((x) =>
          `<button type="button" role="radio" class="variant ${x === v ? "is-on" : ""}" aria-checked="${x === v}" data-option="${esc(x.label)}">${esc(x.label)} · ${money(x.price)}</button>`).join("")}</div>` : ""}
        <div class="gh-fav-card-foot">
          <strong class="price">${money(v.price)}</strong>
          ${d.available
            ? `<button type="button" class="btn btn-primary" data-add aria-label="Add ${esc(d.name)} to cart">Add to Cart</button>`
            : '<span class="sold-out">Sold out</span>'}
        </div>
      </div>
    </article>`;
}

function draw() {
  root.innerHTML = items.length
    ? `<div class="gh-fav-grid">${items.map(cardHtml).join("")}</div>`
    : `<section class="gh-fav-empty">${HEART}<h2>Nothing saved just yet.</h2><p>Tap the heart on anything tempting in the menu and it’ll show up here.</p><a class="btn btn-primary" href="menu.html">Explore the menu</a></section>`;
}

async function load() {
  root.innerHTML = '<p class="muted">Finding your favourites…</p>';
  try {
    items = (await API.myFavourites()).filter((d) => d.variants && d.variants.length);
    draw();
  } catch (err) {
    if (err.status === 401) return toLogin("expired");
    root.innerHTML = `<section class="gh-fav-empty"><h2>We couldn't load your favourites.</h2><p>${esc(err.message)}</p><button type="button" class="btn btn-primary" data-retry>Try again</button></section>`;
  }
}

root.addEventListener("click", async (e) => {
  const t = e.target;
  if (t.closest("[data-retry]")) return load();
  const card = t.closest("[data-dish]");
  const d = card && items.find((x) => x._id === card.dataset.dish);
  if (!d) return;
  if (t.closest("[data-add]")) {
    Cart.addLiveItem(d, variantOf(d), { from: card, message: "Added to cart successfully!" });
    return;
  }
  const opt = t.closest("[data-option]");
  if (opt) {
    chosen.set(d._id, opt.dataset.option);
    card.outerHTML = cardHtml(d);
    const again = [...root.querySelectorAll("[data-option]")].find((b) => b.closest("[data-dish]").dataset.dish === d._id && b.dataset.option === opt.dataset.option);
    if (again) again.focus();
    return;
  }
  const rm = t.closest("[data-remove]");
  if (rm) {
    rm.disabled = true;
    try {
      await API.removeFavourite(d._id);
      items = items.filter((x) => x !== d);
      card.remove(); // the other cards keep their chosen options
      if (!items.length) draw();
      window.dispatchEvent(new CustomEvent("gossip:favourites")); // updates the heart in the header
    } catch (err) {
      if (err.status === 401) return toLogin("expired");
      rm.disabled = false;
      Cart.say(err.message);
    }
  }
});
load();
})();
