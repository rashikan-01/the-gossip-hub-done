/* Contact page: sends a message to the cafe (it shows up under Messages in the admin panel). */
(() => {
"use strict";
const API = window.GossipAPI;
const form = document.querySelector("#contact-form");
if (!API || !form) return;

const alertEl = form.querySelector(".form-alert");
const okEl = form.querySelector(".form-notice");
const btn = form.querySelector('button[type="submit"]');
const label = btn.textContent;

/** Same rules as the backend: "+91 98765 43210" → "9876543210". */
function normalizePhone(v) {
  const p = String(v || "").replace(/\D/g, "");
  return p.replace(/^(?:91|0)(?=\d{10}$)/, "");
}
function fillFromAccount() {
  const c = API.customer();
  if (!c) return;
  form.elements.name.value = form.elements.name.value || c.name || "";
  form.elements.phone.value = form.elements.phone.value || c.phone || "";
}
fillFromAccount();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = form.elements;
  const name = f.name.value.trim();
  const phone = normalizePhone(f.phone.value);
  const message = f.message.value.trim();
  okEl.hidden = true;
  alertEl.hidden = true;
  const fail = (field, msg) => {
    alertEl.hidden = false;
    alertEl.textContent = msg;
    if (field) f[field].focus();
  };
  if (name.length < 2 || name.length > 60) return fail("name", "Enter your name (2 to 60 characters).");
  if (!/^[6-9]\d{9}$/.test(phone)) return fail("phone", "Enter a valid 10 digit mobile number.");
  if (message.length < 5 || message.length > 1000) return fail("message", "Your message must be 5 to 1000 characters.");

  btn.disabled = true;
  btn.textContent = "Sending…";
  try {
    await API.sendMessage({ name, phone, message });
    form.reset();
    fillFromAccount();
    okEl.hidden = false;
    okEl.textContent = "Thanks! Your message was sent. We'll call you back if you need a reply.";
  } catch (err) {
    fail(null, err.message);
  }
  btn.disabled = false;
  btn.textContent = label;
});
})();
