import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { atLeast, requireRole } from "./lib/access";

const clip = (s: string, n: number) => s.trim().slice(0, n);
const geoArg = v.optional(v.object({ ip: v.string(), city: v.string(), region: v.string(), country: v.string() }));
const geoFields = (g?: { ip: string; city: string; region: string; country: string }) =>
  g ? { ip: clip(g.ip, 64), city: clip(g.city, 80), region: clip(g.region, 40), country: clip(g.country, 40) } : {};

/** After signing in, the browser labels its newest login row with the device. */
export const tagDevice = mutation({
  args: { device: v.string(), geo: geoArg },
  returns: v.null(),
  handler: async (ctx, { device, geo }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const last = await ctx.db
      .query("logins")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .first();
    if (last && last.success && !last.device && Date.now() - last._creationTime < 5 * 60 * 1000) {
      await ctx.db.patch("logins", last._id, { device: clip(device, 200), ...geoFields(geo) });
    }
    return null;
  },
});

/** Record a failed sign-in attempt (wrong password, locked out, unknown user). */
export const logFailed = mutation({
  args: { username: v.string(), reason: v.string(), device: v.string(), geo: geoArg },
  returns: v.null(),
  handler: async (ctx, { username, reason, device, geo }) => {
    const name = clip(username, 64).toLowerCase();
    if (!name) return null;
    // Keep at most 30 failure rows per username per hour so this can't be used to flood the table.
    const recent = await ctx.db
      .query("logins")
      .withIndex("by_username", (q) => q.eq("username", name))
      .order("desc")
      .take(30);
    const hourAgo = Date.now() - 60 * 60 * 1000;
    if (recent.filter((r) => !r.success && r._creationTime > hourAgo).length >= 30) return null;
    await ctx.db.insert("logins", { username: name, success: false, reason: clip(reason, 40), device: clip(device, 200), ...geoFields(geo) });
    return null;
  },
});

/** Login history: admins see everyone's, others see their own. */
export const history = query({
  args: {},
  returns: v.array(
    v.object({
      at: v.number(),
      username: v.string(),
      success: v.boolean(),
      reason: v.optional(v.string()),
      device: v.optional(v.string()),
      ip: v.optional(v.string()),
      city: v.optional(v.string()),
      region: v.optional(v.string()),
      country: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const me = await requireRole(ctx, "viewer");
    const rows = atLeast(me.role, "admin")
      ? await ctx.db.query("logins").order("desc").take(1000)
      : await ctx.db.query("logins").withIndex("by_userId", (q) => q.eq("userId", me.userId)).order("desc").take(50);
    return rows.map((r) => ({ at: r._creationTime, username: r.username, success: r.success, reason: r.reason, device: r.device, ip: r.ip, city: r.city, region: r.region, country: r.country }));
  },
});
