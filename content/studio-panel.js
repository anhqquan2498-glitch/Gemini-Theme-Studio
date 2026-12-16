(() => {
  "use strict";

  const P = globalThis.GTSPresets;
  const S = globalThis.GTSStorage;
  if (!P || !S) return;

  const HOST_ID = "gts-studio-host";
  const MAX_FILE_BYTES = 25 * 1024 * 1024;
  const POS_GRID = [
    ["left top", "↖"], ["center top", "↑"], ["right top", "↗"],
    ["left center", "←"], ["center center", "•"], ["right center", "→"],
    ["left bottom", "↙"], ["center bottom", "↓"], ["right bottom", "↘"],
  ];

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null) continue;
        if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "disabled") node.disabled = Boolean(v);
        else if (k === "checked") node.checked = Boolean(v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, String(v));
      }
    }
    if (children !== undefined) {
      const list = Array.isArray(children) ? children : [children];
      for (const c of list) {
        if (c === null || c === undefined || c === false) continue;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  const STUDIO_CSS = `
    :host { all: initial; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; color: #EAE6D3; }
    * { box-sizing: border-box; }
    .pill {
      position: fixed; right: 16px; bottom: 16px; z-index: 2147483642;
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 13px; border-radius: 999px;
      background: rgba(15, 22, 34, 0.88); color: #EAE6D3;
      border: 1px solid rgba(125, 207, 255, 0.36);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
      font-size: 12.5px; font-weight: 600; cursor: pointer;
      transition: transform 140ms ease, border-color 140ms ease, background 140ms ease;
    }
    .pill:hover { transform: translateY(-1px); border-color: rgba(230, 195, 132, 0.72); background: rgba(20, 30, 46, 0.94); }
    .pill.hidden { display: none; }
    .backdrop {
      position: fixed; inset: 0; z-index: 2147483643;
      background: rgba(6, 10, 18, 0.42); display: none;
    }
    .backdrop.open { display: block; }
    .panel {
      position: fixed; top: 18px; right: 18px; bottom: 18px; width: min(440px, calc(100vw - 24px));
      z-index: 2147483644; display: none; flex-direction: column;
      background: rgba(13, 18, 28, 0.95); color: #EAE6D3;
      border: 1px solid rgba(125, 207, 255, 0.28); border-radius: 16px;
      box-shadow: 0 20px 54px rgba(0, 0, 0, 0.62); overflow: hidden;
    }
    .panel.open { display: flex; }
    .panel.peeking { opacity: 0; pointer-events: none; }
    .backdrop.peeking { opacity: 0; pointer-events: none; }
    .peek-exit {
      position: fixed; right: 18px; top: 18px; z-index: 2147483645;
      display: none; padding: 8px 14px; border-radius: 999px;
      background: rgba(15, 22, 34, 0.92); color: #F5F1E3;
      border: 1px solid rgba(230, 195, 132, 0.65);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.48);
      font-size: 12.5px; font-weight: 700; cursor: pointer;
    }
    .peek-exit.open { display: inline-flex; align-items: center; gap: 6px; }
    .ver-badge {
      font-size: 10px; padding: 2px 6px; border-radius: 999px;
      background: rgba(230, 195, 132, 0.14); color: #E6C384;
      border: 1px solid rgba(230, 195, 132, 0.30); font-weight: 700;
    }
    .header {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 12px 14px; border-bottom: 1px solid rgba(126, 156, 216, 0.16);
      background: rgba(18, 25, 38, 0.85);
    }
    .title-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .title { font-size: 14px; font-weight: 700; letter-spacing: 0.01em; color: #F2EFE2; }
    .badge {
      font-size: 10.5px; padding: 2px 7px; border-radius: 999px;
      background: rgba(125, 207, 255, 0.14); color: #9EDBFF;
      border: 1px solid rgba(125, 207, 255, 0.26); white-space: nowrap;
    }
    .hbtns { display: flex; align-items: center; gap: 6px; }
    .icon-btn {
      border: 1px solid rgba(126, 156, 216, 0.24); background: rgba(24, 34, 52, 0.72);
      color: #EAE6D3; border-radius: 8px; padding: 5px 9px; font-size: 12px; cursor: pointer;
    }
    .icon-btn:hover { border-color: rgba(230, 195, 132, 0.55); background: rgba(34, 48, 72, 0.86); }
    .icon-btn.danger:hover { border-color: rgba(247, 118, 142, 0.7); color: #FFB3C1; }
    .tabs {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
      padding: 8px 12px; border-bottom: 1px solid rgba(126, 156, 216, 0.14);
      background: rgba(11, 16, 25, 0.75);
    }
    .tab {
      border: 1px solid transparent; background: transparent; color: #A6B4C8;
      border-radius: 9px; padding: 7px 6px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .tab:hover { color: #EAE6D3; background: rgba(45, 79, 103, 0.28); }
    .tab.active {
      color: #F4F1E5; background: rgba(45, 79, 103, 0.65);
      border-color: rgba(125, 207, 255, 0.35);
    }
    .body {
      flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 12px;
      scrollbar-width: thin;
    }
    .sec {
      background: rgba(20, 28, 42, 0.66); border: 1px solid rgba(126, 156, 216, 0.16);
      border-radius: 12px; padding: 11px; display: flex; flex-direction: column; gap: 9px;
    }
    .sec-title {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 12px; font-weight: 700; color: #E6C384;
    }
    .hint { font-size: 11px; color: #9AA8BC; line-height: 1.4; }
    .row { display: flex; align-items: center; gap: 8px; }
    .col { display: flex; flex-direction: column; gap: 6px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 7px 10px; border-radius: 9px; font-size: 12px; font-weight: 600;
      border: 1px solid rgba(126, 156, 216, 0.24); background: rgba(26, 37, 56, 0.78);
      color: #E5E8F0; cursor: pointer;
    }
    .btn:hover { border-color: rgba(125, 207, 255, 0.55); background: rgba(34, 49, 74, 0.9); }
    .btn.accent { background: rgba(45, 79, 103, 0.78); border-color: rgba(125, 207, 255, 0.48); color: #F5F7FA; }
    .btn.accent:hover { background: rgba(56, 98, 128, 0.9); }
    .btn.active { border-color: #E6C384; background: rgba(230, 195, 132, 0.16); color: #F8E5BE; }
    .btn.danger { border-color: rgba(247, 118, 142, 0.45); color: #FFB3C1; }
    .btn.sm { padding: 5px 8px; font-size: 11.5px; }
    .toggle {
      display: flex; align-items: center; gap: 8px; font-size: 12px; color: #DDE3EE;
      cursor: pointer; user-select: none; line-height: 1.35;
    }
    .toggle input { accent-color: #7DCFFF; width: 15px; height: 15px; cursor: pointer; flex-shrink: 0; }
    .dropzone {
      border: 1.5px dashed rgba(125, 207, 255, 0.42); border-radius: 10px;
      padding: 13px 10px; text-align: center; font-size: 12px; color: #C5D4E8;
      background: rgba(16, 24, 38, 0.65); cursor: pointer;
      transition: border-color 140ms ease, background 140ms ease;
    }
    .dropzone:hover, .dropzone.dragover {
      border-color: #E6C384; background: rgba(45, 79, 103, 0.34); color: #FFF8E6;
    }
    .lib-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; max-height: 260px; overflow-y: auto; }
    .lib-item {
      position: relative; aspect-ratio: 16 / 10; border-radius: 8px; overflow: hidden;
      border: 1.5px solid rgba(126, 156, 216, 0.22); cursor: pointer; background: #0E1420;
    }
    .lib-item.active { border-color: #E6C384; box-shadow: 0 0 0 1px rgba(230, 195, 132, 0.55); }
    .lib-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .lib-label {
      position: absolute; left: 0; right: 0; bottom: 0; padding: 2px 5px;
      background: linear-gradient(180deg, transparent, rgba(8, 12, 20, 0.88));
      font-size: 10px; color: #EEF2F8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .lib-del {
      position: absolute; top: 3px; right: 3px; width: 18px; height: 18px;
      border-radius: 999px; border: none; background: rgba(12, 16, 26, 0.84);
      color: #FFB3C1; font-size: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .lib-del:hover { background: rgba(220, 68, 92, 0.92); color: #fff; }
    .slider-row { display: flex; flex-direction: column; gap: 3px; }
    .slider-head { display: flex; justify-content: space-between; font-size: 11.5px; color: #CFD8E6; }
    .slider-val { color: #7DCFFF; font-variant-numeric: tabular-nums; font-weight: 600; }
    input[type="range"] { width: 100%; accent-color: #7DCFFF; cursor: pointer; margin: 2px 0; }
    select, textarea {
      width: 100%; background: rgba(12, 18, 28, 0.88); color: #EAE6D3;
      border: 1px solid rgba(126, 156, 216, 0.28); border-radius: 8px;
      padding: 6px 8px; font-size: 12px; font-family: inherit;
    }
    textarea { min-height: 110px; font-family: Consolas, ui-monospace, monospace; resize: vertical; }
    .pos-grid { display: grid; grid-template-columns: repeat(3, 28px); gap: 4px; }
    .pos-cell {
      width: 28px; height: 26px; border-radius: 6px; font-size: 12px;
      border: 1px solid rgba(126, 156, 216, 0.26); background: rgba(18, 26, 40, 0.82);
      color: #B8C6DA; cursor: pointer;
    }
    .pos-cell.active { border-color: #E6C384; background: rgba(230, 195, 132, 0.22); color: #FFF; }
    .color-item {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      background: rgba(13, 19, 30, 0.72); border: 1px solid rgba(126, 156, 216, 0.16);
      border-radius: 8px; padding: 5px 7px; font-size: 11px; color: #CFD8E6;
    }
    .color-right { display: flex; align-items: center; gap: 5px; }
    .color-hex {
      width: 62px; background: transparent; border: none; color: #9BB0C9;
      font-family: Consolas, monospace; font-size: 11px; text-align: right;
    }
    input[type="color"] { width: 22px; height: 20px; border: none; background: transparent; cursor: pointer; padding: 0; }
    .dot { width: 10px; height: 10px; border-radius: 999px; display: inline-block; flex-shrink: 0; }
    .footer {
      padding: 8px 12px; border-top: 1px solid rgba(126, 156, 216, 0.16);
      background: rgba(11, 16, 25, 0.9); display: flex; align-items: center;
      justify-content: space-between; gap: 8px; font-size: 11px;
    }
    .status-ok { color: #9ECE6A; }
    .status-busy { color: #E6C384; }
    .status-err { color: #F7768E; }
  `;

  let host = null;
  let shadow = null;
  let pill = null;
  let backdrop = null;
  let panel = null;
  let bodyEl = null;
  let statusEl = null;
  let modeBadge = null;
  let peekExitBtn = null;
  let tabBtns = {};
  let saveTimer = 0;
  let saveSeq = 0;
  let autoAdaptSeq = 0;

  function getExtVersion() {
    try {
      const m = chrome.runtime.getManifest();
      return (m && m.version) ? `v${m.version}` : "v1.4.0";
    } catch {
      return "v1.4.0";
    }
  }

  const ui = {
    open: false,
    peeking: false,
    activeTab: "wallpaper",
    draft: P.createDefaultConfig(),
    wpUrl: "",
    library: [],
    libraryLoaded: false,
    isLight: false,
    statusText: "Sẵn sàng (Ctrl+Alt+K)",
    statusKind: "ok",
  };

  function setStatus(text, kind = "ok") {
    ui.statusText = text;
    ui.statusKind = kind;
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.className = "status-" + kind;
    }
  }

  function commitDraft(immediate = false, activeWpData) {
    if (window.__gtsEngine) {
      window.__gtsEngine.preview(ui.draft, ui.wpUrl);
    }
    clearTimeout(saveTimer);
    const seq = ++saveSeq;
    const snap = P.clone(ui.draft);
    const delay = immediate ? 15 : 220;
    saveTimer = setTimeout(async () => {
      try {
        if (window.__gtsEngine) {
          const res = await window.__gtsEngine.save(snap, activeWpData);
          if (seq === saveSeq) {
            ui.draft = P.clone(res.config);
            ui.wpUrl = res.wpUrl;
          }
        } else {
          await S.saveConfig(snap, activeWpData);
        }
      } catch (e) {
        setStatus("Lỗi lưu: " + (e && e.message ? e.message : "unknown"), "err");
      }
    }, delay);
  }

  async function ensureLibraryLoaded() {
    if (ui.libraryLoaded) return;
    ui.library = await S.loadLibrary();
    ui.libraryLoaded = true;
  }

  async function autoAdaptFromUrl(imgUrl, opts = {}) {
    const seq = ++autoAdaptSeq;
    const st = ui.draft.studio || {};
    const doPal = opts.applyPalette !== undefined ? Boolean(opts.applyPalette) : (st.autoPalette !== false);
    const doGlass = opts.applyGlass !== undefined ? Boolean(opts.applyGlass) : (st.autoGlass !== false);
    if (!doPal && !doGlass) return null;
    if (!imgUrl) return null;

    const palInfo = await P.extractWallpaperPalette(imgUrl);
    if (seq !== autoAdaptSeq || !palInfo) return null;

    if (doPal) {
      const pals = P.buildHarmonizedPalettes(palInfo);
      ui.draft.dark = { ...ui.draft.dark, ...pals.dark };
      ui.draft.light = { ...ui.draft.light, ...pals.light };
      ui.draft.composer = { ...ui.draft.composer, ...pals.composer };
      ui.draft.preset = "auto";
    }

    let glassMeta = null;
    if (doGlass) {
      glassMeta = P.buildAdaptiveGlassTuning(palInfo, ui.draft.wallpaperEffects, ui.draft.surfaces);
      ui.draft.wallpaperEffects = { ...ui.draft.wallpaperEffects, ...glassMeta.wallpaperEffects };
      ui.draft.surfaces = { ...ui.draft.surfaces, ...glassMeta.surfaces };
    }

    commitDraft(true, opts.activeWpData);
    return {
      paletteApplied: doPal,
      glassApplied: doGlass,
      isBright: Boolean(glassMeta ? glassMeta.isBright : palInfo.lightnessScore >= 0.30),
      scrimOpacity: ui.draft.wallpaperEffects.scrimOpacity,
      chatOpacity: ui.draft.surfaces.chatOpacity,
    };
  }

  async function selectWallpaper(id, imgUrl, name, activeWpData) {
    ui.draft.wallpaper = id;
    ui.wpUrl = imgUrl;
    if (window.__gtsEngine) {
      window.__gtsEngine.preview(ui.draft, ui.wpUrl);
    }
    renderBody();
    setStatus(`Đang áp dụng ${name}...`, "busy");
    const st = ui.draft.studio || {};
    if (st.autoPalette !== false || st.autoGlass !== false) {
      const res = await autoAdaptFromUrl(imgUrl, { activeWpData });
      if (ui.draft.wallpaper !== id) return;
      if (!res) commitDraft(true, activeWpData);
      setStatus(formatAdaptMsg(res, `Đã chọn ${name}`), "ok");
      renderBody();
    } else {
      commitDraft(true, activeWpData);
      setStatus(`Đã chọn ${name}`, "ok");
    }
  }

  function formatAdaptMsg(res, prefix) {
    if (!res) return prefix;
    if (res.paletteApplied && res.glassApplied) {
      return res.isBright
        ? `${prefix} • Nền sáng: tự phối màu & làm dịu kính (Phủ ${res.scrimOpacity}%)`
        : `${prefix} • Đã tự phối màu & giữ chế độ mượt cho nền tối!`;
    }
    if (res.glassApplied) {
      return res.isBright
        ? `${prefix} • Nền sáng: đã làm dịu kính (Phủ ${res.scrimOpacity}%)`
        : `${prefix} • Nền tối: đã cân chỉnh độ rõ mượt mà!`;
    }
    return `${prefix} & tự phối bảng màu!`;
  }

  async function handleImageFile(file) {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setStatus(`Ảnh vượt quá 25 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB)`, "err");
      return;
    }
    setStatus("Đang nén WebP & tối ưu ảnh...", "busy");
    try {
      const opt = await P.optimizeImageFile(file);
      const { item, library } = await S.addLibraryWallpaper({
        name: opt.name,
        dataUrl: opt.dataUrl,
        thumbUrl: opt.thumbUrl,
        bytes: opt.newBytes,
      });
      ui.library = library;
      ui.libraryLoaded = true;
      ui.draft.wallpaper = item.id;
      ui.wpUrl = item.dataUrl;
      commitDraft(true, item.dataUrl);
      const adaptRes = await autoAdaptFromUrl(item.thumbUrl || item.dataUrl, { activeWpData: item.dataUrl });
      const prefix = opt.compressed
        ? `Đã nén ${Math.round(opt.origBytes / 1024)} KB → ${Math.round(opt.newBytes / 1024)} KB`
        : "Đã thêm hình nền";
      setStatus(formatAdaptMsg(adaptRes, prefix), "ok");
      renderBody();
    } catch (e) {
      setStatus("Lỗi đọc ảnh: " + (e && e.message ? e.message : "unknown"), "err");
    }
  }

  function pickLocalImage() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/png,image/jpeg,image/webp,image/avif,image/gif,image/bmp,image/svg+xml,image/*";
    inp.style.display = "none";
    const cleanup = () => {
      try { inp.remove(); } catch {}
    };
    inp.addEventListener("change", () => {
      const file = inp.files && inp.files[0];
      cleanup();
      if (file) void handleImageFile(file);
    }, { once: true });
    inp.addEventListener("cancel", cleanup, { once: true });
    shadow.appendChild(inp);
    inp.click();
  }

  function slider(label, value, min, max, step, unit, onInput) {
    const valSpan = el("span", { class: "slider-val", text: `${value}${unit}` });
    const inp = el("input", {
      type: "range",
      min,
      max,
      step,
      value,
      onInput: (e) => {
        const v = Number(e.target.value);
        valSpan.textContent = `${v}${unit}`;
        onInput(v, false);
      },
      onChange: (e) => {
        const v = Number(e.target.value);
        valSpan.textContent = `${v}${unit}`;
        onInput(v, true);
      },
    });
    return el("div", { class: "slider-row" }, [
      el("div", { class: "slider-head" }, [el("span", { text: label }), valSpan]),
      inp,
    ]);
  }

  function colorPicker(label, hexVal, onChange) {
    const norm = P.normalizeHex(hexVal) || "#000000";
    const hexInp = el("input", {
      type: "text",
      class: "color-hex",
      value: norm,
      maxlength: "7",
      onChange: (e) => {
        const parsed = P.normalizeHex(e.target.value);
        if (parsed) {
          colInp.value = parsed;
          e.target.value = parsed;
          onChange(parsed, true);
        } else {
          e.target.value = colInp.value.toUpperCase();
        }
      },
    });
    const colInp = el("input", {
      type: "color",
      value: norm,
      onInput: (e) => {
        const v = e.target.value.toUpperCase();
        hexInp.value = v;
        onChange(v, false);
      },
      onChange: (e) => {
        const v = e.target.value.toUpperCase();
        hexInp.value = v;
        onChange(v, true);
      },
    });
    return el("div", { class: "color-item" }, [
      el("span", { text: label }),
      el("div", { class: "color-right" }, [hexInp, colInp]),
    ]);
  }

  function renderWallpaperTab() {
    const d = ui.draft;
    const fx = d.wallpaperEffects;
    const dropzone = el("div", {
      class: "dropzone",
      text: "📂 Kéo thả ảnh (.png, .jpg, .webp ≤25MB), bấm chọn hoặc Ctrl+V để dán",
      onClick: pickLocalImage,
    });
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) void handleImageFile(file);
    });

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title" }, [
        "Hình nền (Tự nén WebP)",
        el("button", {
          type: "button",
          class: "btn sm" + (d.wallpaper === "NONE" ? " active" : ""),
          text: "🚫 Tắt nền",
          onClick: () => {
            d.wallpaper = "NONE";
            ui.wpUrl = "";
            commitDraft(true, "");
            renderBody();
            setStatus("Đã tắt hình nền", "ok");
          },
        }),
      ]),
      dropzone,
      el("label", { class: "toggle" }, [
        el("input", {
          type: "checkbox",
          checked: d.studio.autoPalette !== false,
          onChange: (e) => {
            d.studio.autoPalette = Boolean(e.target.checked);
            commitDraft(true);
          },
        }),
        "🎨 Tự phối bảng màu theo hình nền khi thêm/đổi ảnh",
      ]),
      el("label", { class: "toggle" }, [
        el("input", {
          type: "checkbox",
          checked: d.studio.autoGlass !== false,
          onChange: (e) => {
            d.studio.autoGlass = Boolean(e.target.checked);
            commitDraft(true);
          },
        }),
        "🌙 Tự làm dịu kính & tăng độ tối khi nền sáng",
      ]),
    ]));

    const grid = el("div", { class: "lib-grid" });
    for (const item of P.BUILTIN_WALLPAPERS) {
      const url = S.resolveBuiltinUrl(item.id);
      grid.appendChild(el("div", {
        class: "lib-item" + (d.wallpaper === item.id ? " active" : ""),
        title: item.name,
        onClick: () => {
          void selectWallpaper(item.id, url, item.name, "");
        },
      }, [
        el("img", { src: url, alt: item.name }),
        el("div", { class: "lib-label", text: item.name }),
      ]));
    }
    for (const item of ui.library) {
      grid.appendChild(el("div", {
        class: "lib-item" + (d.wallpaper === item.id ? " active" : ""),
        title: `${item.name} (${Math.round((item.bytes || 0) / 1024)} KB)`,
        onClick: () => {
          void selectWallpaper(item.id, item.dataUrl, item.name, item.dataUrl);
        },
      }, [
        el("img", { src: item.thumbUrl || item.dataUrl, alt: item.name }),
        el("div", { class: "lib-label", text: item.name }),
        el("button", {
          type: "button",
          class: "lib-del",
          text: "✕",
          title: "Xóa khỏi thư viện",
          onClick: async (e) => {
            e.stopPropagation();
            ui.library = await S.deleteLibraryWallpaper(item.id);
            if (ui.draft.wallpaper === item.id) {
              ui.draft.wallpaper = "builtin:kanagawa-wave";
              ui.wpUrl = S.resolveBuiltinUrl(ui.draft.wallpaper);
              commitDraft(true, "");
            }
            renderBody();
            setStatus("Đã xóa ảnh khỏi thư viện", "ok");
          },
        }),
      ]));
    }

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title" }, [
        "Thư viện hình nền",
        el("span", { class: "hint", text: `${P.BUILTIN_WALLPAPERS.length + ui.library.length} ảnh` }),
      ]),
      grid,
    ]));

    const posGrid = el("div", { class: "pos-grid" }, POS_GRID.map(([val, icon]) =>
      el("button", {
        type: "button",
        class: "pos-cell" + (d.wallpaperPosition === val ? " active" : ""),
        text: icon,
        title: val,
        onClick: () => {
          d.wallpaperPosition = val;
          commitDraft(true);
          renderBody();
        },
      })
    ));

    const fitSel = el("select", {
      onChange: (e) => { d.wallpaperFit = e.target.value; commitDraft(true); },
    }, [
      el("option", { value: "cover", text: "Cover (Phủ kín)" }),
      el("option", { value: "contain", text: "Contain (Toàn ảnh)" }),
      el("option", { value: "100% 100%", text: "Stretch (Kéo giãn)" }),
      el("option", { value: "auto", text: "Auto (Gốc)" }),
    ]);
    fitSel.value = d.wallpaperFit || "cover";

    const scrimSel = el("select", {
      onChange: (e) => { fx.scrimStyle = e.target.value; commitDraft(true); },
    }, [
      el("option", { value: "vignette", text: "Tối viền (Vignette)" }),
      el("option", { value: "directional", text: "Sáng góc phải (Kanagawa)" }),
      el("option", { value: "gradient", text: "Chuyển sắc dọc (Gradient)" }),
      el("option", { value: "solid", text: "Tối đều (Solid)" }),
      el("option", { value: "none", text: "Không phủ tối" }),
    ]);
    scrimSel.value = fx.scrimStyle || "vignette";

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Canh vị trí & Lớp phủ nền" }),
      el("div", { class: "row", style: { alignItems: "flex-start" } }, [
        posGrid,
        el("div", { class: "col", style: { flex: "1" } }, [fitSel, scrimSel]),
      ]),
      slider("Độ tối lớp phủ đọc chữ (Scrim)", fx.scrimOpacity, 0, 100, 2, "%", (v, done) => { fx.scrimOpacity = v; commitDraft(done); }),
      slider("Độ sáng nền (Brightness)", fx.brightness, 30, 180, 2, "%", (v, done) => { fx.brightness = v; commitDraft(done); }),
      slider("Bão hòa màu (Saturate)", fx.saturate, 0, 200, 5, "%", (v, done) => { fx.saturate = v; commitDraft(done); }),
      slider("Độ mờ nền (Blur)", fx.blur, 0, 30, 1, "px", (v, done) => { fx.blur = v; commitDraft(done); }),
      slider("Phóng to (Scale)", fx.scale, 100, 180, 2, "%", (v, done) => { fx.scale = v; commitDraft(done); }),
    ]));
  }

  function renderSurfacesTab() {
    const d = ui.draft;
    const sf = d.surfaces;
    const comp = d.composer;
    const quickPresets = P.SURFACE_QUICK_PRESETS || [];
    const isPresetActive = (qp) => Object.entries(qp.surfaces).every(([k, v]) => Number(sf[k]) === Number(v));

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Kiểu bề mặt nhanh" }),
      el("label", { class: "toggle" }, [
        el("input", {
          type: "checkbox",
          checked: d.enabled !== false,
          onChange: (e) => {
            d.enabled = Boolean(e.target.checked);
            commitDraft(true);
            setStatus(d.enabled ? "Đã bật Theme" : "Đã tạm tắt Theme", "ok");
          },
        }),
        "✨ Bật giao diện Gemini Theme Studio",
      ]),
      el("div", { class: "grid2" }, quickPresets.map((qp) =>
        el("button", {
          type: "button",
          class: "btn sm" + (isPresetActive(qp) ? " active" : ""),
          text: qp.name,
          onClick: () => {
            d.surfaces = { ...d.surfaces, ...qp.surfaces };
            commitDraft(true);
            renderBody();
            setStatus(`Đã áp dụng kiểu "${qp.name}"`, "ok");
          },
        })
      )),
      el("button", {
        type: "button",
        class: "btn accent sm",
        text: "🌙 Tự cân chỉnh độ tối kính theo hình nền hiện tại",
        onClick: async () => {
          if (!ui.wpUrl) {
            setStatus("Chưa có hình nền để đo độ sáng", "err");
            return;
          }
          setStatus("Đang đo độ sáng hình nền...", "busy");
          const res = await autoAdaptFromUrl(ui.wpUrl, { applyPalette: false, applyGlass: true });
          setStatus(formatAdaptMsg(res, "Đã cân chỉnh kính"), "ok");
        },
      }),
    ]));

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Độ mờ đục từng khu vực (Opacity)" }),
      slider("Khung nền chính (0% = trong suốt hoàn toàn)", P.clamp(sf.panelOpacity, 0, 100, 0), 0, 100, 2, "%", (v, done) => { sf.panelOpacity = v; commitDraft(done); }),
      slider("Sidebar trái", P.clamp(sf.sidebarOpacity, 0, 100, 64), 0, 100, 2, "%", (v, done) => { sf.sidebarOpacity = v; commitDraft(done); }),
      slider("Khung trả lời Gemini (AI Card)", P.clamp(sf.chatOpacity, 0, 100, 68), 0, 100, 2, "%", (v, done) => { sf.chatOpacity = v; commitDraft(done); }),
      slider("Bong bóng User", P.clamp(sf.userBubbleOpacity, 0, 100, 62), 0, 100, 2, "%", (v, done) => { sf.userBubbleOpacity = v; commitDraft(done); }),
      slider("Khung nhập Chat (Composer)", P.clamp(sf.composerOpacity, 0, 100, 74), 0, 100, 2, "%", (v, done) => { sf.composerOpacity = v; commitDraft(done); }),
      slider("Khối Code Block", P.clamp(sf.codeOpacity, 0, 100, 78), 0, 100, 2, "%", (v, done) => { sf.codeOpacity = v; commitDraft(done); }),
      slider("Popup / Menu", P.clamp(sf.overlayOpacity, 50, 100, 96), 50, 100, 2, "%", (v, done) => { sf.overlayOpacity = v; commitDraft(done); }),
    ]));

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Kính mờ & Bo góc (Glass & Radius)" }),
      slider("Độ mờ kính (Glass Blur — 0px mượt nhất)", P.clamp(sf.glassBlur, 0, 32, 0), 0, 24, 1, "px", (v, done) => { sf.glassBlur = v; commitDraft(done); }),
      slider("Độ rực màu kính (Saturate)", P.clamp(sf.glassSaturate, 80, 220, 130), 80, 220, 5, "%", (v, done) => { sf.glassSaturate = v; commitDraft(done); }),
      slider("Bo góc Panel & Sidebar", P.clamp(sf.panelRadius, 0, 32, 14), 0, 28, 1, "px", (v, done) => { sf.panelRadius = v; commitDraft(done); }),
      slider("Bo góc Card AI", P.clamp(sf.cardRadius, 0, 32, 14), 0, 28, 1, "px", (v, done) => { sf.cardRadius = v; commitDraft(done); }),
      slider("Bo góc Bong bóng User", P.clamp(sf.bubbleRadius, 0, 32, 16), 0, 28, 1, "px", (v, done) => { sf.bubbleRadius = v; commitDraft(done); }),
      slider("Bo góc Khung nhập Composer", P.clamp(sf.composerRadius, 0, 36, 24), 0, 36, 1, "px", (v, done) => { sf.composerRadius = v; commitDraft(done); }),
    ]));

    const chatMaxW = P.clamp(sf.chatMaxWidth, 0, 1600, 0);
    const widthPresets = [
      { label: "Mặc định", val: 0 },
      { label: "Rộng 920px", val: 920 },
      { label: "Siêu rộng 1140px", val: 1140 },
      { label: "Toàn khung", val: 1480 },
    ];
    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title" }, [
        "Độ rộng khung đọc Chat",
        el("span", { class: "hint", text: chatMaxW >= 560 ? `${chatMaxW}px` : "Mặc định Gemini" }),
      ]),
      el("div", { class: "grid2" }, widthPresets.map((wp) =>
        el("button", {
          type: "button",
          class: "btn sm" + ((wp.val === 0 ? chatMaxW < 560 : Math.abs(chatMaxW - wp.val) <= 10) ? " active" : ""),
          text: wp.label,
          onClick: () => {
            sf.chatMaxWidth = wp.val;
            commitDraft(true);
            renderBody();
          },
        })
      )),
      slider("Tùy chỉnh độ rộng", chatMaxW >= 560 ? chatMaxW : 920, 560, 1500, 20, "px", (v, done) => {
        sf.chatMaxWidth = v;
        commitDraft(done);
      }),
    ]));

    const auraOn = comp.auraEnabled !== false;
    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title" }, [
        "Viền ánh sáng khung Chat (Composer Aura)",
        el("span", { class: "hint", text: "GPU nhẹ • 3 trạng thái" }),
      ]),
      el("label", { class: "toggle" }, [
        el("input", {
          type: "checkbox",
          checked: auraOn,
          onChange: (e) => {
            comp.auraEnabled = Boolean(e.target.checked);
            commitDraft(true);
            renderBody();
          },
        }),
        "Bật Aura (Idle dịu / Gõ nhấp nhẹ / Gemini trả lời sáng mạnh)",
      ]),
      ...(auraOn ? [
        slider("Tốc độ chạy ánh sáng", P.clamp(comp.auraSpeed, 0.4, 2.5, 1), 0.4, 2.5, 0.1, "x", (v, done) => { comp.auraSpeed = v; commitDraft(done); }),
        slider("Độ sáng khi chờ (Idle)", P.clamp(comp.auraIdleOpacity, 0, 100, 62), 0, 100, 2, "%", (v, done) => { comp.auraIdleOpacity = v; commitDraft(done); }),
        slider("Độ sáng khi Gemini chạy (Working)", P.clamp(comp.auraWorkOpacity, 20, 100, 100), 20, 100, 2, "%", (v, done) => { comp.auraWorkOpacity = v; commitDraft(done); }),
      ] : []),
    ]));
  }

  function renderColorsTab() {
    const d = ui.draft;
    const presetBtns = Object.entries(P.PRESETS).map(([id, p]) =>
      el("button", {
        type: "button",
        class: "btn sm" + (d.preset === id ? " active" : ""),
        onClick: () => {
          ui.draft = P.applyPresetColors(d, id, false);
          commitDraft(true);
          renderBody();
          setStatus(`Đã áp dụng bảng màu ${p.label}`, "ok");
        },
      }, [
        el("span", { class: "dot", style: { background: p.dark.primary } }),
        p.label,
      ])
    );

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Bảng màu nhanh (Giữ nguyên hình nền)" }),
      el("div", { class: "grid2" }, presetBtns),
      el("button", {
        type: "button",
        class: "btn accent sm",
        text: "🎨 Tự phối bảng màu từ hình nền hiện tại",
        onClick: async () => {
          if (!ui.wpUrl) {
            setStatus("Chưa có hình nền để trích màu", "err");
            return;
          }
          setStatus("Đang phân tích màu sắc hình nền...", "busy");
          const res = await autoAdaptFromUrl(ui.wpUrl, { applyPalette: true, applyGlass: false });
          setStatus(formatAdaptMsg(res, "Đã phối màu"), "ok");
        },
      }),
    ]));

    const dk = d.dark;
    const darkFields = [
      ["primary", "Nhấn chính"],
      ["accentBlue", "Xanh Blue"],
      ["accentAqua", "Ngọc Aqua"],
      ["text", "Chữ chính"],
      ["textMuted", "Chữ phụ"],
      ["surfaceBase", "Nền Card"],
      ["sidebarBase", "Nền Sidebar"],
      ["overlayBase", "Nền Popup"],
      ["scrimBase", "Phủ Scrim"],
      ["selection", "Vùng chọn"],
    ];

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Màu Dark Mode" }),
      el("div", { class: "grid2" }, darkFields.map(([k, lbl]) =>
        colorPicker(lbl, dk[k], (v, done) => {
          dk[k] = v;
          d.preset = "custom";
          commitDraft(done);
        })
      )),
    ]));

    const cp = d.composer;
    const compFields = [
      ["rimStart", "Aura 1"],
      ["rimMid", "Aura 2"],
      ["rimEnd", "Aura 3"],
      ["innerStart", "Nền nhập 1"],
      ["innerMid", "Nền nhập 2"],
      ["innerEnd", "Nền nhập 3"],
      ["userBubbleStart", "Bubble User 1"],
      ["userBubbleEnd", "Bubble User 2"],
      ["userBubbleBorder", "Viền User"],
    ];

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Màu Composer Aura & Bong bóng User" }),
      el("div", { class: "grid2" }, compFields.map(([k, lbl]) =>
        colorPicker(lbl, cp[k], (v, done) => {
          cp[k] = v;
          commitDraft(done);
        })
      )),
    ]));
  }

  function renderAdvancedTab() {
    const d = ui.draft;
    const cssBox = el("textarea", {
      placeholder: "Ví dụ: model-response { font-size: 15px; }",
    });
    cssBox.value = d.customCss || "";

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Tiện ích Studio" }),
      el("label", { class: "toggle" }, [
        el("input", {
          type: "checkbox",
          checked: d.studio.showTriggerPill !== false,
          onChange: (e) => {
            d.studio.showTriggerPill = Boolean(e.target.checked);
            updatePillVisibility();
            commitDraft(true);
          },
        }),
        "Hiện nút nổi 🎨 Theme Studio ở góc phải dưới (Ctrl+Alt+K luôn hoạt động)",
      ]),
      el("div", { class: "grid2" }, [
        el("button", {
          type: "button",
          class: "btn sm",
          text: "📋 Xuất JSON",
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(JSON.stringify(d, null, 2));
              setStatus("Đã copy JSON cấu hình vào Clipboard!", "ok");
            } catch {
              setStatus("Không thể ghi vào Clipboard", "err");
            }
          },
        }),
        el("button", {
          type: "button",
          class: "btn sm",
          text: "📥 Nhập JSON",
          onClick: async () => {
            try {
              const txt = await navigator.clipboard.readText();
              const parsed = JSON.parse(txt);
              ui.draft = P.mergeConfig(parsed);
              commitDraft(true);
              renderBody();
              setStatus("Đã nhập JSON cấu hình!", "ok");
            } catch {
              setStatus("Clipboard không phải JSON hợp lệ", "err");
            }
          },
        }),
      ]),
    ]));

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Custom CSS riêng" }),
      cssBox,
      el("button", {
        type: "button",
        class: "btn accent sm",
        text: "Áp dụng Custom CSS",
        onClick: () => {
          d.customCss = cssBox.value;
          commitDraft(true);
          setStatus("Đã lưu & áp dụng Custom CSS!", "ok");
        },
      }),
    ]));

    bodyEl.appendChild(el("div", { class: "sec" }, [
      el("div", { class: "sec-title", text: "Đặt lại" }),
      el("button", {
        type: "button",
        class: "btn danger sm",
        text: "↺ Khôi phục cấu hình mặc định (Kanagawa Wave)",
        onClick: () => {
          ui.draft = P.createDefaultConfig("kanagawa-wave");
          ui.wpUrl = S.resolveBuiltinUrl(ui.draft.wallpaper);
          commitDraft(true, "");
          renderBody();
          setStatus("Đã khôi phục cấu hình mặc định!", "ok");
        },
      }),
    ]));
  }

  function renderBody() {
    if (!bodyEl) return;
    const prevScroll = bodyEl.scrollTop;
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
    if (ui.activeTab === "wallpaper") renderWallpaperTab();
    else if (ui.activeTab === "surfaces") renderSurfacesTab();
    else if (ui.activeTab === "colors") renderColorsTab();
    else renderAdvancedTab();
    bodyEl.scrollTop = prevScroll;
    if (modeBadge) modeBadge.textContent = ui.isLight ? "☀️ Light" : "🌙 Dark";
  }

  function updatePillVisibility() {
    if (!pill) return;
    const show = !ui.draft.studio || ui.draft.studio.showTriggerPill !== false;
    pill.classList.toggle("hidden", !show || ui.open);
  }

  async function openPanel() {
    if (!panel) mountStudioDom();
    if (window.__gtsEngine) {
      const st = window.__gtsEngine.getState();
      ui.draft = st.config;
      ui.wpUrl = st.wpUrl;
      ui.isLight = st.isLight;
    }
    ui.open = true;
    panel.classList.add("open");
    backdrop.classList.add("open");
    updatePillVisibility();
    await ensureLibraryLoaded();
    renderBody();
  }

  function setPeeking(val) {
    ui.peeking = Boolean(val);
    if (panel) panel.classList.toggle("peeking", ui.peeking);
    if (backdrop) backdrop.classList.toggle("peeking", ui.peeking);
    if (peekExitBtn) peekExitBtn.classList.toggle("open", ui.open && ui.peeking);
  }

  function closePanel() {
    ui.open = false;
    setPeeking(false);
    if (panel) panel.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    updatePillVisibility();
  }

  function togglePanel() {
    if (ui.open) closePanel();
    else void openPanel();
  }

  function mountStudioDom() {
    if (document.getElementById(HOST_ID)) return;
    host = document.createElement("div");
    host.id = HOST_ID;
    shadow = host.attachShadow({ mode: "open" });

    shadow.appendChild(el("style", { text: STUDIO_CSS }));

    pill = el("button", {
      type: "button",
      class: "pill",
      title: "Mở Gemini Theme Studio (Ctrl+Alt+K)",
      text: "🎨 Theme Studio",
      onClick: () => void openPanel(),
    });

    backdrop = el("div", { class: "backdrop", onClick: closePanel });
    modeBadge = el("span", { class: "badge", text: ui.isLight ? "☀️ Light" : "🌙 Dark" });

    const header = el("div", { class: "header" }, [
      el("div", { class: "title-wrap" }, [
        el("span", { class: "title", text: "Gemini Theme Studio" }),
        el("span", { class: "ver-badge", text: getExtVersion() }),
        modeBadge,
      ]),
      el("div", { class: "hbtns" }, [
        el("button", { type: "button", class: "icon-btn", text: "👁 Xem nền", title: "Ẩn tạm bảng Studio để xem trực tiếp", onClick: () => setPeeking(true) }),
        el("button", { type: "button", class: "icon-btn danger", text: "✕", title: "Đóng (Esc)", onClick: closePanel }),
      ]),
    ]);

    peekExitBtn = el("button", {
      type: "button",
      class: "peek-exit",
      text: "↩ Quay lại Theme Studio",
      onClick: () => setPeeking(false),
    });

    const tabsSpec = [
      ["wallpaper", "Hình nền"],
      ["surfaces", "Kính & Aura"],
      ["colors", "Bảng màu"],
      ["advanced", "Nâng cao"],
    ];
    const tabsBar = el("div", { class: "tabs" });
    tabBtns = {};
    for (const [id, lbl] of tabsSpec) {
      const b = el("button", {
        type: "button",
        class: "tab" + (ui.activeTab === id ? " active" : ""),
        text: lbl,
        onClick: () => {
          ui.activeTab = id;
          for (const [k, btn] of Object.entries(tabBtns)) btn.classList.toggle("active", k === id);
          renderBody();
        },
      });
      tabBtns[id] = b;
      tabsBar.appendChild(b);
    }

    bodyEl = el("div", { class: "body" });
    statusEl = el("span", { class: "status-ok", text: ui.statusText });
    const footer = el("div", { class: "footer" }, [
      statusEl,
      el("span", { class: "hint", text: "Ctrl+Alt+K" }),
    ]);

    panel = el("div", { class: "panel" }, [header, tabsBar, bodyEl, footer]);

    shadow.appendChild(pill);
    shadow.appendChild(backdrop);
    shadow.appendChild(panel);
    shadow.appendChild(peekExitBtn);
    (document.body || document.documentElement).appendChild(host);
    updatePillVisibility();
  }

  function initStudio() {
    mountStudioDom();
    if (window.__gtsEngine) {
      const st = window.__gtsEngine.getState();
      ui.draft = st.config;
      ui.wpUrl = st.wpUrl;
      ui.isLight = st.isLight;
      updatePillVisibility();
      window.__gtsEngine.subscribe((evt, detail) => {
        if (evt === "mode" && detail) {
          ui.isLight = Boolean(detail.isLight);
          if (modeBadge) modeBadge.textContent = ui.isLight ? "☀️ Light" : "🌙 Dark";
        } else if (evt === "config" && detail && !ui.open) {
          ui.draft = P.clone(detail.config);
          ui.wpUrl = detail.wpUrl || "";
          updatePillVisibility();
        }
      });
    }

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === "k" || e.key === "K" || e.code === "KeyK")) {
        e.preventDefault();
        togglePanel();
      } else if (e.key === "Escape" && ui.open) {
        e.preventDefault();
        closePanel();
      }
    });

    window.addEventListener("paste", (e) => {
      if (!ui.open) return;
      const dt = e.clipboardData;
      if (!dt || !dt.items) return;
      for (const item of dt.items) {
        if (item && item.kind === "file" && String(item.type || "").startsWith("image/")) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            void handleImageFile(f);
            break;
          }
        }
      }
    });
  }

  window.__gtsStudio = {
    open: openPanel,
    close: closePanel,
    toggle: togglePanel,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStudio, { once: true });
  } else {
    initStudio();
  }
})();
