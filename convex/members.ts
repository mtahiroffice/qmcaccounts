import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { components } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { vRole } from "./schema";
import type { Role } from "./lib/access";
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
    role: v.union(v.literal("admin"), v.literal("accountant"), v.literal("viewer"), v.literal("director"), v.literal("manager"), v.literal("accounts_manager"), v.literal("hr"), v.literal("pending")),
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

/* ---------- admin: add user, rename, reset password ---------- */
const MIN_PW = 10; // same as the sign-up form (library default)
const USER_RE = /^[A-Za-z0-9._-]{3,32}$/;

const pwMessage = (e: { error: string; minimumLength?: number; maximumLength?: number }) =>
  e.error === "PASSWORD_TOO_SHORT"
    ? `Password kam az kam ${e.minimumLength ?? MIN_PW} characters ka ho.`
    : e.error === "PASSWORD_TOO_COMMON"
      ? "Ye password bohat aam hai — koi aur chunein."
      : e.error === "PASSWORD_HAS_SURROUNDING_WHITESPACE"
        ? "Password ke shuru ya aakhir mein space nahi ho sakta."
        : "Password qabool nahi hua.";

/** Who may change this member's login: owner anyone, admin only non-admin/non-owner. */
async function manageable(ctx: MutationCtx, me: { userId: Id<"users">; role: Role }, userId: Id<"users">) {
  const target = await ctx.db
    .query("members")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  if (target === null) forbidden("User not found");
  if (me.role !== "owner" && (target.role === "admin" || target.role === "owner")) forbidden("Admin ya owner ka account sirf owner badal sakta hai");
  return target;
}

export const addUser = mutation({
  args: {
    username: v.string(),
    password: v.string(),
    role: v.union(v.literal("admin"), v.literal("accountant"), v.literal("viewer"), v.literal("director"), v.literal("manager"), v.literal("accounts_manager"), v.literal("hr"), v.literal("pending")),
  },
  returns: v.null(),
  handler: async (ctx, { username, password, role }) => {
    const me = await requireRole(ctx, "admin");
    if (role === "admin" && me.role !== "owner") forbidden("Admin sirf owner bana sakta hai");
    if (!USER_RE.test(username)) forbidden("Username 3–32 characters: harf, number, . _ -");
    const taken = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username });
    if (taken !== null) forbidden("Ye username pehle se hai.");
    const userId = await ctx.db.insert("users", {});
    const u = await ctx.runMutation(components.authUsername.public.setUsername, { userId, username });
    if (!u.success) forbidden("Username qabool nahi hua.");
    const p = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, { userId, password, minimumLength: MIN_PW });
    if (!p.success) forbidden(pwMessage(p.userError as { error: string; minimumLength?: number })); // throwing rolls the new user back
    await ctx.db.insert("members", { userId, role });
    return null;
  },
});

export const rename = mutation({
  args: { userId: v.id("users"), username: v.string() },
  returns: v.null(),
  handler: async (ctx, { userId, username }) => {
    const me = await requireRole(ctx, "admin");
    await manageable(ctx, me, userId);
    if (!USER_RE.test(username)) forbidden("Username 3–32 characters: harf, number, . _ -");
    const r = await ctx.runMutation(components.authUsername.public.setUsername, { userId, username });
    if (!r.success) forbidden(r.userError.error === "USERNAME_TAKEN" ? "Ye username pehle se hai." : "Username qabool nahi hua.");
    return null;
  },
});

export const resetPassword = mutation({
  args: { userId: v.id("users"), password: v.string() },
  returns: v.null(),
  handler: async (ctx, { userId, password }) => {
    const me = await requireRole(ctx, "admin");
    if (me.userId === userId) forbidden("Apna password 'My account' se badlein.");
    await manageable(ctx, me, userId);
    const p = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, { userId, password, minimumLength: MIN_PW });
    if (!p.success) forbidden(pwMessage(p.userError as { error: string; minimumLength?: number }));
    return null;
  },
});
