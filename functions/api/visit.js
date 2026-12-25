// Cloudflare Pages Function: /api/visit
// 依赖 Dashboard 中绑定的 KV namespace，Variable name = MY_KV
// POST {"vid":"..."} -> {"total":N,"unique":M,"today":X}
// 键：pv_total（总 PV）、pv_<YYYY-MM-DD>（当日 PV，北京时间）、uv_<vid>（访客去重，180 天 TTL）、uv_total（总 UV）
// 注意：get+put 非原子，极高并发下可能少量少计，手帐场景可接受

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const vid = String(body.vid || "").slice(0, 64);
  if (!vid) {
    return Response.json({ error: "missing vid" }, { status: 400 });
  }

  // 日期按北京时间（GMT+8）
  const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);

  const total = parseInt((await env.MY_KV.get("pv_total")) || "0", 10) + 1;
  const today = parseInt((await env.MY_KV.get("pv_" + day)) || "0", 10) + 1;

  let unique = parseInt((await env.MY_KV.get("uv_total")) || "0", 10);
  if ((await env.MY_KV.get("uv_" + vid)) === null) {
    unique += 1;
    await env.MY_KV.put("uv_" + vid, "1", { expirationTtl: 180 * 86400 });
    await env.MY_KV.put("uv_total", String(unique));
  }

  await env.MY_KV.put("pv_total", String(total));
  await env.MY_KV.put("pv_" + day, String(today));

  return Response.json({ total, unique, today });
}
