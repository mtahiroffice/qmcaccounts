import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

export type Role = Doc<"members">["role"];
const RANK: Record<Role, number> = { pending: 0, viewer: 1, director: 1.2, hr: 1.5, accountant: 2, manager: 2.1, accounts_manager: 2.5, admin: 3, owner: 4 };

export function atLeast(role: Role, min: Role) {
  return RANK[role] >= RANK[min];
}

export function forbidden(message: string): never {
  throw new ConvexError({ code: "FORBIDDEN", message });
}

/** The signed-in member, or null when signed out / no member row. */
export async function getMember(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  const member = await ctx.db
    .query("members")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  return member;
}

/** The signed-in member with at least `min` role; throws otherwise. */
export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  min: Role,
): Promise<{ userId: Id<"users">; role: Role }> {
  const member = await getMember(ctx);
  if (member === null) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Sign in first" });
  if (!atLeast(member.role, min)) forbidden("Aap ko ye karne ki ijazat nahi");
  return { userId: member.userId, role: member.role };
}
