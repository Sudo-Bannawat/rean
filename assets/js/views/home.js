window.Views = window.Views || {};

Views.home = (function () {
  const { icon, thNum, esc } = UI;

  const AVATARS = ["🐣", "🐰", "🐨", "🦊", "🐼", "🐯", "🦁", "🐸", "🐙", "🦉"];

  function greeting() {
    const h = new Date().getHours();
    if (h < 11) return "สวัสดีตอนเช้า";
    if (h < 15) return "สวัสดีตอนเที่ยง";
    if (h < 18) return "สวัสดีตอนบ่าย";
    return "สวัสดีตอนเย็น";
  }

  function thaiDate() {
    try {
      return new Intl.DateTimeFormat("th-TH", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch (e) {
      return "";
    }
  }

  function station(href, iconName, title, desc, value, total, color) {
    const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
    const colorMap = {
      brand: "bg-brand-100 text-brand-700",
      sun: "bg-sun-100 text-sun-500",
      mint: "bg-mint-100 text-mint-500",
      coral: "bg-coral-100 text-coral-500",
      plum: "bg-plum-100 text-plum-500",
    };
    return `
      <a href="${href}" class="card group relative flex flex-col gap-3 p-5 transition hover:-translate-y-1 hover:shadow-lift">
        <div class="flex items-start justify-between">
          <span class="grid h-12 w-12 place-items-center rounded-2xl ${colorMap[color]}">${icon(
      iconName,
      "h-6 w-6"
    )}</span>
          <span class="chip bg-white">${icon("arrow-up-right", "h-3.5 w-3.5")}</span>
        </div>
        <div>
          <h3 class="text-xl">${title}</h3>
          <p class="mt-0.5 text-sm leading-snug text-ink/55">${desc}</p>
        </div>
        <div class="mt-auto">
          <div class="mb-1.5 flex items-center justify-between text-xs font-bold text-ink/45">
            <span>${value} / ${total}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      </a>`;
  }

  return {
    title: "หน้าแรก",
    render() {
      const s = Store.raw;
      const st = Store.stats();
      const totalWords = DATA.wordSets.reduce((a, b) => a + b.words.length, 0);
      const totalSent = DATA.sentenceSets.reduce((a, b) => a + b.sentences.length, 0);
      const level = Store.level;
      const into = Store.xpIntoLevel();
      const name = s.profile.name ? esc(s.profile.name) : "นักอ่านตัวน้อย";
      const last = s.last;

      const nextUp = last
        ? `<a href="${last.href}" class="flex items-center gap-3 rounded-2xl border-2 border-brand-200 bg-brand-50 p-3 transition hover:border-brand-300">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white">${icon(
              "play",
              "h-5 w-5 text-brand-600"
            )}</span>
            <span class="min-w-0">
              <span class="block text-xs font-bold text-brand-700/70">อ่านต่อจากเดิม</span>
              <span class="block truncate text-lg font-bold leading-tight">${esc(last.label)}</span>
            </span>
            <span class="ml-auto shrink-0 text-brand-600">${icon("chevron-right", "h-5 w-5")}</span>
          </a>`
        : `<div class="rounded-2xl border-2 border-dashed border-ink/15 p-3 text-sm text-ink/50">
            ยังไม่มีประวัติการอ่าน — เริ่มจากชุดคำแรกได้เลย
          </div>`;

      const badges = DATA.badges
        .map((b) => {
          const got = Store.hasBadge(b.id);
          return `<div class="flex w-[92px] shrink-0 flex-col items-center gap-1.5 text-center ${
            got ? "" : "opacity-40 grayscale"
          }" title="${esc(b.desc)}">
            <span class="grid h-14 w-14 place-items-center rounded-2xl border-2 ${
              got ? "border-sun-400 bg-sun-100 text-sun-500" : "border-ink/10 bg-white text-ink/40"
            }">${icon(b.icon, "h-7 w-7")}</span>
            <span class="text-xs font-bold leading-tight">${b.name}</span>
          </div>`;
        })
        .join("");

      return `
      <div class="space-y-6">
        <!-- Hero -->
        <section class="relative overflow-hidden rounded-4xl border-2 border-ink/10 bg-gradient-to-br from-brand-100 via-paper to-sun-100 p-6 shadow-soft sm:p-8">
          <div class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sun-200/50 blur-2xl"></div>
          <div class="relative flex flex-col gap-6 md:flex-row md:items-center">
            <div class="flex-1">
              <p class="text-sm font-bold text-ink/50">${thaiDate()}</p>
              <h1 class="mt-1 text-4xl leading-tight sm:text-5xl">
                ${greeting()}, <span class="text-brand-600">${name}</span> 👋
              </h1>
              <p class="mt-2 max-w-xl text-lg text-ink/60">
                วันนี้เรามาฝึกอ่านออกเสียงให้ชัด และอ่านจับใจความให้เก่งกันเถอะ
                มีแบบฝึกและข้อสอบแนว RT ให้ลองทำทั้งชุด
              </p>
              <div class="mt-4 flex flex-wrap items-center gap-2">
                <a href="#/words" class="btn btn-primary btn-lg">
                  ${icon("book-open", "h-5 w-5")} เริ่มฝึกอ่านคำ
                </a>
                <a href="#/exam" class="btn btn-white">
                  ${icon("clipboard-check", "h-5 w-5")} ลองทำข้อสอบ
                </a>
                <button data-action="edit-profile" class="btn btn-ghost">
                  ${icon("pencil", "h-4 w-4")} แก้ชื่อ
                </button>
              </div>
            </div>

            <div class="flex items-center gap-4 md:flex-col md:items-end">
              <div class="relative">
                <div class="grid h-24 w-24 place-items-center rounded-3xl border-2 border-ink/90 bg-white text-5xl shadow-pop">
                  ${s.profile.avatar || "🐣"}
                </div>
                <span class="absolute -bottom-2 -right-2 chip border-ink/20 bg-sun-300 text-ink">
                  ${icon("sparkles", "h-3.5 w-3.5")} LV ${thNum(level)}
                </span>
              </div>
              <div class="w-full max-w-[190px]">
                <div class="mb-1 flex justify-between text-xs font-bold text-ink/50">
                  <span>อีก ${thNum(60 - into)} XP</span>
                  <span>${thNum(Store.raw.xp)} XP</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${Math.round(
                  (into / 60) * 100
                )}%"></div></div>
              </div>
            </div>
          </div>
        </section>

        <!-- Voice warning -->
        ${
          !TTS.hasThai()
            ? `<div class="flex items-start gap-3 rounded-3xl border-2 border-sun-400/60 bg-sun-100 p-4">
                <span class="text-2xl">🔈</span>
                <div class="flex-1 text-sm">
                  <p class="font-bold">เครื่องนี้ยังไม่มีเสียงอ่านภาษาไทย</p>
                  <p class="text-ink/60">ติดตั้งเสียงภาษาไทยในระบบ หรือเลือกเสียงอื่นในหน้าตั้งค่า
                  ตัวหนังสือยังใช้งานได้ตามปกติ</p>
                </div>
                <button data-action="open-voice" class="btn btn-white btn-sm shrink-0">ตั้งค่าเสียง</button>
              </div>`
            : ""
        }

        <!-- Resume + stats -->
        <section class="grid gap-4 lg:grid-cols-3">
          <div class="card p-5 lg:col-span-2">
            <div class="mb-3 flex items-center justify-between">
              <h2 class="text-xl">${icon("history", "mr-1 inline h-5 w-5 align-[-3px]")} เรียนต่อจากเดิม</h2>
              <span class="chip">${icon("flame", "h-3.5 w-3.5 text-coral-500")} ${thNum(
        s.streak.count || 0
      )} วันติด</span>
            </div>
            ${nextUp}
            <div class="mt-4 grid grid-cols-3 gap-2 text-center">
              <div class="rounded-2xl bg-cream/70 p-3">
                <p class="stat-value text-brand-600">${thNum(st.mastered)}</p>
                <p class="mt-1 text-xs font-bold text-ink/50">คำที่อ่านแม่น</p>
              </div>
              <div class="rounded-2xl bg-cream/70 p-3">
                <p class="stat-value text-coral-500">${thNum(Store.sentenceCount())}</p>
                <p class="mt-1 text-xs font-bold text-ink/50">ประโยคที่อ่าน</p>
              </div>
              <div class="rounded-2xl bg-cream/70 p-3">
                <p class="stat-value text-mint-500">${thNum(Store.quizDoneCount())}</p>
                <p class="mt-1 text-xs font-bold text-ink/50">ชุดข้อสอบที่ทำ</p>
              </div>
            </div>
          </div>

          <div class="card p-5">
            <h2 class="text-xl">${icon("target", "mr-1 inline h-5 w-5 align-[-3px]")} เป้าหมายวันนี้</h2>
            <ul class="mt-3 space-y-2.5 text-[0.95rem]">
              ${[
                { t: "อ่านคำ 10 คำ", done: st.words >= 10, icon: "case-sensitive" },
                { t: "อ่านประโยค 3 ประโยค", done: Store.sentenceCount() >= 3, icon: "quote" },
                { t: "อ่านเรื่อง 1 เรื่อง", done: Store.passageCount() >= 1, icon: "scroll-text" },
                { t: "ทำข้อสอบ 1 ชุด", done: Store.quizDoneCount() >= 1, icon: "clipboard-check" },
              ]
                .map(
                  (g) => `<li class="flex items-center gap-2.5">
                    <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
                      g.done ? "border-mint-400 bg-mint-300" : "border-ink/10 bg-white"
                    }">${icon(g.done ? "check" : g.icon, "h-4 w-4")}</span>
                    <span class="${g.done ? "text-ink/40 line-through" : ""}">${g.t}</span>
                  </li>`
                )
                .join("")}
            </ul>
            <p class="mt-3 rounded-xl bg-cream px-3 py-2 text-xs font-bold text-ink/50">
              ทำครบทุกข้อ = เก่งมาก! ${icon("star", "inline h-3.5 w-3.5 align-[-2px] text-sun-500")}
            </p>
          </div>
        </section>

        <!-- Stations -->
        <section>
          <div class="mb-3 flex items-end justify-between">
            <h2 class="text-2xl">สถานีฝึกอ่าน</h2>
            <span class="section-label">เลือกได้เลย</span>
          </div>
          <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            ${station("#/words", "case-sensitive", "ฝึกอ่านคำ", "คำศัพท์ 6 ชุด แบ่งพยางค์ให้อ่านง่าย", st.mastered, totalWords, "brand")}
            ${station("#/sentences", "quote", "อ่านประโยค", "ประโยคสั้น กลาง ยาว ฝึกหายใจ", Store.sentenceCount(), totalSent, "sun")}
            ${station("#/passages", "scroll-text", "อ่านเรื่อง", "นิทานและเรื่องสั้น พร้อมคำถาม", Store.passageCount(), DATA.passages.length, "mint")}
            ${station("#/exam", "clipboard-check", "ห้องสอบ RT", "อ่านออกเสียง 3 ชุด · อ่านรู้เรื่อง 3 ชุด", Store.quizDoneCount(), 6, "coral")}
          </div>
        </section>

        <!-- Badges -->
        <section class="card p-5">
          <div class="mb-3 flex items-end justify-between">
            <h2 class="text-xl">${icon("award", "mr-1 inline h-5 w-5 align-[-3px]")} ป้ายรางวัล</h2>
            <a href="#/progress" class="text-sm font-bold text-brand-600 hover:underline">ดูทั้งหมด</a>
          </div>
          <div class="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">${badges}</div>
        </section>

        <!-- About RT -->
        <section class="rounded-4xl border-2 border-ink/10 bg-white/70 p-5">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div class="flex-1">
              <h2 class="text-lg">ข้อสอบ RT ป.1 คืออะไร?</h2>
              <p class="mt-1 text-sm leading-relaxed text-ink/60">
                การประเมินความสามารถด้านการอ่านของนักเรียนชั้นประถมศึกษาปีที่ 1 โดยสำนักทดสอบทางการศึกษา (สทศ.)
                แบ่งเป็น 2 ฉบับ คือ <b>การอ่านออกเสียง</b> (อ่านคำ ประโยค และข้อความ) และ
                <b>การอ่านรู้เรื่อง</b> (จับคู่ภาพกับคำ เล่าเรื่องจากภาพ และตอบคำถามจากเรื่องที่อ่าน)
              </p>
            </div>
            <a href="#/exam" class="btn btn-sun shrink-0">${icon("graduation-cap", "h-5 w-5")} ดูชุดข้อสอบ</a>
          </div>
        </section>
      </div>`;
    },

    mount() {
      document.querySelectorAll('[data-action="edit-profile"]').forEach((b) => {
        b.addEventListener("click", () => openProfile());
      });
      document.querySelectorAll('[data-action="open-voice"]').forEach((b) => {
        b.addEventListener("click", () => window.App.openVoiceSettings());
      });
      // แสดงป้ายรางวัลที่เพิ่งได้
      Store.touchStreak();
      UI.refreshHeader();
    },
  };

  function openProfile() {
    const s = Store.raw;
    UI.openModal({
      title: "ตั้งชื่อของฉัน",
      body: `
        <label class="block text-sm font-bold text-ink/60" for="nameInput">ชื่อเล่น</label>
        <input id="nameInput" value="${esc(s.profile.name || "")}" maxlength="24"
          placeholder="เช่น น้องข้าวหอม"
          class="mt-1 w-full rounded-2xl border-2 border-ink/15 bg-white px-4 py-3 text-xl outline-none focus:border-brand-400" />
        <p class="mt-4 text-sm font-bold text-ink/60">เลือกตัวละคร</p>
        <div class="mt-2 grid grid-cols-5 gap-2">
          ${AVATARS.map(
            (a) => `<button data-avatar="${a}" class="grid h-14 place-items-center rounded-2xl border-2 text-3xl transition ${
              s.profile.avatar === a ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
            }">${a}</button>`
          ).join("")}
        </div>`,
      actions: [
        { label: "ยกเลิก", cls: "btn btn-white" },
        {
          label: "บันทึก",
          cls: "btn btn-primary",
          icon: "check",
          onClick: () => {
            const el = document.getElementById("nameInput");
            Store.setName(el ? el.value.trim() : "");
            App.render();
            UI.toast("บันทึกชื่อแล้ว", "success");
          },
        },
      ],
    });
    let picked = s.profile.avatar;
    document.querySelectorAll("[data-avatar]").forEach((b) => {
      b.addEventListener("click", () => {
        picked = b.dataset.avatar;
        document.querySelectorAll("[data-avatar]").forEach((x) => {
          x.className = `grid h-14 place-items-center rounded-2xl border-2 text-3xl transition ${
            x.dataset.avatar === picked ? "border-brand-400 bg-brand-50" : "border-ink/10 bg-white hover:bg-cream"
          }`;
        });
        Store.setAvatar(picked);
      });
    });
  }
})();
