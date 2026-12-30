
(function () {


  const isLocal = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  const BASE_URL =
    window.GOSSIP_API_BASE ||
    (location.protocol === "file:" || ["5500", "5501"].includes(location.port)
      ? "http://localhost:5000/api"
      : "https://gossip-hub-backend.onrender.com/api");

  const KEYS = {
    customer: { token: "gossip_token", profile: "gossip_customer" },
    staff: { token: "gossip_staff_token", profile: "gossip_staff" },
  };

  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };

  /** Payload of a JWT (not verified: the server does that). Used to check role and expiry client-side. */
  function decode(token) {
    try {
      const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(part))));
    } catch { return null; }
  }

  /** A token that exists, has the expected role and has not expired. */
  function validToken(kind) {
    const token = read(KEYS[kind].token);
    if (!token) return null;
    const p = decode(token);
    if (!p || p.role !== kind || (p.exp && p.exp * 1000 <= Date.now())) {
      clearSession(kind);
      return null;
    }
    return token;
  }

  function saveSession(kind, token, profile) {
    write(KEYS[kind].token, token);
    write(KEYS[kind].profile, profile ? JSON.stringify(profile) : null);
    window.dispatchEvent(new CustomEvent("gossip:auth", { detail: { kind, loggedIn: true } }));
  }

  function clearSession(kind) {
    const had = read(KEYS[kind].token);
    write(KEYS[kind].token, null);
    write(KEYS[kind].profile, null);
    if (had) window.dispatchEvent(new CustomEvent("gossip:auth", { detail: { kind, loggedIn: false } }));
  }

  function profile(kind) {
    if (!validToken(kind)) return null;
    try { return JSON.parse(read(KEYS[kind].profile) || "null"); } catch { return null; }
  }

  class ApiError extends Error {
    constructor(message, status, data) {
      super(message);
      this.status = status;
      this.data = data;
    }
  }

  /**
   * auth: "customer" | "staff" | undefined (public).
   * A 401 on an authenticated call means the session is gone: it is cleared and "gossip:expired" fires.
   */
  async function request(path, { method = "GET", body, auth } = {}) {
    const headers = {};
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
    if (auth) {
      const token = validToken(auth);
      if (!token) {
        window.dispatchEvent(new CustomEvent("gossip:expired", { detail: { kind: auth } }));
        throw new ApiError("Please log in first", 401);
      }
      headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined || isForm ? body : JSON.stringify(body),
      });
    } catch {
      throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (auth && res.status === 401) {
        clearSession(auth);
        window.dispatchEvent(new CustomEvent("gossip:expired", { detail: { kind: auth } }));
      }
      throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data);
    }
    return data;
  }

  const q = (params) => {
    const s = new URLSearchParams(
      Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== "")
    ).toString();
    return s ? `?${s}` : "";
  };
  const C = "customer";
  const S = "staff";

  /* Built-in cafe details. The website shows these until the owner fills in "Cafe info" in the admin panel. */
  const CAFE_DEFAULTS = {
    address: "Kursi Road, Bakshi Ka Talab, Uttar Pradesh 226026",
    phone: null,
    email: null,
    hours: null,
    instagramHandle: "@thegossiphub_lko",
    instagramUrl: "https://www.instagram.com/thegossiphub_lko/",
    mapEmbedUrl: "https://www.google.com/maps?q=The+Gossip+Hub+Kursi+Road+Lucknow+226026&z=15&output=embed", // map shown on the Contact page
    mapLink: "https://www.google.com/maps/dir/?api=1&destination=The+Gossip+Hub+Kursi+Road+Lucknow+226026", // "Get directions" button
  };
  /** The backend's cafe document as one flat object; anything empty there falls back to the built-in value. */
  function cafeDetails(doc) {
    const { contact = {}, social = {}, address, openingHours } = doc || {};
    const own = {
      address,
      phone: contact.phone && `+91 ${contact.phone.slice(0, 5)} ${contact.phone.slice(5)}`,
      email: contact.email,
      hours: openingHours,
      instagramHandle: social.instagramHandle,
      instagramUrl: social.instagramUrl,
      mapEmbedUrl: contact.mapEmbedUrl,
      mapLink: contact.mapLink,
    };
    return Object.fromEntries(Object.entries(CAFE_DEFAULTS).map(([k, v]) => [k, own[k] || v]));
  }

  window.GossipAPI = {
    cafeDetails,
    BASE_URL,
    ApiError,
    decodeToken: decode,

    /* â”€â”€ session â”€â”€ */
    getToken: () => validToken(C),
    setToken: (token) => (token ? write(KEYS.customer.token, token) : clearSession(C)),
    isCustomer: () => !!validToken(C),
    isStaff: () => !!validToken(S),
    customer: () => profile(C),
    staff: () => profile(S),
    setCustomer: (c) => write(KEYS.customer.profile, JSON.stringify(c)),
    logout: () => clearSession(C),
    staffLogout: () => clearSession(S),

    health: () => request("/health"),
    sendMessage: (message) => request("/contact", { method: "POST", body: message }),
    cafe: () => request("/cafe"),
    gallery: (params) => request(`/gallery${q(params)}`),

    /* â”€â”€ menu (public) â”€â”€ */
    getMenu: (params) => request(`/menu${typeof params === "string" ? (params ? `?${params}` : "") : q(params)}`),
    getMenuItem: (id) => request(`/menu/${encodeURIComponent(id)}`),
    getCategories: () => request("/menu/categories"),

    /* â”€â”€ customer auth â”€â”€ */
    async register(name, phone, pin) {
      const data = await request("/auth/register", { method: "POST", body: { name, phone, pin } });
      saveSession(C, data.token, data.customer);
      return data;
    },
    async login(phone, pin) {
      const data = await request("/auth/login", { method: "POST", body: { phone, pin } });
      saveSession(C, data.token, data.customer);
      return data;
    },
    async me() {
      const c = await request("/auth/me", { auth: C });
      write(KEYS.customer.profile, JSON.stringify(c));
      return c;
    },

    /* â”€â”€ customer orders â”€â”€ */
    async changePin(currentPin, newPin) {
      const data = await request("/auth/pin", { method: "PATCH", body: { currentPin, newPin }, auth: C });
      saveSession(C, data.token, data.customer);
      return data;
    },

    /* ── customer orders ── */
    placeOrder: (order) => request("/orders", { method: "POST", body: order, auth: C }),
    myOrders: () => request("/orders/mine", { auth: C }),
    myOrder: (id) => request(`/orders/mine/${encodeURIComponent(id)}`, { auth: C }),
    cancelOrder: (id) => request(`/orders/mine/${encodeURIComponent(id)}/cancel`, { method: "PATCH", auth: C }),
    reorder: (id, details) =>
      request(`/orders/mine/${encodeURIComponent(id)}/reorder`, { method: "POST", body: details, auth: C }),
    replaceOrderItems: (id, items, note) =>
      request(`/orders/mine/${encodeURIComponent(id)}/items`, { method: "PUT", body: { items, note }, auth: C }),

    /* â”€â”€ customer extras â”€â”€ */
    myLoyalty: () => request("/loyalty/me", { auth: C }),
    myFavourites: () => request("/customers/me/favourites", { auth: C }),
    addFavourite: (id) => request(`/customers/me/favourites/${encodeURIComponent(id)}`, { method: "POST", auth: C }),
    removeFavourite: (id) => request(`/customers/me/favourites/${encodeURIComponent(id)}`, { method: "DELETE", auth: C }),
    submitRating: (rating) => request("/ratings", { method: "POST", body: rating, auth: C }),

    /* â”€â”€ staff â”€â”€ */
    /* ── coffee catch game ── */
    gameLeaderboard: () => request("/game/leaderboard"),
    myGameScore: () => request("/game/mine", { auth: C }),
    submitGameScore: (nickname, score) => request("/game/score", { method: "POST", body: { nickname, score }, auth: C }),

    /* ── staff ── */
    async staffLogin(username, password) {
      const data = await request("/staff/login", { method: "POST", body: { username, password } });
      saveSession(S, data.token, data.staff);
      return data;
    },
    async changeStaffPassword(currentPassword, newPassword) {
      const data = await request("/staff/password", { method: "PATCH", body: { currentPassword, newPassword }, auth: S });
      saveSession(S, data.token, data.staff);
      return data;
    },
    gameScores: (params) => request(`/game/scores${q(params)}`, { auth: S }),
    resetNickname: (id) => request(`/game/scores/${encodeURIComponent(id)}/reset-nickname`, { method: "PATCH", auth: S }),
    deleteGameScore: (id) => request(`/game/scores/${encodeURIComponent(id)}`, { method: "DELETE", auth: S }),

    /* ── owner ── */
    listStaff: () => request("/staff", { auth: S }),
    createStaff: (username) => request("/staff", { method: "POST", body: { username }, auth: S }),
    deleteStaff: (id) => request(`/staff/${encodeURIComponent(id)}`, { method: "DELETE", auth: S }),

    staffOrders: (params) => request(`/orders${q(params)}`, { auth: S }),
    messages: (params) => request(`/contact${q(params)}`, { auth: S }),
    setMessageStatus: (id, status) =>
      request(`/contact/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status }, auth: S }),
    updateCafe: (cafe) => request("/cafe", { method: "PUT", body: cafe, auth: S }),
    uploadGallery: (formData) => request("/gallery", { method: "POST", body: formData, auth: S }),
    updateGalleryItem: (id, item) => request(`/gallery/${encodeURIComponent(id)}`, { method: "PUT", body: item, auth: S }),
    deleteGalleryItem: (id) => request(`/gallery/${encodeURIComponent(id)}`, { method: "DELETE", auth: S }),
    customerLoyalty: (phone) => request(`/loyalty/customer/${encodeURIComponent(phone)}`, { auth: S }),
    redeemReward: (phone) => request("/loyalty/redeem", { method: "POST", body: { phone }, auth: S }),
    staffRatings: (params) => request(`/ratings${q(params)}`, { auth: S }),
    updateOrderStatus: (id, status, paymentMethod) =>
      request(`/orders/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: paymentMethod ? { status, paymentMethod } : { status },
        auth: S,
      }),
    createMenuItem: (item) => request("/menu", { method: "POST", body: item, auth: S }),
    updateMenuItem: (id, item) => request(`/menu/${encodeURIComponent(id)}`, { method: "PUT", body: item, auth: S }),
    setAvailability: (id, available) =>
      request(`/menu/${encodeURIComponent(id)}/availability`, { method: "PATCH", body: { available }, auth: S }),
    deleteMenuItem: (id) => request(`/menu/${encodeURIComponent(id)}`, { method: "DELETE", auth: S }),
  };
})();
