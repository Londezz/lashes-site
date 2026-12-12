import { getStore } from "@netlify/blobs";

const DEFAULT = {
  services: [
    { name: "Наращивание ресниц", desc: "Классическое наращивание", price: 500, on: true },
    { name: "Снятие", desc: "Бережное удаление", price: 300, on: true }
  ]
};

export default async (req) => {
  const store = getStore("lashes");

  if (req.method === "GET") {
    const data = await store.get("services", { type: "json" });
    return Response.json(data || DEFAULT, { headers: { "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    const pass = Netlify.env.get("ADMIN_PASSWORD");
    let body;
    try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
    if (!pass || body.password !== pass) return new Response("Unauthorized", { status: 401 });
    if (body.check) return Response.json({ ok: true });

    if (!Array.isArray(body.services) || body.services.length > 30)
      return new Response("Bad data", { status: 400 });
    const services = body.services.map((s) => ({
      name: String(s.name || "").slice(0, 80),
      desc: String(s.desc || "").slice(0, 120),
      price: Math.min(Math.max(Number(s.price) || 0, 0), 1000000),
      on: !!s.on
    }));
    await store.setJSON("services", { services });
    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/services" };
