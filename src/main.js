// Boots QMC accounts against Convex: sign-in, then the app with a data layer
// that stores every record in the Convex database.
import { ConvexClient, ConvexHttpClient } from "convex/browser";
import { makeFunctionReference as fn } from "convex/server";
import { AuthClient, defaultStorage } from "@convex-dev/auth/browser";
import { startApp } from "./app.js";
import { PollClient } from "./pollclient.js";

const $ = (id) => document.getElementById(id);
const url = import.meta.env.VITE_CONVEX_URL;

const API = {
  signIn: fn("auth:signInWithUsernamePassword"),
  signUp: fn("auth:signUpWithUsernamePassword"),
  refresh: fn("auth:refreshSession"),
  signOut: fn("auth:signOut"),
  changePassword: fn("members:changeMyPassword"),
  me: fn("members:me"),
  names: fn("members:names"),
  members: fn("members:list"),
  setRole: fn("members:setRole"),
  removeMember: fn("members:remove"),
  addUser: fn("members:addUser"),
  renameUser: fn("members:rename"),
  resetPw: fn("members:resetPassword"),
  changes: fn("members:recentChanges"),
  tagDevice: fn("security:tagDevice"),
  logFailed: fn("security:logFailed"),
  history: fn("security:history"),
  list: fn("records:list"),
  get: fn("records:get"),
  set: fn("records:set"),
  remove: fn("records:remove"),
  legacyPending: fn("records:legacyPending"),
  migrateLegacy: fn("records:migrateLegacy"),
};

if (!url) {
  $("gateLoading").textContent = "VITE_CONVEX_URL set nahi hai — deployment settings check karein.";
  throw new Error("Missing VITE_CONVEX_URL");
}

// Some networks block *.convex.cloud. Check once; if it cannot be reached, go through this site's own
// /_cvx proxy (see vercel.json) with polling instead of the live websocket.
const canReachConvex = async () => {
  try {
    await Promise.race([
      fetch(url + "/version", { mode: "no-cors", cache: "no-store" }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 6000)),
    ]);
    return true;
  } catch {
    return false;
  }
};
const viaProxy = location.protocol.startsWith("http") && !/localhost|127\.0\.0\.1/.test(location.hostname) && !(await canReachConvex());
const baseUrl = viaProxy ? location.origin + "/_cvx" : url;
const client = viaProxy ? new PollClient(baseUrl) : new ConvexClient(url);
const http = new ConvexHttpClient(baseUrl);
const auth = new AuthClient({
  mode: "spa",
  authApi: {
    refreshSession: (refreshToken) => http.mutation(API.refresh, { refreshToken }),
    signOut: async (refreshToken) => {
      await http.mutation(API.signOut, { refreshToken });
    },
  },
  storage: defaultStorage(),
  storageNamespace: url,
});

/* ---------- connection banner: tell the user when the live link to the server is down ---------- */
{
  let t = 0;
  const bar = document.createElement("div");
  bar.id = "netBanner";
  bar.setAttribute("role", "status");
  bar.hidden = true;
  bar.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:300;max-width:92vw;padding:10px 16px;border-radius:12px;background:#92400e;color:#fff;font:600 14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)";
  bar.textContent = "Server se rabta toot gaya — connection wapas aane par changes khud save ho jayenge. Is page ko band na karein.";
  document.body.append(bar);
  let lt = 0;
  const live = (on) => {
    const b = document.getElementById("liveBadge");
    if (!b) return;
    clearTimeout(lt);
    const set = (cls, txt, tip) => { b.className = "live " + cls; b.querySelector("b").textContent = txt; b.title = tip; };
    if (on) set("on", "Live", viaProxy ? "Database connected (refreshes every few seconds)" : "Database connected: live sync");
    else lt = setTimeout(() => set("off", "Offline", "Database not reachable: changes will save when the connection returns"), 3000);
  };
  client.subscribeToConnectionState((st) => {
    clearTimeout(t);
    live(!!st.isWebSocketConnected);
    if (st.isWebSocketConnected) { bar.hidden = true; return; }
    t = setTimeout(() => { bar.hidden = false; }, 8000);
  });
}

/* ---------- error mapping: Convex errors -> codes the app understands ---------- */
const codeOf = (e) => {
  const c = e?.data?.code;
  if (c === "FORBIDDEN" || c === "UNAUTHENTICATED") return "invalid_argument";
  return "unavailable";
};
const wrap = async (p) => {
  try {
    return await p;
  } catch (e) {
    throw { code: codeOf(e), message: e?.data?.message || String(e?.message || e) };
  }
};

/* ---------- data layer with the same shape the app already uses ---------- */
function makeDb() {
  const docSnap = (id, r) => ({
    id,
    exists: !!r,
    data: () => (r ? r.data : undefined),
    metadata: { fromCache: false, hasPendingWrites: false },
  });
  const doc = (path) => {
    const id = path.slice(path.indexOf("/") + 1);
    return {
      id,
      path,
      get: async () => docSnap(id, await wrap(client.query(API.get, { path }))),
      set: (data) => wrap(client.mutation(API.set, { path, data })),
      delete: () => wrap(client.mutation(API.remove, { path })),
      onSnapshot(next, error) {
        const u = client.onUpdate(API.get, { path }, (r) => next(docSnap(id, r)), (e) => error && error({ code: codeOf(e), message: String(e) }));
        return () => u();
      },
    };
  };
  const collection = (coll) => {
    const make = (fromKey) => ({
      path: coll,
      doc: (id) => doc(coll + "/" + id),
      where: (_field, _op, value) => make(value),
      onSnapshot(next, error) {
        const args = fromKey === undefined ? { coll } : { coll, fromKey };
        const u = client.onUpdate(
          API.list,
          args,
          (rows) =>
            next({
              docs: rows.map((r) => docSnap(r.key, r)),
              size: rows.length,
              empty: rows.length === 0,
              metadata: { fromCache: false, hasPendingWrites: false },
            }),
          (e) => error && error({ code: codeOf(e), message: String(e) }),
        );
        return () => u();
      },
    });
    return make(undefined);
  };
  return { doc, collection };
}

function makeUser(me) {
  const admin = me.role === "owner" || me.role === "admin";
  return {
    me: async () => ({ id: me.userId, name: me.username, isOwner: me.role === "owner", canEdit: admin, email: null, avatarUrl: "", color: "#00a862" }),
    isOwner: async () => me.role === "owner",
    canEdit: async () => admin,
    can: async (name) => (name === "data.write" ? me.role !== "viewer" && me.role !== "director" : admin),
    id: async () => me.userId,
    name: async () => me.username,
    profiles: async (ids) => {
      const list = await client.query(API.names, {});
      const map = Object.fromEntries(list.map((x) => [x.userId, x.username]));
      return Object.fromEntries([...new Set([].concat(ids))].map((id) => [id, { id, name: map[id] || "", avatarUrl: "", color: "#00a862", email: null, isMe: id === me.userId, guest: false, roles: null }]));
    },
  };
}

const downloads = {
  save: async ({ filename, data }) => {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return { status: "saved" };
  },
};

/* ---------- sign-in screen ---------- */
// Short passwords (6–9 characters) get a fixed suffix before they reach the auth library, which needs 8+.
// The server applies the same rule when it sets or changes a password (convex/members.ts).
const PW_PAD = "\u00b7qmc-pw\u00b7";
const libPw = (p) => (p.length >= 10 ? p : p + PW_PAD);
let signUpMode = false;
const ERR = {
  INVALID_CREDENTIALS: "Username ya password ghalat hai.",
  USER_NOT_FOUND: "Username ya password ghalat hai.",
  RATE_LIMITED: "Bohat zyada ghalat koshishen — account thori der ke liye lock hai.",
  PASSWORD_TOO_SHORT: "Password chhota hai.",
  PASSWORD_TOO_LONG: "Password bohat lamba hai.",
  PASSWORD_TOO_COMMON: "Ye password bohat aam hai — koi aur chunein.",
  PASSWORD_HAS_SURROUNDING_WHITESPACE: "Password ke shuru/aakhir mein space na rakhein.",
  USERNAME_TOO_SHORT: "Username chhota hai.",
  USERNAME_TOO_LONG: "Username bohat lamba hai.",
  USERNAME_HAS_SURROUNDING_WHITESPACE: "Username ke shuru/aakhir mein space na rakhein.",
  USERNAME_HAS_INVALID_CHARACTERS: "Username mein sirf haroof, number, . _ - istemal karein.",
  USERNAME_TAKEN: "Ye username pehle se liya ja chuka hai.",
};
const errText = (u) => {
  if (!u) return "Kuch ghalat ho gaya — dobara try karein.";
  const base = ERR[u.error] || "Sign-in nahi ho saka (" + u.error + ").";
  if (u.minimumLength) return `${base} Kam az kam ${u.minimumLength} characters.`;
  if (u.retryAfterMs) return `${base} ${Math.ceil(u.retryAfterMs / 60000)} minute baad try karein.`;
  return base;
};

/* password rules + strength */
const COMMON = ["123456", "1234567", "111111", "000000", "654321", "123123", "121212", "qwerty", "abc123", "123abc", "admin1", "qmc123", "qmc1234", "password", "12345678", "123456789", "qwerty123", "11111111", "pakistan", "password1", "abc12345", "iloveyou", "admin123", "qmc12345"];
const RULES = [
  ["6+ characters", (p) => p.length >= 6],
  ["Harf (a-z)", (p) => /[A-Za-z]/.test(p)],
  ["Number (0-9)", (p) => /\d/.test(p)],
  ["Bara + chhota harf", (p) => /[a-z]/.test(p) && /[A-Z]/.test(p)],
  ["Nishan (!@#…)", (p) => /[^A-Za-z0-9]/.test(p)],
  ["Aam password nahi", (p) => p.length > 0 && !COMMON.includes(p.toLowerCase())],
];
const REQUIRED = [0, 5]; // 6+ characters and not a common password
const SIGNUP_MIN = 10; // self sign-up still goes through the library, which needs 10+
function strength(p, meterEl, rulesEl, min = 6) {
  const ok = RULES.map(([, f]) => f(p));
  ok[0] = p.length >= min;
  const score = ok.filter(Boolean).length + (p.length >= 12 ? 1 : 0);
  const pct = Math.min(100, Math.round((score / 7) * 100));
  const col = pct < 45 ? "var(--red)" : pct < 75 ? "var(--warn)" : "var(--g)";
  meterEl.style.width = (p ? pct : 0) + "%";
  meterEl.style.background = col;
  rulesEl.innerHTML = RULES.map(([t], i) => `<li class="${ok[i] ? "ok" : ""}">${i === 0 ? min + "+ characters" : t}${REQUIRED.includes(i) ? "" : " <span style='opacity:.6'>(better)</span>"}</li>`).join("");
  return REQUIRED.every((i) => ok[i]);
}
const device = () => {
  const ua = navigator.userAgent;
  const b = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const o = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  return `${b}${o ? " on " + o : ""}`;
};

// IP + place as seen by Vercel (see api/whoami.js); null if unavailable, so sign-in never depends on it.
const getGeo = async () => {
  try {
    const r = await timed(fetch("/api/whoami", { cache: "no-store" }), 4000);
    if (!r.ok) return null;
    const g = await r.json();
    return g && typeof g.ip === "string" ? { ip: g.ip, city: g.city || "", region: g.region || "", country: g.country || "" } : null;
  } catch { return null; }
};
const timed = (p, ms) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
const REMEMBER = "qmc-remember-username";
try {
  const u = localStorage.getItem(REMEMBER);
  if (u) { $("gUser").value = u; $("gRemember").checked = true; }
} catch {}
const fails = {};
let lockUntil = 0, lockTimer = 0;
function lockCountdown() {
  clearInterval(lockTimer);
  const tick = () => {
    const left = Math.ceil((lockUntil - Date.now()) / 1000);
    if (left <= 0) { clearInterval(lockTimer); $("gBtn").disabled = false; $("gBtn").textContent = signUpMode ? "Create account" : "Sign in"; return; }
    $("gBtn").disabled = true;
    $("gBtn").textContent = `Locked · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  };
  tick();
  lockTimer = setInterval(tick, 1000);
}
function setMode(up) {
  signUpMode = up;
  $("gateTitle").textContent = up ? "Naya account" : "Sign in";
  $("gateSub").textContent = up ? "Username aur mazboot password chunein. Owner role dega to app khulegi." : "Apna username aur password likhein.";
  $("gBtn").textContent = up ? "Create account" : "Sign in";
  $("gToggle").textContent = up ? "Pehle se account hai? Sign in" : "Naya account banayein";
  $("gPass").autocomplete = up ? "new-password" : "current-password";
  $("gStrength").hidden = !up;
  $("gConfirmWrap").hidden = !up;
  $("gErr").textContent = "";
  $("gTries").textContent = "";
  if (up) strength($("gPass").value, $("gMeter"), $("gRules"), SIGNUP_MIN);
}
$("gToggle").onclick = () => setMode(!signUpMode);
$("gShow").onclick = () => {
  const show = $("gPass").type === "password";
  $("gPass").type = show ? "text" : "password";
  $("gPass2").type = $("gPass").type;
  $("gShow").textContent = show ? "Hide" : "Show";
  $("gShow").setAttribute("aria-label", show ? "Hide password" : "Show password");
};
const capsCheck = (e) => { $("gCaps").textContent = e.getModifierState && e.getModifierState("CapsLock") ? "Caps Lock on hai" : ""; };
["keydown", "keyup"].forEach((t) => { $("gPass").addEventListener(t, capsCheck); $("gPass2").addEventListener(t, capsCheck); });
$("gPass").addEventListener("input", () => { if (signUpMode) strength($("gPass").value, $("gMeter"), $("gRules"), SIGNUP_MIN); });

$("gateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (Date.now() < lockUntil) return;
  const username = $("gUser").value.trim();
  const password = $("gPass").value;
  $("gErr").textContent = "";
  if (!username || !password) { $("gErr").textContent = "Username aur password dono likhein."; return; }
  if (signUpMode) {
    if (!strength(password, $("gMeter"), $("gRules"), SIGNUP_MIN)) { $("gErr").textContent = "Password must be at least 10 characters for self sign-up, and not a common password."; return; }
    if (password !== $("gPass2").value) { $("gErr").textContent = "Dono password ek jaise nahi."; return; }
  }
  $("gBtn").disabled = true;
  try {
    // Over plain HTTPS (not the live socket) so it answers or fails even when websockets are blocked.
    const r = await timed(http.mutation(signUpMode ? API.signUp : API.signIn, { username, password: libPw(password) }), 30000);
    if (r.status === "complete") {
      try { $("gRemember").checked ? localStorage.setItem(REMEMBER, username) : localStorage.removeItem(REMEMBER); } catch {}
      await auth.setSession(r.tokens);
      $("gPass").value = $("gPass2").value = "";
      delete fails[username.toLowerCase()];
      getGeo().then((geo) => client.mutation(API.tagDevice, { device: device(), ...(geo ? { geo } : {}) })).catch(() => {});
    } else {
      const u = r.userError;
      $("gErr").textContent = errText(u);
      if (!signUpMode) {
        const k = username.toLowerCase();
        fails[k] = (fails[k] || 0) + 1;
        $("gTries").textContent = u?.error === "RATE_LIMITED" ? "" : `${fails[k]} ghalat koshish${fails[k] > 1 ? "en" : ""}`;
        getGeo().then((geo) => client.mutation(API.logFailed, { username, reason: u?.error || "ERROR", device: device(), ...(geo ? { geo } : {}) })).catch(() => {});
        if (u?.error === "RATE_LIMITED") { lockUntil = Date.now() + (u.retryAfterMs || 60000); lockCountdown(); }
      }
    }
  } catch (err) {
    $("gErr").textContent = err && err.message === "timeout"
      ? "Server jawab nahi de raha — thori der baad dobara koshish karein."
      : err instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(String(err && err.message))
        ? "Server se rabta nahi ho saka — internet check karein."
        : "Server ne error diya: " + String((err && (err.data?.message || err.message)) || err).replace(/\[CONVEX[^\]]*\]|\[Request ID: [^\]]*\]|Server Error|Uncaught Error:?/g, "").trim().slice(0, 140);
  } finally {
    if (Date.now() >= lockUntil) $("gBtn").disabled = false;
  }
});
const doSignOut = async () => {
  try { await auth.signOut(); } finally { location.reload(); }
};
$("gpOut").onclick = doSignOut;
document.querySelectorAll("[data-logout]").forEach((b) => (b.onclick = doSignOut));

/* ---------- inactivity auto-logout ---------- */
const IDLE_MS = 15 * 60 * 1000, WARN_S = 60;
let lastActive = Date.now(), idleTimer = 0, warnTimer = 0;
function startIdleWatch() {
  const bump = () => { if ($("idle").hidden) lastActive = Date.now(); };
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((t) => addEventListener(t, bump, { passive: true, capture: true }));
  idleTimer = setInterval(() => {
    if (!$("idle").hidden) return;
    if (Date.now() - lastActive >= IDLE_MS) {
      let left = WARN_S;
      $("idleN").textContent = left;
      $("idle").hidden = false;
      $("idleStay").focus();
      warnTimer = setInterval(() => {
        left -= 1;
        $("idleN").textContent = left;
        if (left <= 0) { clearInterval(warnTimer); doSignOut(); }
      }, 1000);
    }
  }, 5000);
  $("idleStay").onclick = () => { clearInterval(warnTimer); $("idle").hidden = true; lastActive = Date.now(); };
}

/* ---------- boot ---------- */
let started = false;
let meNow = null;
let loadWatch = 0;
function showGate(state) {
  clearTimeout(loadWatch);
  $("gateLoading").textContent = "Connecting…";
  if (state === "loading") {
    // If the server never answers (blocked network, VPN, firewall) say so instead of waiting forever.
    loadWatch = setTimeout(() => {
      $("gateLoading").innerHTML = "";
      const m = document.createElement("div");
      m.textContent = "Server se connection nahi ban raha — internet, VPN ya firewall check karein, phir dobara koshish karein.";
      const b = document.createElement("button");
      b.type = "button"; b.className = "alt"; b.textContent = "Dobara koshish karein";
      b.onclick = () => location.reload();
      $("gateLoading").append(m, b);
    }, 12000);
  }
  $("gateLoading").hidden = state !== "loading";
  $("gateForm").hidden = state !== "form";
  $("gatePending").hidden = state !== "pending";
  if (state === "form") setTimeout(() => $("gUser").focus(), 0);
}
function boot(me) {
  if (started) {
    // Role changed while the app is open: reload so every screen applies it.
    if (meNow && me && me.role !== meNow.role) location.reload();
    return;
  }
  meNow = me;
  if (!me) return showGate("form");
  if (me.role === "pending") {
    $("gpName").textContent = me.username;
    return showGate("pending");
  }
  started = true;
  const admin = me.role === "owner" || me.role === "admin";
  (admin ? moveOldData() : Promise.resolve()).then(() => launch(me));
}
// Data saved in the old single table is moved into the per-kind tables once (admin sign-in).
async function moveOldData() {
  try {
    if (!(await client.query(API.legacyPending, {}))) return;
    for (let i = 0; i < 200; i++) {
      const r = await client.mutation(API.migrateLegacy, {});
      if (!r.left) break;
    }
  } catch (e) { console.warn("data move skipped", e); }
}
function launch(me) {
  const db = makeDb();
  const user = makeUser(me);
  window.__hr = me.role === "hr";
  window.__role = me.role;
  window.claude = {
    use: async (name) => ({ db, user, downloads })[name] ?? null,
  };
  document.body.classList.remove("locked");
  $("gate").hidden = true;
  startApp();
  extras(me);
  startIdleWatch();
}

/* ---------- users, password, server log ---------- */
function extras(me) {
  const admin = me.role === "owner" || me.role === "admin";
  strength("", $("pwMeter"), $("pwRules"));
  $("pwNew").addEventListener("input", () => strength($("pwNew").value, $("pwMeter"), $("pwRules")));
  $("pwForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!strength($("pwNew").value, $("pwMeter"), $("pwRules"))) { $("pwMsg").textContent = "New password must be at least 6 characters and not a common password."; return; }
    const r = await client
      .mutation(API.changePassword, { currentPassword: $("pwOld").value, newPassword: $("pwNew").value })
      .catch(() => null);
    if (r && r.success) {
      $("pwMsg").textContent = "Password badal gaya.";
      $("pwOld").value = $("pwNew").value = "";
    } else $("pwMsg").textContent = r ? errText(r.userError) : "Password nahi badla — dobara try karein.";
  });
  const escH = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const REASON = { INVALID_CREDENTIALS: "Ghalat password", USER_NOT_FOUND: "Username nahi mila", RATE_LIMITED: "Locked (bohat koshishen)" };
  $("myBox2").hidden = !admin;
  if (admin) {
  if (admin) $("lhSub").textContent = "Sab users ke sign-in aur ghalat koshishen — IP, location, device ke saath (aakhri 1000).";
  let lhRows = [];
  const lhPlace = (r) => [r.city, r.region, r.country].filter(Boolean).join(", ");
  const lhView = () => {
    const f = $("lhFilter").value, q = $("lhSearch").value.trim().toLowerCase();
    return lhRows.filter((r) => (f === "all" || (f === "ok") === r.success) && (!q || [r.username, r.ip, lhPlace(r), r.device, REASON[r.reason] || r.reason].join(" ").toLowerCase().includes(q)));
  };
  const lhDraw = () => {
    const v = lhView(), fails = lhRows.filter((r) => !r.success).length;
    $("lhCount").textContent = `${v.length} of ${lhRows.length} shown · ${fails} failed`;
    $("lhT").tBodies[0].innerHTML =
      v.map((r) => `<tr><td>${new Date(r.at).toLocaleString("en-GB")}</td><td class="l">${escH(r.username)}</td><td class="l">${r.success ? "Signed in" : `<span class="neg">Failed · ${escH(REASON[r.reason] || r.reason || "")}</span>`}</td><td class="l">${escH(r.ip || "")}</td><td class="l">${escH(lhPlace(r))}</td><td class="l">${escH(r.device || "")}</td></tr>`).join("") ||
      '<tr><td colspan="6" class="empty">Abhi koi record nahi.</td></tr>';
  };
  $("lhTools").hidden = !admin;
  $("lhFilter").onchange = lhDraw;
  $("lhSearch").oninput = lhDraw;
  $("lhCsv").onclick = () => {
    const q = (x) => `"${String(x ?? "").replace(/"/g, '""')}"`;
    const lines = [["When", "Username", "Result", "Reason", "IP", "City", "Region", "Country", "Device"].map(q).join(",")].concat(
      lhView().map((r) => [new Date(r.at).toLocaleString("en-GB"), r.username, r.success ? "Signed in" : "Failed", REASON[r.reason] || r.reason || "", r.ip, r.city, r.region, r.country, r.device].map(q).join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv" }));
    a.download = "QMC login history.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  client.onUpdate(API.history, {}, (rows) => { lhRows = rows; lhDraw(); });
  }
  if (!admin) return;
  $("usersBox").hidden = false;
  $("srvLogBox").hidden = false;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ROLES = { owner: "Owner", admin: "Admin", accountant: "Accountant", viewer: "Viewer", director: "Director", manager: "Manager", accounts_manager: "Accounts manager", hr: "HR manager", pending: "Pending (no access)" };
  let rmId = null, edId = null, rsId = null, lastList = [];
  const say = (t) => { $("usersMsg").dataset.keep = "1"; $("usersMsg").textContent = t; };
  const drawUsers = (list) => {
    const rows = [...list].sort((a, b) => (a.role === "pending" ? -1 : 0) - (b.role === "pending" ? -1 : 0) || a.joined - b.joined);
    $("usersT").tBodies[0].innerHTML = rows
      .map((m) => {
        const locked = m.role === "owner" || (me.role !== "owner" && m.role === "admin");
        const opts = ["admin", "accountant", "manager", "accounts_manager", "hr", "director", "viewer", "pending"]
          .filter((r) => me.role === "owner" || r !== "admin")
          .map((r) => `<option value="${r}"${r === m.role ? " selected" : ""}>${ROLES[r]}</option>`)
          .join("");
        const canManage = me.role === "owner" || (m.role !== "admin" && m.role !== "owner");
        const self = m.userId === me.userId;
        const uid = esc(m.userId);
        const nameCell = edId === m.userId
          ? `<input data-ename="${uid}" value="${esc(m.username)}" aria-label="Username" autocapitalize="none" style="min-height:36px;width:100%;min-width:150px">`
          : `<b>${esc(m.username || "(no name)")}</b>${self ? ' <span class="hint">· you</span>' : ""}`;
        let act = "";
        if (edId === m.userId) act = `<span style="display:flex;gap:6px"><button class="btn-sm primary" data-esave="${uid}">Save</button><button class="btn-sm" data-ecancel>Cancel</button></span>`;
        else if (rsId === m.userId) act = `<span style="display:flex;gap:6px;flex-wrap:wrap"><input type="password" data-rspw="${uid}" placeholder="New password (6+)" autocomplete="new-password" aria-label="New password" style="min-height:36px;min-width:170px"><button class="btn-sm primary" data-rsgo="${uid}">Set password</button><button class="btn-sm" data-ecancel>Cancel</button></span>`;
        else if (rmId === m.userId) act = `<span style="display:flex;gap:6px"><button class="btn-danger btn-sm" data-rmgo="${uid}">Haan, delete</button><button class="btn-sm" data-rmx>Cancel</button></span>`;
        else if (canManage) act = `<span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn-sm" data-ued="${uid}">Edit</button>${self ? "" : `<button class="btn-sm" data-urs="${uid}">Reset password</button>`}${m.role === "owner" || self ? "" : `<button class="btn-sm" data-rm="${uid}">Delete</button>`}</span>`;
        return `<tr><td class="l">${nameCell}</td><td class="l">${locked ? ROLES[m.role] : `<select data-uid="${uid}" aria-label="Role">${opts}</select>`}</td><td>${new Date(m.joined).toLocaleDateString("en-GB")}</td><td class="l">${act}</td></tr>`;
      })
      .join("");
    const pend = rows.filter((m) => m.role === "pending").length;
    if (!$("usersMsg").dataset.keep) $("usersMsg").textContent = pend ? `${pend} naye account role ka intezar kar rahe hain.` : "";
  };
  client.onUpdate(API.members, {}, (list) => { lastList = list; drawUsers(list); });
  $("usersT").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rm],[data-rmgo],[data-rmx],[data-ued],[data-esave],[data-ecancel],[data-urs],[data-rsgo]");
    if (!b) return;
    if (b.dataset.ued) { edId = b.dataset.ued; rsId = rmId = null; say(""); return drawUsers(lastList); }
    if (b.dataset.urs) { rsId = b.dataset.urs; edId = rmId = null; say(""); return drawUsers(lastList); }
    if (b.dataset.rm) { rmId = b.dataset.rm; edId = rsId = null; return drawUsers(lastList); }
    if ("rmx" in b.dataset || "ecancel" in b.dataset) { rmId = edId = rsId = null; return drawUsers(lastList); }
    if (b.dataset.esave) {
      const un = b.closest("tr").querySelector("[data-ename]").value.trim();
      if (!/^[A-Za-z0-9._-]{3,32}$/.test(un)) return say("Username 3–32 characters: harf, number, . _ -");
      try { await client.mutation(API.renameUser, { userId: b.dataset.esave, username: un }); say("Username update ho gaya."); edId = null; }
      catch (err) { say(err?.data?.message || "Username nahi badla."); }
      return drawUsers(lastList);
    }
    if (b.dataset.rsgo) {
      const pw = b.closest("tr").querySelector("[data-rspw]").value;
      if (!RULES.every(([, f], i) => !REQUIRED.includes(i) || f(pw))) return say("New password: at least 6 characters and not a common password.");
      try { await client.mutation(API.resetPw, { userId: b.dataset.rsgo, password: pw }); say("Password reset ho gaya — naya password user ko de dein."); rsId = null; }
      catch (err) { say(err?.data?.message || "Password reset nahi hua."); }
      return drawUsers(lastList);
    }
    try {
      await client.mutation(API.removeMember, { userId: b.dataset.rmgo });
      say("User delete ho gaya.");
    } catch (err) {
      say(err?.data?.message || "User delete nahi hua.");
    }
    rmId = null;
  });
  $("usersT").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-ename],[data-rspw]")) { e.preventDefault(); e.target.closest("tr").querySelector("[data-esave],[data-rsgo]").click(); }
    else if (e.key === "Escape" && e.target.matches("[data-ename],[data-rspw]")) { edId = rsId = null; drawUsers(lastList); }
  });
  // add a user directly
  if (me.role !== "owner") $("nuRole").querySelector('[value="admin"]')?.remove();
  strength("", $("nuMeter"), $("nuRules"));
  $("nuPass").addEventListener("input", () => strength($("nuPass").value, $("nuMeter"), $("nuRules")));
  $("nuForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const un = $("nuUser").value.trim(), pw = $("nuPass").value;
    if (!/^[A-Za-z0-9._-]{3,32}$/.test(un)) return say("Username 3–32 characters: harf, number, . _ -");
    if (!strength(pw, $("nuMeter"), $("nuRules"))) return say("Password must be at least 6 characters and not a common password.");
    $("nuBtn").disabled = true;
    try {
      await client.mutation(API.addUser, { username: un, password: pw, role: $("nuRole").value });
      say(`${un} ka account ban gaya. Username aur password unhein de dein.`);
      $("nuUser").value = $("nuPass").value = "";
      strength("", $("nuMeter"), $("nuRules"));
    } catch (err) { say(err?.data?.message || "User nahi bana — dobara koshish karein."); }
    $("nuBtn").disabled = false;
  });
  $("usersT").addEventListener("change", async (e) => {
    const s = e.target.closest("[data-uid]");
    if (!s) return;
    try {
      await client.mutation(API.setRole, { userId: s.dataset.uid, role: s.value });
      $("usersMsg").textContent = "Role update ho gaya.";
    } catch (err) {
      $("usersMsg").textContent = err?.data?.message || "Role nahi badla.";
    }
  });
  const summary = (c) => {
    const d = c.after ?? c.before;
    if (!d) return "";
    if (c.coll === "entries") return `${Object.keys(d.i || {}).length} income · ${Object.keys(d.e || {}).length} expense heads`;
    if (c.coll === "jv") return `${d.no || ""} ${d.narr || ""}`;
    if (c.coll === "close") return `counted ${d.counted ?? ""}`;
    if (c.coll === "adv") return `amount ${d.amount ?? ""}`;
    return d.name || d.ym || "";
  };
  client.onUpdate(API.changes, { limit: 200 }, (rows) => {
    $("srvLog").tBodies[0].innerHTML =
      rows
        .map((c) => `<tr><td>${new Date(c.at).toLocaleString("en-GB")}</td><td class="l">${esc(c.username || "—")}</td><td class="l">${c.action === "delete" ? "Deleted" : c.before === undefined ? "Created" : "Changed"}</td><td class="l">${esc(c.coll)} / ${esc(c.key)}</td><td class="l">${esc(summary(c))}</td></tr>`)
        .join("") || '<tr><td colspan="5" class="empty">Abhi koi badlaav nahi.</td></tr>';
  });
}

(async () => {
  showGate("loading");
  await auth.init();
  client.setAuth(auth.fetchAccessToken);
  let meUnsub = null;
  const follow = () => {
    const s = auth.getSnapshot();
    if (s.isLoading) return showGate("loading");
    if (!s.isAuthenticated) {
      meUnsub?.();
      meUnsub = null;
      if (started) location.reload();
      return boot(null);
    }
    if (!meUnsub) {
      showGate("loading");
      // Hand the live client the new session (it only asks for a token once), and read "me" only after the
      // server has accepted it. Without this the first answer is "not signed in" and the page needs a refresh.
      let nullT = 0;
      const go = () => {
        if (meUnsub) return;
        meUnsub = client.onUpdate(
          API.me,
          {},
          (me) => {
            clearTimeout(nullT);
            if (me || started) return boot(me);
            nullT = setTimeout(() => boot(null), 6000);
          },
          () => boot(null)
        );
      };
      client.setAuth(auth.fetchAccessToken, (ok) => { if (ok) go(); });
      if (viaProxy) go();
      else setTimeout(go, 3000);
    }
  };
  auth.subscribe(follow);
  follow();
})();
