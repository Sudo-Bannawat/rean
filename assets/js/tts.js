/* =========================================================================
   TTS — เสียงอ่านภาษาไทย
   1) Paxa Labs (ผ่านพร็อกซี /api/tts ของ server.js) — คุณภาพสูง แคชฝั่งเซิร์ฟเวอร์
   2) Web Speech API ในเครื่อง — ใช้เมื่อไม่มีเซิร์ฟเวอร์/ไม่มีคีย์/ออฟไลน์
   ========================================================================= */
window.TTS = (function () {
  const synth = window.speechSynthesis;
  const hasBrowser = !!synth;
  const THAI_RE = /^th/i;
  const VOICE_RE = /thai|ไทย|pattara|kanya|niwat|premwadee/i;

  let mode = "browser"; // 'paxa' | 'browser'
  let serverInfo = null;
  let token = 0;
  let speaking = false;
  let currentAudio = null;
  let cancelPlay = null;
  let lastError = null;

  let allVoices = [];
  let voicesReady = false;
  let voicesResolve = null;
  const voicesLoaded = new Promise((r) => (voicesResolve = r));
  const voiceListeners = new Set();

  let paxaVoices = null;
  let paxaVoicesLoading = null;
  const urlCache = new Map();

  /* --------------------------- browser voices --------------------------- */
  function refreshVoices() {
    if (!hasBrowser) return;
    try {
      allVoices = synth.getVoices() || [];
    } catch (e) {
      allVoices = [];
    }
    if (allVoices.length && !voicesReady) {
      voicesReady = true;
      voicesResolve(true);
      const th = thaiVoices();
      voiceListeners.forEach((fn) => {
        try {
          fn(th);
        } catch (e) {}
      });
    }
  }
  if (hasBrowser) {
    refreshVoices();
    if (typeof synth.onvoiceschanged !== "undefined") synth.onvoiceschanged = refreshVoices;
    let tries = 0;
    const t = setInterval(() => {
      tries += 1;
      refreshVoices();
      if (voicesReady || tries > 20) clearInterval(t);
    }, 250);
  }
  const thaiVoices = () => allVoices.filter((v) => THAI_RE.test(v.lang || "") || VOICE_RE.test(v.name + " " + v.voiceURI));

  function rankVoice(v) {
    let s = 0;
    if (v.localService) s += 4;
    if (/pattara|kanya|niwat|premwadee/i.test(v.name)) s += 3;
    if (/google/i.test(v.name)) s += 2;
    return s;
  }
  function preferredBrowserVoice() {
    const saved = window.Store ? Store.raw.settings.voiceURI : "";
    if (saved) {
      const found = allVoices.find((v) => v.voiceURI === saved);
      if (found) return found;
    }
    const th = thaiVoices();
    if (!th.length) return null;
    return th.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0];
  }

  /* ------------------------------ helpers ------------------------------ */
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function settingRate() {
    const r = window.Store ? Store.raw.settings.rate : 0.95;
    return clamp(Number(r) || 0.95, 0.5, 1.5);
  }

  function chunk(text, max) {
    max = max || 700;
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    if (clean.length <= max) return [clean];
    const parts = clean.split(/(?<=[.!?…])\s+/);
    const out = [];
    let buf = "";
    parts.forEach((p) => {
      if ((buf + " " + p).trim().length <= max) {
        buf = (buf + " " + p).trim();
      } else {
        if (buf) out.push(buf);
        if (p.length <= max) buf = p;
        else {
          let rest = p;
          while (rest.length > max) {
            let cut = rest.lastIndexOf(" ", max);
            if (cut < max * 0.5) cut = max;
            out.push(rest.slice(0, cut).trim());
            rest = rest.slice(cut).trim();
          }
          buf = rest;
        }
      }
    });
    if (buf) out.push(buf);
    return out;
  }

  /* ---------------------------- detection ---------------------------- */
  async function detect() {
    const pref = window.Store ? Store.raw.settings.engine : "auto";
    if (!hasBrowser && !window.fetch) {
      mode = "browser";
      return mode;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      const r = await fetch("api/health", { cache: "no-store", signal: ctrl.signal });
      clearTimeout(timer);
      if (r.ok) {
        serverInfo = await r.json();
        mode = serverInfo.paxa && pref !== "browser" ? "paxa" : "browser";
      } else {
        mode = "browser";
      }
    } catch (e) {
      serverInfo = null;
      mode = "browser";
    }
    return mode;
  }

  const ready = (async () => {
    await Promise.race([detect(), new Promise((r) => setTimeout(r, 3200))]);
    await Promise.race([voicesLoaded, new Promise((r) => setTimeout(r, 700))]);
    return mode;
  })();

  /* ----------------------------- Paxa TTS ----------------------------- */
  function currentPaxaVoice() {
    const s = window.Store ? Store.raw.settings : {};
    return s.paxaVoice || (serverInfo && serverInfo.defaultVoice) || "baitoey";
  }

  function audioUrl(text, voice) {
    const key = voice + "|" + text;
    if (urlCache.has(key)) return urlCache.get(key);
    const job = fetch("api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice }),
    }).then(async (r) => {
      if (!r.ok) {
        let msg = "";
        try {
          msg = (await r.json()).error || "";
        } catch (e) {}
        throw new Error(msg || `HTTP ${r.status}`);
      }
      const blob = await r.blob();
      return URL.createObjectURL(blob);
    });
    urlCache.set(key, job);
    job.catch(() => urlCache.delete(key));
    if (urlCache.size > 240) {
      const oldest = urlCache.keys().next().value;
      const old = urlCache.get(oldest);
      urlCache.delete(oldest);
      if (old && old.then) old.then((u) => URL.revokeObjectURL(u)).catch(() => {});
    }
    return job;
  }

  function playUrl(url, rate) {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.preservesPitch = true;
      audio.playbackRate = clamp(rate || settingRate(), 0.5, 2);
      currentAudio = audio;
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (currentAudio === audio) currentAudio = null;
        if (cancelPlay === finish) cancelPlay = null;
        audio.onended = null;
        audio.onerror = null;
        try {
          audio.pause();
        } catch (e) {}
        resolve(ok);
      };
      cancelPlay = finish;
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.play().catch(() => finish(false));
    });
  }

  async function speakPaxa(text, opts, my) {
    const voice = opts.voice || currentPaxaVoice();
    const chunks = chunk(text, 700);
    if (!chunks.length) return false;
    for (const part of chunks) {
      if (my !== token) return false;
      let url;
      try {
        url = await audioUrl(part, voice);
      } catch (e) {
        lastError = e;
        return false;
      }
      if (my !== token) return false;
      const ok = await playUrl(url, opts.rate);
      if (my !== token) return false;
      if (!ok) return false;
    }
    return true;
  }

  /* ---------------------------- browser TTS ---------------------------- */
  function speakOnce(text, opts) {
    return new Promise((resolve) => {
      if (!hasBrowser) return resolve(false);
      const u = new SpeechSynthesisUtterance(text);
      const v = opts.voice || preferredBrowserVoice();
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else {
        u.lang = "th-TH";
      }
      u.rate = clamp(opts.rate || settingRate(), 0.5, 2);
      u.pitch = clamp(window.Store ? Store.raw.settings.pitch : 1, 0.6, 1.6);
      u.volume = 1;
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      u.onend = () => done(true);
      u.onerror = () => done(false);
      try {
        synth.speak(u);
      } catch (e) {
        done(false);
      }
    });
  }

  async function speakBrowser(text, opts, my) {
    if (!hasBrowser) return false;
    try {
      synth.cancel();
    } catch (e) {}
    const chunks = chunk(text, 170);
    for (const part of chunks) {
      if (my !== token) return false;
      const ok = await speakOnce(part, opts);
      if (my !== token) return false;
      if (!ok && synth.pending) return false;
    }
    return true;
  }

  /* -------------------------------- API -------------------------------- */
  function stop() {
    token += 1;
    speaking = false;
    if (currentAudio) {
      try {
        currentAudio.pause();
      } catch (e) {}
      currentAudio = null;
    }
    if (cancelPlay) {
      const fn = cancelPlay;
      cancelPlay = null;
      fn(false);
    }
    try {
      synth && synth.cancel();
    } catch (e) {}
  }

  async function speak(text, opts) {
    opts = opts || {};
    const pref = window.Store ? Store.raw.settings.engine : "auto";
    const engine = opts.engine || (pref === "browser" ? "browser" : mode === "paxa" ? "paxa" : "browser");
    stop();
    const my = ++token;
    speaking = true;

    let ok = false;
    if (engine === "paxa") {
      ok = await speakPaxa(text, opts, my);
      if (my !== token) return false;
      if (!ok && lastError) {
        if (window.UI) UI.toast("เสียง Paxa ใช้งานไม่ได้ชั่วคราว ใช้เสียงในเครื่องแทน", "warn");
        lastError = null;
      }
    }
    if (!ok && engine !== "browser" && hasBrowser) {
      ok = await speakBrowser(text, opts, my);
    } else if (!ok && engine === "browser") {
      ok = await speakBrowser(text, opts, my);
    }

    if (my === token) speaking = false;
    return ok;
  }

  function prefetch(texts, voice) {
    if (!Array.isArray(texts) || mode !== "paxa") return;
    const v = voice || currentPaxaVoice();
    // prefetch แค่ไม่กี่รายการแรก เพื่อไม่ให้ชน rate limit ของ Paxa
    texts.slice(0, 3).forEach((t) => {
      if (!t) return;
      chunk(t, 700).forEach((c) => audioUrl(c, v).catch(() => {}));
    });
  }

  async function loadPaxaVoices() {
    if (paxaVoices) return paxaVoices;
    if (paxaVoicesLoading) return paxaVoicesLoading;
    paxaVoicesLoading = fetch("api/voices", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { voices: [] }))
      .then((data) => {
        const list = (data.voices || []).filter((v) => v.model === (serverInfo && serverInfo.model ? serverInfo.model : "paxa-tts-flash-v2"));
        // ตัดเสียงภาษาอังกฤษ/จีนออก
        const filtered = list.filter((v) => v.language !== "en" && v.language !== "zh");
        const seen = new Set();
        paxaVoices = filtered.filter((v) => (seen.has(v.id) ? false : seen.add(v.id)));
        return paxaVoices;
      })
      .catch(() => {
        paxaVoices = [];
        return paxaVoices;
      });
    return paxaVoicesLoading;
  }

  return {
    supported: true,
    ready,
    speak,
    stop,
    chunk,
    prefetch,
    loadPaxaVoices,
    get isSpeaking() {
      return speaking;
    },
    get rate() {
      return settingRate();
    },
    get engine() {
      return mode;
    },
    get serverInfo() {
      return serverInfo;
    },
    get paxaVoices() {
      return paxaVoices || [];
    },
    get browserVoices() {
      return allVoices;
    },
    hasThai() {
      return mode === "paxa" ? true : thaiVoices().length > 0;
    },
    thaiVoices,
    allVoices: () => allVoices,
    preferredVoice: preferredBrowserVoice,
    onVoices(fn) {
      voiceListeners.add(fn);
      if (voicesReady) fn(thaiVoices());
      return () => voiceListeners.delete(fn);
    },
    setEngine(next) {
      if (window.Store) Store.setSetting("engine", next);
    },
    /** ให้หน้าตั้งค่ากดทดสอบซ้ำได้ */
    async test(text, opts) {
      lastError = null;
      return speak(text, Object.assign({ engine: mode }, opts));
    },
  };
})();
