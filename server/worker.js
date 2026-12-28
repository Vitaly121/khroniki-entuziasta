/* Cloudflare Worker: передаёт реплики двойников в Anthropic API.
   Секрет (вводите сами, Settings → Variables and Secrets → тип Secret):
     ANTHROPIC_API_KEY
   Обычные переменные (тип Text):
     SUPABASE_URL       https://xxxxxxxx.supabase.co
     SUPABASE_ANON_KEY  необязательно: сайт сам передаёт публичный ключ
     ALLOWED_ORIGIN     https://vitaly121.github.io
     DAILY_LIMIT        сколько ответов в день одному посетителю (по умолчанию 150)
     MODEL_MAIN, MODEL_QUICK — необязательно */
export default {
  async fetch(req, env) {
    const origin = req.headers.get("origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "https://vitaly121.github.io").split(",").map(s => s.trim());
    const cors = { "access-control-allow-origin": allowed.includes(origin) ? origin : allowed[0], "access-control-allow-headers": "authorization, content-type, x-sb-key", "access-control-allow-methods": "POST, OPTIONS", "vary": "origin" };
    const fail = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { ...cors, "content-type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    /* этап 25: уведомления автору в Telegram. Вызывает Supabase (Database → Webhooks) при новой заявке и новой жалобе.
       Секреты (Settings → Variables and Secrets): TELEGRAM_TOKEN (от @BotFather, тип Secret), TELEGRAM_CHAT (ваш chat id), NOTIFY_SECRET (любая длинная строка, тип Secret).
       В вебхуке Supabase добавьте заголовок x-notify-secret с тем же значением. */
    if (req.method === "POST" && url.pathname === "/notify") {
      if (!env.NOTIFY_SECRET || req.headers.get("x-notify-secret") !== env.NOTIFY_SECRET) return new Response("forbidden", { status: 403 });
      if (!env.TELEGRAM_TOKEN || !env.TELEGRAM_CHAT) return new Response("no telegram", { status: 503 });
      let p; try { p = await req.json(); } catch (e) { return new Response("json", { status: 400 }); }
      const r = p.record || {}, o = p.old_record || {}, site = (env.ALLOWED_ORIGIN || "https://vitaly121.github.io").split(",")[0].trim() + "/khroniki-entuziasta/";
      let text = "";
      if (p.table === "spaces" && r.kind !== "hall" && r.status === "pending") {
        const changed = p.type === "INSERT" || o.status !== "pending" || o.title !== r.title || o.descr !== r.descr;
        if (changed) text = (p.type === "INSERT" ? "Новая заявка" : "Заявка снова на проверке") + ": «" + String(r.title || "").slice(0, 80) + "» (этаж " + r.floor + ")\n" + site + "#admin/review";
      } else if (p.table === "reports" && p.type === "INSERT") {
        text = "Новая жалоба (" + r.kind + ")" + (r.reason ? ": «" + String(r.reason).slice(0, 120) + "»" : "") + (r.excerpt ? "\nТекст: «" + String(r.excerpt).slice(0, 160) + "»" : "") + "\n" + site + "#admin/mod";
      }
      if (!text) return new Response("skip", { status: 200 });
      const t = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_TOKEN + "/sendMessage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT, text, disable_web_page_preview: true }) });
      return new Response(t.ok ? "sent" : "telegram error", { status: t.ok ? 200 : 502 });
    }
    if (!env.ANTHROPIC_API_KEY) return fail(503, "no_key");
    if (req.method !== "POST" || url.pathname !== "/sample") return fail(404, "not found");
    if (origin && !allowed.includes(origin)) return fail(403, "origin");

    const auth = req.headers.get("authorization") || "";
    if (!/^Bearer .{20,}/.test(auth)) return fail(401, "login");
    const key = env.SUPABASE_ANON_KEY || req.headers.get("x-sb-key") || "";
    const sb = { apikey: key, authorization: auth, "content-type": "application/json" };
    const who = await fetch(env.SUPABASE_URL + "/auth/v1/user", { headers: sb });
    if (!who.ok) return fail(401, "login");

    let body; try { body = await req.json(); } catch (e) { return fail(400, "json"); }
    const src = Array.isArray(body.messages) ? body.messages : [];
    if (!src.length || src.length > 60) return fail(400, "messages");
    const messages = []; let total = 0;
    for (const m of src) {
      if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) return fail(400, "messages");
      total += m.content.length; messages.push({ role: m.role, content: m.content });
    }
    if (total > 80000 || messages[0].role !== "user") return fail(400, "too long");

    const used = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/bump_usage", { method: "POST", headers: sb, body: "{}" });
    if (!used.ok) return fail(503, "usage");
    if (Number(await used.text()) > Number(env.DAILY_LIMIT || 150)) return fail(429, "Дневной лимит разговоров исчерпан. Двойники ответят завтра.");

    const quick = body.tier === "quick";
    const def = quick ? "claude-haiku-5-5" : "claude-sonnet-5-5";
    const want = (quick ? env.MODEL_QUICK : env.MODEL_MAIN) || def;
    const ask = model => fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: quick ? 400 : 900, stream: true, messages })
    });
    let r = await ask(want);
    /* модель из настроек устарела или не найдена — пробуем модель по умолчанию */
    if (!r.ok && (r.status === 404 || r.status === 400) && want !== def) r = await ask(def);
    if (!r.ok) {
      let why = "";
      try { const j = await r.json(); why = (j.error && (j.error.type + ": " + j.error.message)) || ""; } catch (e) {}
      if (!env.ANTHROPIC_API_KEY) why = "нет секрета ANTHROPIC_API_KEY";
      return fail(502, "model " + r.status + (why ? " — " + why.slice(0, 200) : ""));
    }
    return new Response(r.body, { headers: { ...cors, "content-type": "text/event-stream", "cache-control": "no-store" } });
  }
};
