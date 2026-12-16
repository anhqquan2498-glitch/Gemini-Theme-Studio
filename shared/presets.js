(() => {
  "use strict";

  const BUILTIN_WALLPAPERS = [
    { id: "builtin:kanagawa-wave", name: "Kanagawa Wave", path: "wallpapers/kanagawa-wave.webp" },
    { id: "builtin:kanagawa-dragon", name: "Kanagawa Dragon", path: "wallpapers/kanagawa-dragon.webp" },
    { id: "builtin:midnight-aqua", name: "Midnight Aqua", path: "wallpapers/midnight-aqua.webp" },
    { id: "builtin:sakura-dusk", name: "Sakura Dusk", path: "wallpapers/sakura-dusk.webp" },
    { id: "builtin:nordic-frost", name: "Nordic Frost", path: "wallpapers/nordic-frost.webp" },
    { id: "builtin:windows-11-dark", name: "Windows 11 Dark", path: "wallpapers/windows-11-dark.webp" },
    { id: "builtin:windows-11-core", name: "Windows 11 Core", path: "wallpapers/windows-11-core.webp" },
    { id: "builtin:windows-11-everyday", name: "Windows 11 Everyday", path: "wallpapers/windows-11-everyday.webp" },
    { id: "builtin:macos-monterey", name: "macOS Monterey", path: "wallpapers/macos-monterey.webp" },
    { id: "builtin:north-star-sand", name: "North Star Sand", path: "wallpapers/north-star-sand.webp" },
    { id: "builtin:tokyo-night-4k", name: "Tokyo Night 4K", path: "wallpapers/tokyo-night-4k.webp" },
    { id: "builtin:wlop-piano", name: "WLOP Piano", path: "wallpapers/wlop-piano.webp" },
    { id: "builtin:abstract-4k", name: "Abstract 4K", path: "wallpapers/abstract-4k.webp" },
    { id: "builtin:wallhaven-zen", name: "Wallhaven Zen", path: "wallpapers/wallhaven-zen.webp" },
    { id: "builtin:kanagawa-classic", name: "Kanagawa Classic", path: "wallpapers/kanagawa-classic.webp" },
  ];

  const SURFACE_QUICK_PRESETS = [
    {
      id: "crisp",
      name: "Sắc nét (Mặc định)",
      surfaces: {
        sidebarOpacity: 64,
        panelOpacity: 0,
        chatOpacity: 68,
        userBubbleOpacity: 62,
        composerOpacity: 74,
        codeOpacity: 78,
        overlayOpacity: 96,
        glassBlur: 0,
        glassSaturate: 130,
      },
    },
    {
      id: "frosted",
      name: "Kính mờ (Frosted)",
      surfaces: {
        sidebarOpacity: 44,
        panelOpacity: 24,
        chatOpacity: 50,
        userBubbleOpacity: 48,
        composerOpacity: 64,
        codeOpacity: 62,
        overlayOpacity: 88,
        glassBlur: 12,
        glassSaturate: 150,
      },
    },
    {
      id: "translucent",
      name: "Siêu trong suốt",
      surfaces: {
        sidebarOpacity: 30,
        panelOpacity: 0,
        chatOpacity: 38,
        userBubbleOpacity: 40,
        composerOpacity: 56,
        codeOpacity: 54,
        overlayOpacity: 84,
        glassBlur: 6,
        glassSaturate: 135,
      },
    },
    {
      id: "solid",
      name: "Đậm dễ đọc",
      surfaces: {
        sidebarOpacity: 86,
        panelOpacity: 54,
        chatOpacity: 88,
        userBubbleOpacity: 82,
        composerOpacity: 86,
        codeOpacity: 90,
        overlayOpacity: 98,
        glassBlur: 0,
        glassSaturate: 110,
      },
    },
  ];

  const PRESETS = {
    "kanagawa-wave": {
      label: "Kanagawa Wave",
      wallpaper: "builtin:kanagawa-wave",
      dark: {
        primary: "#E6C384",
        accentBlue: "#7E9CD8",
        accentAqua: "#7AA89F",
        text: "#EAE6D3",
        textMuted: "#CFC8A3",
        surfaceBase: "#131720",
        sidebarBase: "#0F131B",
        overlayBase: "#151A25",
        scrimBase: "#0B0F17",
        selection: "#2D4F67",
      },
      light: {
        primary: "#43436C",
        text: "#3E3E4C",
        textMuted: "#625F53",
        surfaceBase: "#F7F3D6",
        sidebarBase: "#EBE5C2",
        overlayBase: "#F2ECBC",
        scrimBase: "#F2ECBC",
      },
      composer: {
        rimStart: "#7AA89F",
        rimMid: "#EAE6D3",
        rimEnd: "#E6C384",
        innerStart: "#121924",
        innerMid: "#0D121B",
        innerEnd: "#1A1C24",
        userBubbleStart: "#1C344A",
        userBubbleEnd: "#16283A",
        userBubbleBorder: "#7AA89F",
      },
    },
    "midnight-aqua": {
      label: "Midnight Aqua",
      wallpaper: "builtin:midnight-aqua",
      dark: {
        primary: "#73DACA",
        accentBlue: "#7AA2F7",
        accentAqua: "#7DCFFF",
        text: "#E1EEF4",
        textMuted: "#B7CBD9",
        surfaceBase: "#0F1926",
        sidebarBase: "#0B121C",
        overlayBase: "#101B29",
        scrimBase: "#091019",
        selection: "#1E425E",
      },
      light: {
        primary: "#1D5E7A",
        text: "#183042",
        textMuted: "#4B687D",
        surfaceBase: "#F2F8FB",
        sidebarBase: "#E3EFF5",
        overlayBase: "#EBF4F9",
        scrimBase: "#E3EFF5",
      },
      composer: {
        rimStart: "#7DCFFF",
        rimMid: "#E1EEF4",
        rimEnd: "#73DACA",
        innerStart: "#102133",
        innerMid: "#0D1724",
        innerEnd: "#132934",
        userBubbleStart: "#16354C",
        userBubbleEnd: "#11283B",
        userBubbleBorder: "#73DACA",
      },
    },
    "sakura-dusk": {
      label: "Sakura Dusk",
      wallpaper: "builtin:sakura-dusk",
      dark: {
        primary: "#E6A9BD",
        accentBlue: "#A3B8EF",
        accentAqua: "#9CD5C9",
        text: "#F5ECEF",
        textMuted: "#CEBCC4",
        surfaceBase: "#1E1626",
        sidebarBase: "#16101D",
        overlayBase: "#22192B",
        scrimBase: "#110C17",
        selection: "#442B4F",
      },
      light: {
        primary: "#7D486D",
        text: "#3E3442",
        textMuted: "#6F5F6D",
        surfaceBase: "#FCF5F8",
        sidebarBase: "#F4E7EC",
        overlayBase: "#FAF0F4",
        scrimBase: "#F4E7EC",
      },
      composer: {
        rimStart: "#E6A9BD",
        rimMid: "#FCEBF1",
        rimEnd: "#A3B8EF",
        innerStart: "#2A1A32",
        innerMid: "#1B1224",
        innerEnd: "#251A36",
        userBubbleStart: "#3C213E",
        userBubbleEnd: "#2C1830",
        userBubbleBorder: "#E6A9BD",
      },
    },
    "tokyo-night": {
      label: "Tokyo Night",
      wallpaper: "builtin:tokyo-night-4k",
      dark: {
        primary: "#7AA2F7",
        accentBlue: "#7DCFFF",
        accentAqua: "#BB9AF7",
        text: "#C0CAF5",
        textMuted: "#A9B1D6",
        surfaceBase: "#1A1B26",
        sidebarBase: "#13141C",
        overlayBase: "#1D1F2C",
        scrimBase: "#101118",
        selection: "#283457",
      },
      light: {
        primary: "#34548A",
        text: "#343B58",
        textMuted: "#565A6E",
        surfaceBase: "#EDEFF5",
        sidebarBase: "#DFE1E8",
        overlayBase: "#E6E7ED",
        scrimBase: "#E6E7ED",
      },
      composer: {
        rimStart: "#7AA2F7",
        rimMid: "#C0CAF5",
        rimEnd: "#BB9AF7",
        innerStart: "#1B2136",
        innerMid: "#161824",
        innerEnd: "#241E38",
        userBubbleStart: "#232B45",
        userBubbleEnd: "#191E30",
        userBubbleBorder: "#7AA2F7",
      },
    },
    "nordic-frost": {
      label: "Nordic Frost",
      wallpaper: "builtin:nordic-frost",
      dark: {
        primary: "#88C0D0",
        accentBlue: "#81A1C1",
        accentAqua: "#8FBCBB",
        text: "#ECEFF4",
        textMuted: "#D8DEE9",
        surfaceBase: "#282E3A",
        sidebarBase: "#20252F",
        overlayBase: "#2B313E",
        scrimBase: "#1C2029",
        selection: "#3B4252",
      },
      light: {
        primary: "#5E81AC",
        text: "#2E3440",
        textMuted: "#4C566A",
        surfaceBase: "#F4F6F9",
        sidebarBase: "#EAEFF5",
        overlayBase: "#ECEFF4",
        scrimBase: "#ECEFF4",
      },
      composer: {
        rimStart: "#88C0D0",
        rimMid: "#ECEFF4",
        rimEnd: "#81A1C1",
        innerStart: "#27303F",
        innerMid: "#202633",
        innerEnd: "#2B3646",
        userBubbleStart: "#2E3B4E",
        userBubbleEnd: "#242D3B",
        userBubbleBorder: "#88C0D0",
      },
    },
    "kanagawa-dragon": {
      label: "Kanagawa Dragon",
      wallpaper: "builtin:kanagawa-dragon",
      dark: {
        primary: "#C4B28A",
        accentBlue: "#8BA4B0",
        accentAqua: "#8EA4A2",
        text: "#C5C9C5",
        textMuted: "#A6A69C",
        surfaceBase: "#181616",
        sidebarBase: "#121111",
        overlayBase: "#1D1C19",
        scrimBase: "#0D0C0C",
        selection: "#2D4F67",
      },
      light: {
        primary: "#5A524C",
        text: "#3B3734",
        textMuted: "#6B6560",
        surfaceBase: "#F5F2EB",
        sidebarBase: "#E8E3D9",
        overlayBase: "#EFECE4",
        scrimBase: "#E8E3D9",
      },
      composer: {
        rimStart: "#8EA4A2",
        rimMid: "#C5C9C5",
        rimEnd: "#C4B28A",
        innerStart: "#1F1D1B",
        innerMid: "#151412",
        innerEnd: "#241F1B",
        userBubbleStart: "#2B2926",
        userBubbleEnd: "#1E1D1B",
        userBubbleBorder: "#C4B28A",
      },
    },
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function normalizeHex(val) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(val || "").trim());
    return m ? `#${m[1].toUpperCase()}` : null;
  }

  function hexToRgbStr(hex) {
    const norm = normalizeHex(hex);
    if (!norm) return null;
    const n = parseInt(norm.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    h = ((Number(h) % 360) + 360) % 360;
    s = clamp(s, 0, 100, 50) / 100;
    l = clamp(l, 0, 100, 50) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (v) => clamp(Math.round((v + m) * 255), 0, 255, 0).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  function hueDistance(a, b) {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }

  function createDefaultConfig(presetId = "kanagawa-wave") {
    const p = PRESETS[presetId] || PRESETS["kanagawa-wave"];
    return {
      enabled: true,
      preset: presetId in PRESETS ? presetId : "kanagawa-wave",
      wallpaper: p.wallpaper,
      wallpaperFit: "cover",
      wallpaperPosition: "center center",
      wallpaperEffects: {
        blur: 0,
        brightness: 100,
        contrast: 100,
        saturate: 100,
        opacity: 100,
        scale: 100,
        scrimOpacity: 44,
        scrimStyle: "vignette",
      },
      surfaces: {
        sidebarOpacity: 64,
        panelOpacity: 0,
        chatOpacity: 68,
        userBubbleOpacity: 62,
        composerOpacity: 74,
        codeOpacity: 78,
        overlayOpacity: 96,
        glassBlur: 0,
        glassSaturate: 130,
        panelRadius: 14,
        cardRadius: 14,
        composerRadius: 24,
        bubbleRadius: 16,
        chatMaxWidth: 0,
      },
      composer: {
        ...clone(p.composer),
        auraEnabled: true,
        auraSpeed: 1,
        auraIdleOpacity: 62,
        auraWorkOpacity: 100,
      },
      dark: clone(p.dark),
      light: clone(p.light),
      studio: {
        showTriggerPill: true,
        autoPalette: true,
        autoGlass: true,
      },
      customCss: "",
    };
  }

  function mergeConfig(raw) {
    const base = createDefaultConfig((raw && raw.preset && PRESETS[raw.preset]) ? raw.preset : "kanagawa-wave");
    if (!raw || typeof raw !== "object") return base;
    const out = clone(base);
    if (typeof raw.enabled === "boolean") out.enabled = raw.enabled;
    if (typeof raw.preset === "string" && raw.preset) out.preset = raw.preset;
    if (typeof raw.wallpaper === "string") out.wallpaper = raw.wallpaper;
    if (typeof raw.wallpaperFit === "string") out.wallpaperFit = raw.wallpaperFit;
    if (typeof raw.wallpaperPosition === "string") out.wallpaperPosition = raw.wallpaperPosition;
    if (typeof raw.customCss === "string") out.customCss = raw.customCss;
    for (const key of ["wallpaperEffects", "surfaces", "composer", "dark", "light", "studio"]) {
      if (raw[key] && typeof raw[key] === "object" && !Array.isArray(raw[key])) {
        out[key] = { ...out[key], ...raw[key] };
      }
    }
    return out;
  }

  function applyPresetColors(cfg, presetId, includeWallpaper = false) {
    const p = PRESETS[presetId];
    if (!p) return mergeConfig(cfg);
    const next = mergeConfig(cfg);
    next.preset = presetId;
    next.dark = clone(p.dark);
    next.light = clone(p.light);
    next.composer = { ...next.composer, ...clone(p.composer) };
    if (includeWallpaper) next.wallpaper = p.wallpaper;
    return next;
  }

  function buildScrimImage(rgbVar, isLight, style) {
    const s = String(style || "vignette").trim().toLowerCase();
    if (s === "none") return "none";
    if (s === "solid") {
      return `linear-gradient(180deg, rgba(${rgbVar}, 1) 0%, rgba(${rgbVar}, 1) 100%)`;
    }
    if (s === "gradient") {
      return isLight
        ? `linear-gradient(180deg, rgba(${rgbVar}, 0.42) 0%, rgba(${rgbVar}, 0.68) 55%, rgba(${rgbVar}, 0.90) 100%)`
        : `linear-gradient(180deg, rgba(${rgbVar}, 0.34) 0%, rgba(${rgbVar}, 0.62) 55%, rgba(${rgbVar}, 0.88) 100%)`;
    }
    if (s === "directional") {
      return isLight
        ? `radial-gradient(52% 48% at 86% 18%, rgba(${rgbVar}, 0.36) 0%, rgba(${rgbVar}, 0.78) 100%), linear-gradient(180deg, rgba(${rgbVar}, 0.58) 0%, rgba(${rgbVar}, 0.76) 100%)`
        : `radial-gradient(48% 46% at 86% 18%, rgba(${rgbVar}, 0.18) 0%, rgba(${rgbVar}, 0.72) 100%), linear-gradient(108deg, rgba(${rgbVar}, 0.72) 0%, rgba(${rgbVar}, 0.52) 56%, rgba(${rgbVar}, 0.28) 100%)`;
    }
    return isLight
      ? `radial-gradient(65% 65% at 50% 48%, rgba(${rgbVar}, 0.25) 0%, rgba(${rgbVar}, 0.84) 100%)`
      : `radial-gradient(65% 65% at 50% 48%, rgba(${rgbVar}, 0.18) 0%, rgba(${rgbVar}, 0.82) 100%)`;
  }

  async function decodeImageSource(imgUrl) {
    if (typeof fetch === "function" && typeof createImageBitmap === "function") {
      try {
        const resp = await fetch(imgUrl);
        if (resp.ok) {
          const blob = await resp.blob();
          const bmp = await createImageBitmap(blob);
          return { src: bmp, close: () => { try { bmp.close(); } catch {} } };
        }
      } catch {}
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve({ src: img, close: () => {} });
      img.onerror = () => resolve(null);
      img.src = imgUrl;
    });
  }

  async function extractWallpaperPalette(imgUrl) {
    if (!imgUrl || typeof imgUrl !== "string") return null;
    const decoded = await decodeImageSource(imgUrl);
    if (!decoded || !decoded.src) return null;
    try {
      const w = 96;
      const h = 54;
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(decoded.src, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const buckets = new Float64Array(36);
      const vibrantBuckets = new Float64Array(36);
      let lumaSum = 0;
      let satSum = 0;
      let count = 0;
      let centerLumaSum = 0;
      let centerCount = 0;
      let brightCount = 0;
      const xMin = Math.floor(w * 0.18);
      const xMax = Math.ceil(w * 0.82);
      const yMin = Math.floor(h * 0.12);
      const yMax = Math.ceil(h * 0.88);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const px = (i >> 2) % w;
        const py = Math.floor((i >> 2) / w);
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const [hue, sat, lig] = rgbToHsl(r, g, b);
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        lumaSum += luma;
        satSum += sat;
        count++;
        if (luma >= 0.64) brightCount++;
        if (px >= xMin && px <= xMax && py >= yMin && py <= yMax) {
          centerLumaSum += luma;
          centerCount++;
        }
        const bi = Math.floor((((hue % 360) + 360) % 360) / 10) % 36;
        buckets[bi] += 0.25 + (sat / 100) * 1.4;
        if (sat >= 22 && lig >= 22 && lig <= 84) {
          const midBoost = 1 - Math.abs(lig - 56) / 60;
          vibrantBuckets[bi] += (sat / 100) * (sat / 100) * Math.max(0.2, midBoost);
        }
      }
      if (!count) return null;
      let domIdx = 0;
      for (let i = 1; i < 36; i++) if (buckets[i] > buckets[domIdx]) domIdx = i;
      let priIdx = 0;
      for (let i = 1; i < 36; i++) if (vibrantBuckets[i] > vibrantBuckets[priIdx]) priIdx = i;
      const domHue = domIdx * 10 + 5;
      const priHue = vibrantBuckets[priIdx] > 0.5 ? (priIdx * 10 + 5) : domHue;
      let secIdx = -1;
      let secScore = -1;
      for (let i = 0; i < 36; i++) {
        const candHue = i * 10 + 5;
        if (hueDistance(candHue, priHue) >= 40 && vibrantBuckets[i] > secScore) {
          secScore = vibrantBuckets[i];
          secIdx = i;
        }
      }
      const secHue = (secIdx >= 0 && secScore > 0.3) ? (secIdx * 10 + 5) : ((priHue + 150) % 360);
      const avgLuma = lumaSum / count;
      const centerLuma = centerCount > 0 ? (centerLumaSum / centerCount) : avgLuma;
      const brightRatio = brightCount / count;
      const effectiveLuma = Math.max(avgLuma, centerLuma * 0.85 + avgLuma * 0.15);
      const lightnessScore = clamp((effectiveLuma - 0.36) / 0.44 + Math.max(0, brightRatio - 0.24) * 0.36, 0, 1, 0);
      return {
        avgLuma,
        centerLuma,
        brightRatio,
        effectiveLuma,
        lightnessScore,
        avgSat: satSum / count,
        domHue,
        priHue,
        secHue,
      };
    } catch {
      return null;
    } finally {
      decoded.close();
    }
  }

  function buildHarmonizedPalettes(palInfo) {
    const domHue = palInfo ? palInfo.domHue : 210;
    const priHue = palInfo ? palInfo.priHue : 195;
    const secHue = palInfo ? palInfo.secHue : ((priHue + 145) % 360);
    const avgSat = palInfo ? clamp(palInfo.avgSat, 0, 100, 32) : 32;
    const ls = palInfo ? clamp(palInfo.lightnessScore, 0, 1, 0) : 0;
    const isMono = avgSat < 12;

    const baseSat = isMono ? clamp(Math.round(avgSat * 0.9), 4, 12, 8) : clamp(Math.round(16 + avgSat * 0.34), 18, 34, 26);
    const priSat = isMono ? 24 : clamp(Math.round(52 + avgSat * 0.45), 54, 82, 70);
    const secSat = isMono ? 20 : clamp(Math.round(46 + avgSat * 0.4), 48, 76, 64);
    const deepShift = ls > 0.35 ? (ls - 0.35) * 2.6 : 0;

    const scrimBase = hslToHex(domHue, Math.max(4, baseSat - 2), Math.max(4.5, 6 - deepShift * 0.6));
    const sidebarBase = hslToHex(domHue, baseSat, Math.max(6.5, 8.5 - deepShift * 0.7));
    const overlayBase = hslToHex(domHue, baseSat, Math.max(9, 11.5 - deepShift * 0.8));
    const surfaceBase = hslToHex(domHue, Math.max(4, baseSat - 1), Math.max(10.5, 13 - deepShift));
    const selection = hslToHex(priHue, isMono ? 18 : clamp(baseSat + 14, 24, 48, 36), 24);
    const primary = hslToHex(priHue, priSat, 72);
    const accentBlue = hslToHex(secHue, secSat, 70);
    const accentAqua = hslToHex((priHue + 28) % 360, Math.max(18, priSat - 8), 72);
    const text = hslToHex(domHue, isMono ? 6 : 22, 93);
    const textMuted = hslToHex(domHue, isMono ? 6 : 16, 75);

    const lightBaseSat = isMono ? 6 : clamp(Math.round(14 + avgSat * 0.24), 14, 28, 20);
    const lightPrimary = hslToHex(priHue, isMono ? 26 : clamp(Math.round(48 + avgSat * 0.35), 48, 72, 58), 38);
    const lightText = hslToHex(domHue, isMono ? 8 : 22, 20);
    const lightMuted = hslToHex(domHue, isMono ? 8 : 16, 39);

    return {
      dark: {
        primary,
        accentBlue,
        accentAqua,
        text,
        textMuted,
        surfaceBase,
        sidebarBase,
        overlayBase,
        scrimBase,
        selection,
      },
      light: {
        primary: lightPrimary,
        text: lightText,
        textMuted: lightMuted,
        surfaceBase: hslToHex(domHue, Math.max(4, lightBaseSat - 4), 96),
        sidebarBase: hslToHex(domHue, lightBaseSat, 92),
        overlayBase: hslToHex(domHue, Math.max(4, lightBaseSat - 2), 95),
        scrimBase: hslToHex(domHue, lightBaseSat, 92),
      },
      composer: {
        rimStart: primary,
        rimMid: hslToHex(priHue, isMono ? 10 : 32, 92),
        rimEnd: accentBlue,
        innerStart: hslToHex(priHue, isMono ? 12 : clamp(baseSat + 8, 22, 42, 30), 16),
        innerMid: hslToHex(domHue, baseSat, 11),
        innerEnd: hslToHex(secHue, isMono ? 12 : clamp(baseSat + 8, 22, 42, 30), 16),
        userBubbleStart: hslToHex(priHue, isMono ? 14 : clamp(baseSat + 10, 24, 44, 32), 19),
        userBubbleEnd: hslToHex(domHue, isMono ? 10 : clamp(baseSat + 6, 20, 40, 28), 15),
        userBubbleBorder: primary,
      },
    };
  }

  function buildAdaptiveGlassTuning(palInfo, currentEffects, currentSurfaces) {
    const ls = palInfo ? clamp(palInfo.lightnessScore, 0, 1, 0) : 0;
    const avgSat = palInfo ? clamp(palInfo.avgSat, 0, 100, 32) : 32;
    const isBright = ls >= 0.30;
    const brightFactor = isBright ? clamp((ls - 0.25) / 0.75, 0, 1, 0) : 0;
    const lerpEven = (a, b, f) => Math.round((a + (b - a) * f) / 2) * 2;
    const lerpInt = (a, b, f) => Math.round(a + (b - a) * f);
    const glareSatDrop = (isBright && avgSat > 46) ? Math.round(Math.min(18, (avgSat - 44) * 0.30 * brightFactor)) : 0;
    const curStyle = String((currentEffects && currentEffects.scrimStyle) || "vignette").trim().toLowerCase();
    const scrimStyle = (curStyle === "none" && ls >= 0.22) ? "vignette" : curStyle;
    const targetBlur = ls >= 0.48
      ? clamp(lerpInt(4, 8, (ls - 0.48) / 0.52), 4, 8, 6)
      : 0;
    return {
      isBright,
      lightnessScore: ls,
      wallpaperEffects: {
        blur: 0,
        scrimOpacity: isBright
          ? clamp(lerpEven(48, 76, brightFactor), 42, 82, 58)
          : clamp(lerpEven(34, 44, ls / 0.30), 30, 48, 40),
        brightness: isBright ? clamp(lerpInt(94, 76, brightFactor), 70, 96, 86) : 100,
        contrast: 100,
        saturate: isBright ? clamp(100 - glareSatDrop, 82, 100, 96) : 100,
        scrimStyle,
      },
      surfaces: {
        sidebarOpacity: isBright ? clamp(lerpEven(66, 84, brightFactor), 58, 88, 72) : 64,
        panelOpacity: 0,
        chatOpacity: isBright ? clamp(lerpEven(72, 88, brightFactor), 64, 92, 78) : 68,
        userBubbleOpacity: isBright ? clamp(lerpEven(64, 82, brightFactor), 56, 86, 70) : 62,
        composerOpacity: isBright ? clamp(lerpEven(76, 90, brightFactor), 68, 92, 82) : 74,
        codeOpacity: isBright ? clamp(lerpEven(78, 90, brightFactor), 72, 92, 82) : 78,
        glassBlur: targetBlur,
        glassSaturate: isBright ? clamp(Math.round((125 - brightFactor * 15) / 5) * 5, 105, 130, 120) : 130,
      },
    };
  }

  async function optimizeImageFile(file) {
    const origName = String((file && file.name) || "wallpaper.png");
    const origType = String((file && file.type) || "").toLowerCase();
    const origBytes = Number(file && file.size) || 0;
    const toDataUrl = (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Read image failed"));
      reader.readAsDataURL(blob);
    });
    if (origType === "image/svg+xml" || origType === "image/gif" || /\.(svg|gif)$/i.test(origName)) {
      const dataUrl = await toDataUrl(file);
      return { dataUrl, thumbUrl: dataUrl, name: origName, origBytes, newBytes: origBytes, compressed: false };
    }
    let bmp = null;
    try {
      bmp = await createImageBitmap(file);
      const longest = Math.max(bmp.width || 0, bmp.height || 0);
      if (!longest) throw new Error("Invalid image dimensions");
      const scale = Math.min(1, 2560 / longest);
      const w = Math.max(1, Math.round(bmp.width * scale));
      const h = Math.max(1, Math.round(bmp.height * scale));

      const mainCv = document.createElement("canvas");
      mainCv.width = w;
      mainCv.height = h;
      const mainCtx = mainCv.getContext("2d");
      mainCtx.drawImage(bmp, 0, 0, w, h);
      const outBlob = await new Promise((resolve) => mainCv.toBlob(resolve, "image/webp", 0.86));

      const tScale = Math.min(1, 320 / longest);
      const tw = Math.max(1, Math.round(bmp.width * tScale));
      const th = Math.max(1, Math.round(bmp.height * tScale));
      const thumbCv = document.createElement("canvas");
      thumbCv.width = tw;
      thumbCv.height = th;
      const thumbCtx = thumbCv.getContext("2d");
      thumbCtx.drawImage(bmp, 0, 0, tw, th);
      const thumbBlob = await new Promise((resolve) => thumbCv.toBlob(resolve, "image/webp", 0.75));
      const thumbUrl = thumbBlob ? await toDataUrl(thumbBlob) : "";

      if (outBlob && outBlob.size > 0 && (scale < 1 || outBlob.size < origBytes * 0.94)) {
        const dataUrl = await toDataUrl(outBlob);
        const base = origName.replace(/\.[^.]+$/, "") || "wallpaper";
        return {
          dataUrl,
          thumbUrl: thumbUrl || dataUrl,
          name: `${base}.webp`,
          origBytes,
          newBytes: outBlob.size,
          compressed: true,
        };
      }
      const dataUrl = await toDataUrl(file);
      return { dataUrl, thumbUrl: thumbUrl || dataUrl, name: origName, origBytes, newBytes: origBytes, compressed: false };
    } catch {
      const dataUrl = await toDataUrl(file);
      return { dataUrl, thumbUrl: dataUrl, name: origName, origBytes, newBytes: origBytes, compressed: false };
    } finally {
      if (bmp && typeof bmp.close === "function") {
        try { bmp.close(); } catch {}
      }
    }
  }

  globalThis.GTSPresets = {
    BUILTIN_WALLPAPERS,
    SURFACE_QUICK_PRESETS,
    PRESETS,
    clone,
    clamp,
    normalizeHex,
    hexToRgbStr,
    createDefaultConfig,
    mergeConfig,
    applyPresetColors,
    buildScrimImage,
    extractWallpaperPalette,
    buildHarmonizedPalettes,
    buildAdaptiveGlassTuning,
    optimizeImageFile,
  };
})();
