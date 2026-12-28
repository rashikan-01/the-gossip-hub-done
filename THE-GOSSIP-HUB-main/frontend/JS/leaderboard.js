/* Coffee Catch leaderboard: top 10, personal best and saving scores.
   The game itself is in script.js and fires "gossip:game-over" when a round ends. */
(() => {
"use strict";

const API = window.GossipAPI;
const listEl = document.querySelector("#gh-board-list");
const mineEl = document.querySelector("#gh-board-mine");
const saveEl = document.querySelector("#gh-game-save");
if (!API || !listEl || !mineEl || !saveEl) return;

const PENDING = "gossip-hub-game-score"; // unsaved score; survives the trip to the login page
const NEXT = encodeURIComponent("index.html#coffee-game");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const beans = (n) => `${n} bean${n === 1 ? "" : "s"}`;

let mine = null; // { nickname, bestScore } or null
let board = null; // null until loaded
let boardError = "";
let saving = false;
let pending = 0;
try { pending = Math.max(0, parseInt(sessionStorage.getItem(PENDING), 10) || 0); } catch {}
function setPending(n) {
  pending = n;
  try { n ? sessionStorage.setItem(PENDING, String(n)) : sessionStorage.removeItem(PENDING); } catch {}
}

/* ── leaderboard ── */
function renderBoard() {
  if (boardError) {
    listEl.innerHTML = `<li class="gh-board__empty">Couldn't load the leaderboard. <button type="button" class="gh-board__link" data-board-retry>Try again</button></li>`;
  } else if (board) {
    // The API returns no ids and nicknames can repeat, so only mark a row that is certainly this player's.
    const same = mine ? board.filter((r) => r.nickname === mine.nickname && r.bestScore === mine.bestScore) : [];
    const me = same.length === 1 ? same[0] : null;
    listEl.innerHTML = board.length
      ? board.map((r) => `
        <li class="gh-board__row ${r === me ? "is-me" : ""}">
          <span class="gh-board__rank">${r.rank}</span>
          <span class="gh-board__name">${esc(r.nickname)}${r === me ? ` <span class="gh-board__you">You</span>` : ""}</span>
          <span class="gh-board__score">${beans(r.bestScore)}</span>
        </li>`).join("")
      : `<li class="gh-board__empty">No scores yet. Play a round and be the first!</li>`;
  }
  mineEl.innerHTML = mine
    ? `Your best: <strong>${beans(mine.bestScore)}</strong> as ${esc(mine.nickname)}`
    : API.isCustomer() ? "Play a round to set your first score."
    : `<a class="gh-board__link" href="login.html?next=${NEXT}">Log in</a> to save your score.`;
}

async function loadBoard() {
  try { board = await API.gameLeaderboard(); boardError = ""; }
  catch (err) { boardError = err.message; }
  renderBoard();
}

async function loadMine() {
  if (!API.isCustomer()) { mine = null; return; }
  try { mine = await API.myGameScore(); }
  catch (err) { if (err.status === 404 || err.status === 401) mine = null; }
}

/* ── saving a score ── */
function renderSave(message = "", isError = false) {
  const note = message ? `<p class="gh-save__msg ${isError ? "is-error" : ""}">${esc(message)}</p>` : "";
  saveEl.hidden = !pending && !message;
  if (!pending) { saveEl.innerHTML = note; return; }
  if (!API.isCustomer()) {
    saveEl.innerHTML = `${note}
      <p><strong>${beans(pending)}!</strong> Log in to put it on the leaderboard. We'll keep this score for you.</p>
      <div class="gh-save__row">
        <a class="gh-game__button" href="login.html?next=${NEXT}">Log in</a>
        <a class="gh-board__link" href="login.html?tab=register&next=${NEXT}">Create an account</a>
      </div>`;
  } else if (mine) {
    saveEl.innerHTML = `${note}<div class="gh-save__row"><button type="button" class="gh-game__button" data-save-retry ${saving ? "disabled" : ""}>${saving ? "Saving…" : `Save ${beans(pending)}`}</button></div>`;
  } else {
    saveEl.innerHTML = `${note}
      <form class="gh-save__form" novalidate>
        <label for="gh-save-nick"><strong>${beans(pending)}!</strong> Pick a nickname for the leaderboard</label>
        <div class="gh-save__row">
          <input class="gh-field" id="gh-save-nick" name="nickname" type="text" minlength="2" maxlength="24" autocomplete="off" placeholder="e.g. Bean Queen" />
          <button type="submit" class="gh-game__button">Save score</button>
        </div>
        <p class="gh-save__hint">Everyone can see this name, so don't use your full name or number.</p>
      </form>`;
  }
}

async function save(nickname) {
  if (saving || !pending) return;
  const score = pending;
  saving = true;
  const btn = saveEl.querySelector("button");
  if (btn) { btn.disabled = true; btn.textContent = "Saving…"; }
  try {
    const res = await API.submitGameScore(nickname, score);
    mine = { nickname: res.nickname, bestScore: res.bestScore };
    saving = false;
    if (pending === score) setPending(0);
    renderSave(res.isNewBest ? `New personal best: ${beans(res.bestScore)}! It's saved.` : `Your best is still ${beans(res.bestScore)}.`);
    if (res.isNewBest) await loadBoard(); else renderBoard();
  } catch (err) {
    saving = false;
    renderSave(err.status === 401 ? "Your session has ended." : err.message, true);
    const input = saveEl.querySelector("#gh-save-nick");
    if (input) input.value = nickname;
    renderBoard();
  }
}

/** Decide what to do with the pending score: save it, ask for a nickname or ask to log in. */
async function handlePending() {
  if (!pending) return;
  const wasLoggedIn = API.isCustomer();
  await loadMine(); // staff may have changed the nickname or removed the score since the page opened
  if (wasLoggedIn && !API.isCustomer()) {
    renderBoard();
    return renderSave("Your session has ended.", true);
  }
  if (API.isCustomer() && mine) {
    if (pending <= mine.bestScore) {
      setPending(0);
      return renderSave(`Your best is still ${beans(mine.bestScore)}. Go again?`);
    }
    renderSave();
    return save(mine.nickname);
  }
  renderSave();
}

window.addEventListener("gossip:game-over", (e) => {
  const score = e.detail.score;
  if (score > pending) setPending(score);
  handlePending();
});
saveEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const nickname = e.target.nickname.value.trim();
  if (nickname.length < 2 || nickname.length > 24) {
    renderSave("Nickname must be 2 to 24 characters.", true);
    const input = saveEl.querySelector("#gh-save-nick");
    input.value = nickname;
    return input.focus();
  }
  save(nickname);
});
saveEl.addEventListener("click", (e) => { if (e.target.closest("[data-save-retry]") && mine) save(mine.nickname); });
listEl.addEventListener("click", (e) => { if (e.target.closest("[data-board-retry]")) loadBoard(); });

(async () => {
  await Promise.all([loadMine(), loadBoard()]);
  renderBoard();
  handlePending(); // a score earned before logging in
})();
})();
