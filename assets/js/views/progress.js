window.Views = window.Views || {};

/* ============================ ความก้าวหน้า ============================ */
Views.progress = (function () {
  const { icon, thNum, esc } = UI;

  function bar(label, value, total, color) {
    const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
    return `
      <div>
        <div class="mb-1 flex items-center justify-between text-sm font-bold">
          <span class="text-ink/60">${label}</span>
          <span class="text-ink/40">${thNum(value)} / ${thNum(total)}</span>
        </div>
        <div class="progress-track"><div class="h-full rounded-full ${color}" style="width:${pct}%"></div></div>
      </div>`;
  }

  return {
    title: "ความก้าวหน้า",
    render() {
      const s = Store.raw;
      const st = Store.stats();
      const totalWords = DATA.wordSets.reduce((a, b) => a + b.words.length, 0);
      const totalSent = DATA.sentenceSets.reduce((a, b) => a + b.sentences.length, 0);
      const level = Store.level;
      const into = Store.xpIntoLevel();
      const quizAvg = (() => {
        if (!s.quizzes.length) return 0;
        const recent = s.quizzes.slice(0, 8);
        return Math.round(
          (recent.reduce((a, q) => a + q.correct / Math.max(1, q.total), 0) / recent.length) * 100
        );
      })();

      const allWords = DATA.wordSets.flatMap((set) =>
        set.words.map((w) => ({ w: w.w, set: set.title, status: Store.wordStatus(w.w) }))
      );
      const byStatus = {
        strong: allWords.filter((w) => w.status === "strong"),
        learning: allWords.filter((w) => w.status === "learning" || w.status === "again"),
        fresh: allWords.filter((w) => w.status === "new"),
      };

      return `
      <div class="space-y-5">
        <header>
          <p class="section-label">${icon("chart-no-axes-column", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} แฟ้มสะสมงาน</p>
          <h1 class="mt-1 text-3xl sm:text-4xl">ความก้าวหน้าของฉัน</h1>
          <p class="mt-1 text-ink/55">ทุกครั้งที่อ่าน ระบบจะบันทึกไว้ในเครื่องนี้</p>
        </header>

        <section class="grid gap-4 lg:grid-cols-3">
          <div class="card flex items-center gap-4 p-5">
            <div class="relative">
              ${UI.ring((into / 60) * 100, 84)}
              <span class="absolute inset-0 grid place-items-center text-2xl font-bold">${thNum(level)}</span>
            </div>
            <div>
              <p class="text-sm font-bold text-ink/45">ระดับนักอ่าน</p>
              <p class="text-3xl font-bold leading-none">LV ${thNum(level)}</p>
              <p class="mt-1 text-sm text-ink/50">${thNum(s.xp)} XP · อีก ${thNum(60 - into)} XP</p>
            </div>
          </div>
          <div class="card flex items-center gap-4 p-5">
            <span class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sun-100 text-3xl">⭐</span>
            <div>
              <p class="text-sm font-bold text-ink/45">ดาวสะสม</p>
              <p class="text-3xl font-bold leading-none">${thNum(s.stars)} ดวง</p>
              <p class="mt-1 text-sm text-ink/50">จาก ${thNum(st.quizzes)} กิจกรรมที่ตรวจแล้ว</p>
            </div>
          </div>
          <div class="card flex items-center gap-4 p-5">
            <span class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-coral-100 text-3xl">🔥</span>
            <div>
              <p class="text-sm font-bold text-ink/45">อ่านต่อเนื่อง</p>
              <p class="text-3xl font-bold leading-none">${thNum(s.streak.count || 0)} วัน</p>
              <p class="mt-1 text-sm text-ink/50">อ่านทุกวันเก่งขึ้นทุกวัน</p>
            </div>
          </div>
        </section>

        <section class="card p-5">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-xl">ทักษะการอ่าน</h2>
            <span class="chip">${icon("target", "h-3.5 w-3.5")} คะแนนสอบล่าสุดเฉลี่ย ${thNum(quizAvg)}%</span>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            ${bar("อ่านคำแม่นยำ", st.mastered, totalWords, "bg-brand-400")}
            ${bar("อ่านประโยค", Store.sentenceCount(), totalSent, "bg-sun-400")}
            ${bar("อ่านเรื่องจบ", Store.passageCount(), DATA.passages.length, "bg-mint-400")}
            ${bar("ทำข้อสอบ", st.quizzes, 6, "bg-coral-400")}
          </div>
        </section>

        <section class="card p-5">
          <h2 class="text-xl">${icon("award", "mr-1 inline h-5 w-5 align-[-3px]")} ป้ายรางวัล (${thNum(
        s.badges.length
      )}/${thNum(DATA.badges.length)})</h2>
          <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            ${DATA.badges
              .map((b) => {
                const got = Store.hasBadge(b.id);
                return `<div class="flex items-center gap-2.5 rounded-2xl border-2 ${
                  got ? "border-sun-300 bg-sun-100/60" : "border-ink/10 bg-white"
                } p-3">
                  <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                    got ? "bg-white text-sun-500" : "bg-cream text-ink/30"
                  }">${icon(got ? b.icon : "lock", "h-5 w-5")}</span>
                  <div class="min-w-0">
                    <p class="truncate text-sm font-bold ${got ? "" : "text-ink/40"}">${b.name}</p>
                    <p class="truncate text-xs text-ink/40">${b.desc}</p>
                  </div>
                </div>`;
              })
              .join("")}
          </div>
        </section>

        <section class="grid gap-4 lg:grid-cols-2">
          <div class="card p-5">
            <h2 class="text-xl">คลังคำศัพท์ของฉัน</h2>
            <p class="mt-1 text-sm text-ink/50">แตะคำเพื่อฟังเสียงอ่าน</p>
            <div class="mt-3 space-y-3">
              <div>
                <p class="text-sm font-bold text-mint-500">อ่านแม่นแล้ว ${thNum(
                  byStatus.strong.length
                )} คำ</p>
                <div class="mt-1.5 flex flex-wrap gap-1.5">
                  ${
                    byStatus.strong.length
                      ? byStatus.strong
                          .map(
                            (w) =>
                              `<button data-speak="${esc(w.w)}" class="rounded-lg border-2 border-mint-300 bg-mint-100 px-2 py-0.5 text-base font-bold">${esc(
                                w.w
                              )}</button>`
                          )
                          .join("")
                      : `<span class="text-sm text-ink/35">ยังไม่มี — ไปฝึกอ่านคำกันก่อนนะ</span>`
                  }
                </div>
              </div>
              <div>
                <p class="text-sm font-bold text-sun-500">กำลังฝึก ${thNum(byStatus.learning.length)} คำ</p>
                <div class="mt-1.5 flex flex-wrap gap-1.5">
                  ${
                    byStatus.learning.length
                      ? byStatus.learning
                          .map(
                            (w) =>
                              `<button data-speak="${esc(w.w)}" class="rounded-lg border-2 border-sun-300 bg-sun-100 px-2 py-0.5 text-base font-bold">${esc(
                                w.w
                              )}</button>`
                          )
                          .join("")
                      : `<span class="text-sm text-ink/35">—</span>`
                  }
                </div>
              </div>
              <div>
                <p class="text-sm font-bold text-ink/40">ยังไม่ได้อ่าน ${thNum(byStatus.fresh.length)} คำ</p>
                <p class="mt-1 text-sm text-ink/35">${byStatus.fresh
                  .slice(0, 24)
                  .map((w) => esc(w.w))
                  .join(" · ")}${byStatus.fresh.length > 24 ? " …" : ""}</p>
              </div>
            </div>
          </div>

          <div class="card p-5">
            <h2 class="text-xl">${icon("history", "mr-1 inline h-5 w-5 align-[-3px]")} ประวัติการทำข้อสอบ</h2>
            ${
              s.quizzes.length
                ? `<ul class="mt-3 divide-y divide-ink/5">
                    ${s.quizzes
                      .slice(0, 10)
                      .map((q) => {
                        const pct = Math.round((q.correct / Math.max(1, q.total)) * 100);
                        const dt = new Date(q.at);
                        return `<li class="flex items-center gap-3 py-2">
                          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                            pct >= 70 ? "bg-mint-100 text-mint-500" : "bg-sun-100 text-sun-500"
                          } text-sm font-bold">${pct}%</span>
                          <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-bold">${labelOfQuiz(q.id)}</p>
                            <p class="text-xs text-ink/40">${thNum(q.correct)}/${thNum(q.total)} · ${dt.toLocaleDateString(
                          "th-TH",
                          { day: "numeric", month: "short" }
                        )}</p>
                          </div>
                        </li>`;
                      })
                      .join("")}
                  </ul>`
                : `<p class="mt-3 rounded-2xl bg-cream/60 p-4 text-sm text-ink/50">
                    ยังไม่มีประวัติ — ลองทำข้อสอบชุดแรกได้ที่ <a href="#/exam" class="font-bold text-brand-600 underline">ห้องสอบ RT</a>
                  </p>`
            }
          </div>
        </section>

        <section class="card p-5">
          <h2 class="text-xl">${icon("settings-2", "mr-1 inline h-5 w-5 align-[-3px]")} ตั้งค่า</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <button data-action="voice" class="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 text-left transition hover:border-brand-300">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-600">${icon(
                "volume-2",
                "h-5 w-5"
              )}</span>
              <span>
                <span class="block font-bold">เสียงอ่านและความเร็ว</span>
                <span class="block text-sm text-ink/50">${esc(voiceSummary())}</span>
              </span>
            </button>
            <button data-action="sound" class="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 text-left transition hover:border-brand-300">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-sun-100 text-sun-500">${icon(
                Store.raw.settings.sound ? "bell" : "bell-off",
                "h-5 w-5"
              )}</span>
              <span>
                <span class="block font-bold">เสียงประกอบ</span>
                <span class="block text-sm text-ink/50">${Store.raw.settings.sound ? "เปิดอยู่" : "ปิดอยู่"}</span>
              </span>
            </button>
          </div>
          <div class="mt-4 flex flex-wrap gap-2">
            <button id="resetProgress" class="btn btn-white btn-sm text-coral-500">
              ${icon("trash-2", "h-4 w-4")} ล้างข้อมูลความก้าวหน้า
            </button>
            <span class="self-center text-xs text-ink/35">ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น ไม่มีการส่งออก</span>
          </div>
        </section>
      </div>`;
    },

    mount() {
      const reset = document.getElementById("resetProgress");
      if (reset) {
        reset.addEventListener("click", () => {
          UI.openModal({
            title: "ล้างข้อมูลทั้งหมด?",
            body: `<p>คะแนน คำที่อ่านแล้ว และป้ายรางวัลจะหายไปทั้งหมด และกู้คืนไม่ได้</p>`,
            actions: [
              { label: "ยกเลิก", cls: "btn btn-white" },
              {
                label: "ล้างข้อมูล",
                cls: "btn btn-coral",
                icon: "trash-2",
                onClick: () => {
                  Store.reset();
                  App.render();
                  UI.toast("ล้างข้อมูลแล้ว", "info");
                },
              },
            ],
          });
        });
      }
      document.querySelectorAll('[data-action="voice"]').forEach((b) =>
        b.addEventListener("click", () => App.openVoiceSettings())
      );
      document.querySelectorAll('[data-action="sound"]').forEach((b) =>
        b.addEventListener("click", () => {
          Store.setSetting("sound", !Store.raw.settings.sound);
          UI.sfx("click");
          App.render();
        })
      );
    },
  };

  function voiceSummary() {
    if (window.TTS && TTS.engine === "paxa") {
      const v = Store.raw.settings.paxaVoice || (TTS.serverInfo && TTS.serverInfo.defaultVoice) || "baitoey";
      return `Paxa Labs · ${v}`;
    }
    return TTS.hasThai() ? "เสียงในเครื่อง" : "ยังไม่มีเสียงไทย";
  }

  function labelOfQuiz(id) {    if (id.startsWith("oral:")) {
      const s = DATA.oralSets.find((x) => x.id === id.split(":")[1]);
      return "อ่านออกเสียง · " + (s ? s.title : id);
    }
    if (id.startsWith("reading:")) {
      const s = DATA.readingSets.find((x) => x.id === id.split(":")[1]);
      return "อ่านรู้เรื่อง · " + (s ? s.title : id);
    }
    if (id.startsWith("match:")) {
      const s = DATA.pictureSets.find((x) => x.id === id.split(":")[1]);
      return "จับคู่ภาพ · " + (s ? s.title : id);
    }
    if (id.startsWith("passage:")) {
      const p = DATA.passages.find((x) => x.id === id.split(":")[1]);
      return "อ่านเรื่อง · " + (p ? p.title : id);
    }
    return "กิจกรรมอ่าน";
  }
})();
