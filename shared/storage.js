(() => {
  "use strict";

  const KEY_CONFIG = "gts_config";
  const KEY_ACTIVE_WP = "gts_active_wp";
  const KEY_LIBRARY = "gts_library";

  function resolveBuiltinUrl(id) {
    const list = (globalThis.GTSPresets && globalThis.GTSPresets.BUILTIN_WALLPAPERS) || [];
    const hit = list.find((item) => item.id === id);
    if (!hit) return "";
    try {
      return chrome.runtime.getURL(hit.path);
    } catch {
      return "";
    }
  }

  async function loadConfig() {
    try {
      const res = await chrome.storage.local.get([KEY_CONFIG, KEY_ACTIVE_WP]);
      const cfg = globalThis.GTSPresets.mergeConfig(res[KEY_CONFIG]);
      const activeWpData = typeof res[KEY_ACTIVE_WP] === "string" ? res[KEY_ACTIVE_WP] : "";
      return { config: cfg, activeWpData };
    } catch {
      return { config: globalThis.GTSPresets.createDefaultConfig(), activeWpData: "" };
    }
  }

  async function saveConfig(cfg, activeWpData) {
    const normalized = globalThis.GTSPresets.mergeConfig(cfg);
    const payload = { [KEY_CONFIG]: normalized };
    if (typeof activeWpData === "string") {
      payload[KEY_ACTIVE_WP] = activeWpData;
    } else if (normalized.wallpaper === "NONE" || String(normalized.wallpaper || "").startsWith("builtin:")) {
      payload[KEY_ACTIVE_WP] = "";
    }
    await chrome.storage.local.set(payload);
    return normalized;
  }

  async function loadLibrary() {
    try {
      const res = await chrome.storage.local.get(KEY_LIBRARY);
      return Array.isArray(res[KEY_LIBRARY]) ? res[KEY_LIBRARY] : [];
    } catch {
      return [];
    }
  }

  async function addLibraryWallpaper(entry) {
    const list = await loadLibrary();
    const id = "custom:" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    const item = {
      id,
      name: String(entry.name || "wallpaper.webp"),
      dataUrl: String(entry.dataUrl || ""),
      thumbUrl: String(entry.thumbUrl || entry.dataUrl || ""),
      bytes: Number(entry.bytes) || 0,
      createdAt: Date.now(),
    };
    const next = [item, ...list].slice(0, 36);
    await chrome.storage.local.set({ [KEY_LIBRARY]: next, [KEY_ACTIVE_WP]: item.dataUrl });
    return { item, library: next };
  }

  async function deleteLibraryWallpaper(id) {
    const list = await loadLibrary();
    const next = list.filter((item) => item.id !== id);
    await chrome.storage.local.set({ [KEY_LIBRARY]: next });
    return next;
  }

  async function resolveWallpaperUrl(wallpaperRef, cachedActiveData = "") {
    if (!wallpaperRef || wallpaperRef === "NONE") return "";
    if (wallpaperRef.startsWith("builtin:")) return resolveBuiltinUrl(wallpaperRef);
    if (wallpaperRef.startsWith("custom:")) {
      if (cachedActiveData && cachedActiveData.startsWith("data:image/")) return cachedActiveData;
      const list = await loadLibrary();
      const found = list.find((item) => item.id === wallpaperRef);
      if (found && found.dataUrl) {
        try {
          await chrome.storage.local.set({ [KEY_ACTIVE_WP]: found.dataUrl });
        } catch {}
        return found.dataUrl;
      }
      return "";
    }
    return "";
  }

  globalThis.GTSStorage = {
    KEY_CONFIG,
    KEY_ACTIVE_WP,
    KEY_LIBRARY,
    resolveBuiltinUrl,
    loadConfig,
    saveConfig,
    loadLibrary,
    addLibraryWallpaper,
    deleteLibraryWallpaper,
    resolveWallpaperUrl,
  };
})();
