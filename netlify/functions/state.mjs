// GET /api/state → viajes guardados.  POST /api/ids → cambia los Steam ID seguidos.
import { getStore } from "@netlify/blobs";
import { DEFAULT_IDS } from "../lib/tracker.mjs";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
export default async (req) => {
  const store = getStore("ncs");
  if (req.method === "POST") {
    let b; try { b = await req.json(); } catch { return json({ error: "JSON inválido" }, 400); }
    const need = process.env.ADMIN_KEY;
    if (!need) return json({ error: "ADMIN_KEY no configurada" }, 403);
    if (b.key !== need) return json({ error: "clave" }, 401);
    if (b.check) return json({ ok: true });
    const ids = [...new Set((b.ids || []).map(String))].filter((x) => /^7656\d{13}$/.test(x)).slice(0, 30);
    await store.setJSON("ids", ids);
    return json({ ok: true, ids });
  }
  const ids = (await store.get("ids", { type: "json" })) || DEFAULT_IDS;
  const S = (await store.get("state", { type: "json" })) || { hist: [], drivers: {} };
  const drivers = {}; for (const id of ids) { const d = S.drivers[id]; drivers[id] = d ? { name: d.name, trip: d.trip, lastSeen: d.lastSeen } : null; }
  return json({ ids, drivers, hist: (S.hist || []).slice(-100), updatedAt: S.updatedAt || 0, err: S.err || "" });
};
export const config = { path: ["/api/state", "/api/ids"] };
