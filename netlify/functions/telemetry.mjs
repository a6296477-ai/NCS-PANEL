// Función de Netlify: lee la API de NCS desde el servidor y la entrega a tu panel (sin bloqueo CORS).
const NCS = "https://server-ncs.com/api/telemetry";
export default async () => {
  try {
    const r = await fetch(NCS + "?t=" + Date.now(), {
      headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json", "Referer": "https://server-ncs.com/rutas" },
    });
    if (!r.ok) throw new Error("NCS respondió " + r.status);
    return new Response(await r.text(), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: String(e.message) }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
};
export const config = { path: "/api/telemetry" };
