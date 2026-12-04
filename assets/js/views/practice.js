window.Views = window.Views || {};

/* ============================ ฝึกอ่านคำ ============================ */
Views.words = (function () {
  const { icon, thNum, esc } = UI;
  let state = { setId: null, order: [], idx: 0, shuffled: false, grid: false };

  function setById(id) {
    return DATA.wordSets.find((s) => s.id === id) || DATA.wordSets[0];
  }
  function wordsOf(set) {
    return state.order.length ? state.order.map((i) => set.words[i]) : set.words;
  }

  const SYL_CLASS = ["syllable-a", "syllable-b", "syllable-c"];

  function syllables(word) {
    const syl = word.syl && word.syl.length ? word.syl : [word.w];
    return syl
      .map((s, i) => `<span class="syllable ${SYL_CLASS[i % 3]}">${esc(s)}</span>`)
      .join("");
  }

  function statusPill(status) {
    if (status === "strong")
      return `<span class="chip border-mint-300 bg-mint-100 text-mint-500">${icon(
        "check-check",
        "h-3.5 w-3.5"
      )} อ่านแม่นแล้ว</span>`;
    if (status === "learning")
      return `<span class="chip border-sun-400 bg-sun-100 text-sun-500">${icon(
        "loader",
        "h-3.5 w-3.5"
      )} กำลังฝึก</span>`;
    if (status === "again")
      return `<span class="chip border-coral-300 bg-coral-100 text-coral-500">${icon(
        "rotate-ccw",
        "h-3.5 w-3.5"
      )} ฝึกอีกครั้ง</span>`;
    return "";
  }

  function renderTabs(activeId) {
    return DATA.wordSets
      .map((s) => {
        const active = s.id === activeId;
        return `<a href="#/words/${s.id}" class="flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-bold transition ${
          active
            ? "border-ink bg-ink text-white"
            : "border-ink/10 bg-white text-ink/60 hover:border-brand-300 hover:text-ink"
        }">
          <span class="text-lg leading-none">${s.emoji}</span>
          <span>${s.title}</span>
        </a>`;
      })
      .join("");
  }

  return {
    title: "ฝึกอ่านคำ",
    render(ctx) {
      const set = setById(ctx.params[0]);
      if (state.setId !== set.id) {
        state = { setId: set.id, order: [], idx: 0, shuffled: false, grid: false };
      }
      const done = set.words.filter((w) => Store.wordStatus(w.w) === "strong").length;

      return `
      <div class="mx-auto max-w-3xl space-y-5">
        <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="section-label">${icon("case-sensitive", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} อ่านออกเสียง</p>
            <h1 class="mt-1 text-3xl sm:text-4xl">ฝึกอ่านคำ</h1>
            <p class="mt-1 text-ink/55">แตะคำหรือกดปุ่มลำโพงเพื่อฟังเสียง แล้วอ่านตามออกเสียงดัง ๆ</p>
          </div>
          <div class="flex items-center gap-2">
            <button id="shuffleBtn" class="btn btn-white btn-sm">${icon("shuffle", "h-4 w-4")} สลับคำ</button>
            <button id="gridBtn" class="btn btn-white btn-sm">${icon("layout-grid", "h-4 w-4")} ดูทั้งหมด</button>
          </div>
        </header>

        <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">${renderTabs(set.id)}</div>

        <div id="wordStage"></div>

        <section class="card p-5">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-mint-100 text-mint-500">${icon(
              "lightbulb",
              "h-5 w-5"
            )}</span>
            <div class="min-w-0 flex-1">
              <p class="font-bold">เคล็ดลับชุดนี้</p>
              <ul class="mt-1 list-inside list-disc text-sm text-ink/60">
                ${set.tips.map((t) => `<li>${esc(t)}</li>`).join("")}
              </ul>
            </div>
          </div>
        </section>
      </div>`;
    },

    mount(ctx) {
      const set = setById(ctx.params[0]);
      const stage = document.getElementById("wordStage");
      if (!stage) return;

      const paint = () => {
        const list = wordsOf(set);
        const w = list[state.idx];
        const st = Store.wordStatus(w.w);
        const progress = Math.round(((state.idx + 1) / list.length) * 100);

        if (state.grid) {
          stage.innerHTML = `
            <div class="card p-4 sm:p-5">
              <div class="mb-3 flex items-center justify-between">
                <p class="font-bold">คำทั้งหมด ${thNum(list.length)} คำ</p>
                <button id="gridClose" class="btn btn-ghost btn-sm">${icon("x", "h-4 w-4")} ปิด</button>
              </div>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                ${list
                  .map((it, i) => {
                    const s = Store.wordStatus(it.w);
                    return `<button data-jump="${i}" class="group flex items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-3 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50">
                      <span class="text-xl font-bold">${esc(it.w)}</span>
                      <span class="text-sm">${
                        s === "strong" ? "✅" : s === "learning" ? "🟡" : s === "again" ? "🔁" : "⚪"
                      }</span>
                    </button>`;
                  })
                  .join("")}
              </div>
            </div>`;
          stage.querySelector("#gridClose").addEventListener("click", () => {
            state.grid = false;
            paint();
          });
          stage.querySelectorAll("[data-jump]").forEach((b) =>
            b.addEventListener("click", () => {
              state.idx = +b.dataset.jump;
              state.grid = false;
              paint();
            })
          );
          UI.icons();
          return;
        }

        stage.innerHTML = `
          <div class="card relative overflow-hidden p-5 sm:p-8">
            <div class="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-brand-50"></div>
            <div class="relative">
              <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="chip">${icon("hash", "h-3.5 w-3.5")} คำที่ ${thNum(state.idx + 1)} / ${thNum(
          list.length
        )}</span>
                  ${statusPill(st)}
                </div>
                <div class="flex items-center gap-1.5">
                  <button id="prevBtn" class="btn btn-white btn-icon" ${state.idx === 0 ? "disabled" : ""} aria-label="คำก่อนหน้า">${icon(
          "chevron-left",
          "h-5 w-5"
        )}</button>
                  <button id="nextBtn" class="btn btn-white btn-icon" ${state.idx === list.length - 1 ? "disabled" : ""} aria-label="คำถัดไป">${icon(
          "chevron-right",
          "h-5 w-5"
        )}</button>
                </div>
              </div>

              <button id="bigWord" class="group block w-full text-center" aria-label="ฟังเสียงอ่านคำ ${esc(
                w.w
              )}">
                <div class="word-display text-[3.6rem] leading-none text-ink transition group-hover:text-brand-600 sm:text-[5.5rem]">
                  ${esc(w.w)}
                </div>
                <div class="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-2xl font-bold text-ink/45">
                  ${syllables(w)}
                </div>
                ${
                  w.read
                    ? `<div class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1 text-sm font-bold text-ink/70">
                        ${icon("audio-lines", "h-4 w-4")} อ่านว่า ${esc(w.read)}
                      </div>`
                    : ""
                }
              </button>

              <div class="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button id="speakBtn" class="btn btn-primary btn-lg">
                  ${icon("volume-2", "h-5 w-5")} ฟังเสียงอ่าน
                </button>
                <button id="slowBtn" class="btn btn-white">
                  ${icon("snail", "h-5 w-5")} อ่านช้า ๆ
                </button>
                <button id="spellBtn" class="btn btn-white">
                  ${icon("spell-check-2", "h-5 w-5")} อ่านทีละพยางค์
                </button>
              </div>

              ${
                w.tip
                  ? `<p class="mx-auto mt-4 max-w-lg rounded-2xl bg-cream px-4 py-2 text-center text-sm font-bold text-ink/60">
                      💡 ${esc(w.tip)}</p>`
                  : ""
              }

              <div class="mt-6 grid gap-2 sm:grid-cols-2">
                <button id="againBtn" class="btn btn-sun">
                  ${icon("rotate-ccw", "h-5 w-5")} ขอฟังอีกครั้ง
                </button>
                <button id="okBtn" class="btn btn-mint">
                  ${icon("check", "h-5 w-5")} อ่านได้แล้ว
                </button>
              </div>

              <div class="mt-5">
                <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
              </div>
            </div>
          </div>

          <p class="mt-3 text-center text-sm text-ink/45">
            ${icon("hand", "mr-1 inline h-4 w-4 align-[-2px]")} ใช้นิ้วชี้ตามคำ แล้วอ่านออกเสียงดังฟังชัด
          </p>`;

        const speak = (opts) => {
          const btn = document.getElementById("speakBtn");
          if (btn) btn.classList.add("animate-pulse-ring");
          TTS.speak(w.w, opts).then(() => {
            if (btn) btn.classList.remove("animate-pulse-ring");
          });
          Store.setLast("word", set.id, `อ่านคำ: ${w.w}`, `#/words/${set.id}`);
        };

        const big = stage.querySelector("#bigWord");
        big.addEventListener("click", () => speak());
        stage.querySelector("#speakBtn").addEventListener("click", () => speak());
        stage.querySelector("#slowBtn").addEventListener("click", () => speak({ rate: 0.6 }));
        stage.querySelector("#spellBtn").addEventListener("click", async () => {
          const parts = (w.syl && w.syl.length ? w.syl : [w.w]).join("");
          const list2 = w.syl && w.syl.length > 1 ? w.syl : [w.w];
          TTS.stop();
          for (const p of list2) {
            await TTS.speak(p, { rate: 0.65 });
          }
          await TTS.speak(w.w, { rate: 0.75 });
        });

        const next = () => {
          if (state.idx < list.length - 1) {
            state.idx += 1;
            paint();
          }
        };
        stage.querySelector("#prevBtn").addEventListener("click", () => {
          if (state.idx > 0) {
            state.idx -= 1;
            paint();
          }
        });
        stage.querySelector("#nextBtn").addEventListener("click", next);
        stage.querySelector("#okBtn").addEventListener("click", () => {
          Store.markWord(w.w, true);
          UI.sfx("correct");
          UI.toast("เก่งมาก! อ่านได้แล้ว", "success");
          setTimeout(next, 260);
          paint();
        });
        stage.querySelector("#againBtn").addEventListener("click", () => {
          Store.markWord(w.w, false);
          UI.sfx("click");
          speak({ rate: 0.6 });
          paint();
        });

        stage.querySelector("#shuffleBtn") &&
          stage.querySelector("#shuffleBtn").addEventListener("click", () => {});
        UI.icons();
      };

      const shuffleBtn = document.getElementById("shuffleBtn");
      if (shuffleBtn) {
        shuffleBtn.addEventListener("click", () => {
          const idxs = set.words.map((_, i) => i);
          for (let i = idxs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
          }
          state.order = idxs;
          state.idx = 0;
          state.shuffled = true;
          paint();
          UI.toast("สลับลำดับคำแล้ว", "info");
        });
      }
      const gridBtn = document.getElementById("gridBtn");
      if (gridBtn) {
        gridBtn.addEventListener("click", () => {
          state.grid = !state.grid;
          paint();
        });
      }

      paint();
    },
  };
})();

/* ============================ อ่านประโยค ============================ */
Views.sentences = (function () {
  const { icon, thNum, esc } = UI;
  let activeSet = null;

  return {
    title: "อ่านประโยค",
    render(ctx) {
      const setId = ctx.params[0] || DATA.sentenceSets[0].id;
      activeSet = DATA.sentenceSets.find((s) => s.id === setId) || DATA.sentenceSets[0];
      const done = (Store.raw.sentences[activeSet.id] || []).length;

      return `
      <div class="mx-auto max-w-3xl space-y-5">
        <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="section-label">${icon("quote", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} อ่านออกเสียง</p>
            <h1 class="mt-1 text-3xl sm:text-4xl">อ่านประโยค</h1>
            <p class="mt-1 text-ink/55">ฟังเสียงอ่านทีละประโยค แล้วอ่านตามให้ถูกจังหวะ</p>
          </div>
          <button id="readAll" class="btn btn-primary">${icon("play", "h-5 w-5")} อ่านทั้งชุด</button>
        </header>

        <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          ${DATA.sentenceSets
            .map(
              (s) => `<a href="#/sentences/${s.id}" class="flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-bold transition ${
                s.id === activeSet.id
                  ? "border-ink bg-ink text-white"
                  : "border-ink/10 bg-white text-ink/60 hover:border-brand-300 hover:text-ink"
              }">${s.emoji} ${s.title}</a>`
            )
            .join("")}
        </div>

        <div class="flex items-center gap-2 text-sm font-bold text-ink/50">
          <span class="chip">${icon("check-check", "h-3.5 w-3.5 text-mint-500")} อ่านแล้ว ${thNum(
        done
      )} / ${thNum(activeSet.sentences.length)} ประโยค</span>
          <span class="hidden sm:inline">${activeSet.blurb}</span>
        </div>

        <div class="space-y-2.5" id="sentenceList">
          ${activeSet.sentences
            .map((s, i) => {
              const isDone = Store.sentenceDone(activeSet.id, i);
              return `<article data-sentence="${i}" class="card flex items-center gap-3 p-3 sm:p-4 transition">
                <button data-play="${i}" class="btn btn-primary btn-icon shrink-0" aria-label="ฟังเสียงประโยคที่ ${
                i + 1
              }">${icon("volume-2", "h-5 w-5")}</button>
                <button data-toggle="${i}" class="min-w-0 flex-1 text-left" aria-label="ทำเครื่องหมายอ่านแล้ว">
                  <p class="reading-text text-[1.35rem] leading-snug sm:text-[1.55rem]">${esc(s)}</p>
                </button>
                <button data-toggle="${i}" class="btn shrink-0 ${
                isDone ? "btn-mint" : "btn-white"
              } btn-icon" aria-label="อ่านแล้ว">
                  ${icon(isDone ? "check" : "circle", "h-5 w-5")}
                </button>
              </article>`;
            })
            .join("")}
        </div>

        <div class="rounded-3xl border-2 border-ink/10 bg-white/70 p-4 text-sm text-ink/60">
          ${icon("info", "mr-1 inline h-4 w-4 align-[-2px]")}
          ถ้าอ่านสะดุดคำไหน ให้กดปุ่มลำโพงฟังซ้ำได้ไม่จำกัด จำนวนครั้ง
        </div>
      </div>`;
    },

    mount(ctx) {
      const list = document.getElementById("sentenceList");
      if (!list) return;

      const mark = (i, value) => {
        const art = list.querySelector(`[data-sentence="${i}"]`);
        if (!art) return;
        const btn = art.querySelector('[data-toggle].btn');
        art.classList.toggle("ring-2", value);
        art.classList.toggle("ring-mint-300", value);
        if (btn) {
          btn.className = `btn shrink-0 ${value ? "btn-mint" : "btn-white"} btn-icon`;
          btn.innerHTML = UI.icon(value ? "check" : "circle", "h-5 w-5");
          UI.icons();
        }
        if (value) {
          Store.markSentence(activeSet.id, i);
          UI.sfx("click");
        }
      };

      list.querySelectorAll("[data-toggle]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = +b.dataset.toggle;
          const isDone = Store.sentenceDone(activeSet.id, i);
          if (!isDone) mark(i, true);
          else {
            // ยกเลิกเครื่องหมาย
            const arr = Store.raw.sentences[activeSet.id] || [];
            const idx = arr.indexOf(i);
            if (idx > -1) {
              arr.splice(idx, 1);
              Store.save();
            }
            mark(i, false);
          }
        });
      });

      const highlight = (i, on) => {
        const art = list.querySelector(`[data-sentence="${i}"]`);
        if (!art) return;
        art.classList.toggle("ring-2", on);
        art.classList.toggle("ring-sun-400", on);
      };

      list.querySelectorAll("[data-play]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = +b.dataset.play;
          const text = activeSet.sentences[i];
          Store.setLast("sentence", activeSet.id, `อ่านประโยค: ${text.slice(0, 28)}…`, `#/sentences/${activeSet.id}`);
          highlight(i, true);
          b.classList.add("animate-pulse-ring");
          TTS.speak(text).then((ok) => {
            b.classList.remove("animate-pulse-ring");
            highlight(i, false);
            if (ok) Store.markSentence(activeSet.id, i);
          });
        });
      });

      const readAll = document.getElementById("readAll");
      if (readAll) {
        readAll.addEventListener("click", async () => {
          if (TTS.isSpeaking) {
            TTS.stop();
            readAll.innerHTML = `${UI.icon("play", "h-5 w-5")} อ่านทั้งชุด`;
            UI.icons();
            return;
          }
          readAll.innerHTML = `${UI.icon("square", "h-5 w-5")} หยุดอ่าน`;
          UI.icons();
          TTS.stop();
          TTS.prefetch(activeSet.sentences);
          for (let i = 0; i < activeSet.sentences.length; i++) {
            highlight(i, true);
            const art = list.querySelector(`[data-sentence="${i}"]`);
            if (art) art.scrollIntoView({ block: "center", behavior: "smooth" });
            const ok = await TTS.speak(activeSet.sentences[i], { rate: 0.95 });
            highlight(i, false);
            if (!ok) break;
            Store.markSentence(activeSet.id, i);
            mark(i, true);
          }
          readAll.innerHTML = `${UI.icon("play", "h-5 w-5")} อ่านทั้งชุด`;
          UI.icons();
        });
      }
    },
  };
})();
