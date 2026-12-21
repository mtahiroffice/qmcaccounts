import { internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { components } from "./_generated/api";

// Every new account gets a users row and a members row.
// The very first account becomes the hospital owner; everyone after that
// waits as "pending" until the owner or an admin gives them a role.
export const createUser = internalMutation({
  args: {
    method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    const anyMember = await ctx.db.query("members").first();
    await ctx.db.insert("members", { userId, role: anyMember === null ? "owner" : "pending" });
    return userId;
  },
});

// Runs on every successful sign-in: records it in the login history.
export const onSignIn = internalMutation({
  args: {
    method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const name = await ctx.runQuery(components.authUsername.public.getUsername, { userId });
    await ctx.db.insert("logins", { userId, username: typeof name === "string" ? name : "", success: true });
    return null;
  },
});
