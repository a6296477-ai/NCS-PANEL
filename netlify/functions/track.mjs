// Se ejecuta sola cada minuto: lee NCS 5 veces (cada 5 s) y guarda los viajes en Netlify Blobs.
import { getStore } from "@netlify/blobs";
import { step, DEFAULT_IDS } from "../lib/tracker.mjs";
const NCS = "https://server-ncs.com/api/telemetry";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchList() {
  const r = await fetch(NCS + "?t=" + Date.now(), { headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", Referer: "https://server-ncs.com/rutas" } });
  if (!r.ok) throw new Error("NCS respondió " + r.status);
  const j = await r.json(); if (!j.success) throw new Error("Respuesta sin éxito");
  return j.drivers || [];
}
export default async () => {
  const store = getStore("ncs");
  const ids = (await store.get("ids", { type: "json" })) || DEFAULT_IDS;
  const S = (await store.get("state", { type: "json" })) || { seq: 1, hist: [], drivers: {} };
  S.err = "";
  for (let i = 0; i < 5; i++) {
    try { step(S, ids, await fetchList(), Date.now()); } catch (e) { S.err = String(e.message); }
    if (i < 4) await sleep(5000);
  }
  S.updatedAt = Date.now();
  await store.setJSON("state", S);
};
export const config = { schedule: "* * * * *" };
