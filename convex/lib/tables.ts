/** Which table holds each kind of record. `coll` is the name the app uses in its paths. */
export const TABLES = {
  entries: "dailyEntries",
  close: "dayClosings",
  jv: "journalVouchers",
  adv: "advances",
  staff: "staff",
  payroll: "payroll",
  doctors: "doctors",
  hr: "hrRecords",
  months: "monthlyDetails",
  books: "bankBooks",
  config: "settings",
  audit: "auditLog",
} as const;

export type Coll = keyof typeof TABLES;
export type TableName = (typeof TABLES)[Coll];

export const isColl = (c: string): c is Coll => Object.prototype.hasOwnProperty.call(TABLES, c);

/** The indexed columns derived from a record's key and data. */
export function extraColumns(coll: Coll, key: string, data: any): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, x] of Object.entries(rawColumns(coll, key, data))) if (x !== undefined) out[k] = x;
  return out;
}

function rawColumns(coll: Coll, key: string, data: any): Record<string, string | undefined> {
  const str = (x: unknown) => (typeof x === "string" && x ? x : undefined);
  switch (coll) {
    case "entries":
    case "close":
      return { date: key };
    case "jv":
    case "adv":
      return { date: str(data?.date) };
    case "payroll":
    case "months":
      return { ym: key };
    case "staff":
    case "doctors":
      return { name: str(data?.name) };
    default:
      return {};
  }
}
