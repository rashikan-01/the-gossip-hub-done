// Frontend API client for THE GOSSIP HUB backend
(function () {
  const BASE_URL = "/api";

  function getToken() {
    return localStorage.getItem("gossip_token");
  }

  function setToken(token) {
    if (token) localStorage.setItem("gossip_token", token);
    else localStorage.removeItem("gossip_token");
  }

  async function request(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  }

  window.GossipAPI = {
    getToken,
    setToken,
    health: () => request("/health"),
    getMenu: (params = "") => request(`/menu${params ? `?${params}` : ""}`),
    getCategories: () => request("/menu/categories"),
    register: (name, phone, pin) =>
      request("/auth/register", { method: "POST", body: JSON.stringify({ name, phone, pin }) }),
    login: (phone, pin) =>
      request("/auth/login", { method: "POST", body: JSON.stringify({ phone, pin }) }),
    me: () => request("/auth/me"),
    placeOrder: (order) =>
      request("/orders", { method: "POST", body: JSON.stringify(order) }),
    myOrders: () => request("/orders/mine"),
    myLoyalty: () => request("/loyalty/me"),
    myFavourites: () => request("/customers/me/favourites"),
    submitRating: (rating) =>
      request("/ratings", { method: "POST", body: JSON.stringify(rating) }),
  };
})();
