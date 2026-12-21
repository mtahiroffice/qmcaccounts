import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const vRole = v.union(
  v.literal("owner"),
  v.literal("admin"),
  v.literal("accountant"),
  v.literal("viewer"),
  v.literal("pending"),
);

export default defineSchema({
  users: defineTable({}),

  // App-level role of each signed-in account.
  members: defineTable({ userId: v.id("users"), role: vRole })
    .index("by_userId", ["userId"]),

  // Every record of the books, one document per item:
  // coll = entries | jv | close | staff | payroll | adv | doctors | months | config | audit
  // key  = the item's id (a date for entries / close / audit, a month for payroll).
  records: defineTable({
    coll: v.string(),
    key: v.string(),
    data: v.any(),
    updatedAt: v.number(),
    updatedBy: v.id("users"),
  }).index("by_coll_and_key", ["coll", "key"]),

  // Every sign-in, successful or not, with the device it came from.
  logins: defineTable({
    userId: v.optional(v.id("users")),
    username: v.string(),
    success: v.boolean(),
    reason: v.optional(v.string()),
    device: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_username", ["username"]),

  // Append-only history of every change to the books (who, when, before, after).
  changeLog: defineTable({
    coll: v.string(),
    key: v.string(),
    action: v.union(v.literal("set"), v.literal("delete")),
    before: v.optional(v.any()),
    after: v.optional(v.any()),
    userId: v.id("users"),
  }).index("by_coll_and_key", ["coll", "key"]),
});
