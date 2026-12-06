// Cloudflare Worker — Adsgram Reward URL လက်ခံပြီး bot ကို ပေးမယ့် ကြားခံ
// Bindings: KV (KV namespace), Variable: SECRET
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.searchParams.get("secret") !== env.SECRET)
      return new Response("forbidden", { status: 403 });

    if (u.pathname === "/reward") {
      const uid = u.searchParams.get("userid") || "";
      if (!/^\d+$/.test(uid)) return new Response("bad", { status: 400 });
      await env.KV.put(`r:${Date.now()}:${crypto.randomUUID()}`, uid,
                       { expirationTtl: 86400 });
      return new Response("ok");
    }

    if (u.pathname === "/pull") {
      const list = await env.KV.list({ prefix: "r:", limit: 100 });
      const out = [];
      for (const k of list.keys) {
        const v = await env.KV.get(k.name);
        await env.KV.delete(k.name);
        if (v) out.push(Number(v));
      }
      return Response.json(out);
    }
    return new Response("not found", { status: 404 });
  },
};
