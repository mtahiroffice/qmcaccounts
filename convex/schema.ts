import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const vRole = v.union(
  v.literal("owner"),
  v.literal("admin"),
  v.literal("accountant"),
  v.literal("viewer"),
  v.literal("director"),
  v.literal("manager"),
  v.literal("accounts_manager"),
  v.literal("hr"),
  v.literal("pending"),
);

const recordFields = <E extends Record<string, any>>(extra: E) => ({
  key: v.string(),
  data: v.any(),
  updatedAt: v.number(),
  updatedBy: v.id("users"),
  ...extra,
});

export default defineSchema({
  users: defineTable({}),

  // App-level role of each signed-in account.
  members: defineTable({ userId: v.id("users"), role: vRole })
    .index("by_userId", ["userId"]),

  // ---- The books, one table per kind of data ----
  // Every table keeps the document the app works with in `data`, plus indexed
  // columns (key, date / month) so each table can be browsed and queried on its own.

  // One document per day: income, expenses and doctor figures (key = YYYY-MM-DD).
  dailyEntries: defineTable(recordFields({ date: v.string() }))
    .index("by_key", ["key"]).index("by_date", ["date"]),
  // A closed day (key = YYYY-MM-DD): cash count and lock.
  dayClosings: defineTable(recordFields({ date: v.string() }))
    .index("by_key", ["key"]).index("by_date", ["date"]),
  // Journal, payment and receipt vouchers.
  journalVouchers: defineTable(recordFields({ date: v.optional(v.string()) }))
    .index("by_key", ["key"]).index("by_date", ["date"]),
  // Advances / loans given.
  advances: defineTable(recordFields({ date: v.optional(v.string()) }))
    .index("by_key", ["key"]).index("by_date", ["date"]),
  // Employees.
  staff: defineTable(recordFields({ name: v.optional(v.string()) })).index("by_key", ["key"]),
  // HR letters and forms issued (offer, warning, termination, ...); admin only.
  hrRecords: defineTable(recordFields({})).index("by_key", ["key"]),
  // Monthly payroll sheets (key = YYYY-MM).
  payroll: defineTable(recordFields({ ym: v.string() }))
    .index("by_key", ["key"]).index("by_ym", ["ym"]),
  // Doctors and their share rules.
  doctors: defineTable(recordFields({ name: v.optional(v.string()) })).index("by_key", ["key"]),
  // Previous-month detail (key = YYYY-MM).
  monthlyDetails: defineTable(recordFields({ ym: v.string() }))
    .index("by_key", ["key"]).index("by_ym", ["ym"]),
  // Cheque register and bank reconciliation.
  bankBooks: defineTable(recordFields({})).index("by_key", ["key"]),
  // Settings: chart of accounts, heads, budget, logo (admin only).
  settings: defineTable(recordFields({})).index("by_key", ["key"]),
  // Activity log of the app (key = day).
  auditLog: defineTable(recordFields({})).index("by_key", ["key"]),

  // Old single table, only read once to move existing data into the tables above.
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
    ip: v.optional(v.string()),
    city: v.optional(v.string()),
    region: v.optional(v.string()),
    country: v.optional(v.string()),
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
