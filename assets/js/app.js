/* =========================================================================
   App — router และส่วนควบคุมหลัก
   ========================================================================= */
window.App = (function () {
  let current = null;

  /* --------------------------- route resolution --------------------------- */
  function resolve(path) {
    const seg = path.split("/").filter(Boolean);
    const notFound = {
      view: {
        title: "ไม่พบหน้านี้",
        render() {
          return `<div class="card p-8 text-center">
            <p class="text-5xl">🧭</p>
            <h1 class="mt-3 text-2xl">ไม่พบหน้าที่ต้องการ</h1>
            <p class="mt-1 text-ink/55">ลองกลับไปเริ่มที่หน้าแรกนะ</p>
            <a href="#/" class="btn btn-primary mt-4">กลับหน้าแรก</a>
          </div>`;
        },
      },
      params: [],
    };

    if (!seg.length) return { view: Views.home, params: [] };
    switch (seg[0]) {
      case "words":
        return { view: Views.words, params: seg.slice(1) };
      case "sentences":
        return { view: Views.sentences, params: seg.slice(1) };
      case "passages":
        return { view: Views.passageList, params: [] };
      case "passage":
        return seg[1] ? { view: Views.passage, params: seg.slice(1) } : { view: Views.passageList, params: [] };
      case "match":
        return { view: Views.match, params: seg.slice(1) };
      case "exam":
        if (seg[1] === "oral" && seg[2]) return { view: Views.oralExam, params: [seg[2]] };
        if (seg[1] === "reading" && seg[2]) return { view: Views.readingExam, params: [seg[2]] };
        return { view: Views.exam, params: [] };
      case "print":
        return seg[2] ? { view: Views.printExam, params: [seg[1], seg[2]] } : { view: Views.exam, params: [] };
      case "progress":
        return { view: Views.progress, params: [] };
      default:
        return notFound;
    }
  }

  /* -------------------------------- render -------------------------------- */
  function render() {
    const path = (location.hash || "#/").replace(/^#/, "") || "/";
    const { view, params } = resolve(path);
    const host = document.getElementById("view");
    if (!host || !view) return;

    try {
      if (current && current.unmount) current.unmount();
    } catch (e) {}
    TTS.stop();

    current = view;
    const ctx = { params, path };
    host.innerHTML = view.render ? view.render(ctx) : "";
    if (view.mount) {
      try {
        view.mount(ctx);
      } catch (e) {
        console.error("mount error", e);
      }
    }
    UI.icons();
    UI.renderNav(path);
    UI.refreshHeader();
    document.title = `${view.title || "อ่านได้"} · อ่านได้ ป.1`;
    window.scrollTo(0, 0);
  }

  /* --------------------------- global TTS clicks --------------------------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-speak]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const text = btn.getAttribute("data-speak");
    if (!text) return;
    btn.classList.add("animate-pulse-ring");
    TTS.speak(text).then(() => btn.classList.remove("animate-pulse-ring"));
  });

  /* --------------------------- voice settings --------------------------- */
  const PAXA_FAV = [
    ["baitoey", "ครูผู้ใจดี", "ช้า ชัด ใจเย็น เหมาะกับการอ่านสอนเด็ก"],
    ["khanomchan", "สดใส ร่าเริง", "เสียงกระตือรือร้น เหมือนพี่สาวใจดี"],
    ["bualoi", "นุ่มนวล", "อ่อนโยน เหมาะกับนิทานก่อนนอน"],
    ["chuchi", "ครูอาจารย์", "ชัดถ้อยชัดคำ แบบห้องเรียน"],
    ["matum", "ผู้บรรยาย", "ช้าและชัดมาก เหมาะกับเด็กเล็ก"],
    ["krayasat", "คุณปู่เล่านิทาน", "อบอุ่น ช้า ๆ แบบนิทานไทย"],
    ["lukchup", "เสียงเด็ก", "เล็ก ๆ น่ารัก เหมือนเพื่อนอ่านด้วยกัน"],
    ["tako", "นักอ่านเรื่อย ๆ", "เป็นกันเอง ไม่เร่งรีบ"],
    ["nomyen", "พลังสดใส", "กระตือรือร้น ชวนอ่าน"],
    ["chormuang", "อ่อนหวาน", "ละมุน ฟังสบาย"],
  ];

  function hasPaxa() {
    return TTS.engine === "paxa" && TTS.serverInfo && TTS.serverInfo.paxa;
  }

  function voiceOption(v, selected) {
    const isSel = selected === v.voiceURI;
    return `<button data-voice="${UI.esc(v.voiceURI)}" class="flex w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition ${
      isSel ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
    }">
      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
        isSel ? "border-brand-500 bg-brand-500 text-white" : "border-ink/15"
      }">${isSel ? UI.icon("check", "h-4 w-4") : ""}</span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-[0.95rem] font-bold">${UI.esc(v.name)}</span>
        <span class="block text-xs text-ink/45">${UI.esc(v.lang)}${v.localService ? " · ในเครื่อง" : " · ออนไลน์"}</span>
      </span>
    </button>`;
  }

  function engineCard(value, title, desc, iconName, active, disabled) {
    return `<button data-engine="${value}" ${disabled ? "disabled" : ""} class="flex flex-1 items-start gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
      active ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
    } ${disabled ? "cursor-not-allowed opacity-50" : ""}">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
        active ? "bg-brand-500 text-white" : "bg-cream text-ink/60"
      }">${UI.icon(iconName, "h-5 w-5")}</span>
      <span class="min-w-0">
        <span class="block text-[0.95rem] font-bold">${title}</span>
        <span class="block text-xs leading-snug text-ink/50">${desc}</span>
      </span>
    </button>`;
  }

  function paxaVoiceRow(v, selected) {
    const fav = PAXA_FAV.find((f) => f[0] === v.id);
    const isSel = selected === v.id;
    return `<button data-paxa-voice="${UI.esc(v.id)}" class="flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition ${
      isSel ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
    }">
      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
        isSel ? "border-brand-500 bg-brand-500 text-white" : "border-ink/15"
      }">${isSel ? UI.icon("check", "h-4 w-4") : ""}</span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-[0.95rem] font-bold">${
          fav ? fav[1] : UI.esc(v.name)
        } <span class="text-xs font-normal text-ink/35">${UI.esc(v.name)}</span></span>
        <span class="block truncate text-xs text-ink/45">${fav ? fav[2] : UI.esc(v.description || "")}</span>
      </span>
      <span data-preview="${UI.esc(v.id)}" class="shrink-0 rounded-lg p-1.5 text-ink/40 hover:bg-brand-100 hover:text-brand-600">${UI.icon(
        "play",
        "h-4 w-4"
      )}</span>
    </button>`;
  }

  function openVoiceSettings() {
    const s = Store.raw.settings;
    const paxaReady = hasPaxa();
    const sample = "สวัสดีค่ะ หนูชื่อข้าวหอม วันนี้เรามาฝึกอ่านภาษาไทยกันนะคะ";
    const thai = TTS.thaiVoices();
    const others = TTS.allVoices().filter((v) => !thai.includes(v)).slice(0, 8);

    UI.openModal({
      title: "ตั้งค่าเสียงอ่าน",
      wide: true,
      body: `
        <div class="space-y-4">
          <div>
            <p class="mb-1.5 text-sm font-bold text-ink/60">เลือกแหล่งเสียง</p>
            <div class="flex flex-col gap-2 sm:flex-row">
              ${engineCard(
                "paxa",
                "Paxa Labs",
                paxaReady ? `เสียงคุณภาพสูง · แคชแล้ว ${UI.thNum(TTS.serverInfo.cachedClips || 0)} คลิป` : "ต้องเปิดผ่านเซิร์ฟเวอร์ (npm start)",
                "sparkles",
                paxaReady && s.engine !== "browser",
                !paxaReady
              )}
              ${engineCard(
                "browser",
                "เสียงในเครื่อง",
                TTS.thaiVoices().length ? `พบเสียงไทย ${UI.thNum(TTS.thaiVoices().length)} เสียง` : "ยังไม่พบเสียงไทยในระบบ",
                "laptop",
                !paxaReady || s.engine === "browser",
                false
              )}
            </div>
            ${
              !paxaReady
                ? `<p class="mt-2 rounded-xl bg-sun-100 px-3 py-2 text-xs text-ink/60">
                    เสียง Paxa ใช้ได้เมื่อเปิดเว็บผ่าน <code class="rounded bg-white px-1 font-mono">npm start</code>
                    (อ่านคีย์จากไฟล์ .env ฝั่งเซิร์ฟเวอร์) — ถ้าเปิดไฟล์ตรง ๆ จะใช้เสียงในเครื่องแทน
                  </p>`
                : ""
            }
          </div>

          <div>
            <p class="mb-1.5 text-sm font-bold text-ink/60">ความเร็วในการอ่าน</p>
            <div class="flex items-center gap-3">
              <span class="text-xs font-bold text-ink/40">ช้า</span>
              <input id="rateRange" type="range" min="0.6" max="1.4" step="0.05" value="${s.rate}" class="flex-1" />
              <span class="text-xs font-bold text-ink/40">เร็ว</span>
              <span id="rateLabel" class="chip w-16 justify-center">${Number(s.rate).toFixed(2)}x</span>
            </div>
            <p class="mt-1 text-xs text-ink/40">ใช้กับทั้งเสียง Paxa และเสียงในเครื่อง · แนะนำ 0.85–1.0 สำหรับเด็ก ป.1</p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button id="testVoice" class="btn btn-primary btn-sm">${UI.icon("volume-2", "h-4 w-4")} ทดสอบเสียง</button>
            <button id="testSlow" class="btn btn-white btn-sm">${UI.icon("snail", "h-4 w-4")} ฟังแบบช้า</button>
            ${
              paxaReady && s.engine !== "browser"
                ? `<button id="leaveHint" class="btn btn-ghost btn-sm">${UI.icon("info", "h-4 w-4")} ใช้เครดิตเฉพาะข้อความใหม่</button>`
                : ""
            }
          </div>

          <div id="paxaBlock" class="${paxaReady && s.engine !== "browser" ? "" : "hidden"}">
            <div class="mb-1.5 flex items-center justify-between">
              <p class="text-sm font-bold text-ink/60">เสียง Paxa</p>
              <span class="chip">${UI.icon("audio-lines", "h-3.5 w-3.5")} ${UI.thNum(
                TTS.paxaVoices.length
              )} เสียง</span>
            </div>
            <div id="paxaVoiceList" class="grid max-h-56 gap-1.5 overflow-y-auto pr-1">
              <p class="p-2 text-sm text-ink/40">กำลังโหลดรายชื่อเสียง…</p>
            </div>
          </div>

          <div id="browserBlock" class="${paxaReady && s.engine !== "browser" ? "hidden" : ""}">
            <p class="mb-1.5 text-sm font-bold text-ink/60">เสียงในเครื่อง (${thai.length} เสียงภาษาไทย)</p>
            <div class="grid max-h-48 gap-1.5 overflow-y-auto pr-1">
              ${thai.map((v) => voiceOption(v, s.voiceURI)).join("") || `<p class="text-sm text-ink/40">ไม่พบเสียงภาษาไทย</p>`}
            </div>
            ${
              others.length
                ? `<details class="mt-2">
                    <summary class="cursor-pointer text-sm font-bold text-ink/50">เสียงภาษาอื่น (${others.length})</summary>
                    <div class="mt-1.5 grid max-h-40 gap-1.5 overflow-y-auto pr-1">
                      ${others.map((v) => voiceOption(v, s.voiceURI)).join("")}
                    </div>
                  </details>`
                : ""
            }
          </div>

          <label class="flex items-center gap-2 rounded-xl bg-cream px-3 py-2">
            <input id="soundToggle" type="checkbox" ${s.sound ? "checked" : ""} class="h-4 w-4 accent-brand-500" />
            <span class="text-sm font-bold text-ink/70">เปิดเสียงประกอบ (ติ๊ง! เวลาตอบถูก)</span>
          </label>

          <p class="text-xs leading-relaxed text-ink/35">
            เสียง Paxa ถูกสังเคราะห์ครั้งเดียวต่อข้อความ แล้วแคชไว้ในเครื่อง (โฟลเดอร์ .cache/tts)
            การฟังซ้ำจึงไม่เสียเครดิตเพิ่ม
          </p>
        </div>`,
      actions: [{ label: "เสร็จสิ้น", cls: "btn btn-primary", icon: "check" }],
    });

    /* ---------------- rate ---------------- */
    const rate = document.getElementById("rateRange");
    rate.addEventListener("input", () => {
      document.getElementById("rateLabel").textContent = Number(rate.value).toFixed(2) + "x";
      Store.setSetting("rate", Number(rate.value));
    });

    /* ---------------- engine switch ---------------- */
    document.querySelectorAll("[data-engine]").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.disabled) return;
        Store.setSetting("engine", b.dataset.engine === "browser" ? "browser" : "auto");
        UI.sfx("click");
        TTS.stop();
        setTimeout(openVoiceSettings, 120);
      });
    });

    /* ---------------- tests ---------------- */
    const testOpts = () => ({ rate: Number(rate.value), engine: paxaReady && Store.raw.settings.engine !== "browser" ? "paxa" : "browser" });
    document.getElementById("testVoice").addEventListener("click", () => TTS.speak(sample, testOpts()));
    document.getElementById("testSlow").addEventListener("click", () =>
      TTS.speak(sample, Object.assign(testOpts(), { rate: 0.65 }))
    );

    /* ---------------- paxa voices ---------------- */
    const listEl = document.getElementById("paxaVoiceList");
    const currentVoice = s.paxaVoice || (TTS.serverInfo && TTS.serverInfo.defaultVoice) || "baitoey";
    if (paxaReady && listEl) {
      TTS.loadPaxaVoices().then((voices) => {
        if (!voices.length) {
          listEl.innerHTML = `<p class="p-2 text-sm text-ink/40">โหลดรายชื่อเสียงไม่ได้ — ใช้เสียงเริ่มต้นแทน</p>`;
          return;
        }
        const byId = new Map(voices.map((v) => [v.id, v]));
        const favRows = PAXA_FAV.map(([id]) => byId.get(id)).filter(Boolean);
        const rest = voices.filter((v) => !PAXA_FAV.some(([id]) => id === v.id));
        listEl.innerHTML =
          favRows.map((v) => paxaVoiceRow(v, currentVoice)).join("") +
          (rest.length
            ? `<details class="mt-1"><summary class="cursor-pointer px-1 py-1 text-sm font-bold text-ink/45">เสียงทั้งหมด (${rest.length})</summary>
                <div class="mt-1 grid gap-1.5">${rest.map((v) => paxaVoiceRow(v, currentVoice)).join("")}</div>
              </details>`
            : "");
        listEl.querySelectorAll("[data-paxa-voice]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            const id = btn.dataset.paxaVoice;
            Store.setSetting("paxaVoice", id);
            if (e.target.closest("[data-preview]")) {
              TTS.speak("สวัสดีค่ะ หนูชื่อข้าวหอม", { engine: "paxa", voice: id });
            }
            listEl.querySelectorAll("[data-paxa-voice]").forEach((x) => {
              const sel = x.dataset.paxaVoice === id;
              x.className = `flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition ${
                sel ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
              }`;
              const circle = x.querySelector("span");
              circle.className = `grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
                sel ? "border-brand-500 bg-brand-500 text-white" : "border-ink/15"
              }`;
              circle.innerHTML = sel ? UI.icon("check", "h-4 w-4") : "";
            });
            UI.icons();
          });
        });
        UI.icons();
      });
    }

    /* ---------------- browser voices ---------------- */
    document.querySelectorAll("[data-voice]").forEach((b) => {
      b.addEventListener("click", () => {
        Store.setSetting("voiceURI", b.dataset.voice);
        Store.setSetting("engine", "browser");
        TTS.speak("สวัสดีค่ะ");
        setTimeout(openVoiceSettings, 500);
      });
    });

    /* ---------------- sound ---------------- */
    document.getElementById("soundToggle").addEventListener("change", (e) => {
      Store.setSetting("sound", e.target.checked);
      if (e.target.checked) UI.sfx("win");
    });
  }

  /* ------------------------------- bootstrap ------------------------------- */
  async function boot() {
    if (!location.hash) location.replace("#/");
    await Promise.race([TTS.ready, new Promise((r) => setTimeout(r, 900))]);
    Store.touchStreak();
    render();
    TTS.ready.then(() => {
      UI.refreshHeader();
    });

    window.addEventListener("hashchange", () => {
      render();
    });

    document.getElementById("voiceBtn").addEventListener("click", openVoiceSettings);
    document.getElementById("streakBtn").addEventListener("click", () => {
      UI.toast(
        Store.raw.streak.count
          ? `อ่านต่อเนื่อง ${Store.raw.streak.count} วันแล้ว เก่งมาก!`
          : "เริ่มอ่านวันนี้เป็นวันแรกกันเลย",
        "info"
      );
    });
    document.getElementById("starBtn").addEventListener("click", () => {
      location.hash = "#/progress";
    });

    // เตือนครั้งเดียวถ้าไม่มีเสียงไทย
    if (TTS.supported && !TTS.hasThai()) {
      TTS.onVoices((voices) => {
        if (!voices.length && !sessionStorage.getItem("voiceWarned")) {
          sessionStorage.setItem("voiceWarned", "1");
          setTimeout(() => UI.toast("ยังไม่พบเสียงภาษาไทย — ตรวจสอบได้ที่ปุ่มลำโพง", "warn"), 1800);
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);

  return { render, openVoiceSettings };
})();
