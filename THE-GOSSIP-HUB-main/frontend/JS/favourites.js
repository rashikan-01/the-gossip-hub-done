(() => {
  const API = window.GossipAPI, root = document.getElementById("favourites-root");
  const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  if (!API.isCustomer()) { location.replace("login.html?next=favourites.html&msg=favourites"); return; }
  const money = n => `₹${Number(n||0).toLocaleString("en-IN")}`;
  async function load() {
    root.innerHTML = '<p class="muted">Finding your favourites…</p>';
    try {
      const items = await API.myFavourites();
      if (!items.length) { root.innerHTML = '<section class="gh-fav-empty"><span>♡</span><h2>Nothing saved just yet.</h2><p>Tap the heart on anything tempting in the menu and it’ll show up here.</p><a class="gh-fav-cta" href="menu.html">Explore the menu</a></section>'; return; }
      root.innerHTML = `<div class="gh-fav-grid">${items.map(item=>`<article class="gh-fav-card">${item.image?`<img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy">`: '<div class="gh-fav-placeholder"><img src="images/logo-the.png" alt="" loading="lazy"></div>'}<div class="gh-fav-card-body"><p class="gh-fav-category">${esc(item.category||"Gossip Hub menu")}</p><h2>${esc(item.name)}</h2><p>${esc(item.description||"")}</p><div class="gh-fav-card-foot"><strong>${money((item.variants||[])[0]?.price)}</strong><button type="button" data-remove="${esc(item._id)}" aria-label="Remove ${esc(item.name)} from favourites">♥ Remove</button></div></div></article>`).join("")}</div>`;
    } catch (e) { root.innerHTML = `<section class="gh-fav-empty"><h2>We couldn't load your favourites.</h2><p>${esc(e.message)}</p><button class="gh-fav-cta" data-retry>Try again</button></section>`; }
  }
  root.addEventListener("click", async e=>{const b=e.target.closest("[data-remove]"); if(b){b.disabled=true;try{await API.removeFavourite(b.dataset.remove);await load();}catch(err){b.disabled=false;alert(err.message);}} if(e.target.closest("[data-retry]"))load();});
  load();
})();
