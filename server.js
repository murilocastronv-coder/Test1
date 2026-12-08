// Wingman server: accounts, language per account, push notifications, static app.
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { Pool } = require("pg");
const webpush = require("web-push");

const PORT = process.env.PORT || 10000;
const PUB = path.join(__dirname, "public");
const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /\.render\.com/.test(process.env.DATABASE_URL || "") ? { rejectUnauthorized: false } : false
});

webpush.setVapidDetails(
  "mailto:" + (process.env.CONTACT_EMAIL || "contact@example.com"),
  process.env.VAPID_PUBLIC,
  process.env.VAPID_PRIVATE
);

const LANGS = ["pt", "fr", "en"];
const MSG = {
  nudge: {
    pt: ["Wingman", "Tem conversa esperando resposta? Abre aqui que eu te passo a melhor 😏"],
    fr: ["Wingman", "Une conversation attend ta réponse ? Ouvre, je te donne la meilleure 😏"],
    en: ["Wingman", "Got a chat waiting on you? Open up, I've got the best reply 😏"]
  },
  reply: {
    pt: ["Hora de checar", "Já viu se ela respondeu? Cola a mensagem que eu te ajudo."],
    fr: ["C'est l'heure", "Elle a répondu ? Colle son message, je t'aide."],
    en: ["Time to check", "Did she reply? Paste her message and I'll help."]
  },
  date: {
    pt: ["Encontro amanhã", "Confirma com ela hoje: “Amanhã de pé? Vai ser divertido.”"],
    fr: ["Rendez-vous demain", "Confirme aujourd'hui : « Toujours partante pour demain ? »"],
    en: ["Date tomorrow", "Confirm today: “Still on for tomorrow? It'll be fun.”"]
  },
  test: {
    pt: ["Wingman", "Notificações ativadas ✅"],
    fr: ["Wingman", "Notifications activées ✅"],
    en: ["Wingman", "Notifications on ✅"]
  }
};

async function migrate() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users(
      id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      pass TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'pt',
      created_at TIMESTAMPTZ DEFAULT now(), last_seen TIMESTAMPTZ DEFAULT now(), last_nudge TIMESTAMPTZ);
    CREATE TABLE IF NOT EXISTS sessions(
      token TEXT PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE CASCADE, created_at TIMESTAMPTZ DEFAULT now());
    CREATE TABLE IF NOT EXISTS subs(
      endpoint TEXT PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE CASCADE, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS reminders(
      id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE CASCADE,
      due_at TIMESTAMPTZ NOT NULL, kind TEXT NOT NULL, sent BOOLEAN DEFAULT false);
    CREATE TABLE IF NOT EXISTS matches(
      id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL, app TEXT DEFAULT '', stage INT DEFAULT 0, note TEXT DEFAULT '',
      last_at TIMESTAMPTZ DEFAULT now(), created_at TIMESTAMPTZ DEFAULT now());
  `);
}

// ---------- helpers ----------
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
function hashPass(p) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(p, salt, 64).toString("hex");
}
function checkPass(p, stored) {
  const [salt, h] = stored.split(":");
  const a = Buffer.from(h, "hex"), b = crypto.scryptSync(p, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function newSession(uid) {
  const t = crypto.randomBytes(32).toString("base64url");
  await db.query("INSERT INTO sessions(token,user_id) VALUES($1,$2)", [sha(t), uid]);
  return t;
}
async function authUser(req) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!m) return null;
  const r = await db.query(
    "UPDATE users SET last_seen=now() WHERE id=(SELECT user_id FROM sessions WHERE token=$1) RETURNING id,email,name,lang",
    [sha(m[1])]
  );
  return r.rows[0] || null;
}
function send(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((ok, bad) => {
    let s = "";
    req.on("data", c => { s += c; if (s.length > 1e5) req.destroy(); });
    req.on("end", () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { bad(e); } });
  });
}
const tries = new Map();
function limited(ip) {
  const now = Date.now(), t = (tries.get(ip) || []).filter(x => now - x < 15 * 60e3);
  t.push(now); tries.set(ip, t);
  return t.length > 20;
}
const okEmail = e => typeof e === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length < 200;

async function pushTo(uid, kind, lang) {
  const [title, text] = (MSG[kind] || MSG.nudge)[LANGS.includes(lang) ? lang : "pt"];
  const subs = await db.query("SELECT endpoint,data FROM subs WHERE user_id=$1", [uid]);
  let sent = 0;
  for (const s of subs.rows) {
    try {
      await webpush.sendNotification(s.data, JSON.stringify({ title, body: text, url: "/" }), { TTL: 86400 });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.query("DELETE FROM subs WHERE endpoint=$1", [s.endpoint]);
      else console.error("push error", e.statusCode || e.message);
    }
  }
  return sent;
}

// ---------- API ----------
async function api(req, res, url) {
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0];
  const p = url.pathname;

  if (p === "/api/vapid") return send(res, 200, { key: process.env.VAPID_PUBLIC });

  if (p === "/api/signup" && req.method === "POST") {
    if (limited(ip)) return send(res, 429, { error: "too_many" });
    const { name, email, password, lang } = await body(req);
    const n = String(name || "").trim().slice(0, 60), e = String(email || "").trim().toLowerCase();
    if (!n) return send(res, 400, { error: "name" });
    if (!okEmail(e)) return send(res, 400, { error: "email" });
    if (typeof password !== "string" || password.length < 6) return send(res, 400, { error: "password" });
    try {
      const r = await db.query("INSERT INTO users(email,name,pass,lang) VALUES($1,$2,$3,$4) RETURNING id,email,name,lang",
        [e, n, hashPass(password), LANGS.includes(lang) ? lang : "pt"]);
      return send(res, 200, { token: await newSession(r.rows[0].id), user: r.rows[0] });
    } catch (err) {
      if (err.code === "23505") return send(res, 409, { error: "exists" });
      throw err;
    }
  }

  if (p === "/api/login" && req.method === "POST") {
    if (limited(ip)) return send(res, 429, { error: "too_many" });
    const { email, password } = await body(req);
    const r = await db.query("SELECT * FROM users WHERE email=$1", [String(email || "").trim().toLowerCase()]);
    const u = r.rows[0];
    if (!u || typeof password !== "string" || !checkPass(password, u.pass)) return send(res, 401, { error: "wrong" });
    await db.query("UPDATE users SET last_seen=now() WHERE id=$1", [u.id]);
    return send(res, 200, { token: await newSession(u.id), user: { id: u.id, email: u.email, name: u.name, lang: u.lang } });
  }

  const user = await authUser(req);
  if (!user) return send(res, 401, { error: "auth" });

  if (p === "/api/me") return send(res, 200, { user });

  if (p === "/api/lang" && req.method === "POST") {
    const { lang } = await body(req);
    if (!LANGS.includes(lang)) return send(res, 400, { error: "lang" });
    await db.query("UPDATE users SET lang=$1 WHERE id=$2", [lang, user.id]);
    return send(res, 200, { ok: true });
  }

  if (p === "/api/push/subscribe" && req.method === "POST") {
    const { sub } = await body(req);
    if (!sub || !sub.endpoint || !/^https:\/\//.test(sub.endpoint)) return send(res, 400, { error: "sub" });
    await db.query("INSERT INTO subs(endpoint,user_id,data) VALUES($1,$2,$3) ON CONFLICT(endpoint) DO UPDATE SET user_id=$2,data=$3",
      [sub.endpoint, user.id, sub]);
    const sent = await pushTo(user.id, "test", user.lang);
    return send(res, 200, { ok: true, sent });
  }

  if (p === "/api/remind" && req.method === "POST") {
    const { minutes, kind } = await body(req);
    const m = Math.round(Number(minutes));
    if (!(m >= 1 && m <= 60 * 24 * 30) || !["reply", "date"].includes(kind)) return send(res, 400, { error: "remind" });
    const open = await db.query("SELECT count(*)::int c FROM reminders WHERE user_id=$1 AND NOT sent", [user.id]);
    if (open.rows[0].c >= 20) return send(res, 400, { error: "too_many" });
    await db.query("INSERT INTO reminders(user_id,due_at,kind) VALUES($1, now() + ($2 || ' minutes')::interval, $3)", [user.id, String(m), kind]);
    return send(res, 200, { ok: true });
  }

  // ----- match tracker -----
  if (p === "/api/matches" && req.method === "GET") {
    const r = await db.query("SELECT id,name,app,stage,note,last_at FROM matches WHERE user_id=$1 ORDER BY last_at DESC LIMIT 300", [user.id]);
    return send(res, 200, { matches: r.rows });
  }
  if (p === "/api/matches" && req.method === "POST") {
    const b = await body(req);
    const name = String(b.name || "").trim().slice(0, 40), app = String(b.app || "").trim().slice(0, 30), note = String(b.note || "").slice(0, 500);
    const stage = Math.max(0, Math.min(4, Math.round(Number(b.stage) || 0)));
    if (!name) return send(res, 400, { error: "name" });
    if (b.id) {
      const r = await db.query("UPDATE matches SET name=$1,app=$2,stage=$3,note=$4,last_at=CASE WHEN $6 THEN now() ELSE last_at END WHERE id=$5 AND user_id=$7 RETURNING id,name,app,stage,note,last_at",
        [name, app, stage, note, Number(b.id), !!b.touch, user.id]);
      return r.rows[0] ? send(res, 200, { match: r.rows[0] }) : send(res, 404, { error: "not_found" });
    }
    const c = await db.query("SELECT count(*)::int c FROM matches WHERE user_id=$1", [user.id]);
    if (c.rows[0].c >= 300) return send(res, 400, { error: "too_many" });
    const r = await db.query("INSERT INTO matches(user_id,name,app,stage,note) VALUES($1,$2,$3,$4,$5) RETURNING id,name,app,stage,note,last_at",
      [user.id, name, app, stage, note]);
    return send(res, 200, { match: r.rows[0] });
  }
  const md = /^\/api\/matches\/(\d+)$/.exec(p);
  if (md && req.method === "DELETE") {
    await db.query("DELETE FROM matches WHERE id=$1 AND user_id=$2", [Number(md[1]), user.id]);
    return send(res, 200, { ok: true });
  }

  if (p === "/api/logout" && req.method === "POST") {
    await db.query("DELETE FROM sessions WHERE token=$1", [sha((req.headers.authorization || "").slice(7))]);
    return send(res, 200, { ok: true });
  }

  if (p === "/api/account" && req.method === "DELETE") {
    await db.query("DELETE FROM users WHERE id=$1", [user.id]);
    return send(res, 200, { ok: true });
  }

  return send(res, 404, { error: "not_found" });
}

// ---------- static ----------
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css" };
function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === "/") p = "/index.html";
  if (p === "/privacy") p = "/privacy.html";
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) {
      return fs.readFile(path.join(PUB, "index.html"), (e2, d2) => {
        res.writeHead(e2 ? 404 : 200, { "Content-Type": TYPES[".html"], "Cache-Control": "no-cache" });
        res.end(d2 || "");
      });
    }
    const ext = path.extname(file);
    const headers = { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-cache" };
    if (p === "/sw.js") headers["Service-Worker-Allowed"] = "/";
    res.writeHead(200, headers);
    res.end(data);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/healthz") { res.writeHead(200); return res.end("ok"); }
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: "server" });
  }
}).listen(PORT, async () => {
  await migrate();
  console.log("Wingman listening on", PORT);
  setInterval(tick, 5 * 60e3);
  tick();
});

// ---------- scheduler: reminders every 5 min, comeback nudges ----------
async function tick() {
  try {
    const due = await db.query(
      "UPDATE reminders r SET sent=true FROM users u WHERE r.user_id=u.id AND NOT r.sent AND r.due_at<=now() RETURNING r.user_id,r.kind,u.lang");
    for (const r of due.rows) await pushTo(r.user_id, r.kind, r.lang);

    // Paris time between 11:00 and 21:00 only
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Paris" }).format(new Date()));
    if (hour >= 11 && hour < 21) {
      const idle = await db.query(`
        UPDATE users SET last_nudge=now()
        WHERE last_seen < now() - interval '2 days'
          AND (last_nudge IS NULL OR last_nudge < now() - interval '3 days')
          AND EXISTS (SELECT 1 FROM subs s WHERE s.user_id=users.id)
        RETURNING id,lang`);
      for (const u of idle.rows) await pushTo(u.id, "nudge", u.lang);
    }
  } catch (e) { console.error("tick", e.message); }
}
