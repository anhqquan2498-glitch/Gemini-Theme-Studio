(() => {
  "use strict";

  const P = globalThis.GTSPresets;
  const S = globalThis.GTSStorage;
  if (!P || !S) return;

  const EDITABLE_SEL = [
    "rich-textarea [contenteditable]",
    '[contenteditable]:not([contenteditable="false"])',
    '[role="textbox"]',
    "textarea",
    'input[aria-label*="Ask" i]',
    'input[placeholder*="Ask" i]',
  ].join(", ");

  const WORKING_SEL = [
    'button[aria-label*="Stop" i]',
    'button[aria-label*="Dừng" i]',
    'button[aria-label*="Cancel" i]',
    "button.stop",
    ".stop-icon",
    'mat-icon[fonticon="stop"]',
    '[data-test-id*="stop" i]',
  ].join(", ");

  const IGNORED_KEYS = new Set([
    "Shift", "Control", "Alt", "Meta", "CapsLock", "Tab",
    "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  ]);

  let currentConfig = P.createDefaultConfig();
  let currentWpUrl = "";
  let lastCustomCss = "";
  let auraEnabledLive = true;
  let auraWindowBlurred = false;
  let auraStateRaf = 0;
  let fadeBoundsRaf = 0;
  let fadeSettleTimer = 0;
  let lastFadeCut = -1;
  let lastFadeFeather = -1;
  let lastScrollPad = -1;
  let activeScrollEl = null;
  let activeComposerEl = null;
  let scanTimer = 0;
  let pollTimer = 0;
  let themeModeObserver = null;
  let layoutObserver = null;
  let lastLocalSaveAt = 0;
  const studioListeners = new Set();
  const auraEntries = new Map();

  function detectGeminiLightMode() {
    const body = document.body;
    if (body) {
      if (body.classList.contains("dark-theme") || body.classList.contains("dark-mode")) return false;
      if (body.classList.contains("light-theme") || body.classList.contains("light-mode")) return true;
    }
    const docEl = document.documentElement;
    if (docEl.classList.contains("dark-theme")) return false;
    if (docEl.classList.contains("light-theme")) return true;
    try {
      const cs = getComputedStyle(docEl).colorScheme || "";
      if (cs.includes("dark") && !cs.includes("light")) return false;
      if (cs.includes("light") && !cs.includes("dark")) return true;
    } catch {}
    return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
  }

  function syncGeminiColorMode() {
    const isLight = detectGeminiLightMode();
    document.documentElement.toggleAttribute("data-gts-light", isLight);
    notifyListeners("mode", { isLight });
  }

  function applyCustomCss(rawCss) {
    const next = String(rawCss || "").trim();
    if (next === lastCustomCss) return;
    lastCustomCss = next;
    let st = document.getElementById("gts-custom-css");
    if (!next) {
      if (st) st.remove();
      return;
    }
    const target = document.head || document.documentElement;
    if (!st && target) {
      st = document.createElement("style");
      st.id = "gts-custom-css";
      target.appendChild(st);
    }
    if (st) st.textContent = next;
  }

  function clearLayoutMarkers() {
    const attrs = [
      "data-gts-composer",
      "data-gts-ai-card",
      "data-gts-user-bubble",
      "data-gts-sidebar",
      "data-gts-main-canvas",
      "data-gts-scroll",
      "data-gts-scroll-fade",
      "data-gts-scroll-inner",
    ];
    for (const a of attrs) {
      try {
        document.querySelectorAll(`[${a}]`).forEach((n) => n.removeAttribute(a));
      } catch {}
    }
  }

  function applyConfigToDom(cfg, wpUrl) {
    const c = P.mergeConfig(cfg);
    currentConfig = c;
    if (typeof wpUrl === "string") currentWpUrl = wpUrl;

    const docEl = document.documentElement;
    const rs = docEl.style;
    const enabled = c.enabled !== false;

    if (!enabled) {
      docEl.removeAttribute("data-gts-enabled");
      docEl.removeAttribute("data-gts-chat-width");
      docEl.removeAttribute("data-gts-panel-on");
      docEl.setAttribute("data-gts-aura", "0");
      auraEnabledLive = false;
      activeScrollEl = null;
      activeComposerEl = null;
      lastFadeCut = -1;
      lastFadeFeather = -1;
      lastScrollPad = -1;
      clearAllAuras();
      clearLayoutMarkers();
      applyCustomCss("");
      notifyListeners("config", { config: currentConfig, wpUrl: currentWpUrl });
      return;
    }

    docEl.setAttribute("data-gts-enabled", "1");
    const fx = c.wallpaperEffects || {};
    const sf = c.surfaces || {};
    const comp = c.composer || {};
    const d = c.dark || {};
    const l = c.light || {};

    const safeWp = currentWpUrl ? `url("${currentWpUrl.replace(/["\\\r\n]/g, "")}")` : "none";
    const wpBlur = P.clamp(fx.blur, 0, 40, 0);
    const wpBright = P.clamp(fx.brightness, 20, 200, 100);
    const wpContrast = P.clamp(fx.contrast, 30, 200, 100);
    const wpSat = P.clamp(fx.saturate, 0, 250, 100);
    const wpOpacity = (P.clamp(fx.opacity, 0, 100, 100) / 100).toFixed(2);
    const rawScale = P.clamp(fx.scale, 100, 200, 100) / 100;
    const wpScale = Math.max(rawScale, wpBlur > 0 ? 1 + wpBlur * 0.004 : 1).toFixed(3);
    const wpFit = /^(cover|contain|auto|100% 100%)$/.test(String(c.wallpaperFit || "")) ? c.wallpaperFit : "cover";
    const wpPos = String(c.wallpaperPosition || "center center").replace(/[;{}<>\r\n]/g, "").trim() || "center center";

    const filterParts = [];
    if (wpBlur > 0) filterParts.push(`blur(${wpBlur}px)`);
    if (wpBright !== 100) filterParts.push(`brightness(${wpBright}%)`);
    if (wpContrast !== 100) filterParts.push(`contrast(${wpContrast}%)`);
    if (wpSat !== 100) filterParts.push(`saturate(${wpSat}%)`);

    rs.setProperty("--gts-wp-image", safeWp);
    rs.setProperty("--gts-wp-pos", wpPos);
    rs.setProperty("--gts-wp-size", wpFit);
    rs.setProperty("--gts-wp-filter", filterParts.length ? filterParts.join(" ") : "none");
    rs.setProperty("--gts-wp-opacity", wpOpacity);
    rs.setProperty("--gts-wp-transform", Math.abs(Number(wpScale) - 1) < 0.001 ? "none" : `scale(${wpScale})`);

    const scrimStyle = fx.scrimStyle || "vignette";
    rs.setProperty("--gts-scrim-opacity", (P.clamp(fx.scrimOpacity, 0, 100, 44) / 100).toFixed(2));
    rs.setProperty("--gts-scrim-image-dark", P.buildScrimImage("var(--gts-d-scrim-rgb)", false, scrimStyle));
    rs.setProperty("--gts-scrim-image-light", P.buildScrimImage("var(--gts-l-scrim-rgb)", true, scrimStyle));

    const sideA = P.clamp(sf.sidebarOpacity, 0, 100, 64) / 100;
    const panelA = P.clamp(sf.panelOpacity, 0, 100, 0) / 100;
    rs.setProperty("--gts-sidebar-a", sideA.toFixed(2));
    rs.setProperty("--gts-panel-a", panelA.toFixed(2));
    rs.setProperty("--gts-chat-a", (P.clamp(sf.chatOpacity, 0, 100, 68) / 100).toFixed(2));
    rs.setProperty("--gts-ub-a", (P.clamp(sf.userBubbleOpacity, 0, 100, 62) / 100).toFixed(2));
    rs.setProperty("--gts-comp-a", (P.clamp(sf.composerOpacity, 0, 100, 74) / 100).toFixed(2));
    rs.setProperty("--gts-code-a", (P.clamp(sf.codeOpacity, 0, 100, 78) / 100).toFixed(2));
    rs.setProperty("--gts-overlay-a", (P.clamp(sf.overlayOpacity, 50, 100, 96) / 100).toFixed(2));

    if (panelA > 0.005) docEl.setAttribute("data-gts-panel-on", "1");
    else docEl.removeAttribute("data-gts-panel-on");

    const gb = P.clamp(sf.glassBlur, 0, 32, 0);
    const gs = P.clamp(sf.glassSaturate, 80, 220, 130);
    rs.setProperty("--gts-backdrop", gb > 0 ? `blur(${gb}px) saturate(${gs}%)` : "none");
    rs.setProperty("--gts-panel-radius", `${P.clamp(sf.panelRadius, 0, 32, 14)}px`);
    rs.setProperty("--gts-card-radius", `${P.clamp(sf.cardRadius, 0, 32, 14)}px`);
    rs.setProperty("--gts-composer-radius", `${P.clamp(sf.composerRadius, 0, 36, 24)}px`);
    rs.setProperty("--gts-bubble-radius", `${P.clamp(sf.bubbleRadius, 0, 32, 16)}px`);

    const rawChatMaxW = P.clamp(sf.chatMaxWidth, 0, 1600, 0);
    if (rawChatMaxW >= 560) {
      rs.setProperty("--gts-chat-max-w", `${rawChatMaxW}px`);
      docEl.setAttribute("data-gts-chat-width", "1");
    } else {
      rs.removeProperty("--gts-chat-max-w");
      docEl.removeAttribute("data-gts-chat-width");
    }

    const rgbPairs = [
      ["--gts-d-surf-rgb", d.surfaceBase],
      ["--gts-d-side-rgb", d.sidebarBase],
      ["--gts-d-over-rgb", d.overlayBase],
      ["--gts-d-scrim-rgb", d.scrimBase],
      ["--gts-d-pri-rgb", d.primary],
      ["--gts-d-blue-rgb", d.accentBlue],
      ["--gts-d-aqua-rgb", d.accentAqua],
      ["--gts-d-sel-rgb", d.selection],
      ["--gts-l-surf-rgb", l.surfaceBase],
      ["--gts-l-side-rgb", l.sidebarBase],
      ["--gts-l-over-rgb", l.overlayBase],
      ["--gts-l-scrim-rgb", l.scrimBase],
      ["--gts-l-pri-rgb", l.primary],
      ["--gts-comp-rim-1-rgb", comp.rimStart],
      ["--gts-comp-rim-2-rgb", comp.rimMid],
      ["--gts-comp-rim-3-rgb", comp.rimEnd],
      ["--gts-comp-bg-1-rgb", comp.innerStart],
      ["--gts-comp-bg-2-rgb", comp.innerMid],
      ["--gts-comp-bg-3-rgb", comp.innerEnd],
      ["--gts-ub-bg-1-rgb", comp.userBubbleStart],
      ["--gts-ub-bg-2-rgb", comp.userBubbleEnd],
      ["--gts-ub-border-rgb", comp.userBubbleBorder],
    ];
    for (const [k, hex] of rgbPairs) {
      const rgb = P.hexToRgbStr(hex);
      if (rgb) rs.setProperty(k, rgb);
    }

    const hexPairs = [
      ["--gts-d-text", d.text],
      ["--gts-d-muted", d.textMuted],
      ["--gts-d-pri", d.primary],
      ["--gts-l-text", l.text],
      ["--gts-l-muted", l.textMuted],
      ["--gts-l-pri", l.primary],
    ];
    for (const [k, hex] of hexPairs) {
      const norm = P.normalizeHex(hex);
      if (norm) rs.setProperty(k, norm);
    }

    const auraOn = comp.auraEnabled !== false;
    const auraSpeed = P.clamp(comp.auraSpeed, 0.4, 2.5, 1);
    const auraIdlePct = P.clamp(comp.auraIdleOpacity, 0, 100, 62);
    const auraWorkPct = P.clamp(comp.auraWorkOpacity, 20, 100, 100);
    rs.setProperty("--gts-aura-work-dur", `${(2.4 / auraSpeed).toFixed(2)}s`);
    rs.setProperty("--gts-aura-idle-op", (auraIdlePct / 100).toFixed(2));
    rs.setProperty("--gts-aura-idle-halo", ((auraIdlePct / 100) * 0.55).toFixed(2));
    rs.setProperty("--gts-aura-work-op", (auraWorkPct / 100).toFixed(2));
    rs.setProperty("--gts-aura-work-halo", ((auraWorkPct / 100) * 0.95).toFixed(2));
    docEl.setAttribute("data-gts-aura", auraOn ? "1" : "0");

    auraEnabledLive = auraOn;
    if (!auraOn) clearAllAuras();
    scheduleLayoutScan(40);

    applyCustomCss(c.customCss);
    notifyListeners("config", { config: currentConfig, wpUrl: currentWpUrl });
  }

  function syncAuraVisibility() {
    const docEl = document.documentElement;
    if (document.hidden) docEl.setAttribute("data-gts-aura-hidden", "1");
    else docEl.removeAttribute("data-gts-aura-hidden");
    if (auraWindowBlurred) docEl.setAttribute("data-gts-aura-blurred", "1");
    else docEl.removeAttribute("data-gts-aura-blurred");
  }

  function applySpinRate(entry, working) {
    if (!entry || !entry.spin || typeof entry.spin.getAnimations !== "function") return;
    const rate = working ? 1 : 0.42;
    if (entry.lastRate === rate) return;
    try {
      const anims = entry.spin.getAnimations();
      if (!anims || anims.length === 0) return;
      for (const anim of anims) {
        if (typeof anim.updatePlaybackRate === "function") anim.updatePlaybackRate(rate);
        else anim.playbackRate = rate;
      }
      entry.lastRate = rate;
    } catch {}
  }

  function isGeminiWorking(composer) {
    try {
      if (composer && composer.querySelector(WORKING_SEL)) return true;
      if (document.querySelector(WORKING_SEL)) return true;
      if (document.querySelector('model-response .loading, bard-avatar.is-thinking, .response-streaming, chat-window [aria-busy="true"]')) {
        return true;
      }
    } catch {}
    return false;
  }

  function updateAllAuraStates() {
    auraStateRaf = 0;
    if (!auraEnabledLive || currentConfig.enabled === false) return;
    for (const [composer, entry] of auraEntries) {
      if (!composer.isConnected) {
        teardownAuraEntry(composer);
        continue;
      }
      const working = isGeminiWorking(composer);
      const nextState = working ? "working" : "idle";
      if (entry.state !== nextState) {
        entry.state = nextState;
        entry.aura.setAttribute("data-state", nextState);
        if (working && entry.typingTimer) {
          clearTimeout(entry.typingTimer);
          entry.typingTimer = 0;
          entry.aura.removeAttribute("data-typing");
        }
      }
      applySpinRate(entry, working);
    }
  }

  function scheduleAuraStateSync() {
    if (auraStateRaf) return;
    auraStateRaf = requestAnimationFrame(updateAllAuraStates);
  }

  function teardownAuraEntry(composer) {
    const entry = auraEntries.get(composer);
    if (!entry) return;
    if (entry.typingTimer) clearTimeout(entry.typingTimer);
    if (entry.observer) {
      try { entry.observer.disconnect(); } catch {}
    }
    try {
      if (entry.aura && entry.aura.parentNode) entry.aura.remove();
    } catch {}
    try {
      composer.removeAttribute("data-gts-composer");
    } catch {}
    auraEntries.delete(composer);
  }

  function clearAllAuras() {
    for (const composer of Array.from(auraEntries.keys())) {
      teardownAuraEntry(composer);
    }
  }

  function isVisualFrame(node) {
    try {
      const cs = getComputedStyle(node);
      const rad = parseFloat(cs.borderTopLeftRadius) || 0;
      const bw = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
      const bg = cs.backgroundColor || "";
      const hasBg = bg !== "" && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";
      const tag = node.tagName.toLowerCase();
      return tag === "fieldset" || tag === "input-area-v2" || rad >= 12 || bw > 0 || hasBg;
    } catch {
      return false;
    }
  }

  function isForbiddenComposerHost(node) {
    if (!node || node.nodeType !== 1) return true;
    const tag = node.tagName.toLowerCase();
    if (tag === "fieldset" || tag === "input-area-v2" || tag === "input-container" || tag === "form" || tag === "chat-window" || tag === "main" || tag === "body") {
      return true;
    }
    if (node.classList && (node.classList.contains("input-area-container") || node.classList.contains("chat-container"))) {
      return true;
    }
    try {
      if (node.querySelector("chat-spark-toggle, hallucination-disclaimer")) return true;
    } catch {}
    return false;
  }

  function resolveComposerBoxFromInput(inp) {
    if (!inp || !inp.isConnected || inp.closest("#gts-studio-host")) return null;
    if (inp.closest('[role="dialog"], .cdk-overlay-pane')) return null;

    const exact = inp.closest(".text-input-field");
    if (exact && exact.isConnected && !isForbiddenComposerHost(exact)) {
      const er = exact.getBoundingClientRect();
      if (er.width >= 200 && er.height >= 36 && er.height <= 360) {
        return exact;
      }
    }

    let best = null;
    let cur = inp.parentElement;
    const maxW = Math.min(1150, window.innerWidth * 0.88);
    for (let depth = 0; depth < 9 && cur && cur !== document.body; depth++) {
      if (!isForbiddenComposerHost(cur)) {
        const rect = cur.getBoundingClientRect();
        if (rect.width >= 260 && rect.width <= maxW && rect.height >= 40 && rect.height <= 320) {
          const btnCount = cur.querySelectorAll("button").length;
          if (btnCount >= 2) {
            best = cur;
            break;
          }
          if (btnCount >= 1 && isVisualFrame(cur)) {
            best = cur;
          }
        }
        if (rect.height > 360 || rect.width > window.innerWidth * 0.92) break;
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function findComposerTargets() {
    const found = new Set();
    let inputs = [];
    try {
      inputs = document.querySelectorAll(EDITABLE_SEL);
    } catch {}
    for (const inp of inputs) {
      const box = resolveComposerBoxFromInput(inp);
      if (box) found.add(box);
    }
    if (found.size === 0) {
      const fallbacks = document.querySelectorAll(".text-input-field");
      for (const el of fallbacks) {
        if (!el || !el.isConnected || el.closest("#gts-studio-host") || isForbiddenComposerHost(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width >= 240 && r.height >= 40 && r.height <= 340) {
          found.add(el);
          break;
        }
      }
    }
    return Array.from(found);
  }

  function mountAuraOnComposer(composer) {
    if (!composer || isForbiddenComposerHost(composer)) return;
    composer.setAttribute("data-gts-composer", "1");
    if (!auraEnabledLive || auraEntries.has(composer)) return;

    const existing = composer.querySelector(":scope > .gts-composer-aura");
    if (existing) existing.remove();

    const aura = document.createElement("div");
    aura.className = "gts-composer-aura";
    aura.setAttribute("aria-hidden", "true");
    aura.setAttribute("data-state", "idle");

    const halo = document.createElement("span");
    halo.className = "gts-composer-aura-halo";

    const ring = document.createElement("span");
    ring.className = "gts-composer-aura-ring";

    const spin = document.createElement("span");
    spin.className = "gts-composer-aura-spin";
    ring.appendChild(spin);

    const pulse = document.createElement("span");
    pulse.className = "gts-composer-aura-pulse";

    aura.appendChild(halo);
    aura.appendChild(ring);
    aura.appendChild(pulse);
    composer.appendChild(aura);

    const observer = new MutationObserver(scheduleAuraStateSync);
    observer.observe(composer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-label", "class", "disabled", "fonticon"],
    });

    const entry = {
      aura,
      spin,
      observer,
      state: "idle",
      lastRate: null,
      typingTimer: 0,
      lastPulseAt: 0,
    };
    auraEntries.set(composer, entry);
    scheduleAuraStateSync();
    setTimeout(() => applySpinRate(entry, entry.state === "working"), 80);
  }

  function findChatScrollContainer(mainRoot) {
    const directSelectors = [
      'infinite-scroller[data-test-id="chat-history-container"]',
      "chat-window infinite-scroller",
      "main infinite-scroller",
    ];
    for (const sel of directSelectors) {
      try {
        const el = mainRoot.querySelector(sel);
        if (el && el.isConnected && !el.closest("bard-sidenav, mat-sidenav, #gts-studio-host")) {
          const r = el.getBoundingClientRect();
          if (r.width >= 320 && r.height >= 200) return el;
        }
      } catch {}
    }
    const seed = mainRoot.querySelector("model-response, message-content, user-query");
    if (!seed) return null;
    let cur = seed.parentElement;
    for (let depth = 0; depth < 10 && cur && cur !== document.body; depth++) {
      if (cur.closest("bard-sidenav, mat-sidenav, #gts-studio-host")) break;
      const cs = getComputedStyle(cur);
      const isScroll = cur.tagName.toLowerCase() === "infinite-scroller" || cs.overflowY === "auto" || cs.overflowY === "scroll";
      if (isScroll) {
        const r = cur.getBoundingClientRect();
        if (r.width >= 320 && r.height >= 200) return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function applyScrollFadeVars(cutPx, featherPx, padBottomPx) {
    const rs = document.documentElement.style;
    if (cutPx !== lastFadeCut) {
      lastFadeCut = cutPx;
      rs.setProperty("--gts-fade-cut", `${cutPx}px`);
    }
    if (featherPx !== lastFadeFeather) {
      lastFadeFeather = featherPx;
      rs.setProperty("--gts-fade-feather", `${featherPx}px`);
    }
    if (padBottomPx !== lastScrollPad) {
      lastScrollPad = padBottomPx;
      rs.setProperty("--gts-scroll-pad-bottom", `${padBottomPx}px`);
    }
  }

  function syncScrollFadeBounds() {
    fadeBoundsRaf = 0;
    if (currentConfig.enabled === false) return;
    const scrollEl = activeScrollEl;
    if (!scrollEl || !scrollEl.isConnected) return;
    const mainRoot = document.querySelector("bard-sidenav-content, chat-window, main") || document;
    const hasTurns = Boolean(mainRoot.querySelector("model-response, user-query, message-content"));
    const comp = activeComposerEl && activeComposerEl.isConnected ? activeComposerEl : null;
    const r = scrollEl.getBoundingClientRect();
    const cr = comp ? comp.getBoundingClientRect() : null;
    const composerAtBottom = Boolean(cr && cr.height > 0 && cr.top >= window.innerHeight * 0.52);
    const safeFade = hasTurns && (!comp || (!scrollEl.contains(comp) && composerAtBottom));
    if (safeFade) {
      if (scrollEl.getAttribute("data-gts-scroll-fade") !== "1") {
        scrollEl.setAttribute("data-gts-scroll-fade", "1");
      }
      const rawOverlap = cr ? Math.round(r.bottom - cr.top) : 0;
      const cutPx = rawOverlap > 0 ? P.clamp(rawOverlap + 4, 0, 280, 0) : 0;
      const featherPx = 22;
      const padBottomPx = cutPx > 0 ? Math.max(44, cutPx + 36) : 28;
      applyScrollFadeVars(cutPx, featherPx, padBottomPx);
      if (scrollEl.firstElementChild && (!comp || !scrollEl.firstElementChild.contains(comp))) {
        scrollEl.firstElementChild.setAttribute("data-gts-scroll-inner", "1");
      }
    } else {
      scrollEl.removeAttribute("data-gts-scroll-fade");
      if (scrollEl.firstElementChild) {
        scrollEl.firstElementChild.removeAttribute("data-gts-scroll-inner");
      }
      applyScrollFadeVars(0, 0, 28);
    }
  }

  function scheduleFadeBoundsSync() {
    if (fadeBoundsRaf) return;
    fadeBoundsRaf = requestAnimationFrame(syncScrollFadeBounds);
  }

  function tagGeminiLayout() {
    if (currentConfig.enabled === false) return;

    const composers = findComposerTargets();
    const composerSet = new Set(composers);
    for (const oldComp of Array.from(auraEntries.keys())) {
      if (!oldComp.isConnected || !composerSet.has(oldComp)) teardownAuraEntry(oldComp);
    }
    document.querySelectorAll('[data-gts-composer="1"]').forEach((n) => {
      if (!composerSet.has(n)) n.removeAttribute("data-gts-composer");
    });
    for (const node of composers) {
      mountAuraOnComposer(node);
    }
    const primaryComposer = composers[0] || null;
    activeComposerEl = primaryComposer;

    let sidebarRight = 0;
    const primarySidebar = document.querySelector("bard-sidenav, mat-sidenav");
    const sideCandidates = primarySidebar
      ? [primarySidebar]
      : Array.from(document.querySelectorAll('side-navigation-content, nav[aria-label], [role="navigation"]'));
    for (const sb of sideCandidates) {
      if (!sb || !sb.isConnected || sb.closest("#gts-studio-host")) continue;
      if (sb.parentElement && sb.parentElement.closest('[data-gts-sidebar="1"]')) continue;
      const r = sb.getBoundingClientRect();
      if (r.left <= 24 && r.width >= 160 && r.width <= 420 && r.height >= window.innerHeight * 0.5) {
        sb.setAttribute("data-gts-sidebar", "1");
        sidebarRight = Math.max(sidebarRight, r.right);
        break;
      }
    }

    const mainCanvas = document.querySelector("bard-sidenav-content, chat-window, main");
    if (mainCanvas && mainCanvas.isConnected && !mainCanvas.closest("#gts-studio-host")) {
      mainCanvas.setAttribute("data-gts-main-canvas", "1");
    }

    const availW = Math.max(400, window.innerWidth - sidebarRight);
    const aiNodes = document.querySelectorAll("model-response, message-content");
    for (const node of aiNodes) {
      if (!node || !node.isConnected || node.closest("#gts-studio-host")) continue;
      if (node.closest('[data-gts-ai-card="1"]')) continue;
      let target = node;
      if (node.tagName.toLowerCase() === "model-response") {
        target =
          node.querySelector("message-content") ||
          node.querySelector(".markdown-main-panel") ||
          node.querySelector(".markdown") ||
          node.querySelector(".response-container-content") ||
          node;
      }
      if (!target || target.closest('[data-gts-ai-card="1"]')) continue;
      const textLen = (target.textContent || "").trim().length;
      if (textLen === 0) continue;
      const tr = target.getBoundingClientRect();
      if (tr.width > availW * 0.94 && target.querySelector("message-content, .markdown-main-panel, .markdown")) {
        const inner = target.querySelector("message-content, .markdown-main-panel, .markdown");
        if (inner) target = inner;
      }
      target.setAttribute("data-gts-ai-card", "1");
    }

    const userQueries = document.querySelectorAll("user-query");
    for (const uq of userQueries) {
      if (!uq || !uq.isConnected || uq.closest("#gts-studio-host")) continue;
      const target =
        uq.querySelector(".user-query-bubble-with-background") ||
        uq.querySelector("user-query-content .query-text") ||
        uq.querySelector(".query-text") ||
        uq.querySelector(".query-content");
      if (!target) continue;
      uq.querySelectorAll('[data-gts-user-bubble="1"]').forEach((prev) => {
        if (prev !== target) prev.removeAttribute("data-gts-user-bubble");
      });
      target.setAttribute("data-gts-user-bubble", "1");
    }
    const standaloneBubbles = document.querySelectorAll(".user-query-bubble-with-background");
    for (const node of standaloneBubbles) {
      if (!node || !node.isConnected || node.closest("#gts-studio-host")) continue;
      if (node.closest('[data-gts-user-bubble="1"]')) continue;
      node.setAttribute("data-gts-user-bubble", "1");
    }

    const mainRoot = mainCanvas || document;
    const scrollEl = findChatScrollContainer(mainRoot);
    if (activeScrollEl && activeScrollEl !== scrollEl) {
      try {
        activeScrollEl.removeAttribute("data-gts-scroll");
        activeScrollEl.removeAttribute("data-gts-scroll-fade");
        if (activeScrollEl.firstElementChild) activeScrollEl.firstElementChild.removeAttribute("data-gts-scroll-inner");
      } catch {}
    }
    activeScrollEl = scrollEl;
    if (scrollEl) {
      scrollEl.setAttribute("data-gts-scroll", "1");
      syncScrollFadeBounds();
      clearTimeout(fadeSettleTimer);
      fadeSettleTimer = setTimeout(syncScrollFadeBounds, 450);
    }
  }

  function scheduleLayoutScan(delay = 180) {
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      scanTimer = 0;
      tagGeminiLayout();
    }, delay);
  }

  function triggerTypingPulse(target) {
    if (!auraEnabledLive || currentConfig.enabled === false || !target || target.nodeType !== 1) return;
    const composer = target.closest('[data-gts-composer="1"]');
    if (!composer) {
      scheduleLayoutScan(30);
      return;
    }
    const entry = auraEntries.get(composer);
    if (!entry || entry.state === "working") return;
    const now = performance.now();
    if (now - entry.lastPulseAt >= 100 || !entry.typingTimer) {
      entry.lastPulseAt = now;
      entry.aura.setAttribute("data-typing", "1");
    }
    if (entry.typingTimer) clearTimeout(entry.typingTimer);
    entry.typingTimer = setTimeout(() => {
      entry.typingTimer = 0;
      entry.aura.removeAttribute("data-typing");
    }, 180);
  }

  function notifyListeners(event, detail) {
    for (const fn of studioListeners) {
      try { fn(event, detail); } catch {}
    }
  }

  function setupDomHooks() {
    syncGeminiColorMode();
    syncAuraVisibility();

    if (document.body && !themeModeObserver) {
      themeModeObserver = new MutationObserver(() => syncGeminiColorMode());
      themeModeObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }

    if (document.body && !layoutObserver) {
      layoutObserver = new MutationObserver((muts) => {
        if (currentConfig.enabled === false) return;
        for (const m of muts) {
          if (m.target && m.target.id === "gts-studio-host") continue;
          if (m.addedNodes && m.addedNodes.length > 0) {
            scheduleLayoutScan(200);
            break;
          }
        }
      });
      layoutObserver.observe(document.body, { childList: true, subtree: true });
    }

    document.addEventListener("input", (e) => {
      const t = e && e.target;
      if (t && t.nodeType === 1 && t.closest(EDITABLE_SEL)) {
        triggerTypingPulse(t);
        scheduleFadeBoundsSync();
      }
    }, true);

    document.addEventListener("keydown", (e) => {
      if (!e || e.ctrlKey || e.metaKey || e.altKey || IGNORED_KEYS.has(e.key)) return;
      const t = e.target;
      if (t && t.nodeType === 1 && t.closest(EDITABLE_SEL)) {
        triggerTypingPulse(t);
      }
    }, true);

    document.addEventListener("click", () => {
      if (currentConfig.enabled === false) return;
      scheduleLayoutScan(240);
    }, { capture: true, passive: true });

    document.addEventListener("visibilitychange", syncAuraVisibility);
    document.addEventListener("pointerdown", () => {
      if (auraWindowBlurred) {
        auraWindowBlurred = false;
        syncAuraVisibility();
      }
    }, { capture: true, passive: true });
    window.addEventListener("focus", () => {
      auraWindowBlurred = false;
      syncAuraVisibility();
    });
    window.addEventListener("blur", () => {
      auraWindowBlurred = true;
      syncAuraVisibility();
    });
    window.addEventListener("resize", () => {
      if (currentConfig.enabled === false) return;
      scheduleFadeBoundsSync();
      scheduleLayoutScan(160);
    }, { passive: true });

    if (window.matchMedia) {
      try {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncGeminiColorMode);
      } catch {}
    }

    tagGeminiLayout();
    pollTimer = setInterval(() => {
      if (document.hidden || currentConfig.enabled === false) return;
      let missing = auraEntries.size === 0;
      if (!missing) {
        for (const c of auraEntries.keys()) {
          if (!c.isConnected) {
            missing = true;
            break;
          }
        }
      }
      if (missing) tagGeminiLayout();
      else {
        scheduleAuraStateSync();
        scheduleFadeBoundsSync();
      }
    }, 2400);
  }

  async function hydrateFromStorage() {
    try {
      const { config, activeWpData } = await S.loadConfig();
      const wpUrl = await S.resolveWallpaperUrl(config.wallpaper, activeWpData);
      applyConfigToDom(config, wpUrl);
    } catch {}
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (performance.now() - lastLocalSaveAt < 500) return;
    if (changes[S.KEY_CONFIG] || changes[S.KEY_ACTIVE_WP]) {
      void hydrateFromStorage();
    }
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== "object") return false;
    if (msg.type === "gts-ping") {
      sendResponse({ ok: true, enabled: currentConfig.enabled !== false });
      return false;
    }
    if (msg.type === "gts-toggle-studio") {
      if (window.__gtsStudio && typeof window.__gtsStudio.toggle === "function") {
        window.__gtsStudio.toggle();
      }
      sendResponse({ ok: true });
      return false;
    }
    return false;
  });

  window.__gtsEngine = {
    getState: () => ({ config: P.clone(currentConfig), wpUrl: currentWpUrl, isLight: detectGeminiLightMode() }),
    preview: (cfg, wpUrl) => applyConfigToDom(cfg, wpUrl),
    save: async (cfg, activeWpData) => {
      lastLocalSaveAt = performance.now();
      const saved = await S.saveConfig(cfg, activeWpData);
      lastLocalSaveAt = performance.now();
      const wpUrl = await S.resolveWallpaperUrl(saved.wallpaper, typeof activeWpData === "string" ? activeWpData : "");
      applyConfigToDom(saved, wpUrl);
      return { config: saved, wpUrl };
    },
    subscribe: (fn) => {
      studioListeners.add(fn);
      return () => studioListeners.delete(fn);
    },
  };

  void hydrateFromStorage();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupDomHooks, { once: true });
  } else {
    setupDomHooks();
  }
})();
