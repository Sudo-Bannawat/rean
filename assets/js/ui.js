/* =========================================================================
   UI — ตัวช่วยสร้างส่วนติดต่อผู้ใช้
   ========================================================================= */
window.UI = (function () {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const TH_DIGITS = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"];
  function thNum(n) {
    return String(n).replace(/\d/g, (d) => TH_DIGITS[+d]);
  }

  function icon(name, cls) {
    return `<i data-lucide="${name}" class="${cls || "h-5 w-5"}" aria-hidden="true"></i>`;
  }

  let iconTimer = null;
  function icons() {
    if (!window.lucide || !window.lucide.createIcons) return;
    clearTimeout(iconTimer);
    iconTimer = setTimeout(() => {
      try {
        window.lucide.createIcons({
          attrs: { "stroke-width": 2.1, "aria-hidden": "true" },
        });
      } catch (e) {}
    }, 10);
  }

  /* ------------------------------- Toast ------------------------------- */
  function toast(message, type, meta) {
    const root = $("#toastRoot");
    if (!root) return;
    const styles = {
      success: "bg-mint-300 text-ink border-mint-500/30",
      error: "bg-coral-300 text-ink border-coral-500/30",
      warn: "bg-sun-300 text-ink border-sun-500/30",
      info: "bg-white text-ink border-ink/10",
      badge: "bg-plum-300 text-ink border-plum-500/30",
    };
    const iconNames = {
      success: "check-circle-2",
      error: "x-circle",
      warn: "alert-triangle",
      info: "info",
      badge: "award",
    };
    const el = document.createElement("div");
    el.className = `pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 px-4 py-2.5 text-base font-bold shadow-lift animate-pop-in ${
      styles[type] || styles.info
    }`;
    el.innerHTML = `${icon(iconNames[type] || "info", "h-5 w-5 shrink-0")}<span>${esc(message)}</span>`;
    root.appendChild(el);
    icons();
    setTimeout(() => {
      el.style.transition = "opacity .3s, transform .3s";
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
      setTimeout(() => el.remove(), 320);
    }, 2400);
    if (type === "success" || type === "badge") sfx("win");
  }

  /* ------------------------------- Modal ------------------------------- */
  let modalOnClose = null;
  function openModal({ title, body, actions, onClose, wide }) {
    const root = $("#modalRoot");
    const panel = root.firstElementChild;
    $("#modalTitle").textContent = title || "";
    $("#modalBody").innerHTML = body || "";
    const act = $("#modalActions");
    act.innerHTML = "";
    (actions || []).forEach((a) => {
      const b = document.createElement("button");
      b.className = a.cls || "btn btn-primary";
      b.innerHTML = (a.icon ? icon(a.icon, "h-4 w-4") : "") + `<span>${esc(a.label)}</span>`;
      b.addEventListener("click", () => {
        if (a.onClick) a.onClick();
        if (a.keepOpen !== true) closeModal();
      });
      act.appendChild(b);
    });
    if (!actions || !actions.length) act.classList.add("hidden");
    else act.classList.remove("hidden");
    if (wide) panel.classList.add("max-w-2xl");
    else panel.classList.remove("max-w-2xl");
    root.classList.remove("hidden");
    root.classList.add("flex");
    document.body.style.overflow = "hidden";
    icons();
    setTimeout(() => {
      const focusable = panel.querySelector("button, input, [href]");
      if (focusable) focusable.focus();
    }, 50);
    modalOnClose = onClose || null;
  }

  function closeModal() {
    const root = $("#modalRoot");
    if (!root || root.classList.contains("hidden")) return;
    root.classList.add("hidden");
    root.classList.remove("flex");
    document.body.style.overflow = "";
    if (modalOnClose) {
      const fn = modalOnClose;
      modalOnClose = null;
      fn();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#modalClose")) closeModal();
    if (e.target && e.target.id === "modalRoot") closeModal();
  });

  /* ------------------------------- Sounds ------------------------------- */
  let audioCtx = null;
  function ctx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    return audioCtx;
  }

  function tone(freq, start, dur, type, vol) {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + start);
    g.gain.linearRampToValueAtTime(vol == null ? 0.08 : vol, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.02);
  }

  function sfx(kind) {
    if (!Store.raw.settings.sound) return;
    try {
      if (kind === "correct") {
        tone(660, 0, 0.12, "sine", 0.07);
        tone(880, 0.09, 0.16, "sine", 0.06);
      } else if (kind === "wrong") {
        tone(220, 0, 0.16, "triangle", 0.05);
        tone(180, 0.1, 0.18, "triangle", 0.04);
      } else if (kind === "click") {
        tone(520, 0, 0.05, "sine", 0.04);
      } else if (kind === "win") {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.22, "sine", 0.05));
      }
    } catch (e) {}
  }

  /* ------------------------------ Confetti ------------------------------ */
  function confetti(count) {
    const root = $("#confettiRoot");
    if (!root) return;
    const colors = ["#F9BE33", "#1D7FB8", "#FA7A73", "#4ACBA4", "#A277F5", "#FFD466"];
    const n = count || 44;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div");
      const size = 6 + Math.random() * 8;
      p.style.cssText = `position:absolute;top:-20px;left:${
        Math.random() * 100
      }%;width:${size}px;height:${size * (0.6 + Math.random() * 0.8)}px;background:${
        colors[i % colors.length]
      };border-radius:${Math.random() > 0.5 ? "50%" : "3px"};opacity:.9;transform:rotate(${
        Math.random() * 360
      }deg)`;
      root.appendChild(p);
      const duration = 1600 + Math.random() * 1400;
      p.animate(
        [
          { transform: `translateY(0) rotate(0deg)`, opacity: 1 },
          {
            transform: `translate(${(Math.random() - 0.5) * 260}px, ${
              window.innerHeight + 60
            }px) rotate(${Math.random() * 720 - 360}deg)`,
            opacity: 0.9,
          },
        ],
        { duration, easing: "cubic-bezier(.2,.6,.4,1)" }
      ).onfinish = () => p.remove();
    }
  }

  /* ------------------------------ Stars ------------------------------ */
  function stars(n, total, cls) {
    total = total || 3;
    let out = "";
    for (let i = 0; i < total; i++) {
      out += `<i data-lucide="star" class="${cls || "h-7 w-7"} ${
        i < n ? "fill-sun-400 text-sun-500" : "text-ink/15"
      }"></i>`;
    }
    return `<div class="flex items-center gap-1">${out}</div>`;
  }

  function ring(percent, size) {
    size = size || 56;
    const r = (size - 8) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.min(1, Math.max(0, percent / 100)));
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="shrink-0 -rotate-90">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(32,50,63,.1)" stroke-width="6"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#2E9CD1" stroke-width="6"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/>
    </svg>`;
  }

  function avatarBubble(emoji, size) {
    const s = size || "h-12 w-12 text-2xl";
    return `<span class="grid ${s} place-items-center rounded-2xl border-2 border-ink/10 bg-cream">${
      emoji || "🐣"
    }</span>`;
  }

  /* ----------------------------- Navigation ----------------------------- */
  const NAV = [
    { href: "#/", label: "หน้าแรก", icon: "house", mobile: true },
    { href: "#/words", label: "ฝึกอ่านคำ", icon: "case-sensitive", mobile: true },
    { href: "#/sentences", label: "อ่านประโยค", icon: "quote" },
    { href: "#/passages", label: "อ่านเรื่อง", icon: "scroll-text" },
    { href: "#/match", label: "จับคู่ภาพ", icon: "puzzle", mobile: true },
    { href: "#/exam", label: "ห้องสอบ RT", icon: "clipboard-check", mobile: true },
    { href: "#/progress", label: "ความก้าวหน้า", icon: "chart-no-axes-column", mobile: true },
  ];

  function renderNav(path) {
    const active = (href) => {
      if (href === "#/") return path === "/" || path === "";
      return path.startsWith(href.slice(1));
    };
    const side = $("#sidebarNav");
    if (side) {
      side.innerHTML = NAV.map(
        (n) => `
        <a href="${n.href}" class="nav-item ${active(n.href) ? "nav-item-active" : ""}">
          <span class="nav-dot h-2 w-2 rounded-full ${active(n.href) ? "" : "bg-ink/15"}"></span>
          ${icon(n.icon, "h-5 w-5")}
          <span>${n.label}</span>
        </a>`
      ).join("");
    }
    const bottom = $("#bottomNav");
    if (bottom) {
      bottom.innerHTML = `<div class="mx-auto flex max-w-lg items-stretch justify-between gap-1">${NAV.filter(
        (n) => n.mobile
      )
        .map(
          (n) => `
        <a href="${n.href}" class="flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[0.7rem] font-bold ${
          active(n.href) ? "text-brand-600" : "text-ink/50"
        }">
          <span class="grid h-8 w-8 place-items-center rounded-xl ${
            active(n.href) ? "bg-brand-100" : ""
          }">${icon(n.icon, "h-5 w-5")}</span>
          <span>${n.label}</span>
        </a>`
        )
        .join("")}</div>`;
    }
  }

  function refreshHeader() {
    const s = Store.raw;
    const sv = $("#streakValue");
    const tv = $("#starValue");
    if (sv) sv.textContent = thNum(s.streak.count || 0);
    if (tv) tv.textContent = thNum(s.stars || 0);
    const credit = $("#ttsCredit");
    if (credit && window.TTS) {
      const engine = TTS.engine;
      if (engine === "paxa") credit.textContent = "Paxa Labs";
      else credit.textContent = "เสียงในเครื่อง";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    icons();
    refreshHeader();
  });

  return {
    $,
    $$,
    esc,
    thNum,
    icon,
    icons,
    toast,
    openModal,
    closeModal,
    sfx,
    confetti,
    stars,
    ring,
    avatarBubble,
    renderNav,
    refreshHeader,
    NAV,
  };
})();
