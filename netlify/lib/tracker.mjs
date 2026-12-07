// Lógica de viajes (corre en el servidor, no depende de que haya una pestaña abierta)
export const CFG = { OFFLINE_END: 180, STOP_END: 300, MOVE: 3 };
export const DEFAULT_IDS = ["76561199033398081", "76561198373121004"];
export const dec = (s) => String(s || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function endTrip(S, d, status, t1) {
  const t = d.trip; if (!t) return;
  t.t1 = t1; t.status = status;
  t.vp = t.km / Math.max((t1 - t.t0) / 3600000, 0.01);
  S.hist.push(t); if (S.hist.length > 500) S.hist.shift();
  d.trip = null; d.stopSince = 0;
}
export function step(S, ids, list, now) {
  const by = {}; for (const u of list) by[u.steamId || u.id] = u;
  for (const id of ids) {
    const d = S.drivers[id] || (S.drivers[id] = { name: id, lastT: 0, lastSp: 0, lastSeen: 0, stopSince: 0, trip: null });
    const u = by[id];
    if (u) {
      d.name = dec(u.name); d.lastSeen = now;
      const sp = +u.speed || 0, mv = sp > CFG.MOVE;
      if (d.trip && d.lastT && u.updatedAt > d.lastT) d.trip.km += ((sp + d.lastSp) / 2) * Math.min(u.updatedAt - d.lastT, 90000) / 3600000;
      d.lastT = u.updatedAt; d.lastSp = sp;
      if (!d.trip && mv) d.trip = { id: S.seq++, name: d.name, veh: (u.vehicle || "") + " " + (u.truckModel || ""), ruta: u.currentRoad, from: u.location, to: u.location, cargo: u.cargo, t0: now, km: 0, maxV: 0, status: "En curso" };
      if (d.trip) {
        d.trip.to = u.location; d.trip.ruta = u.currentRoad; d.trip.maxV = Math.max(d.trip.maxV, sp);
        if (mv) d.stopSince = 0;
        else { d.stopSince = d.stopSince || now; if (now - d.stopSince > CFG.STOP_END * 1000) endTrip(S, d, "Completado", d.stopSince); }
      }
    } else if (d.trip && now - d.lastSeen > CFG.OFFLINE_END * 1000) endTrip(S, d, "Completado", d.lastSeen);
  }
}
