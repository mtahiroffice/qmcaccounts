import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { atLeast, forbidden, requireRole } from "./lib/access";
import { TABLES, extraColumns, isColl } from "./lib/tables";
import type { Coll } from "./lib/tables";

const ADMIN_ONLY = new Set<string>(["config", "staff", "payroll", "doctors"]);
// The accounts manager may also change payroll, employee and doctor records (never settings).
const ACCOUNTS_MANAGER_OK = new Set<string>(["staff", "payroll", "doctors"]);
const acm = (role: string, coll: string) => role === "accounts_manager" && ACCOUNTS_MANAGER_OK.has(coll);
const KEY_RE = /^[A-Za-z0-9_.:@+~-]{1,200}$/;
const MAX_PER_COLLECTION = 12000;

function parsePath(path: string): { coll: Coll; key: string } {
  const i = path.indexOf("/");
  const coll = path.slice(0, i);
  const key = path.slice(i + 1);
  if (i < 1 || !isColl(coll) || !KEY_RE.test(key)) forbidden("Invalid record path: " + path);
  return { coll: coll as Coll, key };
}

// Each kind of record lives in its own table (see lib/tables.ts); all share the same columns.
const table = (coll: Coll) => TABLES[coll] as any;

async function findRecord(ctx: QueryCtx, coll: Coll, key: string): Promise<any | null> {
  return await (ctx.db as any)
    .query(table(coll))
    .withIndex("by_key", (q: any) => q.eq("key", key))
    .unique();
}

const isLocked = async (ctx: QueryCtx, date: unknown) =>
  typeof date === "string" && (await findRecord(ctx, "close", date)) !== null;

/** The date a record belongs to, for day-lock checks. */
function dateOf(coll: Coll, key: string, data: any): string | undefined {
  if (coll === "entries") return key;
  if (coll === "jv" || coll === "adv") return typeof data?.date === "string" ? data.date : undefined;
  return undefined;
}

const vRecord = v.object({ key: v.string(), data: v.any() });

/** All records of one collection, optionally from a key onwards (used for recent audit days). */
export const list = query({
  args: { coll: v.string(), fromKey: v.optional(v.string()) },
  returns: v.array(vRecord),
  handler: async (ctx, { coll, fromKey }) => {
    await requireRole(ctx, "viewer");
    if (!isColl(coll)) forbidden("Unknown collection");
    const rows: any[] = await (ctx.db as any)
      .query(table(coll))
      .withIndex("by_key", (q: any) => (fromKey === undefined ? q : q.gte("key", fromKey)))
      .take(MAX_PER_COLLECTION);
    return rows.map((r) => ({ key: r.key, data: r.data }));
  },
});

export const get = query({
  args: { path: v.string() },
  returns: v.union(vRecord, v.null()),
  handler: async (ctx, { path }) => {
    await requireRole(ctx, "viewer");
    const { coll, key } = parsePath(path);
    const r = await findRecord(ctx, coll, key);
    return r === null ? null : { key: r.key, data: r.data };
  },
});

export const set = mutation({
  args: { path: v.string(), data: v.any() },
  returns: v.null(),
  handler: async (ctx, { path, data }) => {
    const { coll, key } = parsePath(path);
    const me = await requireRole(ctx, coll === "hr" || coll === "audit" || coll === "staff" ? "hr" : "accountant");
    if (coll === "staff" && me.role === "hr" && (await findRecord(ctx, coll, key)) !== null) forbidden("HR manager can add new employees only");
    if (coll === "hr" && me.role !== "hr" && !atLeast(me.role, "admin")) forbidden("HR records can be changed only by HR manager or admin");
    if (typeof data !== "object" || data === null || Array.isArray(data)) forbidden("Record must be an object");
    const admin = atLeast(me.role, "admin") || (me.role === "hr" && (coll === "hr" || coll === "audit"));
    const existing = await findRecord(ctx, coll, key);
    if (!admin) {
      if (ADMIN_ONLY.has(coll) && !acm(me.role, coll) && !(me.role === "hr" && coll === "staff")) forbidden("Sirf owner/admin ye badal sakte hain");
      if (coll === "close" && existing !== null) forbidden("Band din sirf owner/admin badal sakte hain");
      const newDate = dateOf(coll, key, data);
      const oldDate = existing ? dateOf(coll, key, existing.data) : undefined;
      if ((await isLocked(ctx, newDate)) || (await isLocked(ctx, oldDate))) forbidden("Ye din band hai");
    }
    const row = { key, data, updatedAt: Date.now(), updatedBy: me.userId, ...extraColumns(coll, key, data) };
    if (existing === null) {
      await (ctx.db as any).insert(table(coll), row);
    } else {
      await (ctx.db as any).replace(existing._id, row);
    }
    if (coll !== "audit") {
      await ctx.db.insert("changeLog", {
        coll, key, action: "set", before: existing?.data, after: data, userId: me.userId,
      });
    }
    return null;
  },
});

export const remove = mutation({
  args: { path: v.string() },
  returns: v.null(),
  handler: async (ctx, { path }) => {
    const { coll, key } = parsePath(path);
    const me = await requireRole(ctx, coll === "hr" ? "hr" : "accountant");
    if (coll === "hr" && me.role !== "hr" && !atLeast(me.role, "admin")) forbidden("HR records can be changed only by HR manager or admin");
    const existing = await findRecord(ctx, coll, key);
    if (existing === null) return null;
    if (!atLeast(me.role, "admin") && !(me.role === "hr" && coll === "hr")) {
      if (coll !== "entries" && !acm(me.role, coll)) forbidden("Delete sirf owner/admin kar sakte hain");
      if (coll === "entries" && (await isLocked(ctx, key))) forbidden("Ye din band hai");
    }
    await (ctx.db as any).delete(existing._id);
    await ctx.db.insert("changeLog", { coll, key, action: "delete", before: existing.data, userId: me.userId });
    return null;
  },
});

/* ---------- one-time move of data from the old single `records` table ---------- */

/** True while old-format rows still exist (admins only). */
export const legacyPending = query({
  args: {},
  returns: v.boolean(),
  handler: async (ctx) => {
    await requireRole(ctx, "admin");
    return (await ctx.db.query("records").first()) !== null;
  },
});

/** Moves up to 200 old rows into their new tables; returns how many are left. Safe to repeat. */
export const migrateLegacy = mutation({
  args: {},
  returns: v.object({ moved: v.number(), left: v.boolean() }),
  handler: async (ctx: MutationCtx) => {
    await requireRole(ctx, "admin");
    const rows = await ctx.db.query("records").take(200);
    let moved = 0;
    for (const r of rows) {
      if (isColl(r.coll)) {
        const coll = r.coll as Coll;
        const exists = await findRecord(ctx, coll, r.key);
        if (exists === null) {
          await (ctx.db as any).insert(table(coll), {
            key: r.key, data: r.data, updatedAt: r.updatedAt, updatedBy: r.updatedBy,
            ...extraColumns(coll, r.key, r.data),
          });
          moved++;
        }
      }
      await ctx.db.delete("records", r._id);
    }
    return { moved, left: (await ctx.db.query("records").first()) !== null };
  },
});
