import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { atLeast, forbidden, requireRole } from "./lib/access";

const COLLS = ["config", "entries", "months", "jv", "close", "staff", "payroll", "adv", "audit", "doctors", "books"];
const ADMIN_ONLY = new Set(["config", "staff", "payroll", "doctors"]);
const KEY_RE = /^[A-Za-z0-9_.:@+~-]{1,200}$/;
const MAX_PER_COLLECTION = 12000;

function parsePath(path: string) {
  const i = path.indexOf("/");
  const coll = path.slice(0, i);
  const key = path.slice(i + 1);
  if (i < 1 || !COLLS.includes(coll) || !KEY_RE.test(key)) forbidden("Invalid record path: " + path);
  return { coll, key };
}

async function findRecord(ctx: QueryCtx, coll: string, key: string) {
  return await ctx.db
    .query("records")
    .withIndex("by_coll_and_key", (q) => q.eq("coll", coll).eq("key", key))
    .unique();
}

const isLocked = async (ctx: QueryCtx, date: unknown) =>
  typeof date === "string" && (await findRecord(ctx, "close", date)) !== null;

/** The date a record belongs to, for day-lock checks. */
function dateOf(coll: string, key: string, data: any): string | undefined {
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
    if (!COLLS.includes(coll)) forbidden("Unknown collection");
    const rows = await ctx.db
      .query("records")
      .withIndex("by_coll_and_key", (q) =>
        fromKey === undefined ? q.eq("coll", coll) : q.eq("coll", coll).gte("key", fromKey),
      )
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
    const me = await requireRole(ctx, "accountant");
    const { coll, key } = parsePath(path);
    if (typeof data !== "object" || data === null || Array.isArray(data)) forbidden("Record must be an object");
    const admin = atLeast(me.role, "admin");
    const existing = await findRecord(ctx, coll, key);
    if (!admin) {
      if (ADMIN_ONLY.has(coll)) forbidden("Sirf owner/admin ye badal sakte hain");
      if (coll === "close" && existing !== null) forbidden("Band din sirf owner/admin badal sakte hain");
      const newDate = dateOf(coll, key, data);
      const oldDate = existing ? dateOf(coll, key, existing.data) : undefined;
      if ((await isLocked(ctx, newDate)) || (await isLocked(ctx, oldDate))) forbidden("Ye din band hai");
    }
    const now = Date.now();
    if (existing === null) {
      await ctx.db.insert("records", { coll, key, data, updatedAt: now, updatedBy: me.userId });
    } else {
      await ctx.db.patch("records", existing._id, { data, updatedAt: now, updatedBy: me.userId });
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
    const me = await requireRole(ctx, "accountant");
    const { coll, key } = parsePath(path);
    const existing = await findRecord(ctx, coll, key);
    if (existing === null) return null;
    if (!atLeast(me.role, "admin")) {
      if (coll !== "entries") forbidden("Delete sirf owner/admin kar sakte hain");
      if (await isLocked(ctx, key)) forbidden("Ye din band hai");
    }
    await ctx.db.delete("records", existing._id);
    await ctx.db.insert("changeLog", { coll, key, action: "delete", before: existing.data, userId: me.userId });
    return null;
  },
});
