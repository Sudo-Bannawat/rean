/* =========================================================================
   server.js — เสิร์ฟเว็บ + พร็อกซีเสียงอ่าน Paxa Labs
   - เก็บ API key ฝั่งเซิร์ฟเวอร์ (อ่านจาก .env) ไม่ส่งไปฝั่งเบราว์เซอร์
   - แคชไฟล์เสียงลง .cache/tts ทำให้คำเดิมไม่เสียเครดิตซ้ำ
   รัน: node server.js  (หรือ npm start)
   ========================================================================= */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const CACHE_ROOT = process.env.CACHE_DIR ? path.resolve(process.env.CACHE_DIR) : path.join(ROOT, ".cache");
const CACHE_DIR = path.join(CACHE_ROOT, "tts");
const VOICES_CACHE = path.join(CACHE_ROOT, "voices.json");

/* ------------------------------- env ------------------------------- */
function loadEnv() {
  const file = path.join(ROOT, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (!process.env[m[1]]) process.env[m[1]] = v;
  }
}
loadEnv();

const PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || "127.0.0.1";
const API_KEY = process.env.PAXA_API_KEY || "";
const MODEL = process.env.PAXA_TTS_MODEL || "paxa-tts-flash-v2";
const DEFAULT_VOICE = process.env.PAXA_TTS_VOICE || "baitoey";
const MAX_CHARS = Number(process.env.PAXA_MAX_CHARS || 900);
const SITE_USER = process.env.SITE_USER || "";
const SITE_PASS = process.env.SITE_PASS || "";
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MIN || 40);

fs.mkdirSync(CACHE_DIR, { recursive: true });

/* --------------------------- rate limiting --------------------------- */
const buckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, b] of buckets) if (now > b.reset) buckets.delete(ip);
}, 300000).unref();

function rateLimit(req) {
  if (RATE_LIMIT <= 0) return { ok: true };
  const ip = String(req.headers["x-forwarded-for"] || "")
    .split(",")[0]
    .trim() || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now > b.reset) {
    b = { count: 0, reset: now + 60000 };
    buckets.set(ip, b);
  }
  b.count += 1;
  if (b.count > RATE_LIMIT) {
    return { ok: false, retry: Math.max(1, Math.ceil((b.reset - now) / 1000)) };
  }
  return { ok: true };
}

/* ----------------------------- basic auth ----------------------------- */
function isAuthorized(req) {
  if (!SITE_USER) return true;
  const header = req.headers.authorization || "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const idx = decoded.indexOf(":");
    if (idx < 0) return false;
    return decoded.slice(0, idx) === SITE_USER && decoded.slice(idx + 1) === SITE_PASS;
  } catch (e) {
    return false;
  }
}

/* ------------------------------ helpers ------------------------------ */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error("body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const inflight = new Map();

/* --------------------------- Paxa: voices --------------------------- */
let voicesCache = null;
let voicesAt = 0;

async function getVoices() {
  const fresh = Date.now() - voicesAt < 24 * 3600 * 1000;
  if (voicesCache && fresh) return voicesCache;
  if (fs.existsSync(VOICES_CACHE)) {
    try {
      const stat = fs.statSync(VOICES_CACHE);
      if (Date.now() - stat.mtimeMs < 24 * 3600 * 1000) {
        voicesCache = JSON.parse(fs.readFileSync(VOICES_CACHE, "utf8"));
        voicesAt = stat.mtimeMs;
        return voicesCache;
      }
    } catch (e) {}
  }
  const r = await fetch("https://api.paxalabs.com/v1/voices", {
    headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {},
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`voices ${r.status}`);
  const data = await r.json();
  voicesCache = data;
  voicesAt = Date.now();
  fs.writeFileSync(VOICES_CACHE, JSON.stringify(data));
  return data;
}

/* ----------------------------- Paxa: tts ----------------------------- */
const MAX_CONCURRENCY = Number(process.env.PAXA_CONCURRENCY || 1);
const MAX_RETRY = Number(process.env.PAXA_MAX_RETRY || 3);
let activeJobs = 0;
const jobQueue = [];

function enqueue(task) {
  return new Promise((resolve, reject) => {
    jobQueue.push({ task, resolve, reject });
    pump();
  });
}
function pump() {
  if (activeJobs >= MAX_CONCURRENCY || !jobQueue.length) return;
  const job = jobQueue.shift();
  activeJobs += 1;
  Promise.resolve()
    .then(job.task)
    .then(job.resolve, job.reject)
    .finally(() => {
      activeJobs -= 1;
      pump();
    });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function upstreamSpeech(text, voice) {
  let lastStatus = 0;
  let lastDetail = "";
  for (let attempt = 0; attempt <= MAX_RETRY; attempt++) {
    const r = await fetch("https://api.paxalabs.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        model: MODEL,
        input: text,
        voice,
        response_format: "mp3",
        stream: false,
        speed: 1,
      }),
      signal: AbortSignal.timeout(120000),
    });

    if (r.ok) return r;

    lastStatus = r.status;
    try {
      lastDetail = (await r.text()).slice(0, 400);
    } catch (e) {}

    const retriable = r.status === 429 || r.status === 502 || r.status === 503;
    if (!retriable || attempt === MAX_RETRY) break;

    const retryAfter = Number(r.headers.get("retry-after"));
    const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : 700 * Math.pow(2, attempt);
    await sleep(Math.min(waitMs, 10000));
  }
  throw Object.assign(new Error(`Paxa ${lastStatus}: ${lastDetail}`), { status: lastStatus });
}

async function synthesize(text, voice) {
  if (!API_KEY) throw Object.assign(new Error("ยังไม่ได้ตั้งค่า PAXA_API_KEY"), { status: 501 });
  const key = crypto
    .createHash("sha256")
    .update(`${MODEL}|${voice}|${text}`)
    .digest("hex")
    .slice(0, 40);
  const file = path.join(CACHE_DIR, `${key}.mp3`);
  if (fs.existsSync(file)) return { file, cache: "HIT", credits: null };

  if (inflight.has(key)) return inflight.get(key);

  const job = (async () => {
    const r = await enqueue(() => upstreamSpeech(text, voice));
    const buf = Buffer.from(await r.arrayBuffer());
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, file);
    return { file, cache: "MISS", credits: r.headers.get("x-credits-charged") };
  })();

  inflight.set(key, job);
  try {
    return await job;
  } finally {
    inflight.delete(key);
  }
}

/* ------------------------------ routes ------------------------------ */
async function handleApi(req, res, url) {
  if (url.pathname === "/api/health") {
    let cached = 0;
    try {
      cached = fs.readdirSync(CACHE_DIR).filter((f) => f.endsWith(".mp3")).length;
    } catch (e) {}
    return sendJSON(res, 200, {
      ok: true,
      paxa: !!API_KEY,
      model: MODEL,
      defaultVoice: DEFAULT_VOICE,
      cachedClips: cached,
    });
  }

  if (url.pathname === "/api/voices") {
    try {
      const data = await getVoices();
      return sendJSON(res, 200, data);
    } catch (e) {
      return sendJSON(res, 502, { error: String(e.message || e) });
    }
  }

  if (url.pathname === "/api/tts") {
    if (req.method !== "POST") return sendJSON(res, 405, { error: "POST only" });
    let payload;
    try {
      payload = JSON.parse(await readBody(req));
    } catch (e) {
      return sendJSON(res, 400, { error: "invalid json" });
    }
    const text = String(payload.text || "").trim();
    const voice = String(payload.voice || DEFAULT_VOICE).trim().toLowerCase();
    if (!text) return sendJSON(res, 400, { error: "text required" });
    if (text.length > MAX_CHARS) {
      return sendJSON(res, 400, { error: `text too long (max ${MAX_CHARS})` });
    }
    if (!/^[a-z0-9_]{2,100}$/i.test(voice)) {
      return sendJSON(res, 400, { error: "invalid voice" });
    }
    try {
      const out = await synthesize(text, voice);
      const stat = fs.statSync(out.file);
      res.writeHead(200, {
        "Content-Type": "audio/mpeg",
        "Content-Length": stat.size,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Voice-Id": voice,
        "X-Cache": out.cache,
        ...(out.credits ? { "X-Credits-Charged": out.credits } : {}),
      });
      fs.createReadStream(out.file).pipe(res);
      return;
    } catch (e) {
      return sendJSON(res, e.status && e.status >= 400 ? e.status : 502, {
        error: String(e.message || e),
      });
    }
  }

  return sendJSON(res, 404, { error: "not found" });
}

function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const file = path.join(ROOT, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ""));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("ไม่พบไฟล์: " + pathname);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const immutable = /\/assets\/fonts\//.test(pathname);
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": stat.size,
      "Cache-Control": immutable ? "public, max-age=604800" : "no-cache",
      "Last-Modified": stat.mtime.toUTCString(),
    });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  try {
    // health check ต้องเข้าได้เสมอ เพื่อให้ Coolify/Docker ตรวจสถานะได้
    if (url.pathname !== "/api/health" && !isAuthorized(req)) {
      res.writeHead(401, {
        "WWW-Authenticate": 'Basic realm="An Dai Reading", charset="UTF-8"',
        "Content-Type": "text/plain; charset=utf-8",
      });
      res.end("ต้องใส่รหัสผ่านก่อนใช้งาน");
      return;
    }

    if (url.pathname === "/api/tts") {
      const limit = rateLimit(req);
      if (!limit.ok) {
        res.setHeader("Retry-After", String(limit.retry));
        return sendJSON(res, 429, { error: "rate limited", retryAfter: limit.retry });
      }
    }

    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405).end("Method not allowed");
      return;
    }
    serveStatic(req, res, url);
  } catch (e) {
    if (!res.headersSent) sendJSON(res, 500, { error: String(e.message || e) });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log("");
  console.log("  📖 อ่านได้ · ศูนย์เรียนรู้นักอ่าน ป.1");
  console.log(`  ➜  http://${HOST}:${PORT}`);
  console.log(`  เสียงอ่าน: ${API_KEY ? `Paxa ${MODEL} (voice: ${DEFAULT_VOICE})` : "ยังไม่มีคีย์ — ใช้เสียงในเครื่องแทน"}`);
  console.log(`  แคชเสียง: ${CACHE_DIR}`);
  console.log(`  จำกัดการเรียกเสียง: ${RATE_LIMIT > 0 ? `${RATE_LIMIT}/นาที ต่อ IP` : "ปิด"}`);
  console.log(`  รหัสผ่านเว็บ: ${SITE_USER ? `เปิด (${SITE_USER})` : "ปิด"}`);
  console.log("");
});
