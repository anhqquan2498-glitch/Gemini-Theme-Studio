(() => {
  "use strict";

  const P = globalThis.GTSPresets;
  const S = globalThis.GTSStorage;
  if (!P || !S) return;

  const toggleEnabled = document.getElementById("toggle-enabled");
  const toggleAura = document.getElementById("toggle-aura");
  const togglePill = document.getElementById("toggle-pill");
  const presetGrid = document.getElementById("preset-grid");
  const openStudioBtn = document.getElementById("btn-open-studio");
  const tabStatus = document.getElementById("tab-status");
  const extVer = document.getElementById("ext-ver");

  try {
    const manifest = chrome.runtime.getManifest();
    if (extVer && manifest && manifest.version) {
      extVer.textContent = `v${manifest.version}`;
    }
  } catch {}

  let cfg = P.createDefaultConfig();

  function renderPresets() {
    while (presetGrid.firstChild) presetGrid.removeChild(presetGrid.firstChild);
    for (const [id, p] of Object.entries(P.PRESETS)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn" + (cfg.preset === id ? " active" : "");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = p.dark.primary;
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(p.label));
      btn.addEventListener("click", async () => {
        try {
          cfg = P.applyPresetColors(cfg, id, true);
          await S.saveConfig(cfg, "");
          renderPresets();
        } catch {}
      });
      presetGrid.appendChild(btn);
    }
  }

  function syncControls() {
    toggleEnabled.checked = cfg.enabled !== false;
    toggleAura.checked = cfg.composer.auraEnabled !== false;
    togglePill.checked = cfg.studio.showTriggerPill !== false;
    renderPresets();
  }

  async function findActiveGeminiTab() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true, url: "https://gemini.google.com/*" });
      return tabs && tabs.length ? tabs[0] : null;
    } catch {
      return null;
    }
  }

  async function init() {
    try {
      const loaded = await S.loadConfig();
      cfg = loaded.config;
      syncControls();

      const gemTab = await findActiveGeminiTab();
      if (gemTab) {
        tabStatus.textContent = "Đang kết nối với tab Gemini";
        openStudioBtn.textContent = "🎨 Mở Theme Studio trên Gemini";
      } else {
        tabStatus.textContent = "Chưa mở tab gemini.google.com";
        openStudioBtn.textContent = "🌐 Mở Gemini (gemini.google.com)";
      }
    } catch {}
  }

  toggleEnabled.addEventListener("change", async () => {
    try {
      cfg.enabled = Boolean(toggleEnabled.checked);
      await S.saveConfig(cfg);
    } catch {}
  });

  toggleAura.addEventListener("change", async () => {
    try {
      cfg.composer.auraEnabled = Boolean(toggleAura.checked);
      await S.saveConfig(cfg);
    } catch {}
  });

  togglePill.addEventListener("change", async () => {
    try {
      cfg.studio.showTriggerPill = Boolean(togglePill.checked);
      await S.saveConfig(cfg);
    } catch {}
  });

  openStudioBtn.addEventListener("click", async () => {
    try {
      const gemTab = await findActiveGeminiTab();
      if (gemTab && typeof gemTab.id === "number") {
        await chrome.tabs.sendMessage(gemTab.id, { type: "gts-toggle-studio" });
        window.close();
      } else {
        await chrome.tabs.create({ url: "https://gemini.google.com/" });
        window.close();
      }
    } catch {
      try {
        await chrome.tabs.create({ url: "https://gemini.google.com/" });
        window.close();
      } catch {}
    }
  });

  void init();
})();
