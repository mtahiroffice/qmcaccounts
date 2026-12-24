// Tells the browser which IP and place Vercel sees it coming from, so sign-ins can be logged with them.
// Vercel sets these headers itself; a visitor cannot choose them.
export default function handler(req, res) {
  const h = req.headers;
  const dec = (v) => { try { return decodeURIComponent(String(v || "")); } catch { return String(v || ""); } };
  const ip = String(h["x-vercel-forwarded-for"] || h["x-forwarded-for"] || "").split(",")[0].trim();
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ip,
    city: dec(h["x-vercel-ip-city"]),
    region: dec(h["x-vercel-ip-country-region"]),
    country: dec(h["x-vercel-ip-country"]),
  });
}
