import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { components } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { vRole } from "./schema";
import { forbidden, getMember, requireRole } from "./lib/access";

async function usernameOf(ctx: QueryCtx, userId: Id<"users">) {
  const name = await ctx.runQuery(components.authUsername.public.getUsername, { userId });
  return typeof name === "string" ? name : "";
}

/** The signed-in account: role and username. Null when signed out. */
export const me = query({
  args: {},
  returns: v.union(v.object({ userId: v.id("users"), role: vRole, username: v.string() }), v.null()),
  handler: async (ctx) => {
    const m = await getMember(ctx);
    if (m === null) return null;
    return { userId: m.userId, role: m.role, username: await usernameOf(ctx, m.userId) };
  },
});

/** Usernames of all members, for showing who did what. */
export const names = query({
  args: {},
  returns: v.array(v.object({ userId: v.id("users"), username: v.string() })),
  handler: async (ctx) => {
    await requireRole(ctx, "viewer");
    const all = await ctx.db.query("members").take(500);
    return await Promise.all(all.map(async (m) => ({ userId: m.userId, username: await usernameOf(ctx, m.userId) })));
  },
});

export const list = query({
  args: {},
  returns: v.array(v.object({ userId: v.id("users"), role: vRole, username: v.string(), joined: v.number() })),
  handler: async (ctx) => {
    await requireRole(ctx, "admin");
    const all = await ctx.db.query("members").take(500);
    return await Promise.all(
      all.map(async (m) => ({ userId: m.userId, role: m.role, username: await usernameOf(ctx, m.userId), joined: m._creationTime })),
    );
  },
});

export const setRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("accountant"), v.literal("viewer"), v.literal("pending")),
  },
  returns: v.null(),
  handler: async (ctx, { userId, role }) => {
    const me = await requireRole(ctx, "admin");
    const target = await ctx.db
      .query("members")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (target === null) forbidden("User not found");
    if (target.role === "owner") forbidden("Owner ka role nahi badla ja sakta");
    if (me.role !== "owner" && (target.role === "admin" || role === "admin")) forbidden("Admin sirf owner bana sakta hai");
    await ctx.db.patch("members", target._id, { role });
    return null;
  },
});

/** Remove a member: the account loses all access to the books. */
export const remove = mutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const me = await requireRole(ctx, "admin");
    if (me.userId === userId) forbidden("Aap apna account delete nahi kar sakte");
    const target = await ctx.db
      .query("members")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (target === null) forbidden("User not found");
    if (target.role === "owner") forbidden("Owner delete nahi ho sakta");
    if (me.role !== "owner" && target.role === "admin") forbidden("Admin sirf owner delete kar sakta hai");
    await ctx.db.delete("members", target._id);
    return null;
  },
});

/** Recent server-side change history (admin). */
export const recentChanges = query({
  args: { limit: v.optional(v.number()) },
  returns: v.array(
    v.object({ at: v.number(), coll: v.string(), key: v.string(), action: v.string(), username: v.string(), before: v.optional(v.any()), after: v.optional(v.any()) }),
  ),
  handler: async (ctx, { limit }) => {
    await requireRole(ctx, "admin");
    const rows = await ctx.db.query("changeLog").order("desc").take(Math.min(limit ?? 200, 500));
    const cache = new Map<string, string>();
    const out = [];
    for (const r of rows) {
      if (!cache.has(r.userId)) cache.set(r.userId, await usernameOf(ctx, r.userId));
      out.push({ at: r._creationTime, coll: r.coll, key: r.key, action: r.action, username: cache.get(r.userId) ?? "", before: r.before, after: r.after });
    }
    return out;
  },
});
