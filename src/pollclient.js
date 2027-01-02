// Fallback data client for networks that cannot reach *.convex.cloud directly (no websocket there).
// Same calls as ConvexClient (query / mutation / onUpdate / setAuth) over plain HTTPS through the
// site's own /_cvx proxy, with live queries refreshed by polling.
import { ConvexHttpClient } from "convex/browser";

export class PollClient {
  constructor(base, every = 4000) {
    this.h = new ConvexHttpClient(base);
    this.every = every;
    this.subs = new Set();
    this.fetchToken = null;
    this.timer = null;
    this.ok = false;
    this.conn = new Set();
  }
  _ok(v) {
    if (v === this.ok && this._told) return;
    this.ok = v; this._told = true;
    this.conn.forEach((f) => f({ isWebSocketConnected: v }));
  }
  _expSoon(t) {
    try {
      const p = JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      return !p.exp || p.exp * 1000 - Date.now() < 90000;
    } catch { return false; }
  }
  async _auth(force = false) {
    if (!this.fetchToken) return;
    try {
      const t = await this.fetchToken({ forceRefreshToken: force || !this.tok || this._expSoon(this.tok) });
      if (t) { this.tok = t; this.h.setAuth(t); } // a missing token is a refresh in progress: keep the last one
    } catch {
      /* keep the last token */
    }
  }
  async _retry(fn) {
    try {
      return await fn();
    } catch (e) {
      if (!/InvalidAuthHeader|token expired|could not validate token|unauthenticated/i.test(String(e && e.message || e))) throw e;
      await this._auth(true); // the token went stale: get a fresh one and try once more
      return await fn();
    }
  }
  setAuth(fetchToken) {
    this.fetchToken = fetchToken;
    this.kick();
  }
  async query(ref, args) {
    await this._auth();
    return this._retry(() => this.h.query(ref, args));
  }
  async mutation(ref, args) {
    await this._auth();
    const r = await this._retry(() => this.h.mutation(ref, args));
    this.kick();
    return r;
  }
  onUpdate(ref, args, cb, err) {
    const s = { ref, args, cb, err, has: false, last: "", lastErr: "" };
    this.subs.add(s);
    this._one(s);
    if (!this.timer) this.timer = setInterval(() => { if (typeof document === "undefined" || !document.hidden) this.kick(); }, this.every);
    return () => {
      this.subs.delete(s);
      if (!this.subs.size && this.timer) { clearInterval(this.timer); this.timer = null; }
    };
  }
  async _one(s) {
    if (s.busy) return;
    s.busy = true;
    try {
      await this._auth();
      const r = await this._retry(() => this.h.query(s.ref, s.args));
      s.lastErr = "";
      s.fails = 0;
      this._ok(true);
      const j = JSON.stringify(r === undefined ? null : r);
      if (!s.has || j !== s.last) { s.has = true; s.last = j; if (this.subs.has(s)) s.cb(r); }
    } catch (e) {
      // Network blips, bad gateway pages and rate limits are temporary: keep the last data and try again.
      // Anything else is reported, but only after it repeats, so one hiccup doesn't raise an alarm.
      const m = String(e && e.message || e);
      const transient = e instanceof TypeError || e instanceof SyntaxError || /\b(429|50\d)\b|timeout|failed to fetch|unexpected token|InvalidAuthHeader|token expired|could not validate token/i.test(m);
      s.fails = (s.fails || 0) + 1;
      if (s.fails >= 2 && transient) this._ok(false);
      if (s.fails < (transient ? 6 : 2)) return;
      if (m !== s.lastErr) { s.lastErr = m; if (s.err && this.subs.has(s)) s.err(e); }
    } finally {
      s.busy = false;
    }
  }
  kick() { this.subs.forEach((s) => this._one(s)); }
  subscribeToConnectionState(f) {
    this.conn.add(f);
    if (this._told) f({ isWebSocketConnected: this.ok });
    return () => this.conn.delete(f);
  }
}
