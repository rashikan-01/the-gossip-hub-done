/* Staff login: decorative interactions (cup mascot, clock, parallax).
   The actual login logic lives in admin.js; this file only listens to it. */
(() => {
  "use strict";

  const form = document.getElementById("staff-login-form");
  if (!form) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ticket = document.getElementById("sl-ticket");
  const cup = document.getElementById("sl-cup");
  const coffee = document.getElementById("sl-coffee");
  const mouth = document.getElementById("sl-mouth");
  const pupils = [...cup.querySelectorAll(".sl-eye__pupil")];
  const user = form.username;
  const pass = form.password;
  const caps = document.getElementById("sl-caps");

  // admin.js waits this long after a successful login so the cup's happy hop can play
  form.dataset.successDelay = reduce ? "0" : "600";

  /* ── live clock + shift greeting ── */
  const timeEl = document.getElementById("sl-time");
  const shiftEl = document.getElementById("sl-shift");
  const greetEl = document.getElementById("sl-greet");
  const tick = () => {
    const now = new Date();
    const h = now.getHours();
    timeEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const [shift, greet] =
      h < 5 ? ["Late-night crew", "Still up"] :
      h < 12 ? ["Morning shift", "Good morning"] :
      h < 17 ? ["Afternoon shift", "Good afternoon"] :
      h < 22 ? ["Evening shift", "Good evening"] :
      ["Late-night crew", "Night owl"];
    shiftEl.textContent = shift;
    greetEl.textContent = greet;
  };
  tick();
  setInterval(tick, 15000);

  /* ── mascot state ── */
  const MOUTHS = {
    smile: "M60 90 Q67 97 74 90",
    open: "M61 89 Q67 99 73 89 Z",
    flat: "M61 92 H73",
    frown: "M60 95 Q67 88 74 95",
    grin: "M57 88 Q67 102 77 88 Z",
  };
  const setMouth = (k) => mouth.setAttribute("d", MOUTHS[k]);
  const setState = (s) => { cup.dataset.state = s; };

  const look = (dx, dy) => {
    const x = Math.max(-1, Math.min(1, dx)) * 3.5;
    const y = Math.max(-1, Math.min(1, dy)) * 3.5;
    pupils.forEach((p) => p.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`));
  };

  // follow the pointer when nothing is focused
  let following = true;
  window.addEventListener("pointermove", (e) => {
    if (following) {
      const r = cup.getBoundingClientRect();
      look((e.clientX - (r.left + r.width / 2)) / 220, (e.clientY - (r.top + r.height / 2)) / 220);
    }
    if (!reduce) parallax(e);
  });

  // reading the username as it is typed
  const readUser = () => {
    const len = user.value.length;
    const pos = Math.min(len, 24) / 24;
    look(-1 + pos * 2, 0.9);
    setMouth(len ? "open" : "smile");
  };
  user.addEventListener("focus", () => { following = false; setState("reading"); readUser(); });
  user.addEventListener("input", readUser);
  user.addEventListener("blur", () => { following = true; setState(""); setMouth("smile"); });

  // covering its eyes for the password, filling with coffee as it grows
  const fill = () => {
    const level = Math.min(pass.value.length, 12) / 12; // 0..1
    coffee.setAttribute("y", String(122 - level * 78));
  };
  const peekState = () => setState(pass.type === "text" ? "peek" : "shy");
  pass.addEventListener("focus", () => { following = false; peekState(); setMouth("flat"); });
  pass.addEventListener("input", fill);
  pass.addEventListener("blur", () => { following = true; setState(""); setMouth("smile"); });
  // the Show/Hide button flips the input type (handled in admin.js); react after it
  form.querySelector("[data-pin-toggle]").addEventListener("click", () => {
    setTimeout(() => { peekState(); pass.focus(); }, 0);
  });

  // caps lock hint
  const capsCheck = (e) => { if (e.getModifierState) caps.hidden = !e.getModifierState("CapsLock"); };
  pass.addEventListener("keydown", capsCheck);
  pass.addEventListener("keyup", capsCheck);
  pass.addEventListener("blur", () => { caps.hidden = true; });

  /* ── outcomes (events dispatched by admin.js) ── */
  form.addEventListener("staff-login:error", () => {
    fill();
    setState("sad");
    setMouth("frown");
    ticket.classList.remove("is-shake");
    void ticket.offsetWidth; // restart animation
    ticket.classList.add("is-shake");
    setTimeout(() => { if (cup.dataset.state === "sad") { setState(document.activeElement === pass ? "shy" : ""); setMouth("smile"); } }, 1600);
  });
  form.addEventListener("staff-login:success", () => {
    coffee.setAttribute("y", "44");
    setState("happy");
    setMouth("grin");
    ticket.classList.add("is-done");
  });

  /* ── brand illustration drifts with the pointer ── */
  const brand = document.querySelector(".sl-brand");
  let raf = 0;
  function parallax(e) {
    if (!brand || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      brand.style.setProperty("--px", `${(-nx * 24).toFixed(1)}px`);
      brand.style.setProperty("--py", `${(-ny * 18).toFixed(1)}px`);
    });
  }

  // ripple on the submit button
  form.querySelector(".sl-submit").addEventListener("pointerdown", (e) => {
    if (reduce) return;
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    const s = document.createElement("span");
    s.className = "sl-ripple";
    s.style.left = `${e.clientX - r.left}px`;
    s.style.top = `${e.clientY - r.top}px`;
    b.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  });
})();
