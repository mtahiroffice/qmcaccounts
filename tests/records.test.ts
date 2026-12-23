import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
vi.mock("@convex-dev/auth/server", () => ({ getAuthUserId: async (ctx: any) => { const i = await ctx.auth.getUserIdentity(); return i ? i.subject.split("|")[0] : null; } }));
import { api } from "./convex/_generated/api";
import schema from "./convex/schema";
const modules = import.meta.glob(["./convex/records.ts","./convex/lib/*.ts","./convex/schema.ts","./convex/_generated/*.ts"]);

async function setup(role: string) {
  const t = convexTest(schema, modules as any);
  const userId = await t.run(async (ctx) => {
    const id = await ctx.db.insert("users", {});
    await ctx.db.insert("members", { userId: id, role: role as any });
    return id;
  });
  return { t, userId, as: t.withIdentity({ subject: `${userId}|s1` }) };
}
const fn = (n: string) => (api as any).records[n];

test("save, read, list, overwrite, delete across tables", async () => {
  const { t, as } = await setup("owner");
  await as.mutation(fn("set"), { path: "entries/2026-12-21", data: { date: "2026-12-21", i: { "1": 500 }, e: {} } });
  await as.mutation(fn("set"), { path: "entries/2026-12-22", data: { date: "2026-12-22", i: { "1": 700 }, e: {} } });
  await as.mutation(fn("set"), { path: "jv/j1", data: { date: "2026-12-21", amt: 10 } });
  await as.mutation(fn("set"), { path: "staff/s1", data: { name: "Ali" } });
  await as.mutation(fn("set"), { path: "payroll/2026-12", data: { ym: "2026-12", rows: {} } });
  await as.mutation(fn("set"), { path: "config/coa", data: { accounts: [] } });
  await as.mutation(fn("set"), { path: "books/recon", data: { x: 1 } });
  await as.mutation(fn("set"), { path: "audit/2026-12-21", data: { l: [] } });
  await as.mutation(fn("set"), { path: "doctors/d1", data: { name: "Dr X" } });
  await as.mutation(fn("set"), { path: "months/2026-11", data: { prev: {} } });
  await as.mutation(fn("set"), { path: "adv/a1", data: { date: "2026-12-21" } });
  const counts = await t.run(async (ctx) => ({
    dailyEntries: (await ctx.db.query("dailyEntries").collect()).length,
    journalVouchers: (await ctx.db.query("journalVouchers").collect()).length,
    staff: (await ctx.db.query("staff").collect()).length,
    payroll: (await ctx.db.query("payroll").collect()).length,
    settings: (await ctx.db.query("settings").collect()).length,
    bankBooks: (await ctx.db.query("bankBooks").collect()).length,
    auditLog: (await ctx.db.query("auditLog").collect()).length,
    doctors: (await ctx.db.query("doctors").collect()).length,
    monthlyDetails: (await ctx.db.query("monthlyDetails").collect()).length,
    advances: (await ctx.db.query("advances").collect()).length,
    legacy: (await ctx.db.query("records").collect()).length,
    changeLog: (await ctx.db.query("changeLog").collect()).length,
  }));
  expect(counts).toEqual({ dailyEntries: 2, journalVouchers: 1, staff: 1, payroll: 1, settings: 1, bankBooks: 1, auditLog: 1, doctors: 1, monthlyDetails: 1, advances: 1, legacy: 0, changeLog: 10 });
  const one = await as.query(fn("get"), { path: "entries/2026-12-21" });
  expect(one.data.i["1"]).toBe(500);
  expect((await as.query(fn("list"), { coll: "entries" })).map((r: any) => r.key)).toEqual(["2026-12-21", "2026-12-22"]);
  expect((await as.query(fn("list"), { coll: "entries", fromKey: "2026-12-22" })).length).toBe(1);
  await as.mutation(fn("set"), { path: "entries/2026-12-21", data: { date: "2026-12-21", i: { "1": 900 }, e: {} } });
  expect((await as.query(fn("get"), { path: "entries/2026-12-21" })).data.i["1"]).toBe(900);
  expect((await as.query(fn("list"), { coll: "entries" })).length).toBe(2);
  await as.mutation(fn("remove"), { path: "entries/2026-12-22" });
  expect(await as.query(fn("get"), { path: "entries/2026-12-22" })).toBeNull();
  const row = await t.run(async (ctx) => (await ctx.db.query("journalVouchers").first()) as any);
  expect(row.date).toBe("2026-12-21");
});

test("permissions: viewer read-only, accountant day lock, admin-only collections", async () => {
  const o = await setup("owner");
  await o.as.mutation(fn("set"), { path: "entries/2026-12-20", data: { date: "2026-12-20", i: {}, e: {} } });
  const acc = o.t.withIdentity({ subject: `${await o.t.run(async (c) => { const id = await c.db.insert("users", {}); await c.db.insert("members", { userId: id, role: "accountant" }); return id; })}|s` });
  const view = o.t.withIdentity({ subject: `${await o.t.run(async (c) => { const id = await c.db.insert("users", {}); await c.db.insert("members", { userId: id, role: "viewer" }); return id; })}|s` });
  await acc.mutation(fn("set"), { path: "entries/2026-12-20", data: { date: "2026-12-20", i: { "1": 1 }, e: {} } });
  await o.as.mutation(fn("set"), { path: "close/2026-12-20", data: { cash: 1 } });
  await expect(acc.mutation(fn("set"), { path: "entries/2026-12-20", data: { date: "2026-12-20", i: {}, e: {} } })).rejects.toThrow();
  await expect(acc.mutation(fn("set"), { path: "staff/x", data: { name: "n" } })).rejects.toThrow();
  await expect(view.mutation(fn("set"), { path: "entries/2026-12-25", data: { date: "2026-12-25" } })).rejects.toThrow();
  expect((await view.query(fn("list"), { coll: "entries" })).length).toBe(1);
  await expect(o.t.query(fn("list"), { coll: "entries" })).rejects.toThrow();
  await expect(o.as.mutation(fn("set"), { path: "bogus/x", data: {} })).rejects.toThrow();
});

test("legacy records are moved into the new tables", async () => {
  const { t, userId, as } = await setup("owner");
  await t.run(async (ctx) => {
    await ctx.db.insert("records", { coll: "entries", key: "2026-01-05", data: { date: "2026-01-05", i: { "2": 5 } }, updatedAt: 1, updatedBy: userId });
    await ctx.db.insert("records", { coll: "staff", key: "s9", data: { name: "Old" }, updatedAt: 1, updatedBy: userId });
    await ctx.db.insert("records", { coll: "weird", key: "k", data: {}, updatedAt: 1, updatedBy: userId });
  });
  expect(await as.query(fn("legacyPending"), {})).toBe(true);
  const r = await as.mutation(fn("migrateLegacy"), {});
  expect(r.left).toBe(false);
  expect(await as.query(fn("legacyPending"), {})).toBe(false);
  expect((await as.query(fn("get"), { path: "entries/2026-01-05" })).data.i["2"]).toBe(5);
  expect((await as.query(fn("get"), { path: "staff/s9" })).data.name).toBe("Old");
});

test("hr manager role: writes only hr + audit, reads everything", async () => {
  const { t, as: owner } = await setup("owner");
  await owner.mutation(fn("set"), { path: "staff/s1", data: { name: "Ali" } });
  const mk = async (role: string) => {
    const id = await t.run(async (ctx) => { const u = await ctx.db.insert("users", {}); await ctx.db.insert("members", { userId: u, role: role as any }); return u; });
    return t.withIdentity({ subject: `${id}|s1` });
  };
  const a = await mk("hr");
  await a.mutation(fn("set"), { path: "hr/h1", data: { no: "HR-OFR-2026-001" } });
  await a.mutation(fn("set"), { path: "audit/2026-12-23", data: { l: [] } });
  await a.mutation(fn("remove"), { path: "hr/h1" });
  await a.mutation(fn("set"), { path: "hr/h2", data: { no: "x" } });
  await a.mutation(fn("set"), { path: "staff/s1", data: { name: "Ali Raza" } });
  expect((await a.query(fn("get"), { path: "staff/s1" })).data.name).toBe("Ali Raza");
  await a.mutation(fn("set"), { path: "staff/new1", data: { name: "New Hire", salary: 50000 } });
  expect((await a.query(fn("get"), { path: "staff/new1" })).data.name).toBe("New Hire");
  await a.mutation(fn("set"), { path: "staff/new1", data: { name: "Changed" } });
  expect((await a.query(fn("get"), { path: "staff/new1" })).data.name).toBe("Changed");
  await expect(a.mutation(fn("set"), { path: "entries/2026-12-23", data: { date: "2026-12-23", i: {}, e: {} } })).rejects.toThrow();
  await expect(a.mutation(fn("set"), { path: "payroll/2026-12", data: { rows: {} } })).rejects.toThrow();
  await expect(a.mutation(fn("remove"), { path: "staff/s1" })).rejects.toThrow();
  expect((await a.query(fn("get"), { path: "staff/s1" })).data.name).toBe("Ali Raza");
  for (const r of ["accountant", "viewer"]) {
    const x = await mk(r);
    await expect(x.mutation(fn("set"), { path: "hr/h9", data: { no: "z" } })).rejects.toThrow();
  }
});

test("director, manager, accounts manager permissions", async () => {
  const { t, as: owner } = await setup("owner");
  await owner.mutation(fn("set"), { path: "staff/s1", data: { name: "Ali" } });
  const mk = async (role: string) => {
    const id = await t.run(async (ctx) => { const u = await ctx.db.insert("users", {}); await ctx.db.insert("members", { userId: u, role: role as any }); return u; });
    return t.withIdentity({ subject: `${id}|s1` });
  };
  const entry = { date: "2026-12-23", i: { "1": 5 }, e: {} };
  const dir = await mk("director");
  expect((await dir.query(fn("get"), { path: "staff/s1" })).data.name).toBe("Ali");
  for (const p of ["entries/2026-12-23", "staff/s2", "payroll/2026-12", "hr/x1"]) await expect(dir.mutation(fn("set"), { path: p, data: entry })).rejects.toThrow();
  const man = await mk("manager");
  await man.mutation(fn("set"), { path: "entries/2026-12-23", data: entry });
  for (const p of ["staff/s2", "payroll/2026-12", "doctors/d1", "hr/x1", "config/coa"]) await expect(man.mutation(fn("set"), { path: p, data: entry })).rejects.toThrow();
  const acm = await mk("accounts_manager");
  await acm.mutation(fn("set"), { path: "entries/2026-12-24", data: { ...entry, date: "2026-12-24" } });
  await acm.mutation(fn("set"), { path: "payroll/2026-12", data: { ym: "2026-12", rows: {} } });
  await acm.mutation(fn("set"), { path: "staff/s2", data: { name: "Sana" } });
  await acm.mutation(fn("set"), { path: "doctors/d1", data: { name: "Dr X" } });
  await acm.mutation(fn("remove"), { path: "staff/s2" });
  for (const p of ["hr/x1", "config/coa"]) await expect(acm.mutation(fn("set"), { path: p, data: entry })).rejects.toThrow();
});
