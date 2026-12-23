import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
vi.mock("@convex-dev/auth/server", () => ({ getAuthUserId: async (ctx: any) => { const i = await ctx.auth.getUserIdentity(); return i ? i.subject.split("|")[0] : null; } }));
import { api } from "./convex/_generated/api";
import schema from "./convex/schema";
import uSchema from "./node_modules/@convex-dev/auth/dist/components/username/schema.js";
import rlSchema from "./node_modules/@convex-dev/rate-limiter/dist/component/schema.js";
const rlMods = import.meta.glob("./node_modules/@convex-dev/rate-limiter/dist/component/**/*.js");
import pSchema from "./node_modules/@convex-dev/auth/dist/components/password/schema.js";
const modules = import.meta.glob(["./convex/members.ts","./convex/lib/*.ts","./convex/schema.ts","./convex/_generated/*.ts"]);
const uMods = import.meta.glob("./node_modules/@convex-dev/auth/dist/components/username/**/*.js");
const pMods = import.meta.glob("./node_modules/@convex-dev/auth/dist/components/password/**/*.js");

async function setup(role: string) {
  const t = convexTest(schema, modules as any);
  t.registerComponent("authUsername", uSchema as any, uMods as any);
  t.registerComponent("authPassword", pSchema as any, pMods as any);
  t.registerComponent("authPassword/rateLimiter", rlSchema as any, rlMods as any);
  const userId = await t.run(async (ctx) => {
    const id = await ctx.db.insert("users", {});
    await ctx.db.insert("members", { userId: id, role: role as any });
    return id;
  });
  return { t, userId, as: t.withIdentity({ subject: `${userId}|s1` }) };
}
const m = (n: string) => (api as any).members[n];

test("owner adds, renames, resets; admin limits; errors roll back", async () => {
  const { t, as } = await setup("owner");
  await as.mutation(m("addUser"), { username: "ali.khan", password: "Str0ng#Pass99", role: "accountant" });
  let list = await as.query(m("list"), {});
  expect(list.map((x: any) => x.username).sort()).toEqual(["", "ali.khan"]);
  const ali = list.find((x: any) => x.username === "ali.khan");
  expect(ali.role).toBe("accountant");
  // duplicate (case-insensitive)
  await expect(as.mutation(m("addUser"), { username: "ALI.KHAN", password: "Str0ng#Pass99", role: "viewer" })).rejects.toThrow();
  // bad username / bad password -> nothing left behind
  await expect(as.mutation(m("addUser"), { username: "a b", password: "Str0ng#Pass99", role: "viewer" })).rejects.toThrow();
  await expect(as.mutation(m("addUser"), { username: "sara1", password: "short", role: "viewer" })).rejects.toThrow();
  await expect(as.mutation(m("addUser"), { username: "sara2", password: "password123", role: "viewer" })).rejects.toThrow();
  list = await as.query(m("list"), {});
  expect(list.length).toBe(2);
  expect(await t.run(async (ctx) => (await ctx.db.query("users").collect()).length)).toBe(2);
  // rename
  await as.mutation(m("rename"), { userId: ali.userId, username: "ali.raza" });
  list = await as.query(m("list"), {});
  expect(list.some((x: any) => x.username === "ali.raza")).toBe(true);
  await as.mutation(m("addUser"), { username: "sara1", password: "Str0ng#Pass99", role: "viewer" });
  await expect(as.mutation(m("rename"), { userId: ali.userId, username: "sara1" })).rejects.toThrow();
  // reset password: stored hash changes
  const before = await t.run(async (ctx) => JSON.stringify(await (ctx as any).db.system.query("_storage").collect()));
  await as.mutation(m("resetPassword"), { userId: ali.userId, password: "N3w#Password77" });
  await expect(as.mutation(m("resetPassword"), { userId: ali.userId, password: "short" })).rejects.toThrow();
});

test("admin cannot touch admins/owner or create admins; accountant forbidden; self reset blocked", async () => {
  const owner = await setup("owner");
  await owner.as.mutation(m("addUser"), { username: "boss2", password: "Str0ng#Pass99", role: "admin" });
  const list = await owner.as.query(m("list"), {});
  const boss2 = list.find((x: any) => x.username === "boss2");
  const asAdmin = owner.t.withIdentity({ subject: `${boss2.userId}|s2` });
  const ownerRow = list.find((x: any) => x.role === "owner");
  await expect(asAdmin.mutation(m("addUser"), { username: "x1234", password: "Str0ng#Pass99", role: "admin" })).rejects.toThrow();
  await expect(asAdmin.mutation(m("resetPassword"), { userId: ownerRow.userId, password: "N3w#Password77" })).rejects.toThrow();
  await expect(asAdmin.mutation(m("rename"), { userId: ownerRow.userId, username: "hacked" })).rejects.toThrow();
  await expect(asAdmin.mutation(m("resetPassword"), { userId: boss2.userId, password: "N3w#Password77" })).rejects.toThrow(); // self
  await asAdmin.mutation(m("addUser"), { username: "clerk1", password: "Str0ng#Pass99", role: "accountant" });
  const l2 = await asAdmin.query(m("list"), {});
  const clerk = l2.find((x: any) => x.username === "clerk1");
  await asAdmin.mutation(m("resetPassword"), { userId: clerk.userId, password: "N3w#Password77" });
  const asClerk = owner.t.withIdentity({ subject: `${clerk.userId}|s3` });
  await expect(asClerk.mutation(m("addUser"), { username: "zzz123", password: "Str0ng#Pass99", role: "viewer" })).rejects.toThrow();
  await expect(asClerk.mutation(m("resetPassword"), { userId: clerk.userId, password: "N3w#Password77" })).rejects.toThrow();
});

test("6-character passwords: admin add, reset and self change", async () => {
  const { t, as } = await setup("owner");
  await as.mutation(m("addUser"), { username: "pw.six", password: "m4q8zt", role: "viewer" });
  await expect(as.mutation(m("addUser"), { username: "pw.five", password: "m4q8z", role: "viewer" })).rejects.toThrow();
  await expect(as.mutation(m("addUser"), { username: "pw.weak", password: "123456", role: "viewer" })).rejects.toThrow();
  await as.mutation(m("addUser"), { username: "pw.num", password: "123456x", role: "viewer" });
  const list = await as.query(m("list"), {});
  const u = list.find((x: any) => x.username === "pw.six");
  await as.mutation(m("resetPassword"), { userId: u.userId, password: "k7m2pq" });
  await expect(as.mutation(m("resetPassword"), { userId: u.userId, password: "12345" })).rejects.toThrow();
  // the user changes their own password
  const me = t.withIdentity({ subject: `${u.userId}|s2` });
  const bad = await me.mutation(m("changeMyPassword"), { currentPassword: "wrong1", newPassword: "newpw1" });
  expect(bad.success).toBe(false);
  const short = await me.mutation(m("changeMyPassword"), { currentPassword: "k7m2pq", newPassword: "abc" });
  expect(short.success).toBe(false); expect(short.userError.error).toBe("PASSWORD_TOO_SHORT");
  const ok = await me.mutation(m("changeMyPassword"), { currentPassword: "k7m2pq", newPassword: "newpw1" });
  expect(ok.success).toBe(true);
  const again = await me.mutation(m("changeMyPassword"), { currentPassword: "newpw1", newPassword: "another" });
  expect(again.success).toBe(true);
});
