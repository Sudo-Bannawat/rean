window.Views = window.Views || {};

/* ============================ อ่านเรื่อง ============================ */
Views.passageList = {
  title: "อ่านเรื่อง",
  render() {
    const { icon, thNum, esc } = UI;
    return `
      <div class="space-y-5">
        <header>
          <p class="section-label">${icon("scroll-text", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} อ่านจับใจความ</p>
          <h1 class="mt-1 text-3xl sm:text-4xl">อ่านเรื่องสั้น</h1>
          <p class="mt-1 text-ink/55">อ่านทีละย่อหน้า เปิดคำศัพท์ยาก แล้วลองตอบคำถามท้ายเรื่อง</p>
        </header>

        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          ${DATA.passages
            .map((p) => {
              const read = Store.passageRead(p.id);
              const words = p.paragraphs.join(" ").split(/\s+/).length;
              return `<a href="#/passage/${p.id}" class="card group flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift">
                <div class="flex items-start justify-between">
                  <span class="grid h-14 w-14 place-items-center rounded-2xl bg-cream text-3xl">${p.emoji}</span>
                  ${
                    read
                      ? `<span class="chip border-mint-300 bg-mint-100 text-mint-500">${icon("check", "h-3.5 w-3.5")} อ่านแล้ว</span>`
                      : `<span class="chip">${p.level}</span>`
                  }
                </div>
                <h3 class="mt-3 text-2xl leading-tight group-hover:text-brand-600">${esc(p.title)}</h3>
                <p class="mt-1 text-sm text-ink/55">${esc(p.paragraphs[0].slice(0, 54))}…</p>
                <div class="mt-3 flex items-center gap-3 text-xs font-bold text-ink/45">
                  <span class="inline-flex items-center gap-1">${icon("align-left", "h-4 w-4")} ${thNum(words)} คำ</span>
                  <span class="inline-flex items-center gap-1">${icon("circle-help", "h-4 w-4")} ${thNum(
                p.questions.length
              )} คำถาม</span>
                </div>
                <span class="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600">
                  เริ่มอ่าน ${icon("arrow-right", "h-4 w-4")}
                </span>
              </a>`;
            })
            .join("")}
        </div>

        <section class="rounded-3xl border-2 border-ink/10 bg-white/70 p-5">
          <h2 class="text-lg">${icon("scan-text", "mr-1 inline h-5 w-5 align-[-3px]")} วิธีอ่านให้เข้าใจ</h2>
          <div class="mt-3 grid gap-3 sm:grid-cols-3">
            ${[
              ["👀", "อ่านรอบแรก", "อ่านให้จบทั้งเรื่องก่อน ยังไม่ต้องจำรายละเอียด"],
              ["🔍", "อ่านรอบสอง", "หาคำตอบว่า ใคร ทำอะไร ที่ไหน เมื่อไร เพราะอะไร"],
              ["✍️", "เล่าด้วยคำตัวเอง", "ลองเล่าเรื่องให้พ่อแม่ฟังด้วยประโยคง่าย ๆ"],
            ]
              .map(
                ([e, t, d]) => `<div class="rounded-2xl bg-cream/70 p-3">
                  <p class="text-xl">${e}</p>
                  <p class="mt-1 font-bold">${t}</p>
                  <p class="text-sm text-ink/60">${d}</p>
                </div>`
              )
              .join("")}
          </div>
        </section>
      </div>`;
  },
  mount() {},
};

Views.passage = (function () {
  const { icon, thNum, esc } = UI;
  let answers = {};
  let checked = {};

  return {
    title: "อ่านเรื่อง",
    render(ctx) {
      const p = DATA.passages.find((x) => x.id === ctx.params[0]) || DATA.passages[0];
      answers = {};
      checked = {};

      return `
      <div class="mx-auto max-w-4xl space-y-5">
        <a href="#/passages" class="inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-ink">
          ${icon("arrow-left", "h-4 w-4")} กลับไปหน้ารวมเรื่อง
        </a>

        <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="chip">${p.emoji} ${esc(p.level)}</span>
              ${Store.passageRead(p.id) ? `<span class="chip border-mint-300 bg-mint-100 text-mint-500">อ่านแล้ว</span>` : ""}
            </div>
            <h1 class="mt-2 text-3xl sm:text-4xl">${esc(p.title)}</h1>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="readPassage" class="btn btn-primary">${icon("play", "h-5 w-5")} อ่านทั้งเรื่อง</button>
            <button id="fontDown" class="btn btn-white btn-icon" aria-label="ลดขนาดตัวอักษร">${icon("a-arrow-down", "h-5 w-5")}</button>
            <button id="fontUp" class="btn btn-white btn-icon" aria-label="เพิ่มขนาดตัวอักษร">${icon("a-arrow-up", "h-5 w-5")}</button>
          </div>
        </header>

        <article class="card p-5 sm:p-8" id="passageText">
          ${p.paragraphs
            .map(
              (t, i) => `
            <div class="group relative mb-5 rounded-2xl p-2 transition last:mb-0" data-para="${i}">
              <p class="reading-text pr-10 text-[1.45rem] sm:text-[1.6rem]">${esc(t)}</p>
              <button data-para-play="${i}" class="absolute right-0 top-0 grid h-9 w-9 place-items-center rounded-full bg-cream text-ink/50 transition hover:bg-brand-100 hover:text-brand-600"
                aria-label="ฟังย่อหน้าที่ ${i + 1}">${icon("volume-2", "h-4 w-4")}</button>
            </div>`
            )
            .join("")}
        </article>

        <div class="flex flex-wrap items-center gap-2">
          <button id="markRead" class="btn btn-mint">${icon("check-check", "h-5 w-5")} อ่านจบแล้ว</button>
          <button id="toggleGloss" class="btn btn-white">${icon("book-marked", "h-5 w-5")} คำศัพท์น่ารู้</button>
          <span class="text-sm text-ink/45">แตะคำศัพท์เพื่อฟังเสียงอ่าน</span>
        </div>

        <section id="glossBox" class="card hidden p-5">
          <h2 class="text-lg">คำศัพท์น่ารู้</h2>
          <ul class="mt-2 divide-y divide-ink/5">
            ${p.glossary
              .map(
                (g) => `<li class="flex items-center gap-3 py-2">
                  <button data-speak="${esc(g.w)}" class="btn btn-white btn-sm shrink-0">${icon(
                  "volume-2",
                  "h-4 w-4"
                )} ${esc(g.w)}</button>
                  <span class="text-sm text-ink/60">${esc(g.m)}</span>
                </li>`
              )
              .join("")}
          </ul>
        </section>

        <section class="card p-5 sm:p-6">
          <div class="flex items-center justify-between">
            <h2 class="text-xl">${icon("circle-help", "mr-1 inline h-5 w-5 align-[-3px]")} ตอบคำถามจากเรื่อง</h2>
            <span id="qScore" class="chip">ยังไม่ได้ตอบ</span>
          </div>
          <div id="passageQuestions" class="mt-4 space-y-5">
            ${p.questions
              .map(
                (q, qi) => `
              <div data-q="${qi}" class="rounded-2xl border-2 border-ink/5 p-4">
                <p class="text-lg font-bold"><span class="text-brand-600">${thNum(qi + 1)}.</span> ${esc(q.q)}</p>
                <div class="mt-2 grid gap-2 sm:grid-cols-3">
                  ${q.choices
                    .map(
                      (c, ci) => `<button data-q="${qi}" data-c="${ci}" class="option">
                        <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink/15 text-sm font-bold">${thNum(
                          ci + 1
                        )}</span>
                        <span class="pt-0.5 text-[1.05rem] leading-snug">${esc(c)}</span>
                      </button>`
                    )
                    .join("")}
                </div>
                <p data-explain="${qi}" class="mt-2 hidden rounded-xl bg-cream px-3 py-2 text-sm text-ink/60"></p>
              </div>`
              )
              .join("")}
          </div>
        </section>
      </div>`;
    },

    mount(ctx) {
      const p = DATA.passages.find((x) => x.id === ctx.params[0]) || DATA.passages[0];
      const text = document.getElementById("passageText");
      const readBtn = document.getElementById("readPassage");
      let fontSize = 1;

      Store.setLast("passage", p.id, `อ่านเรื่อง: ${p.title}`, `#/passage/${p.id}`);
      Store.touchStreak();

      /* ---------- ฟังทีละย่อหน้า ---------- */
      const hl = (i, on) => {
        const el = text.querySelector(`[data-para="${i}"]`);
        if (el) {
          el.classList.toggle("speaking-paragraph", on);
        }
      };

      text.querySelectorAll("[data-para-play]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = +b.dataset.paraPlay;
          hl(i, true);
          b.classList.add("animate-pulse-ring");
          TTS.speak(p.paragraphs[i]).then((ok) => {
            b.classList.remove("animate-pulse-ring");
            hl(i, false);
            if (ok) Store.addXp(1);
          });
        });
      });

      readBtn.addEventListener("click", async () => {
        if (TTS.isSpeaking) {
          TTS.stop();
          readBtn.innerHTML = `${icon("play", "h-5 w-5")} อ่านทั้งเรื่อง`;
          UI.icons();
          return;
        }
        readBtn.innerHTML = `${icon("square", "h-5 w-5")} หยุดอ่าน`;
        UI.icons();
        TTS.stop();
        TTS.prefetch(p.paragraphs);
        for (let i = 0; i < p.paragraphs.length; i++) {
          hl(i, true);
          const el = text.querySelector(`[data-para="${i}"]`);
          if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
          const ok = await TTS.speak(p.paragraphs[i], { rate: 0.95 });
          hl(i, false);
          if (!ok) break;
        }
        readBtn.innerHTML = `${icon("play", "h-5 w-5")} อ่านทั้งเรื่อง`;
        UI.icons();
        Store.markPassage(p.id);
      });

      /* ---------- ขนาดตัวอักษร ---------- */
      const setFont = (delta) => {
        fontSize = Math.min(1.5, Math.max(0.8, fontSize + delta));
        text.querySelectorAll(".reading-text").forEach((el) => {
          el.style.fontSize = `${1.5 * fontSize}rem`;
        });
      };
      document.getElementById("fontUp").addEventListener("click", () => setFont(0.1));
      document.getElementById("fontDown").addEventListener("click", () => setFont(-0.1));

      /* ---------- ปุ่มอื่น ---------- */
      document.getElementById("markRead").addEventListener("click", () => {
        Store.markPassage(p.id);
        UI.toast("บันทึกว่าอ่านจบแล้ว", "success");
        UI.confetti(18);
        document.getElementById("markRead").className = "btn btn-white";
        document.getElementById("markRead").innerHTML = `${icon("check-check", "h-5 w-5")} อ่านจบแล้ว`;
        UI.icons();
      });
      document.getElementById("toggleGloss").addEventListener("click", () => {
        document.getElementById("glossBox").classList.toggle("hidden");
      });

      /* ---------- คำถาม ---------- */
      const qBox = document.getElementById("passageQuestions");
      const scoreEl = document.getElementById("qScore");
      const updateScore = () => {
        const correct = p.questions.filter((q, i) => answers[i] === q.answer).length;
        const answered = Object.keys(checked).length;
        scoreEl.textContent = answered
          ? `ตอบถูก ${thNum(correct)} / ${thNum(answered)} ข้อ`
          : "ยังไม่ได้ตอบ";
        if (answered === p.questions.length) {
          scoreEl.className = "chip border-mint-300 bg-mint-100 text-mint-500";
          Store.addQuiz(`passage:${p.id}`, "passage", correct, p.questions.length);
        }
      };

      qBox.querySelectorAll("[data-c]").forEach((b) => {
        b.addEventListener("click", () => {
          const qi = +b.dataset.q;
          const ci = +b.dataset.c;
          if (checked[qi]) return;
          const q = p.questions[qi];
          answers[qi] = ci;
          checked[qi] = true;
          const wrap = qBox.querySelector(`[data-q="${qi}"]`);
          wrap.querySelectorAll("[data-c]").forEach((opt) => {
            const oi = +opt.dataset.c;
            opt.classList.remove("option-selected");
            if (oi === q.answer) opt.classList.add("option-correct");
            else if (oi === ci) opt.classList.add("option-wrong");
            opt.disabled = true;
          });
          const ex = qBox.querySelector(`[data-explain="${qi}"]`);
          ex.classList.remove("hidden");
          ex.innerHTML = `${ci === q.answer ? "✅ ถูกต้อง! " : "❌ ยังไม่ใช่ — "}${esc(q.explain)}`;
          if (ci === q.answer) {
            UI.sfx("correct");
            Store.addXp(2);
          } else {
            UI.sfx("wrong");
          }
          updateScore();
        });
      });
    },
  };
})();
