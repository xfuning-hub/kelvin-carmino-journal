// Cloudflare Pages Function: /api/kv
// 依赖 Dashboard 中绑定的 KV namespace，Variable name = MY_KV
// GET  /api/kv?key=visits           -> {"key":"visits","value":"..."}
// POST /api/kv  {"key":"visits","value":"1"} -> {"ok":true,"key":"visits"}

export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).searchParams.get("key");
  if (!key) {
    return Response.json({ error: "missing key" }, { status: 400 });
  }
  const value = await env.MY_KV.get(key);
  return Response.json({ key, value });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }
  const { key, value } = body;
  if (!key || value === undefined) {
    return Response.json({ error: "missing key or value" }, { status: 400 });
  }
  await env.MY_KV.put(key, String(value));
  return Response.json({ ok: true, key });
}
