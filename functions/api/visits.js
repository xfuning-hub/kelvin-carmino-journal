// Cloudflare Pages Function: /api/visits
// GET -> {"total":N,"unique":M,"today":X}（today 按北京时间）

export async function onRequestGet({ env }) {
  const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  const [total, unique, today] = await Promise.all([
    env.MY_KV.get("pv_total"),
    env.MY_KV.get("uv_total"),
    env.MY_KV.get("pv_" + day),
  ]);
  return Response.json({
    total: parseInt(total || "0", 10),
    unique: parseInt(unique || "0", 10),
    today: parseInt(today || "0", 10),
  });
}
