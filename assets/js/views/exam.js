window.Views = window.Views || {};

/* ================================ ห้องสอบ ================================ */
Views.exam = (function () {
  const { icon, thNum, esc } = UI;

  function examCard({ href, title, meta, emoji, done, best, printHref, color }) {
    const colorMap = {
      brand: "from-brand-100 to-brand-50",
      coral: "from-coral-100 to-coral-50",
      mint: "from-mint-100 to-mint-50",
      sun: "from-sun-100 to-sun-50",
    };
    return `
      <div class="card flex flex-col overflow-hidden">
        <div class="flex items-center gap-3 bg-gradient-to-r ${colorMap[color] || colorMap.brand} p-4">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm">${emoji}</span>
          <div class="min-w-0">
            <h3 class="truncate text-lg leading-tight">${title}</h3>
            <p class="text-xs font-bold text-ink/50">${meta}</p>
          </div>
          ${
            done
              ? `<span class="ml-auto chip shrink-0 border-mint-300 bg-white text-mint-500">${icon(
                  "check",
                  "h-3.5 w-3.5"
                )} ทำแล้ว</span>`
              : ""
          }
        </div>
        <div class="flex flex-1 flex-col p-4">
          <p class="text-sm text-ink/55">${
            best
              ? `คะแนนดีที่สุด <b class="text-ink">${thNum(best.correct)}/${thNum(best.total)}</b>`
              : "ยังไม่เคยทำชุดนี้"
          }</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <a href="${href}" class="btn btn-primary btn-sm">${icon("play", "h-4 w-4")} เริ่มทำ</a>
            <a href="${printHref}" class="btn btn-white btn-sm">${icon("printer", "h-4 w-4")} พิมพ์</a>
          </div>
        </div>
      </div>`;
  }

  return {
    title: "ห้องสอบ RT",
    render() {
      return `
      <div class="space-y-6">
        <header>
          <p class="section-label">${icon("clipboard-check", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} แนวข้อสอบ สทศ.</p>
          <h1 class="mt-1 text-3xl sm:text-4xl">ห้องสอบ RT ป.1</h1>
          <p class="mt-1 max-w-2xl text-ink/55">
            ข้อสอบจำลองตามโครงสร้างจริง 2 ฉบับ — <b>การอ่านออกเสียง</b> 3 ชุด และ
            <b>การอ่านรู้เรื่อง</b> 3 ชุด พร้อมจับเวลาและตรวจคะแนนอัตโนมัติ
          </p>
        </header>

        <div class="grid gap-3 sm:grid-cols-3">
          ${[
            ["clock", "อ่านออกเสียง 10 นาที", "อ่านคำ 20 คำ ประโยค 10 ประโยค และข้อความ 1 เรื่อง"],
            ["file-text", "อ่านรู้เรื่อง 45 นาที", "จับคู่ภาพกับคำ เล่าเรื่องจากภาพ และตอบคำถาม"],
            ["scan-line", "ตรวจคะแนนทันที", "ข้อปรนัยตรวจอัตโนมัติ ส่วนเขียนตอบมีตัวอย่างให้เทียบ"],
          ]
            .map(
              ([ic, t, d]) => `<div class="rounded-2xl border-2 border-ink/10 bg-white/70 p-4">
                <span class="grid h-9 w-9 place-items-center rounded-xl bg-cream">${icon(ic, "h-4 w-4")}</span>
                <p class="mt-2 font-bold">${t}</p>
                <p class="text-sm leading-snug text-ink/55">${d}</p>
              </div>`
            )
            .join("")}
        </div>

        <section>
          <div class="mb-3 flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-coral-100 text-coral-500">${icon(
              "mic",
              "h-5 w-5"
            )}</span>
            <div>
              <h2 class="text-xl leading-none">ฉบับที่ 1 · การอ่านออกเสียง</h2>
              <p class="text-sm text-ink/50">อ่านให้ถูกเสียง ถูกพยางค์ และเว้นวรรคตอน</p>
            </div>
          </div>
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            ${DATA.oralSets
              .map((s) => {
                const best = Store.quizBest(`oral:${s.id}`);
                return examCard({
                  href: `#/exam/oral/${s.id}`,
                  printHref: `#/print/oral/${s.id}`,
                  title: s.title,
                  meta: `คำ 20 · ประโยค 10 · ข้อความ 1`,
                  emoji: s.emoji,
                  done: !!best,
                  best,
                  color: "coral",
                });
              })
              .join("")}
          </div>
        </section>

        <section>
          <div class="mb-3 flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 text-brand-600">${icon(
              "brain",
              "h-5 w-5"
            )}</span>
            <div>
              <h2 class="text-xl leading-none">ฉบับที่ 2 · การอ่านรู้เรื่อง</h2>
              <p class="text-sm text-ink/50">จับคู่ภาพกับคำ เล่าเรื่องจากภาพ และจับใจความ</p>
            </div>
          </div>
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            ${DATA.readingSets
              .map((s) => {
                const best = Store.quizBest(`reading:${s.id}`);
                return examCard({
                  href: `#/exam/reading/${s.id}`,
                  printHref: `#/print/reading/${s.id}`,
                  title: s.title,
                  meta: `30 ข้อ · 45 นาที`,
                  emoji: s.emoji,
                  done: !!best,
                  best,
                  color: "brand",
                });
              })
              .join("")}
          </div>
        </section>

        <section class="card p-5">
          <h2 class="text-lg">${icon("info", "mr-1 inline h-5 w-5 align-[-3px]")} กติกาการสอบ</h2>
          <ul class="mt-2 grid gap-2 text-sm text-ink/60 sm:grid-cols-2">
            <li class="flex gap-2">${icon("check", "mt-0.5 h-4 w-4 shrink-0 text-mint-500")} อ่านคำถามให้จบก่อนเลือกคำตอบ</li>
            <li class="flex gap-2">${icon("check", "mt-0.5 h-4 w-4 shrink-0 text-mint-500")} เลือกคำตอบเดียวที่ถูกที่สุด</li>
            <li class="flex gap-2">${icon("check", "mt-0.5 h-4 w-4 shrink-0 text-mint-500")} ทำเสร็จแล้วกด “ส่งคำตอบ” เพื่อดูคะแนน</li>
            <li class="flex gap-2">${icon("check", "mt-0.5 h-4 w-4 shrink-0 text-mint-500")} ทำซ้ำได้ไม่จำกัด ระบบเก็บคะแนนที่ดีที่สุด</li>
          </ul>
        </section>
      </div>`;
    },
    mount() {},
  };
})();

/* ============================ อ่านออกเสียง ============================ */
Views.oralExam = (function () {
  const { icon, thNum, esc } = UI;
  let timer = null;

  function fmt(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  }

  return {
    title: "อ่านออกเสียง",
    render(ctx) {
      const set = DATA.oralSets.find((s) => s.id === ctx.params[0]) || DATA.oralSets[0];
      const passage = DATA.passages.find((p) => p.id === set.passage);

      return `
      <div class="mx-auto max-w-5xl space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <a href="#/exam" class="inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-ink">
            ${icon("arrow-left", "h-4 w-4")} กลับห้องสอบ
          </a>
          <div class="flex items-center gap-2">
            <span id="oralTimer" class="chip border-coral-300 bg-coral-100 font-mono text-base text-coral-500">10:00</span>
            <button id="timerBtn" class="btn btn-white btn-sm">${icon("play", "h-4 w-4")} เริ่มจับเวลา</button>
            <a href="#/print/oral/${set.id}" class="btn btn-white btn-sm">${icon("printer", "h-4 w-4")} พิมพ์</a>
          </div>
        </div>

        <header class="rounded-4xl border-2 border-ink/10 bg-gradient-to-br from-coral-100 via-paper to-sun-100 p-5 sm:p-6">
          <p class="section-label">แบบทดสอบการอ่านออกเสียง · ชั้น ป.1</p>
          <h1 class="mt-1 text-2xl sm:text-3xl">${set.emoji} ${esc(set.title)}</h1>
          <p class="mt-1 text-ink/60">
            ข้อสอบมี 3 ตอน ให้เวลาอ่านภายใน 10 นาที · กดปุ่มลำโพงเพื่อฟังเสียงตัวอย่าง
            แล้วอ่านออกเสียงตามให้ถูกต้อง
          </p>
          <div class="mt-3 flex flex-wrap gap-2 text-sm">
            <span class="chip">${icon("case-sensitive", "h-3.5 w-3.5")} คำ 20 ข้อ</span>
            <span class="chip">${icon("quote", "h-3.5 w-3.5")} ประโยค 10 ข้อ</span>
            <span class="chip">${icon("scroll-text", "h-3.5 w-3.5")} ข้อความ 1 เรื่อง</span>
          </div>
        </header>

        <section class="card p-5 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 font-bold text-brand-700">๑</span>
            <h2 class="text-xl">การอ่านคำ <span class="text-sm font-normal text-ink/45">(ข้อ 1–20)</span></h2>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            ${set.words
              .map(
                (w, i) => `
              <div class="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-cream/40 px-3 py-2">
                <span class="w-6 shrink-0 text-sm font-bold text-ink/40">${thNum(i + 1)}.</span>
                <span class="min-w-0 flex-1 text-xl font-bold leading-tight">${esc(w)}</span>
                <button data-speak="${esc(w)}" class="btn btn-ghost btn-sm shrink-0" aria-label="ฟังเสียง ${esc(w)}">${icon(
                  "volume-2",
                  "h-4 w-4"
                )}</button>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <section class="card p-5 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-sun-200 font-bold text-ink">๒</span>
            <h2 class="text-xl">การอ่านประโยค <span class="text-sm font-normal text-ink/45">(ข้อ 21–30)</span></h2>
            <button id="playAllSent" class="btn btn-white btn-sm ml-auto">${icon("play", "h-4 w-4")} ฟังทั้งหมด</button>
          </div>
          <ol class="mt-3 space-y-2">
            ${set.sentences
              .map(
                (s, i) => `
              <li class="flex items-start gap-3 rounded-2xl bg-cream/40 px-3 py-2">
                <span class="mt-1 w-7 shrink-0 text-sm font-bold text-ink/40">${thNum(i + 21)}.</span>
                <span class="reading-text flex-1 text-[1.25rem] leading-snug">${esc(s)}</span>
                <button data-speak="${esc(s)}" class="btn btn-ghost btn-sm shrink-0" aria-label="ฟังเสียง">${icon(
                  "volume-2",
                  "h-4 w-4"
                )}</button>
              </li>`
              )
              .join("")}
          </ol>
        </section>

        <section class="card p-5 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-mint-200 font-bold text-ink">๓</span>
            <h2 class="text-xl">การอ่านข้อความ</h2>
            <button id="playPassage" class="btn btn-white btn-sm ml-auto">${icon("play", "h-4 w-4")} ฟังเสียงอ่าน</button>
          </div>
          <h3 class="mt-3 text-lg text-ink/70">${esc(passage.title)}</h3>
          <div id="oralPassage" class="mt-1 space-y-3">
            ${passage.paragraphs
              .map(
                (t, i) => `<p data-opara="${i}" class="reading-text rounded-xl px-2 text-[1.35rem]">${esc(t)}</p>`
              )
              .join("")}
          </div>
        </section>

        <section class="card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-xl">ประเมินการอ่านของฉัน</h2>
              <p class="text-sm text-ink/50">ให้คะแนนตัวเองตามที่อ่านจริง หรือให้ผู้ปกครองช่วยฟัง</p>
            </div>
            <span id="oralScoreLabel" class="chip text-base">0 / 32</span>
          </div>

          <div class="mt-4 space-y-3">
            <div>
              <p class="mb-2 text-sm font-bold text-ink/60">ตอนที่ 1 · อ่านคำ (อ่านถูกกี่คำ?)</p>
              <div class="flex flex-wrap items-center gap-3">
                <input id="scoreWords" type="range" min="0" max="20" value="0" class="w-full max-w-xs" />
                <span id="scoreWordsVal" class="chip text-base">0</span>
              </div>
            </div>
            <div>
              <p class="mb-2 text-sm font-bold text-ink/60">ตอนที่ 2 · อ่านประโยค (อ่านถูกกี่ประโยค?)</p>
              <div class="flex flex-wrap items-center gap-3">
                <input id="scoreSent" type="range" min="0" max="10" value="0" class="w-full max-w-xs" />
                <span id="scoreSentVal" class="chip text-base">0</span>
              </div>
            </div>
            <div>
              <p class="mb-2 text-sm font-bold text-ink/60">ตอนที่ 3 · อ่านข้อความ</p>
              <div class="flex flex-wrap gap-2">
                <button data-pass="0" class="btn btn-white btn-sm">ยังอ่านไม่คล่อง</button>
                <button data-pass="1" class="btn btn-white btn-sm">อ่านได้บ้าง</button>
                <button data-pass="2" class="btn btn-white btn-sm">อ่านคล่อง</button>
              </div>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap gap-2">
            <button id="saveOral" class="btn btn-primary">${icon("save", "h-4 w-4")} บันทึกผลการอ่าน</button>
            <button id="resetOral" class="btn btn-white btn-sm">${icon("rotate-ccw", "h-4 w-4")} ล้างคะแนน</button>
          </div>
          <div id="oralResult" class="mt-4"></div>
        </section>
      </div>`;
    },

    mount(ctx) {
      const set = DATA.oralSets.find((s) => s.id === ctx.params[0]) || DATA.oralSets[0];
      let remaining = 600;
      let running = false;

      const pill = document.getElementById("oralTimer");
      const btn = document.getElementById("timerBtn");
      const paintTimer = () => {
        pill.textContent = fmt(remaining);
        pill.className = `chip font-mono text-base ${
          remaining <= 60
            ? "border-coral-400 bg-coral-200 text-coral-600"
            : "border-coral-300 bg-coral-100 text-coral-500"
        }`;
      };
      btn.addEventListener("click", () => {
        running = !running;
        btn.innerHTML = running
          ? `${UI.icon("pause", "h-4 w-4")} หยุดชั่วคราว`
          : `${UI.icon("play", "h-4 w-4")} เริ่มจับเวลา`;
        UI.icons();
        if (running) UI.sfx("click");
      });
      clearInterval(timer);
      timer = setInterval(() => {
        if (!running) return;
        if (remaining > 0) {
          remaining -= 1;
          paintTimer();
          if (remaining === 0) {
            running = false;
            btn.innerHTML = `${UI.icon("play", "h-4 w-4")} เริ่มใหม่`;
            UI.icons();
            UI.toast("หมดเวลา 10 นาทีแล้ว", "warn");
            UI.sfx("wrong");
          }
        }
      }, 1000);
      paintTimer();

      // ฟังประโยคทั้งหมด
      const playAll = document.getElementById("playAllSent");
      let cancelled = false;
      playAll.addEventListener("click", async () => {
        if (TTS.isSpeaking) {
          TTS.stop();
          playAll.innerHTML = `${UI.icon("play", "h-4 w-4")} ฟังทั้งหมด`;
          UI.icons();
          return;
        }
        playAll.innerHTML = `${UI.icon("square", "h-4 w-4")} หยุด`;
        UI.icons();
        TTS.prefetch(set.sentences);
        for (const s of set.sentences) {
          const ok = await TTS.speak(s, { rate: 0.95 });
          if (!ok) break;
        }
        playAll.innerHTML = `${UI.icon("play", "h-4 w-4")} ฟังทั้งหมด`;
        UI.icons();
      });

      // อ่านข้อความทั้งเรื่อง
      const playPassage = document.getElementById("playPassage");
      const passage = DATA.passages.find((p) => p.id === set.passage);
      playPassage.addEventListener("click", async () => {
        if (TTS.isSpeaking) {
          TTS.stop();
          playPassage.innerHTML = `${UI.icon("play", "h-4 w-4")} ฟังเสียงอ่าน`;
          UI.icons();
          return;
        }
        playPassage.innerHTML = `${UI.icon("square", "h-4 w-4")} หยุด`;
        UI.icons();
        TTS.prefetch(passage.paragraphs);
        for (let i = 0; i < passage.paragraphs.length; i++) {
          const el = document.querySelector(`[data-opara="${i}"]`);
          if (el) el.classList.add("speaking-paragraph");
          const ok = await TTS.speak(passage.paragraphs[i], { rate: 0.95 });
          if (el) el.classList.remove("speaking-paragraph");
          if (!ok) break;
        }
        playPassage.innerHTML = `${UI.icon("play", "h-4 w-4")} ฟังเสียงอ่าน`;
        UI.icons();
      });

      // คะแนน
      let passScore = null;
      const wordSlider = document.getElementById("scoreWords");
      const sentSlider = document.getElementById("scoreSent");
      const wordVal = document.getElementById("scoreWordsVal");
      const sentVal = document.getElementById("scoreSentVal");
      const label = document.getElementById("oralScoreLabel");

      const update = () => {
        wordVal.textContent = thNum(wordSlider.value);
        sentVal.textContent = thNum(sentSlider.value);
        const total = +wordSlider.value + +sentSlider.value + (passScore == null ? 0 : passScore);
        label.textContent = `${thNum(total)} / 32`;
        label.className = `chip text-base ${
          total >= 26 ? "border-mint-300 bg-mint-100 text-mint-500" : ""
        }`;
      };
      wordSlider.addEventListener("input", update);
      sentSlider.addEventListener("input", update);
      document.querySelectorAll("[data-pass]").forEach((b) => {
        b.addEventListener("click", () => {
          passScore = +b.dataset.pass;
          document.querySelectorAll("[data-pass]").forEach((x) => {
            x.className =
              x === b ? "btn btn-primary btn-sm" : "btn btn-white btn-sm";
          });
          update();
        });
      });
      update();

      document.getElementById("resetOral").addEventListener("click", () => {
        wordSlider.value = 0;
        sentSlider.value = 0;
        passScore = null;
        document.querySelectorAll("[data-pass]").forEach((x) => {
          x.className = "btn btn-white btn-sm";
        });
        document.getElementById("oralResult").innerHTML = "";
        update();
        UI.toast("ล้างคะแนนแล้ว", "info");
      });

      document.getElementById("saveOral").addEventListener("click", () => {
        const w = +wordSlider.value;
        const s = +sentSlider.value;
        const p = passScore == null ? 0 : passScore;
        const total = w + s + p;
        Store.addQuiz(`oral:${set.id}`, "oral", total, 32);
        Store.setLast("oral", set.id, `อ่านออกเสียง: ${set.title}`, `#/exam/oral/${set.id}`);
        const stars = total >= 30 ? 3 : total >= 24 ? 2 : total >= 16 ? 1 : 0;
        document.getElementById("oralResult").innerHTML = `
          <div class="rounded-2xl border-2 ${
            stars >= 2 ? "border-mint-300 bg-mint-100" : "border-sun-300 bg-sun-100"
          } p-4 text-center">
            ${UI.stars(stars, 3, "mx-auto h-8 w-8")}
            <p class="mt-1 text-xl font-bold">ได้ ${thNum(total)} จาก 32 คะแนน</p>
            <p class="text-sm text-ink/60">${
              total >= 27
                ? "ยอดเยี่ยม! อ่านชัดและถูกต้องเกือบทั้งหมด"
                : total >= 19
                ? "ดีมาก! ฝึกคำที่ยังสะดุดอีกสัก 2 รอบ"
                : "ลองฟังเสียงตัวอย่างช้า ๆ แล้วอ่านตามทีละพยางค์นะ"
            }</p>
          </div>`;
        if (stars >= 2) {
          UI.confetti(40);
          UI.sfx("win");
        }
        UI.refreshHeader();
      });
    },

    unmount() {
      clearInterval(timer);
      timer = null;
    },
  };
})();

/* ============================ อ่านรู้เรื่อง ============================ */
Views.readingExam = (function () {
  const { icon, thNum, esc } = UI;
  let timer = null;
  const orders = {};

  function shuffledFor(key, items) {
    if (!orders[key]) {
      const a = items.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      orders[key] = a;
    }
    return orders[key];
  }

  function getSet(id) {
    return DATA.readingSets.find((s) => s.id === id) || DATA.readingSets[0];
  }

  return {
    title: "อ่านรู้เรื่อง",
    render(ctx) {
      const rs = getSet(ctx.params[0]);
      const pics = DATA.pictureSets.find((p) => p.id === rs.pictureSet);
      const mcq = DATA.readingMcqSets[rs.mcq];
      const passage = DATA.passages.find((p) => p.id === rs.passageId);
      const scenes = rs.scenes.map((i) => DATA.storyScenes[i]).filter(Boolean);
      const wordOrder = shuffledFor(rs.id, pics.items);

      return `
      <div class="mx-auto max-w-4xl space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <a href="#/exam" class="inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-ink">
            ${icon("arrow-left", "h-4 w-4")} กลับห้องสอบ
          </a>
          <div class="flex items-center gap-2">
            <span id="readTimer" class="chip border-brand-300 bg-brand-100 font-mono text-base text-brand-700">45:00</span>
            <button id="readTimerBtn" class="btn btn-white btn-sm">${icon("play", "h-4 w-4")} เริ่มจับเวลา</button>
            <a href="#/print/reading/${rs.id}" class="btn btn-white btn-sm">${icon("printer", "h-4 w-4")} พิมพ์</a>
          </div>
        </div>

        <header class="rounded-4xl border-2 border-ink/10 bg-gradient-to-br from-brand-100 via-paper to-mint-100 p-5 sm:p-6">
          <p class="section-label">แบบทดสอบการอ่านรู้เรื่อง · ชั้น ป.1</p>
          <h1 class="mt-1 text-2xl sm:text-3xl">${rs.emoji} ${esc(rs.title)}</h1>
          <p class="mt-1 text-ink/60">
            3 ตอน · 30 ข้อ · เวลา 45 นาที — เลือกคำตอบที่ถูกที่สุดเพียงข้อเดียว
          </p>
          <div class="mt-3 flex items-center gap-2">
            <div class="progress-track max-w-xs flex-1"><div id="examProgress" class="progress-fill" style="width:0%"></div></div>
            <span id="answeredCount" class="text-sm font-bold text-ink/50">0 / ${thNum(
              pics.items.length + mcq.length + passage.questions.length
            )}</span>
          </div>
        </header>

        <!-- ตอนที่ 1 -->
        <section class="card p-4 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 font-bold text-brand-700">๑</span>
            <div>
              <h2 class="text-xl leading-none">การอ่านรู้เรื่องคำ</h2>
              <p class="text-sm text-ink/50">ข้อ 1–10 · แตะภาพ แล้วแตะคำที่ตรงกัน (10 คะแนน)</p>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
            ${pics.items
              .map(
                (it) => `
              <button data-pic="${it.letter}" class="relative flex flex-col items-center rounded-2xl border-2 border-ink/10 bg-cream/50 p-2 transition hover:border-brand-300">
                <span class="absolute left-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-md bg-white text-xs font-bold">${
                  it.letter
                }</span>
                <span class="mt-4 text-[2.1rem] leading-none sm:text-[2.6rem]">${it.emoji}</span>
              </button>`
              )
              .join("")}
          </div>

          <div class="mt-4 grid gap-2 sm:grid-cols-2" id="examWordList">
            ${wordOrder
              .map(
                (it) => `
              <div data-row="${it.letter}" class="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-white p-2">
                <span data-slot="${it.letter}" class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-dashed border-ink/20 text-lg font-bold text-brand-600">–</span>
                <span class="flex-1 text-lg font-bold">${esc(it.word)}</span>
                <button data-speak="${esc(it.word)}" class="btn btn-ghost btn-sm" aria-label="ฟังเสียง">${icon(
                  "volume-2",
                  "h-4 w-4"
                )}</button>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <!-- ตอนที่ 2 -->
        <section class="card p-4 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-sun-200 font-bold text-ink">๒</span>
            <div>
              <h2 class="text-xl leading-none">การเล่าเรื่องจากภาพ</h2>
              <p class="text-sm text-ink/50">ข้อ 11–15 · เขียนเป็นประโยคง่าย ๆ (ครูเป็นผู้ให้คะแนน)</p>
            </div>
          </div>
          <div class="mt-4 space-y-4">
            ${scenes
              .map(
                (sc, i) => `
              <div class="rounded-2xl border-2 border-ink/5 bg-cream/30 p-3">
                <div class="flex items-center gap-3">
                  <span class="text-sm font-bold text-ink/40">${thNum(i + 11)}.</span>
                  <span class="text-[2rem] leading-none">${sc.emoji}</span>
                </div>
                <textarea data-story="${i}" rows="2" placeholder="เขียนเล่าว่าในภาพเกิดอะไรขึ้น…"
                  class="practice-line mt-2 w-full resize-none rounded-xl border-2 border-ink/10 bg-white px-3 py-1 text-lg outline-none focus:border-brand-400"></textarea>
                <div class="mt-1 flex flex-wrap items-center gap-2">
                  <span data-count="${i}" class="text-xs font-bold text-ink/35">0 คำ</span>
                  <button data-model="${i}" class="btn btn-white btn-sm ml-auto">${icon("eye", "h-4 w-4")} ดูตัวอย่างประโยค</button>
                  <button data-model-speak="${i}" class="btn btn-ghost btn-sm">${icon("volume-2", "h-4 w-4")}</button>
                </div>
                <p data-model-text="${i}" class="mt-1 hidden rounded-lg bg-mint-100 px-3 py-1.5 text-sm text-ink/70"></p>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <!-- ตอนที่ 2.2 MCQ -->
        <section class="card p-4 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-sun-200 font-bold text-ink">๒</span>
            <div>
              <h2 class="text-xl leading-none">การอ่านรู้เรื่องประโยค</h2>
              <p class="text-sm text-ink/50">ข้อ 16–25 · เลือกคำตอบที่ถูกที่สุด</p>
            </div>
          </div>
          <div class="mt-4 space-y-5">
            ${mcq
              .map(
                (q, i) => `
              <div data-mcq="${i}" class="rounded-2xl border-2 border-ink/5 p-4">
                <p class="text-lg font-bold"><span class="text-brand-600">${thNum(i + 16)}.</span> <span class="font-normal text-ink/80">${q.q}</span></p>
                <p class="mt-1 font-bold">${esc(q.ask)}</p>
                <div class="mt-2 grid gap-2 sm:grid-cols-3">
                  ${q.choices
                    .map(
                      (c, ci) => `<button data-mcq-opt="${i}" data-c="${ci}" class="option">
                        <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink/15 text-sm font-bold">${thNum(
                          ci + 1
                        )}</span>
                        <span class="pt-0.5 text-[1.02rem] leading-snug">${esc(c)}</span>
                      </button>`
                    )
                    .join("")}
                </div>
                <p data-mcq-explain="${i}" class="mt-2 hidden rounded-xl bg-cream px-3 py-2 text-sm text-ink/60"></p>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <!-- ตอนที่ 3 -->
        <section class="card p-4 sm:p-6">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-mint-200 font-bold text-ink">๓</span>
            <div>
              <h2 class="text-xl leading-none">การอ่านรู้เรื่องข้อความ</h2>
              <p class="text-sm text-ink/50">ข้อ 26–30 · อ่านเรื่องแล้วตอบคำถาม</p>
            </div>
          </div>
          <div class="mt-3 rounded-2xl bg-cream/50 p-4">
            <h3 class="text-lg">${esc(passage.title)}</h3>
            ${passage.paragraphs
              .map((t, i) => `<p data-rpara="${i}" class="mt-2 reading-text rounded-lg px-1 text-[1.3rem]">${esc(t)}</p>`)
              .join("")}
            <button id="readPassageExam" class="btn btn-white btn-sm mt-3">${icon("play", "h-4 w-4")} ฟังเสียงอ่าน</button>
          </div>
          <div class="mt-4 space-y-5">
            ${passage.questions
              .map(
                (q, i) => `
              <div data-pq="${i}" class="rounded-2xl border-2 border-ink/5 p-4">
                <p class="text-lg font-bold"><span class="text-brand-600">${thNum(i + 26)}.</span> ${esc(q.q)}</p>
                <div class="mt-2 grid gap-2 sm:grid-cols-3">
                  ${q.choices
                    .map(
                      (c, ci) => `<button data-pq-opt="${i}" data-c="${ci}" class="option">
                        <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink/15 text-sm font-bold">${thNum(
                          ci + 1
                        )}</span>
                        <span class="pt-0.5 text-[1.02rem] leading-snug">${esc(c)}</span>
                      </button>`
                    )
                    .join("")}
                </div>
                <p data-pq-explain="${i}" class="mt-2 hidden rounded-xl bg-cream px-3 py-2 text-sm text-ink/60"></p>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <div class="sticky bottom-20 z-20 lg:bottom-6">
          <button id="submitExam" class="btn btn-primary btn-lg w-full shadow-lift">
            ${icon("send", "h-5 w-5")} ส่งคำตอบและตรวจคะแนน
          </button>
        </div>

        <div id="examResult"></div>
      </div>`;
    },

    mount(ctx) {
      const rs = getSet(ctx.params[0]);
      const pics = DATA.pictureSets.find((p) => p.id === rs.pictureSet);
      const mcq = DATA.readingMcqSets[rs.mcq];
      const passage = DATA.passages.find((p) => p.id === rs.passageId);
      const scenes = rs.scenes.map((i) => DATA.storyScenes[i]).filter(Boolean);

      let selectedPic = null;
      const pair = {}; // wordLetter -> picLetter
      const mcqAns = {};
      const pqAns = {};
      let submitted = false;

      /* ---------------- timer ---------------- */
      let remaining = 2700;
      let running = false;
      const pill = document.getElementById("readTimer");
      const tBtn = document.getElementById("readTimerBtn");
      const paint = () => {
        pill.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(
          remaining % 60
        ).padStart(2, "0")}`;
        pill.className = `chip font-mono text-base ${
          remaining <= 300
            ? "border-coral-400 bg-coral-200 text-coral-600"
            : "border-brand-300 bg-brand-100 text-brand-700"
        }`;
      };
      tBtn.addEventListener("click", () => {
        running = !running;
        tBtn.innerHTML = running
          ? `${UI.icon("pause", "h-4 w-4")} หยุดชั่วคราว`
          : `${UI.icon("play", "h-4 w-4")} เริ่มจับเวลา`;
        UI.icons();
      });
      clearInterval(timer);
      timer = setInterval(() => {
        if (!running || submitted) return;
        if (remaining > 0) {
          remaining -= 1;
          paint();
          if (remaining === 0) {
            running = false;
            UI.toast("หมดเวลาแล้ว ระบบจะตรวจคะแนนให้", "warn");
            document.getElementById("submitExam").click();
          }
        }
      }, 1000);
      paint();

      /* ---------------- progress ---------------- */
      const TOTAL = pics.items.length + mcq.length + passage.questions.length;
      function refreshProgress() {
        const answered =
          Object.keys(pair).length + Object.keys(mcqAns).length + Object.keys(pqAns).length;
        const pct = Math.round((answered / TOTAL) * 100);
        const bar = document.getElementById("examProgress");
        if (bar) bar.style.width = pct + "%";
        const c = document.getElementById("answeredCount");
        if (c) c.textContent = `${thNum(answered)} / ${thNum(TOTAL)}`;
      }

      /* ---------------- part 1: matching ---------------- */
      const picBtns = document.querySelectorAll("[data-pic]");
      const wordRows = document.querySelectorAll("[data-row]");

      function paintPairs() {
        pics.items.forEach((it) => {
          const slot = document.querySelector(`[data-slot="${it.letter}"]`);
          const row = document.querySelector(`[data-row="${it.letter}"]`);
          if (!slot || !row) return;
          const val = pair[it.letter];
          slot.textContent = val || "–";
          slot.className = `grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 ${
            val ? "border-solid border-brand-400 bg-brand-50" : "border-dashed border-ink/20"
          } text-lg font-bold text-brand-600`;
          row.classList.remove("border-brand-300", "bg-brand-50");
          if (val) row.classList.add("border-brand-300", "bg-brand-50");
          const pb = document.querySelector(`[data-pic="${it.letter}"]`);
          if (pb) {
            pb.classList.remove("border-brand-400", "bg-brand-100", "ring-4", "ring-brand-200", "opacity-50");
            if (Object.values(pair).includes(it.letter)) pb.classList.add("opacity-50");
            if (selectedPic === it.letter) pb.classList.add("border-brand-400", "bg-brand-100", "ring-4", "ring-brand-200");
          }
        });
        refreshProgress();
      }

      picBtns.forEach((b) => {
        b.addEventListener("click", () => {
          if (submitted) return;
          selectedPic = selectedPic === b.dataset.pic ? null : b.dataset.pic;
          UI.sfx("click");
          paintPairs();
        });
      });

      wordRows.forEach((row) => {
        row.addEventListener("click", (e) => {
          if (submitted || e.target.closest("[data-speak]")) return;
          const wl = row.dataset.row;
          if (pair[wl]) {
            delete pair[wl];
            paintPairs();
            return;
          }
          if (!selectedPic) {
            UI.toast("แตะภาพก่อน แล้วจึงแตะคำ", "warn");
            return;
          }
          Object.keys(pair).forEach((k) => {
            if (pair[k] === selectedPic) delete pair[k];
          });
          pair[wl] = selectedPic;
          selectedPic = null;
          UI.sfx("click");
          paintPairs();
        });
      });

      /* ---------------- part 2: story ---------------- */
      document.querySelectorAll("[data-story]").forEach((ta) => {
        ta.addEventListener("input", () => {
          const i = ta.dataset.story;
          const count = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          const c = document.querySelector(`[data-count="${i}"]`);
          if (c) c.textContent = `${thNum(count)} คำ`;
        });
      });
      document.querySelectorAll("[data-model]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = +b.dataset.model;
          const p = document.querySelector(`[data-model-text="${i}"]`);
          p.innerHTML = `${icon("sparkles", "mr-1 inline h-4 w-4 align-[-2px] text-mint-500")} ${esc(
            scenes[i].model
          )}`;
          p.classList.toggle("hidden");
          UI.icons();
        });
      });
      document.querySelectorAll("[data-model-speak]").forEach((b) => {
        b.addEventListener("click", () => {
          TTS.speak(scenes[+b.dataset.modelSpeak].model, { rate: 0.9 });
        });
      });

      /* ---------------- MCQ ---------------- */
      document.querySelectorAll("[data-mcq-opt]").forEach((b) => {
        b.addEventListener("click", () => {
          if (submitted) return;
          const qi = +b.dataset.mcqOpt;
          const ci = +b.dataset.c;
          mcqAns[qi] = ci;
          document
            .querySelectorAll(`[data-mcq-opt="${qi}"]`)
            .forEach((x) => x.classList.toggle("option-selected", +x.dataset.c === ci));
          UI.sfx("click");
          refreshProgress();
        });
      });
      document.querySelectorAll("[data-pq-opt]").forEach((b) => {
        b.addEventListener("click", () => {
          if (submitted) return;
          const qi = +b.dataset.pqOpt;
          const ci = +b.dataset.c;
          pqAns[qi] = ci;
          document
            .querySelectorAll(`[data-pq-opt="${qi}"]`)
            .forEach((x) => x.classList.toggle("option-selected", +x.dataset.c === ci));
          UI.sfx("click");
          refreshProgress();
        });
      });

      /* ---------------- passage TTS ---------------- */
      document.getElementById("readPassageExam").addEventListener("click", async () => {
        if (TTS.isSpeaking) {
          TTS.stop();
          return;
        }
        TTS.prefetch(passage.paragraphs);
        for (let i = 0; i < passage.paragraphs.length; i++) {
          const el = document.querySelector(`[data-rpara="${i}"]`);
          if (el) el.classList.add("speaking-paragraph");
          const ok = await TTS.speak(passage.paragraphs[i], { rate: 0.95 });
          if (el) el.classList.remove("speaking-paragraph");
          if (!ok) break;
        }
      });

      /* ---------------- submit ---------------- */
      document.getElementById("submitExam").addEventListener("click", () => {
        if (submitted) {
          document.getElementById("examResult").scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        submitted = true;
        running = false;

        // ตรวจส่วนที่ 1
        let p1 = 0;
        pics.items.forEach((it) => {
          const row = document.querySelector(`[data-row="${it.letter}"]`);
          const slot = document.querySelector(`[data-slot="${it.letter}"]`);
          const ok = pair[it.letter] === it.letter;
          if (ok) p1 += 1;
          if (row) {
            row.className = `flex items-center gap-2 rounded-2xl border-2 p-2 ${
              ok ? "border-mint-400 bg-mint-50" : "border-coral-300 bg-coral-50"
            }`;
          }
          if (slot) {
            slot.className = `grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 text-lg font-bold ${
              ok
                ? "border-mint-400 bg-mint-200 text-mint-600"
                : "border-coral-300 bg-coral-200 text-coral-600"
            }`;
            slot.textContent = pair[it.letter] || "–";
          }
        });

        // ตรวจ MCQ
        let p2 = 0;
        mcq.forEach((q, i) => {
          const box = document.querySelector(`[data-mcq="${i}"]`);
          const correct = mcqAns[i] === q.answer;
          if (correct) p2 += 1;
          box.querySelectorAll("[data-mcq-opt]").forEach((b) => {
            const ci = +b.dataset.c;
            b.disabled = true;
            b.classList.remove("option-selected");
            if (ci === q.answer) b.classList.add("option-correct");
            else if (ci === mcqAns[i]) b.classList.add("option-wrong");
          });
          const ex = box.querySelector(`[data-mcq-explain="${i}"]`);
          ex.classList.remove("hidden");
          ex.innerHTML = `${correct ? "✅ ถูกต้อง! " : "❌ ยังไม่ใช่ — "}${esc(q.explain)}`;
        });

        let p3 = 0;
        passage.questions.forEach((q, i) => {
          const box = document.querySelector(`[data-pq="${i}"]`);
          const correct = pqAns[i] === q.answer;
          if (correct) p3 += 1;
          box.querySelectorAll("[data-pq-opt]").forEach((b) => {
            const ci = +b.dataset.c;
            b.disabled = true;
            b.classList.remove("option-selected");
            if (ci === q.answer) b.classList.add("option-correct");
            else if (ci === pqAns[i]) b.classList.add("option-wrong");
          });
          const ex = box.querySelector(`[data-pq-explain="${i}"]`);
          ex.classList.remove("hidden");
          ex.innerHTML = `${correct ? "✅ ถูกต้อง! " : "❌ ยังไม่ใช่ — "}${esc(q.explain)}`;
        });

        const total = pics.items.length + mcq.length + passage.questions.length;
        const correct = p1 + p2 + p3;
        Store.addQuiz(`reading:${rs.id}`, "reading", correct, total);
        Store.setLast("reading", rs.id, `ทำข้อสอบ: ${rs.title}`, `#/exam/reading/${rs.id}`);

        const pct = Math.round((correct / total) * 100);
        const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
        const box = document.getElementById("examResult");
        box.innerHTML = `
          <div class="card border-2 ${pct >= 70 ? "border-mint-300" : "border-sun-300"} p-6 text-center">
            ${UI.stars(stars, 3, "mx-auto h-10 w-10")}
            <p class="mt-2 text-lg font-bold text-ink/60">คะแนนของฉัน</p>
            <p class="text-5xl font-bold text-brand-600">${thNum(correct)}<span class="text-2xl text-ink/40"> / ${thNum(total)}</span></p>
            <p class="mt-1 text-lg">${pct >= 90 ? "สุดยอด! อ่านรู้เรื่องเก่งมาก 🎉" : pct >= 70 ? "ดีมาก! อ่านได้เข้าใจดีแล้ว" : pct >= 50 ? "พอใช้ได้ ฝึกอีกนิดจะดีขึ้น" : "ค่อย ๆ ฝึกไปด้วยกันนะ 💪"}</p>

            <div class="mx-auto mt-4 grid max-w-md grid-cols-3 gap-2 text-center">
              <div class="rounded-2xl bg-cream p-3">
                <p class="stat-value text-brand-600">${thNum(p1)}<span class="text-base text-ink/40">/${thNum(
          pics.items.length
        )}</span></p>
                <p class="text-xs font-bold text-ink/50">จับคู่ภาพ</p>
              </div>
              <div class="rounded-2xl bg-cream p-3">
                <p class="stat-value text-brand-600">${thNum(p2)}<span class="text-base text-ink/40">/${thNum(
          mcq.length
        )}</span></p>
                <p class="text-xs font-bold text-ink/50">อ่านประโยค</p>
              </div>
              <div class="rounded-2xl bg-cream p-3">
                <p class="stat-value text-brand-600">${thNum(p3)}<span class="text-base text-ink/40">/${thNum(
          passage.questions.length
        )}</span></p>
                <p class="text-xs font-bold text-ink/50">อ่านข้อความ</p>
              </div>
            </div>

            <p class="mx-auto mt-3 max-w-md rounded-xl bg-mint-100 px-3 py-2 text-sm text-ink/60">
              ส่วนเขียนเล่าเรื่อง (ข้อ 11–15) ให้ผู้ปกครองหรือครูช่วยตรวจเทียบกับตัวอย่างประโยค
            </p>

            <div class="mt-4 flex flex-wrap justify-center gap-2">
              <a href="#/exam/reading/${rs.id}" class="btn btn-primary">${icon("rotate-ccw", "h-4 w-4")} ทำใหม่อีกครั้ง</a>
              <a href="#/exam" class="btn btn-white">เลือกชุดอื่น</a>
              <a href="#/progress" class="btn btn-white">${icon("chart-no-axes-column", "h-4 w-4")} ดูความก้าวหน้า</a>
            </div>
          </div>`;
        UI.icons();
        document.getElementById("submitExam").innerHTML = `${icon("arrow-up", "h-5 w-5")} ดูผลคะแนนอีกครั้ง`;
        UI.icons();
        box.scrollIntoView({ behavior: "auto", block: "start" });
        if (pct >= 70) {
          UI.confetti(60);
          UI.sfx("win");
        } else {
          UI.sfx("wrong");
        }
        UI.refreshHeader();
      });
    },

    unmount() {
      clearInterval(timer);
      timer = null;
    },
  };
})();

/* ============================== พิมพ์ข้อสอบ ============================== */
Views.printExam = {
  title: "พิมพ์ข้อสอบ",
  render(ctx) {
    const type = ctx.params[0];
    const id = ctx.params[1];
    const { icon, thNum, esc } = UI;

    let body = "";
    if (type === "oral") {
      const set = DATA.oralSets.find((s) => s.id === id) || DATA.oralSets[0];
      const p = DATA.passages.find((x) => x.id === set.passage);
      body = `
        <div class="mb-4 border-b-2 border-ink/20 pb-3">
          <p class="text-center text-sm font-bold">สทศ. สพฐ.</p>
          <h1 class="text-center text-2xl">แบบทดสอบการอ่านออกเสียง ชั้นประถมศึกษาปีที่ 1</h1>
          <p class="text-center text-lg">${esc(set.title)} (ฉบับนักเรียน)</p>
          <p class="mt-2 text-sm">ชื่อ – สกุล ${"_".repeat(50)} ชั้น ป.1/${thNum(1)} เลขที่ ${"_".repeat(
        6
      )}</p>
          <p class="text-sm">คำชี้แจง ข้อสอบมีทั้งหมด 3 ตอน ให้เวลาอ่านภายใน 10 นาที</p>
        </div>
        <h2 class="text-lg">ตอนที่ 1 การอ่านคำ (ข้อ 1–20)</h2>
        <div class="mt-2 grid grid-cols-2 gap-x-8 gap-y-1 text-lg">
          ${set.words
            .map(
              (w, i) => `<div>${thNum(i + 1)}. ${esc(w)}</div>`
            )
            .join("")}
        </div>
        <h2 class="mt-6 text-lg">ตอนที่ 2 การอ่านประโยค (ข้อ 21–30)</h2>
        <div class="mt-2 space-y-1 text-lg">
          ${set.sentences.map((s, i) => `<div>${thNum(i + 21)}. ${esc(s)}</div>`).join("")}
        </div>
        <h2 class="mt-6 text-lg">ตอนที่ 3 การอ่านข้อความ</h2>
        <p class="mt-1 text-lg leading-[1.9]">${p.paragraphs.map(esc).join(" ")}</p>
      `;
    } else {
      const rs = DATA.readingSets.find((s) => s.id === id) || DATA.readingSets[0];
      const pics = DATA.pictureSets.find((p) => p.id === rs.pictureSet);
      const mcq = DATA.readingMcqSets[rs.mcq];
      const passage = DATA.passages.find((p) => p.id === rs.passageId);
      const scenes = rs.scenes.map((i) => DATA.storyScenes[i]).filter(Boolean);
      body = `
        <div class="mb-4 border-b-2 border-ink/20 pb-3">
          <h1 class="text-center text-2xl">แบบทดสอบการอ่านรู้เรื่อง ชั้นประถมศึกษาปีที่ 1</h1>
          <p class="text-center text-lg">${esc(rs.title)} (ฉบับนักเรียน)</p>
          <p class="mt-2 text-sm">ชื่อ – สกุล ${"_".repeat(50)} โรงเรียน ${"_".repeat(
        20
      )} ห้อง ${"_".repeat(4)}</p>
          <p class="text-sm">คำชี้แจง ข้อสอบมีทั้งหมด 3 ตอน เวลาทำ 45 นาที</p>
        </div>
        <h2 class="text-lg">ตอนที่ 1 การอ่านรู้เรื่องคำ (ข้อ 1–10)</h2>
        <p class="text-sm">ให้นักเรียนนำตัวอักษรใต้รูปภาพมาเขียนหน้าคำที่ตรงกับภาพ</p>
        <div class="mt-2 grid grid-cols-5 gap-2 text-center">
          ${pics.items
            .map(
              (it) => `<div class="rounded border border-ink/20 p-1">
                <div class="text-2xl">${it.emoji}</div>
                <div class="text-sm font-bold">${it.letter}</div>
              </div>`
            )
            .join("")}
        </div>
        <div class="mt-3 grid grid-cols-2 gap-x-8 gap-y-1 text-lg">
          ${pics.items
            .map((it, i) => `<div>.......... ${thNum(i + 1)}. ${esc(it.word)}</div>`)
            .join("")}
        </div>
        <h2 class="mt-6 text-lg">ตอนที่ 2 การเล่าเรื่องจากภาพ และการอ่านรู้เรื่องประโยค</h2>
        <p class="text-sm">ข้อ 11–15 ให้นักเรียนเขียนเล่าเรื่องจากภาพเป็นประโยคง่าย ๆ</p>
        <div class="mt-2 space-y-3">
          ${scenes
            .map(
              (sc, i) => `<div>
                <p class="text-lg">${thNum(i + 11)}. <span class="text-2xl">${sc.emoji}</span></p>
                <div class="mt-1 border-b border-dashed border-ink/30" style="height:1.9rem"></div>
                <div class="border-b border-dashed border-ink/30" style="height:1.9rem"></div>
              </div>`
            )
            .join("")}
        </div>
        <p class="mt-4 text-sm">ข้อ 16–25 ให้นักเรียนอ่านประโยคแล้วตอบคำถาม โดยทำเครื่องหมาย ✗ ทับตัวเลขหน้าคำตอบที่ถูกที่สุด</p>
        ${mcq
          .map(
            (q, i) => `<div class="mt-3" style="break-inside:avoid">
              <p class="text-lg font-bold">${thNum(i + 16)}. <span class="font-normal">${q.q}</span></p>
              <p class="text-lg">${esc(q.ask)}</p>
              <div class="ml-6 text-lg">
                ${q.choices.map((c, ci) => `<span class="mr-6">${thNum(ci + 1)}) ${esc(c)}</span>`).join("")}
              </div>
            </div>`
          )
          .join("")}
        <h2 class="mt-8 text-lg">ตอนที่ 3 การอ่านรู้เรื่องข้อความ</h2>
        <p class="mt-1 text-lg leading-[1.9]">${passage.paragraphs.map(esc).join(" ")}</p>
        ${passage.questions
          .map(
            (q, i) => `<div class="mt-3" style="break-inside:avoid">
              <p class="text-lg font-bold">${thNum(i + 26)}. ${esc(q.q)}</p>
              <div class="ml-6 text-lg">
                ${q.choices.map((c, ci) => `<span class="mr-6">${thNum(ci + 1)}) ${esc(c)}</span>`).join("")}
              </div>
            </div>`
          )
          .join("")}
      `;
    }

    return `
      <div class="mx-auto max-w-3xl">
        <div class="no-print mb-4 flex flex-wrap items-center gap-2">
          <a href="#/exam" class="btn btn-white btn-sm">${icon("arrow-left", "h-4 w-4")} กลับ</a>
          <button onclick="window.print()" class="btn btn-primary btn-sm">${icon("printer", "h-4 w-4")} พิมพ์หน้านี้</button>
          <span class="text-sm text-ink/50">กระดาษ A4 · ขาวดำก็อ่านชัด</span>
        </div>
        <article class="rounded-3xl border-2 border-ink/15 bg-white p-6 print:border-0 print:p-0">
          ${body}
          <p class="mt-8 text-center text-sm text-ink/40">— จบข้อสอบ —</p>
        </article>
      </div>`;
  },
  mount() {},
};
