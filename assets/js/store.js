/* =========================================================================
   Store — เก็บความก้าวหน้าลง localStorage
   ========================================================================= */
window.Store = (function () {
  const KEY = "andai.reading.v1";

  const defaults = () => ({
    version: 1,
    profile: { name: "", avatar: "🐣" },
    streak: { count: 0, last: null },
    xp: 0,
    stars: 0,
    words: {}, // word -> { ok, tries, last }
    sentences: {}, // sentence-set id -> [index...]
    passages: {}, // passage id -> true
    quizzes: [], // { id, type, correct, total, at }
    match: {}, // pictureSetId -> { best, at }
    badges: [],
    last: null, // { type, id, label, href }
    settings: { rate: 0.95, pitch: 1, voiceURI: "", sound: true, engine: "auto", paxaVoice: "" },
    createdAt: new Date().toISOString(),
  });

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  let state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? Object.assign(defaults(), JSON.parse(raw)) : defaults();
    state.settings = Object.assign(defaults().settings, state.settings || {});
    state.profile = Object.assign(defaults().profile, state.profile || {});
    state.streak = Object.assign(defaults().streak, state.streak || {});
  } catch (e) {
    state = defaults();
  }

  const listeners = new Set();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* โหมดส่วนตัวอาจบันทึกไม่ได้ — ใช้งานต่อได้ */
    }
  }

  function emit() {
    save();
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {}
    });
  }

  function todayKey() {
    const d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function dayDiff(a, b) {
    if (!a || !b) return null;
    const [ay, am, ad] = a.split("-").map(Number);
    const [by, bm, bd] = b.split("-").map(Number);
    const t1 = Date.UTC(ay, am - 1, ad);
    const t2 = Date.UTC(by, bm - 1, bd);
    return Math.round((t2 - t1) / 86400000);
  }

  const api = {
    get raw() {
      return state;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    save,

    /* ---------- โปรไฟล์ ---------- */
    setName(name) {
      state.profile.name = String(name || "").slice(0, 24);
      emit();
    },
    setAvatar(emoji) {
      state.profile.avatar = emoji;
      emit();
    },

    /* ---------- การเข้าเรียน / สตรีค ---------- */
    touchStreak() {
      const today = todayKey();
      if (state.streak.last === today) return state.streak.count;
      const diff = dayDiff(state.streak.last, today);
      state.streak.count = diff === 1 ? state.streak.count + 1 : 1;
      state.streak.last = today;
      if (state.streak.count >= 3) api.award("streak3");
      emit();
      return state.streak.count;
    },

    /* ---------- คะแนน / ดาว ---------- */
    addXp(n) {
      state.xp += n;
      const newStars = Math.floor(state.xp / 40);
      if (newStars > state.stars) {
        state.stars = newStars;
      }
      emit();
    },
    get level() {
      return Math.floor(state.xp / 60) + 1;
    },
    xpIntoLevel() {
      return state.xp % 60;
    },

    /* ---------- คำศัพท์ ---------- */
    markWord(word, ok) {
      const rec = state.words[word] || { ok: 0, tries: 0 };
      rec.tries += 1;
      if (ok) rec.ok += 1;
      rec.last = Date.now();
      state.words[word] = rec;
      if (state.words[word].ok === 1) api.addXp(1);
      if (Object.values(state.words).filter((w) => w.ok > 0).length >= 5) api.award("first");
      if (Object.values(state.words).filter((w) => w.ok >= 2).length >= 25) api.award("words25");
      emit();
    },
    wordStatus(word) {
      const r = state.words[word];
      if (!r) return "new";
      if (r.ok >= 2) return "strong";
      if (r.ok >= 1) return "learning";
      return "again";
    },
    masteredCount() {
      return Object.values(state.words).filter((w) => w.ok >= 2).length;
    },
    seenWordCount() {
      return Object.keys(state.words).length;
    },

    /* ---------- ประโยค ---------- */
    markSentence(setId, index) {
      const arr = state.sentences[setId] || [];
      if (!arr.includes(index)) {
        arr.push(index);
        state.sentences[setId] = arr;
        api.addXp(1);
      }
      const total = Object.values(state.sentences).reduce((a, b) => a + b.length, 0);
      if (total >= 10) api.award("sentences");
      emit();
    },
    sentenceDone(setId, index) {
      return (state.sentences[setId] || []).includes(index);
    },
    sentenceCount() {
      return Object.values(state.sentences).reduce((a, b) => a + b.length, 0);
    },

    /* ---------- ข้อความ ---------- */
    markPassage(id) {
      const isNew = !state.passages[id];
      state.passages[id] = true;
      if (isNew) {
        api.addXp(3);
        api.award("passage");
      }
      emit();
    },
    passageRead(id) {
      return !!state.passages[id];
    },
    passageCount() {
      return Object.keys(state.passages).length;
    },

    /* ---------- ข้อสอบ ---------- */
    addQuiz(id, type, correct, total) {
      state.quizzes.unshift({ id, type, correct, total, at: Date.now() });
      state.quizzes = state.quizzes.slice(0, 40);
      api.addXp(correct * 2);
      if (correct === total && total > 0) api.award("perfect");
      if (type === "oral") api.award("oral");
      emit();
    },
    quizBest(id) {
      const rows = state.quizzes.filter((q) => q.id === id);
      if (!rows.length) return null;
      return rows.reduce((a, b) => (b.correct / Math.max(1, b.total) > a.correct / Math.max(1, a.total) ? b : a));
    },
    quizDoneCount() {
      return state.quizzes.length;
    },

    /* ---------- เกมจับคู่ ---------- */
    addMatch(setId, score, total) {
      const prev = state.match[setId];
      if (!prev || score > prev.best) {
        state.match[setId] = { best: score, total, at: Date.now() };
      }
      api.addXp(score);
      if (score === total && total > 0) api.award("match");
      emit();
    },

    /* ---------- ความคืบหน้าล่าสุด ---------- */
    setLast(type, id, label, href) {
      state.last = { type, id, label, href, at: Date.now() };
      emit();
    },

    /* ---------- ป้ายรางวัล ---------- */
    award(badgeId) {
      if (state.badges.includes(badgeId)) return false;
      if (!window.DATA.badges.some((b) => b.id === badgeId)) return false;
      state.badges.push(badgeId);
      emit();
      if (window.UI) {
        const b = window.DATA.badges.find((x) => x.id === badgeId);
        window.UI.toast(`ได้ป้ายใหม่: ${b.name}`, "badge", b);
      }
      return true;
    },
    hasBadge(id) {
      return state.badges.includes(id);
    },

    /* ---------- ตั้งค่าเสียง ---------- */
    setSetting(key, value) {
      state.settings[key] = value;
      emit();
    },

    /* ---------- รีเซ็ต ---------- */
    reset() {
      state = defaults();
      emit();
    },

    stats() {
      const words = Object.keys(state.words).length;
      const mastered = api.masteredCount();
      const quizzes = state.quizzes.length;
      const bestQuiz = state.quizzes.reduce(
        (max, q) => Math.max(max, q.total ? q.correct / q.total : 0),
        0
      );
      return { words, mastered, quizzes, bestQuiz, stars: state.stars, xp: state.xp };
    },
  };

  return api;
})();
