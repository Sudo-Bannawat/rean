window.Views = window.Views || {};

/* ========================== เกมจับคู่ภาพกับคำ ========================== */
Views.match = (function () {
  const { icon, thNum, esc } = UI;
  let timerId = null;

  return {
    title: "จับคู่ภาพกับคำ",
    render(ctx) {
      const setId = ctx.params[0] || DATA.pictureSets[0].id;
      const set = DATA.pictureSets.find((s) => s.id === setId) || DATA.pictureSets[0];
      const best = Store.raw.match[set.id];

      return `
      <div class="space-y-5">
        <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="section-label">${icon("puzzle", "mr-1 inline h-3.5 w-3.5 align-[-2px]")} อ่านรู้เรื่องคำ</p>
            <h1 class="mt-1 text-3xl sm:text-4xl">จับคู่ภาพกับคำ</h1>
            <p class="mt-1 text-ink/55">เลือกภาพแล้วเลือกคำที่ตรงกัน — เหมือนข้อสอบ RT ตอนที่ 1</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="chip" id="matchTimer">${icon("timer", "h-3.5 w-3.5")} <span id="matchClock">00:00</span></span>
            ${
              best
                ? `<span class="chip border-sun-400 bg-sun-100 text-sun-500">${icon(
                    "trophy",
                    "h-3.5 w-3.5"
                  )} สถิติ ${thNum(best.best)}/${thNum(best.total)}</span>`
                : ""
            }
          </div>
        </header>

        <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          ${DATA.pictureSets
            .map(
              (s) => `<a href="#/match/${s.id}" class="shrink-0 rounded-2xl border-2 px-3 py-2 text-sm font-bold transition ${
                s.id === set.id
                  ? "border-ink bg-ink text-white"
                  : "border-ink/10 bg-white text-ink/60 hover:border-brand-300 hover:text-ink"
              }">${s.title}</a>`
            )
            .join("")}
        </div>

        <div class="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink/10 bg-white/70 px-4 py-2.5 text-sm">
          <span id="matchHint" class="font-bold text-ink/60">แตะภาพ 1 ครั้ง แล้วแตะคำที่ตรงกัน</span>
          <button id="checkMatch" class="btn btn-primary btn-sm ml-auto">${icon("check", "h-4 w-4")} ตรวจคำตอบ</button>
          <button id="resetMatch" class="btn btn-white btn-sm">${icon("rotate-ccw", "h-4 w-4")} เริ่มใหม่</button>
        </div>

        <section class="card p-4 sm:p-5">
          <h2 class="mb-3 text-lg">ภาพ · เลือกแล้วจะติดสีฟ้า</h2>
          <div id="pictureGrid" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            ${set.items
              .map(
                (it, i) => `
              <button data-pic="${it.letter}" class="group relative flex flex-col items-center gap-1 rounded-2xl border-2 border-ink/10 bg-cream/60 p-3 transition hover:border-brand-300 hover:bg-brand-50"
                aria-label="ภาพ ${it.letter}">
                <span class="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-lg border-2 border-ink/20 bg-white text-sm font-bold">${
                  it.letter
                }</span>
                <span class="mt-3 text-[2.9rem] leading-none sm:text-[3.4rem]">${it.emoji}</span>
                <span data-pic-done class="h-4 text-xs font-bold text-mint-500"></span>
              </button>`
              )
              .join("")}
          </div>
        </section>

        <section class="card p-4 sm:p-5">
          <h2 class="mb-3 text-lg">คำศัพท์ · เขียนตัวอักษรของภาพหน้าคำ</h2>
          <div id="wordGrid" class="grid gap-2 sm:grid-cols-2">
            ${set.items
              .map(
                (it) => `
              <div data-word-row="${it.letter}" class="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-white p-2.5">
                <button data-slot="${it.letter}" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-dashed border-ink/20 bg-cream/50 text-xl font-bold text-brand-600"
                  aria-label="ช่องคำตอบ">–</button>
                <span class="min-w-0 flex-1 text-xl font-bold">${esc(it.word)}</span>
                <button data-word-speak="${esc(it.word)}" class="btn btn-ghost btn-icon" aria-label="ฟังเสียงคำ ${esc(
                  it.word
                )}">${icon("volume-2", "h-4 w-4")}</button>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <div id="matchResult"></div>
      </div>`;
    },

    mount(ctx) {
      const setId = ctx.params[0] || DATA.pictureSets[0].id;
      const set = DATA.pictureSets.find((s) => s.id === setId) || DATA.pictureSets[0];
      const picGrid = document.getElementById("pictureGrid");
      const wordGrid = document.getElementById("wordGrid");
      if (!picGrid || !wordGrid) return;

      // สลับลำดับคำ
      const words = set.items.slice();
      for (let i = words.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [words[i], words[j]] = [words[j], words[i]];
      }
      wordGrid.innerHTML = words
        .map(
          (it) => `
        <div data-word-row="${it.letter}" class="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-white p-2.5 transition">
          <button data-slot="${it.letter}" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-dashed border-ink/20 bg-cream/50 text-xl font-bold text-brand-600"
            aria-label="ช่องคำตอบ">–</button>
          <span class="min-w-0 flex-1 text-xl font-bold">${esc(it.word)}</span>
          <button data-speak="${esc(it.word)}" class="btn btn-ghost btn-icon" aria-label="ฟังเสียงคำ ${esc(
            it.word
          )}">${UI.icon("volume-2", "h-4 w-4")}</button>
        </div>`
        )
        .join("");
      UI.icons();

      let selected = null; // letter ของภาพ
      let assign = {}; // letter(word) -> letter(pic)
      let checked = false;
      let start = Date.now();

      const startedAt = start;
      clearInterval(timerId);
      timerId = setInterval(() => {
        const el = document.getElementById("matchClock");
        if (!el) return clearInterval(timerId);
        const sec = Math.floor((Date.now() - startedAt) / 1000);
        el.textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(
          2,
          "0"
        )}`;
      }, 1000);

      const paintAssign = () => {
        wordGrid.querySelectorAll("[data-slot]").forEach((slot) => {
          const letter = slot.dataset.slot;
          const pic = assign[letter];
          const row = wordGrid.querySelector(`[data-word-row="${letter}"]`);
          slot.textContent = pic || "–";
          slot.classList.toggle("border-solid", !!pic);
          slot.classList.toggle("border-brand-400", !!pic);
          slot.classList.toggle("bg-brand-50", !!pic);
          if (row) {
            row.classList.remove("border-mint-400", "border-coral-400", "bg-mint-50", "bg-coral-50");
            row.classList.toggle("border-brand-200", !!pic && !checked);
          }
          const picBtn = picGrid.querySelector(`[data-pic="${letter}"]`);
          if (row) {
            row.querySelector("[data-slot]").disabled = checked;
          }
          if (picBtn) {
            picBtn.classList.remove("border-brand-400", "bg-brand-100", "ring-4", "ring-brand-200");
            picBtn.disabled = checked;
          }
        });

        // แสดงตัวอักษรบนภาพที่ถูกใช้แล้ว
        picGrid.querySelectorAll("[data-pic]").forEach((btn) => {
          const letter = btn.dataset.pic;
          const used = Object.values(assign).includes(letter);
          btn.dataset.used = used ? "1" : "";
          btn.classList.toggle("opacity-100", true);
          btn.classList.toggle("ring-4", letter === selected);
          btn.classList.toggle("ring-brand-200", letter === selected);
          btn.classList.toggle("border-brand-400", letter === selected);
          const mark = btn.querySelector("[data-pic-done]");
          if (mark) {
            const assignedWord = Object.keys(assign).find((w) => assign[w] === letter);
            mark.textContent = assignedWord && !checked ? "✓" : "";
          }
        });

        if (selected) {
          const b = picGrid.querySelector(`[data-pic="${selected}"]`);
          if (b) {
            b.classList.add("border-brand-400", "bg-brand-100", "ring-4", "ring-brand-200");
            b.disabled = false;
          }
        }
        UI.icons();
      };

      picGrid.querySelectorAll("[data-pic]").forEach((b) => {
        b.addEventListener("click", () => {
          if (checked) return;
          const letter = b.dataset.pic;
          selected = selected === letter ? null : letter;
          UI.sfx("click");
          const hint = document.getElementById("matchHint");
          hint.textContent = selected
            ? `เลือกภาพ ${selected} แล้ว — ต่อไปแตะคำที่ตรงกัน`
            : "แตะภาพ 1 ครั้ง แล้วแตะคำที่ตรงกัน";
          paintAssign();
        });
      });

      wordGrid.querySelectorAll("[data-word-row]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("[data-speak]")) return;
          if (checked) return;
          const wordLetter = row.dataset.wordRow;
          // ถ้ามีคำตอบอยู่แล้ว แตะซ้ำ = ลบ
          if (assign[wordLetter]) {
            delete assign[wordLetter];
            UI.sfx("click");
            paintAssign();
            return;
          }
          if (!selected) {
            UI.toast("แตะภาพก่อน แล้วจึงแตะคำ", "warn");
            return;
          }
          const picLetter = selected;
          // ภาพนี้ถูกใช้กับคำอื่นอยู่หรือไม่
          Object.keys(assign).forEach((k) => {
            if (assign[k] === picLetter) delete assign[k];
          });
          assign[wordLetter] = picLetter;
          selected = null;
          UI.sfx("click");
          const hint = document.getElementById("matchHint");
          const left = set.items.length - Object.keys(assign).length;
          hint.textContent = left > 0 ? `เหลืออีก ${left} คำ` : "ครบทุกคำแล้ว กดตรวจคำตอบได้เลย";
          paintAssign();
        });
      });

      const reset = () => {
        assign = {};
        selected = null;
        checked = false;
        document.getElementById("matchResult").innerHTML = "";
        document.getElementById("matchHint").textContent = "แตะภาพ 1 ครั้ง แล้วแตะคำที่ตรงกัน";
        paintAssign();
      };
      document.getElementById("resetMatch").addEventListener("click", reset);

      document.getElementById("checkMatch").addEventListener("click", () => {
        if (!Object.keys(assign).length) {
          UI.toast("ยังไม่ได้จับคู่เลย ลองเลือกภาพก่อน", "warn");
          return;
        }
        checked = true;
        let correct = 0;
        set.items.forEach((it) => {
          const row = wordGrid.querySelector(`[data-word-row="${it.letter}"]`);
          const got = assign[it.letter];
          if (got === it.letter) {
            correct += 1;
            row.classList.add("border-mint-400", "bg-mint-50");
            const t = row.querySelector("[data-slot]");
            t.className =
              "grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-mint-400 bg-mint-100 text-xl font-bold text-mint-500";
            t.textContent = it.letter;
          } else {
            row.classList.add("border-coral-400", "bg-coral-50");
            const t = row.querySelector("[data-slot]");
            t.className =
              "grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-coral-300 bg-coral-100 text-xl font-bold text-coral-500";
            t.textContent = got || "–";
            const tag = document.createElement("span");
            tag.className = "ml-1 text-xs font-bold text-coral-500";
            tag.textContent = `เฉลย ${it.letter}`;
            row.querySelector(".flex-1") &&
              row.querySelector(".flex-1").insertAdjacentElement("afterend", tag);
          }
        });
        const total = set.items.length;
        Store.addMatch(set.id, correct, total);
        Store.addQuiz(`match:${set.id}`, "match", correct, total);
        document.getElementById("matchHint").textContent = `ได้ ${correct} จาก ${total} คะแนน`;
        const box = document.getElementById("matchResult");
        const perfect = correct === total;
        box.innerHTML = `
          <div class="card ${perfect ? "border-mint-300 bg-mint-100/50" : ""} p-5 text-center">
            ${UI.stars(perfect ? 3 : correct >= total * 0.7 ? 2 : 1, 3, "mx-auto h-9 w-9")}
            <p class="mt-2 text-2xl font-bold">${perfect ? "เก่งมาก! จับคู่ถูกทุกคำ" : `จับคู่ถูก ${thNum(correct)} คำ`}</p>
            <p class="text-sm text-ink/55">${perfect ? "ลองทำรอบถัดไปหรือเพิ่มความเร็วในการอ่านดู" : "ดูคำที่ยังผิด แล้วลองอ่านคำนั้นอีกครั้ง"}</p>
            <div class="mt-3 flex flex-wrap justify-center gap-2">
              <button id="retryMatch" class="btn btn-primary">${icon("rotate-ccw", "h-4 w-4")} ลองใหม่</button>
              <a href="#/match" class="btn btn-white">เลือกรอบอื่น</a>
            </div>
          </div>`;
        UI.icons();
        document.getElementById("retryMatch").addEventListener("click", reset);
        if (perfect) {
          UI.confetti(50);
          UI.sfx("win");
        } else {
          UI.sfx("wrong");
        }
      });

      paintAssign();
    },

    unmount() {
      clearInterval(timerId);
      timerId = null;
    },
  };
})();
