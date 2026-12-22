(() => {
  const ID = "panettone-root";
  const GAP = 8; // smallest distance kept from the window edges
  const SIZE = { w: 580, h: 520, minW: 480, minH: 420, maxW: 860, maxH: 760 }; // default and limits

  // Running the script again cleanly replaces the old menu
  const old = document.getElementById(ID);
  if (old) {
    old.dispatchEvent(new Event("panettone:destroy"));
    old.remove();
  }

  // Builds elements without innerHTML, which some sites block
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  const host = make("div");
  host.id = ID;
  host.style.cssText =
    "all: initial !important; position: fixed !important; z-index: 2147483647 !important;";
  const root = host.attachShadow({ mode: "open" });

  const css = `
    .menu {
      --bg: #f6e3bf; --top: #e3ae66; --foot: #ecca93; --line: #ebcf9d; --hover: #efd4a4;
      --ink: #4a2f1b; --soft: #6e4c30; --head: #3b2616; --mark: #c98f48;
      box-sizing: border-box;
      position: relative;
      width: ${SIZE.w}px;
      height: ${SIZE.h}px;
      max-width: calc(100vw - ${GAP * 2}px);
      max-height: calc(100vh - ${GAP * 2}px);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--bg);
      color: var(--ink);
      border-radius: 22px;
      box-shadow: 0 16px 40px rgba(60, 36, 14, 0.3), 0 2px 8px rgba(60, 36, 14, 0.15);
      font: 13px/1.4 ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif;
    }
    .header {
      position: relative;
      background: var(--top);
      flex: none;
      padding: 14px 18px;
      text-align: center;
      color: var(--head);
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }
    .header.dragging { cursor: grabbing; }
    .brand {
      font-size: 17px;
      font-weight: 700;
    }
    .body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .tool-name {
      position: relative;
      flex: none;
      padding: 9px 70px;
      font-size: 14px;
      font-weight: 700;
      text-align: center;
      border-bottom: 1px solid var(--line);
    }
    .tool {
      flex: 1;
      min-height: 0;
      display: flex;
    }
    .tabs {
      flex: none;
      width: 136px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 10px;
      overflow-y: auto;
      border-right: 1px solid var(--line);
    }
    .tab {
      appearance: none;
      flex: none;
      margin: 0;
      padding: 7px 9px;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: var(--soft);
      font: 600 12px/1.3 ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif;
      text-align: center;
      cursor: pointer;
      transition: background-color 0.15s, transform 0.15s;
    }
    .tab:active { transform: scale(0.96); }
    .tab:hover { background: var(--hover); }
    .tab[aria-selected="true"] { background: var(--top); color: var(--head); }
    .tab:focus-visible { outline: 2px solid var(--soft); outline-offset: -2px; }
    .risk { display: none; position: absolute; left: 6px; top: 50%; width: 7px; height: 7px; margin-top: -3.5px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(40, 24, 10, 0.55); animation: blink 1.4s ease-in-out infinite; }
    .tab[data-risk] { position: relative; }
    .menu.dots .risk { display: block; }
    .menu.still .risk { animation: none; }
    @keyframes blink { 50% { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { .risk { animation: none; } }
    .content {
      flex: 1;
      min-width: 0;
      overflow: auto;
      padding: 14px 16px;
      color: var(--soft);
      text-align: center;
    }
    .content-title {
      margin-bottom: 4px;
      color: var(--ink);
      font-weight: 700;
    }
    .back { position: absolute; left: 10px; top: 50%; translate: 0 -50%; background: var(--top); color: var(--head); }
    .action { display: block; margin: 0 auto 10px; background: var(--hover); }
    .content-text { margin-bottom: 14px; }
    .tab.danger { background: #c0342f; color: #fff; }
    .tab.danger:hover { background: #a32a26; }
    .fps-now { font-size: 46px; font-weight: 800; line-height: 1.1; color: var(--ink); font-variant-numeric: tabular-nums; }
    .fps-graph { display: block; width: 100%; height: 70px; margin-bottom: 10px; border-bottom: 2px solid var(--line); }
    .fps-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; font-size: 11px; font-variant-numeric: tabular-nums; }
    .fps-box { padding: 6px 4px; border: 1px solid var(--line); border-radius: 10px; overflow-wrap: anywhere; }
    .fps-box .content-title { margin: 2px 0 0; font-size: 15px; }
    .fps-box .set-hint { font-size: 10px; }
    .tab.swatch { display: flex; align-items: center; gap: 6px; border: 2px solid var(--line); }
    .tab.swatch[aria-pressed="true"] { border-color: var(--ink); }
    .chip { width: 14px; height: 14px; border-radius: 50%; }
    .grip {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 26px;
      height: 26px;
      cursor: nwse-resize;
      touch-action: none;
    }
    .grip::after {
      content: "";
      position: absolute;
      right: 8px;
      bottom: 8px;
      width: 8px;
      height: 8px;
      border-right: 2px solid var(--mark);
      border-bottom: 2px solid var(--mark);
      border-radius: 0 0 4px 0;
    }
    .edition {
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
    }
    .status {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 2px solid #fff6e8;
      box-shadow: 0 0 0 1px rgba(59, 38, 22, 0.2);
      transition: background-color 0.2s;
    }
    .toggle {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      appearance: none;
      width: 26px;
      height: 26px;
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: var(--bg);
      color: var(--ink);
      font: 10px/26px system-ui, sans-serif;
      cursor: pointer;
      transition: background-color 0.15s;
    }
    .toggle:hover { background: var(--hover); }
    .toggle:focus-visible { outline: 2px solid var(--head); outline-offset: 2px; }
    .menu.collapsed { width: auto; height: auto; border-radius: 999px; }
    .collapsed .header { padding: 8px; }
    .collapsed .toggle { position: static; display: block; transform: none; }
    .collapsed .brand,
    .collapsed .status,
    .collapsed .body,
    .collapsed .footer,
    .collapsed .grip { display: none; }
    .stripper { display: flex; flex-direction: column; gap: 6px; height: 100%; min-height: 150px; }
    .strip-bar { display: flex; gap: 6px; }
    .strip-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
    .tab.small[aria-pressed="true"] { background: var(--top); color: var(--head); }
    .strip-log { flex: 1; min-height: 0; overflow: auto; padding: 4px 8px; border: 1px solid var(--line); border-radius: 10px; text-align: left; font: 11px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow-wrap: anywhere; color: var(--ink); }
    .strip-row { padding: 3px 0; }
    .log-warn { background: rgba(255, 200, 0, 0.22); }
    .log-error { background: rgba(217, 58, 52, 0.2); }
    .strip-log > .strip-row { border-bottom: 1px solid var(--line); }
    .strip-line { display: flex; align-items: center; gap: 4px; }
    .strip-arrow { flex: none; width: 16px; padding: 0; border: 0; background: transparent; color: var(--ink); font: inherit; cursor: pointer; }
    .strip-arrow:disabled { cursor: default; }
    .strip-label { flex: 1; min-width: 0; }
    .strip-name { font-weight: 700; }
    .strip-value { color: var(--soft); }
    .strip-inner { margin-left: 7px; padding-left: 7px; border-left: 2px solid var(--line); }
    .strip-note { flex: none; font-size: 10px; color: var(--soft); }
    .tab.small { padding: 2px 8px; font-size: 11px; background: var(--hover); }
    .strip-form { display: flex; gap: 6px; margin: 4px 0; }
    .strip-input { flex: 1; min-width: 0; padding: 3px 7px; border: 2px solid var(--line); border-radius: 8px; background: transparent; color: var(--ink); font: inherit; }
    .strip-result { white-space: pre-wrap; color: var(--soft); }
    .strip-more { padding: 6px 0; color: var(--soft); }
    .settings { text-align: left; }
    .code { margin: 0 0 6px; padding: 8px 10px; overflow: auto; border: 1px solid var(--line); border-radius: 10px; color: var(--ink); font: 11px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; user-select: text; }
    .set-head { margin: 4px 0 8px; padding-bottom: 3px; border-bottom: 2px solid var(--line); color: var(--ink); font-size: 14px; font-weight: 800; }
    .set-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; margin-bottom: 10px; }
    .set-words .content-title { margin: 0; }
    .set-hint { font-size: 11px; color: var(--soft); }
    .set-options { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
    .set-row .set-options { margin: 0; justify-content: flex-end; }
    .set-options .action { margin: 0; }
    .set-note { margin-bottom: 10px; }
    .menu.still * { transition: none !important; }
    .menu.still .tab:active { transform: none; }
    .menu.flat { box-shadow: none; border: 1px solid var(--mark); }
    .footer {
      background: var(--foot);
      flex: none;
      padding: 10px 18px 12px;
      text-align: center;
      color: var(--soft);
      font-size: 11px;
    }
  `;

  // Constructed stylesheets work on many sites that block <style> tags
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [sheet];
  } catch {
    root.appendChild(make("style", "", css));
  }

  const menu = make("div", "menu");
  const header = make("div", "header");
  const brand = make("div", "brand", "Panettone ");
  brand.append(make("span", "edition", "(Standard Edition)"));
  const dot = make("span", "status");
  dot.setAttribute("role", "status");
  const toggle = make("button", "toggle");
  toggle.type = "button";
  header.append(toggle, brand, dot);
  // Short fade-in; skipped for people who turn motion off
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const appear = (el, from) => {
    if (calm.matches || !settings.animations || !el.animate) return;
    el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], {
      duration: 180,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  };

  // Default tool
  const body = make("div", "body");
  const tool = make("div", "tool");
  const tabs = make("div", "tabs");
  tabs.setAttribute("role", "tablist");
  const content = make("div", "content");
  content.setAttribute("role", "tabpanel");

  // Text for the Information tab: [heading, paragraph]
  const INFO = [
    ["Panettone", "Panettone is a menu that runs on top of the website you are viewing. It holds tools and the mods made for them."],
    ["What it does on a site", "It opens a movable window over the page. Drag the header to move it, drag the bottom-right corner to resize it, and use the arrow to hide or show it. The light in the header shows whether scripts are working."],
    ["How tabs work", "Click a tab on the left to open its panel on the right. Only one panel shows at a time. Information is always the first tab."],
    ["What a tool is", "A tool is the part of Panettone that is currently loaded. Its name appears above the tabs."],
    ["EasyPanettone", "EasyPanettone is the default tool. A custom mod replaces it while the mod is loaded."],
    ["Why it is pre-installed", "EasyPanettone is built into the Panettone shell and helps load mods inside Panettone, so every copy includes it."],
    ["Warnings", "If a script is blocked, a warning replaces the tabs. Attempt Fix runs the blocked script again."],
    ["Site Stripper", "Press Strip Site to scan the page. Results are split into Values, Objects, Functions, Storage (including cookies) and Page data. Use the arrow to open an object, or search by name or value. Scanning only reads. Run calls a page function and Edit changes a value. Either can affect the server if the site sends or trusts the result."],
    ["Console", "Shows messages and errors from the page since Panettone loaded. Filter or clear the list. It is read-only; use DevTools to run code."],
    ["Autoclicker", "Point the mouse at something and press the shortcut to start or stop clicking there, or switch to Hold mode to click only while it is held. Set your own clicks per second and shortcut. Some sites ignore script clicks or ban automation."],
    ["Ad Blocker", "Auto block hides ad boxes, floating video ads and scam pop-ups. Pick an ad to hide one yourself, and Show brings it back. Extras can pause autoplaying videos and stop the page opening new tabs. It all resets on reload."],
    ["Time & Date", "Shows the time and date in your own time zone, with the time in 24-hour format. Use the buttons to switch format or pick a UTC offset. A picked offset does not change for daylight saving; Automatic does."],
    ["Timer", "Set a countdown or use a quick pick. It keeps running on other tabs, then beeps and opens the Timer tab. Add a minute or turn on Repeat. Loading a mod clears it."],
    ["Risk dots", "Turn on under Safety in Settings. Green is low risk, yellow is some risk and red is high risk of a suspension or a broken page. No colour is a guarantee, since a site can detect the menu itself. Mod tabs are not rated."],
    ["Settings", "Change the look, make the menu lighter to run, and set up controls. Settings are forgotten on reload unless Remember settings is on."],
    ["Custom mods", "Paste a mod into the DevTools console and it replaces EasyPanettone with its own tabs. Only one mod runs at a time, and EasyPanettone's autoclicker and ad blocker pause until you return, and the timer is cleared. Press BACK to return to EasyPanettone. Type panettone.help() in the console for more commands."],
  ];

  let current = null; // the loaded mod: { name, info, cleanups, keys }
  let tabButtons = [];
  const toolName = make("div", "tool-name");

  const showText = (sections) =>
    content.replaceChildren(
      ...sections.flatMap(([title, text]) => [
        make("div", "content-title", title),
        make("div", "content-text", text),
      ])
    );

  const makeTab = (name, show) => {
    const tab = make("button", "tab", name);
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.show = show;
    tab.addEventListener("click", () => selectTab(tab));
    return tab;
  };

  const selectTab = (selected) => {
    for (const tab of tabButtons) {
      tab.setAttribute("aria-selected", String(tab === selected));
    }
    selected.show();
    content.scrollTop = 0;
    appear(content, "translateY(6px)");
  };

  const infoTab = makeTab("Information", () =>
    showText(current?.info ? [...INFO, [current.name, current.info]] : INFO)
  );

  // FPS Viewer
  const fpsPanel = make("div");
  const fpsNow = make("div", "fps-now");
  const graph = make("canvas", "fps-graph");
  graph.width = 600;
  graph.height = 140;
  graph.setAttribute("role", "img");
  graph.setAttribute("aria-label", "FPS over the last 30 seconds");
  // Adds a titled group of boxes and returns a setter for each one
  const statGroup = (title, labels) => {
    const grid = make("div", "fps-stats");
    fpsPanel.append(make("div", "set-head", title), grid);
    return labels.map((label) => {
      const box = make("div", "fps-box");
      const value = make("div", "content-title", "--");
      const note = make("div", "set-hint");
      box.append(make("div", "", label), value, note);
      grid.append(box);
      return (text, small = "") => {
        value.textContent = text;
        note.textContent = small;
      };
    });
  };
  fpsPanel.append(fpsNow, make("div", "content-text", "frames per second"), graph);
  const [avgOut, highOut, lowOut, onePercentOut] = statGroup("Speed, last 30 seconds", ["Average", "Highest", "Lowest", "1% low"]);
  const [nowOut, slowOut, jitterOut, stutterOut] = statGroup("Smoothness", ["Frame time", "Slowest frame", "Jitter", "Stutters"]);
  const [memoryOut, elementsOut, loadOut, viewOut] = statGroup("This page", ["JS memory", "Elements", "Load time", "View size"]);
  let times = []; // every frame in the last 30 seconds: { at, ms }

  let samples = []; // one every half second, last 30 seconds
  let frameId = 0;
  let last = 0;
  let since = 0;
  let frames = 0;
  // Don't count time spent in another browser tab as a slow frame
  const forgetLast = () => (last = 0);

  const drawFps = () => {
    const values = samples.map((s) => s.fps);
    const has = values.length > 0;
    fpsNow.textContent = has ? Math.round(values[values.length - 1]) : "--";
    // Shows a frame time as FPS, with the milliseconds underneath
    const asFps = (out, ms) =>
      ms ? out(Math.round(1000 / ms), `${ms.toFixed(1)} ms`) : out("--", "-- ms");
    const average = has ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    asFps(avgOut, average && 1000 / average);
    asFps(highOut, has ? 1000 / Math.max(...values) : 0);
    asFps(lowOut, has ? 1000 / Math.min(...values) : 0);

    const all = times.map((f) => f.ms);
    const worst = [...all].sort((a, b) => b - a).slice(0, Math.ceil(all.length / 100));
    asFps(onePercentOut, worst.length ? worst.reduce((a, b) => a + b, 0) / worst.length : 0);
    nowOut(has ? `${(1000 / values[values.length - 1]).toFixed(1)} ms` : "--", "average now");
    slowOut(all.length ? `${Math.max(...all).toFixed(1)} ms` : "--", "worst single one");
    // Jitter is how much one frame differs from the next, on average
    const changes = all.slice(1).map((ms, i) => Math.abs(ms - all[i]));
    jitterOut(changes.length ? `${(changes.reduce((a, b) => a + b, 0) / changes.length).toFixed(1)} ms` : "--", "lower is better");
    stutterOut(all.filter((ms) => ms > 50).length, "frames over 50 ms");

    const heap = performance.memory?.usedJSHeapSize; // Chromium browsers only
    memoryOut(heap ? `${Math.round(heap / 1048576)} MB` : "--", heap ? "in use" : "not shared here");
    elementsOut(document.getElementsByTagName("*").length, "on the page");
    const loaded = performance.getEntriesByType("navigation")[0]?.loadEventEnd;
    loadOut(loaded ? `${(loaded / 1000).toFixed(2)} s` : "--", "first load");
    viewOut(`${window.innerWidth}\u00d7${window.innerHeight}`, `${+window.devicePixelRatio.toFixed(2)}x pixels`);
    const ctx = graph.getContext("2d");
    ctx.clearRect(0, 0, graph.width, graph.height);
    ctx.fillStyle = getComputedStyle(menu).getPropertyValue("--mark");
    const top = Math.max(60, ...values);
    values.forEach((v, i) => {
      const h = (v / top) * graph.height;
      const step = (graph.width * settings.fpsRate) / 30000;
      ctx.fillRect(i * step, graph.height - h, step * 0.8, h);
    });
  };

  const tick = (now) => {
    // Stop measuring once another panel replaces this one
    if (!fpsPanel.isConnected) {
      document.removeEventListener("visibilitychange", forgetLast);
      return;
    }
    if (!last) {
      since = now;
      frames = 0;
    } else {
      frames++;
      times.push({ at: now, ms: now - last });
    }
    last = now;
    if (now - since >= settings.fpsRate) {
      samples.push({ fps: (frames * 1000) / (now - since) });
      times = times.filter((f) => now - f.at <= 30000);
      while (samples.length > 30000 / settings.fpsRate) samples.shift();
      drawFps();
      since = now;
      frames = 0;
    }
    frameId = requestAnimationFrame(tick);
  };

  const showFps = () => {
    content.replaceChildren(fpsPanel);
    cancelAnimationFrame(frameId);
    samples = [];
    times = [];
    last = 0;
    drawFps();
    document.addEventListener("visibilitychange", forgetLast);
    run("FPS Viewer", () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(tick);
    });
  };

  // Settings
  const settingsPanel = make("div", "settings");
  const SAVE_KEY = "panettone-settings";
  const DEFAULTS = {
    theme: "Classic", opacity: 1, animations: true, shadow: true,
    fpsRate: 500, scan: "Normal", shortcut: true, locked: false, remember: false, dots: false,
  };
  const settings = { ...DEFAULTS };
  const SCANS = {
    Light: { depth: 4, total: 2000 },
    Normal: { depth: 8, total: 6000 },
    Deep: { depth: 12, total: 20000 },
  };

  // Values follow the order of THEME_KEYS
  const THEME_KEYS = ["bg", "top", "foot", "line", "hover", "ink", "soft", "head", "mark"];
  const THEMES = {
    Classic: ["#f6e3bf", "#e3ae66", "#ecca93", "#ebcf9d", "#efd4a4", "#4a2f1b", "#6e4c30", "#3b2616", "#c98f48"],
    Chocolate: ["#33221a", "#8a5a3c", "#4a3125", "#5a3d2e", "#503528", "#fbeada", "#dcc0a8", "#fff6ea", "#d79a6b"],
    Pistachio: ["#e8f0d2", "#a9c474", "#cddca6", "#d0dfab", "#d9e6b8", "#2f3d17", "#51622f", "#24300f", "#7f9c48"],
    Berry: ["#fbe3e8", "#e58ca3", "#f2bcc9", "#f3c6d1", "#f6d0d9", "#551c2d", "#813a4f", "#3f101f", "#c4607b"],
    Midnight: ["#1c2238", "#46548c", "#29314f", "#343d61", "#303959", "#e9ecfa", "#bcc3e0", "#ffffff", "#8c9be0"],
  };

  // Puts every setting into effect
  const applySettings = () => {
    THEME_KEYS.forEach((key, i) => menu.style.setProperty(`--${key}`, THEMES[settings.theme][i]));
    menu.style.opacity = settings.opacity;
    menu.classList.toggle("still", !settings.animations);
    menu.classList.toggle("flat", !settings.shadow);
    Object.assign(LIMIT, SCANS[settings.scan]);
    menu.classList.toggle("dots", settings.dots);
    for (const tab of [infoTab, ...easyTabs]) {
      tab.title = settings.dots ? RISKS[tab.dataset.risk].text : "";
    }
    for (const button of settingsPanel.querySelectorAll("[data-key]")) {
      const on = String(settings[button.dataset.key]) === button.dataset.value;
      button.setAttribute("aria-pressed", String(on));
    }
  };

  // Saved only when asked, because the site can see its own storage
  const saveSettings = () => {
    try {
      if (settings.remember) localStorage.setItem(SAVE_KEY, JSON.stringify(settings));
      else localStorage.removeItem(SAVE_KEY);
    } catch {
      // Storage is switched off on some sites
    }
  };

  const loadSettings = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      // Ignore anything that isn't one of the choices on offer
      for (const button of settingsPanel.querySelectorAll("[data-key]")) {
        const { key, value } = button.dataset;
        if (saved && String(saved[key]) === value) settings[key] = saved[key];
      }
    } catch {
      // Nothing usable saved
    }
    applySettings();
  };

  const change = (key, value) => {
    if (key === "theme") paint(""); // drop any color set with panettone.theme()
    settings[key] = value;
    applySettings();
    saveSettings();
  };

  const resetSettings = () => {
    Object.assign(settings, DEFAULTS);
    paint("");
    applySettings();
    saveSettings();
  };

  const section = (title) => settingsPanel.append(make("div", "set-head", title));

  // One line: a name, a short hint and the buttons to pick from
  const choice = (label, hint, key, options) => {
    const row = make("div", "set-row");
    const words = make("div", "set-words");
    words.append(make("div", "content-title", label), make("div", "set-hint", hint));
    const group = make("div", "set-options");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    for (const [text, value] of options) {
      const button = make("button", "tab swatch");
      button.type = "button";
      button.dataset.key = key;
      button.dataset.value = String(value);
      if (key === "theme") {
        const chip = make("span", "chip");
        chip.style.background = THEMES[value][1];
        button.append(chip);
      }
      button.append(text);
      button.addEventListener("click", () => change(key, value));
      group.append(button);
    }
    row.append(words, group);
    settingsPanel.append(row);
  };
  const ON_OFF = [["On", true], ["Off", false]];

  const actions = (...list) => {
    const group = make("div", "set-options");
    for (const [text, className, onClick] of list) {
      const button = make("button", `tab ${className}`, text);
      button.type = "button";
      button.addEventListener("click", onClick);
      group.append(button);
    }
    settingsPanel.append(group);
  };

  section("Appearance");
  choice("Color", "Theme for the whole menu", "theme", Object.keys(THEMES).map((name) => [name, name]));
  choice("See-through", "How solid the menu is", "opacity", [["Solid", 1], ["85%", 0.85], ["70%", 0.7]]);

  section("Performance");
  choice("Animations", "Fades and button presses", "animations", ON_OFF);
  choice("Shadow", "Off is lighter to draw", "shadow", ON_OFF);
  choice("FPS updates", "How often the viewer redraws", "fpsRate", [["Fast", 250], ["Normal", 500], ["Slow", 1000]]);
  choice("Scan size", "Site Stripper, from the next scan", "scan", Object.keys(SCANS).map((name) => [name, name]));

  section("Controls");
  choice("Shortcut", "Alt + P hides or shows", "shortcut", ON_OFF);
  choice("Lock in place", "Stops dragging and resizing", "locked", ON_OFF);
  const corner = make("div", "set-hint", "Move to a corner");
  settingsPanel.append(corner);
  actions(
    ["Top left", "action", () => moveTo(0, 0)],
    ["Top right", "action", () => moveTo(Infinity, 0)],
    ["Bottom left", "action", () => moveTo(0, Infinity)],
    ["Bottom right", "action", () => moveTo(Infinity, Infinity)]
  );

  section("General");
  choice("Remember settings", "Saves them in this site's storage", "remember", ON_OFF);
  actions(["Reset menu", "action", () => commands.reset[0]()]);

  section("Safety");
  choice("Risk dots", "Rates each tab. Green is low risk, not a guarantee", "dots", ON_OFF);
  settingsPanel.append(
    make("div", "set-hint set-note", "Removes the menu and any settings it saved on this site.")
  );
  actions(["Destroy Shell", "action danger", () => {
    settings.remember = false;
    saveSettings();
    destroy();
  }]);

  // Site Stripper: finds what the page leaves in reach. Scanning only reads.
  const stripper = make("div", "stripper");
  const stripBar = make("div", "strip-bar");
  const stripButton = make("button", "tab danger", "Strip Site");
  stripButton.type = "button";
  const search = make("input", "strip-input");
  search.placeholder = "Search names or values";
  search.setAttribute("aria-label", "Search results");
  stripBar.append(stripButton, search);
  const chips = make("div", "strip-chips");
  const stripLog = make("div", "strip-log", "Press Strip Site to scan this page.");
  stripper.append(stripBar, chips, stripLog);

  const PRIVATE = /token|secret|passw|auth|session|jwt|bearer|api[-_]?key|csrf|cred|e-?mail|eyJ[\w-]{10,}\./i;
  const IMPORTANT = /score|coin|money|cash|gold|gem|health|\bhp|lives|level|speed|damage|ammo|player|game|inventory|price|config|setting|state|user|admin|debug|cheat/i;
  const LIMIT = { depth: 8, total: 6000, keys: 100, shown: 100 };
  const CATEGORIES = ["Values", "Objects", "Functions", "Storage", "Page"];

  let found = null; // results of the last scan: { roots, all, cut }
  let category = "Values";

  // A short preview; anything that looks like a login detail is hidden
  const preview = (name, value) => {
    if (PRIVATE.test(name)) return "(hidden: may be private)";
    if (typeof value === "function") {
      return /^class\b/.test(Function.prototype.toString.call(value)) ? "class" : `function(${value.length} args)`;
    }
    if (Array.isArray(value)) return `Array(${value.length})`;
    if (value && typeof value === "object") {
      const type = Object.prototype.toString.call(value).slice(8, -1);
      return type === "Map" || type === "Set" ? `${type}(${value.size})` : type;
    }
    const text = typeof value === "string" ? JSON.stringify(value) : String(value);
    if (PRIVATE.test(text)) return "(hidden: may be private)";
    return text.length > 80 ? `${text.slice(0, 80)}...` : text;
  };

  // A node is one findable thing: where it lives and how to read it
  const prop = (path, label, holder, key, self = holder, fixed = false) =>
    ({ path, label, holder, key, self, fixed });

  // Reads a node without running the page's getters
  const read = (node) => {
    if (node.store) return { value: node.store.getItem(node.key), writable: true };
    if ("value" in node) return { value: node.value, writable: false };
    const d = Object.getOwnPropertyDescriptor(node.holder, node.key);
    if (!d) return { gone: true };
    if (!("value" in d)) return { getter: true };
    return { value: d.value, writable: d.writable && !node.fixed };
  };

  // Page elements and other windows are not worth opening
  const canOpen = (value) => {
    if (!value || (typeof value !== "object" && typeof value !== "function")) return false;
    try {
      return !(value instanceof Node) && value.window !== value;
    } catch {
      return false;
    }
  };

  // Everything one level inside a node
  const childrenOf = (node) => {
    const out = [];
    try {
      const { value } = read(node);
      if (!canOpen(value) || PRIVATE.test(node.label)) return out;
      const path = node.path;
      const dot = (key) =>
        /^\d+$/.test(key) ? `${path}[${key}]`
        : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}`
        : `${path}[${JSON.stringify(key)}]`;
      const add = (holder, key) =>
        out.push(prop(dot(key), key, holder, key, value, node.fixed));
      const type = Object.prototype.toString.call(value).slice(8, -1);

      if (type === "Map" || type === "Set") {
        let i = 0;
        for (const [key, item] of value.entries()) {
          if (i >= LIMIT.keys) break;
          const simple = ["string", "number"].includes(typeof key);
          const label = type === "Map" && simple ? String(key) : String(i);
          const child = { path: `${path}<${label}>`, label, fixed: node.fixed, value: item };
          // Map entries can be edited in place
          if (type === "Map") Object.assign(child, { map: value, mapKey: key });
          out.push(child);
          i++;
        }
      } else if (Array.isArray(value) || ArrayBuffer.isView(value)) {
        const length = Math.min(value.length || 0, LIMIT.keys);
        for (let i = 0; i < length; i++) add(value, String(i));
      }

      if (!Array.isArray(value) && !ArrayBuffer.isView(value)) {
        const skip = typeof value === "function" ? ["length", "name", "prototype", "caller", "arguments"] : [];
        const own = Object.getOwnPropertyNames(value).filter((k) => !skip.includes(k));
        own.slice(0, LIMIT.keys).forEach((key) => add(value, key));
        // Methods from the site's own classes, including parent classes
        const seen = new Set(own);
        let proto = typeof value === "object" ? Object.getPrototypeOf(value) : null;
        while (proto && proto !== Object.prototype) {
          const made = Object.getOwnPropertyDescriptor(proto, "constructor")?.value;
          if (!made || Function.prototype.toString.call(made).includes("[native code]")) break;
          for (const key of Object.getOwnPropertyNames(proto)) {
            if (key === "constructor" || seen.has(key)) continue;
            seen.add(key);
            add(proto, key);
          }
          proto = Object.getPrototypeOf(proto);
        }
      }
    } catch {
      // Some objects refuse to be read; show what was collected
    }
    return out;
  };

  // Names a blank page has, so only the site's own are listed
  const builtIns = () => {
    const frame = make("iframe");
    frame.style.display = "none";
    try {
      document.documentElement.appendChild(frame);
      return new Set(Object.getOwnPropertyNames(frame.contentWindow));
    } catch {
      return null;
    } finally {
      frame.remove();
    }
  };

  // Which list a node belongs in
  const sortInto = (node) => {
    const { value } = read(node);
    if (typeof value === "function") return "Functions";
    return value && typeof value === "object" ? "Objects" : "Values";
  };

  // Level by level, so shallow things are found before the limit is hit
  const walk = (starts) => {
    const all = [];
    const seen = new Set([window]);
    let queue = starts.map((node) => [node, 0]);
    let cut = false;
    for (let i = 0; i < queue.length; i++) {
      const [node, depth] = queue[i];
      if (all.length >= LIMIT.total) {
        cut = true;
        break;
      }
      try {
        const { value, gone } = read(node);
        if (gone) continue;
        all.push(node);
        if (!canOpen(value) || seen.has(value)) continue;
        seen.add(value);
        if (depth >= LIMIT.depth) cut = true;
        else for (const child of childrenOf(node)) queue.push([child, depth + 1]);
      } catch {
        // Leave out anything that throws
      }
    }
    return { all, cut };
  };

  const storageNodes = () => {
    const out = [];
    for (const kind of ["localStorage", "sessionStorage"]) {
      try {
        const store = window[kind];
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          if (key === SAVE_KEY) continue;
          out.push({ path: `${kind}: ${key}`, label: key, key, store });
        }
      } catch {
        // Storage is switched off on some sites
      }
    }
    try {
      for (const pair of document.cookie.split("; ").filter(Boolean)) {
        const [key, ...rest] = pair.split("=");
        out.push({ path: `cookie: ${key}`, label: key, value: rest.join("=") });
      }
    } catch {
      // Cookies are blocked in some frames
    }
    return out;
  };

  // Data written into the page itself. All read-only.
  const pageNodes = () => {
    const out = [];
    const add = (path, label, value) => out.push({ path, label, value, fixed: true });
    const nameOf = (el) =>
      el.id ? `#${el.id}` : el.name ? `${el.localName}[${el.name}]` : el.localName;
    for (const [key, value] of new URLSearchParams(location.search)) add(`url: ${key}`, key, value);
    for (const meta of document.querySelectorAll("meta[name][content]")) {
      add(`meta: ${meta.name}`, meta.name, meta.content);
    }
    for (const input of document.querySelectorAll("input[type=hidden]")) {
      add(`hidden field: ${nameOf(input)}`, input.name || input.id, input.value);
    }
    let count = 0;
    for (const el of document.querySelectorAll("*")) {
      for (const [key, value] of Object.entries(el.dataset || {})) {
        if (count++ >= 300) break;
        add(`${nameOf(el)} data: ${key}`, key, value);
      }
    }
    document.querySelectorAll('script[type$="json"]').forEach((script, i) => {
      const label = script.id || `block ${i + 1}`;
      try {
        add(`json: ${label}`, label, JSON.parse(script.textContent));
      } catch {
        // Not valid JSON
      }
    });
    return out;
  };

  // Only values that survive a round trip through JSON can be typed back in
  const isData = (value, depth = 0) => {
    if (value === null || ["string", "boolean"].includes(typeof value)) return true;
    if (typeof value === "number") return Number.isFinite(value);
    if (depth > 3 || typeof value !== "object") return false;
    const proto = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) return false;
    if (Object.keys(value).length > 200) return false;
    return Object.keys(value).every((key) => {
      const d = Object.getOwnPropertyDescriptor(value, key);
      return !PRIVATE.test(key) && "value" in d && isData(d.value, depth + 1);
    });
  };

  // Works out what can be shown and done for one node right now
  const describe = (node) => {
    const now = read(node);
    if (now.gone) return { text: "(gone)", note: "" };
    if (now.getter) return { text: "(getter, not read)", note: "can't edit" };
    const { value } = now;
    const text = preview(node.label, value);
    if (text.startsWith("(hidden")) return { text, note: "private" };
    if (typeof value === "function") {
      return text === "class" ? { text, note: "" } : { text, action: "Run" };
    }
    const writable = !node.fixed && (node.map ? true : now.writable);
    const editable =
      value === null || ["string", "number", "boolean"].includes(typeof value) ||
      (Array.isArray(value) && isData(value) && !PRIVATE.test(JSON.stringify(value)));
    if (!writable) return { text, note: canOpen(value) ? "" : "read-only" };
    return editable ? { text, action: "Edit" } : { text, note: "" };
  };

  const write = (node, next) => {
    if (node.store) node.store.setItem(node.key, next);
    else if (node.map) {
      node.map.set(node.mapKey, next);
      node.value = next;
    } else if (!Reflect.set(node.self, node.key, next)) throw new Error("the page refused the change");
  };

  // The Run or Edit form under a row
  const makeForm = (node, action, refresh) => {
    const running = action === "Run";
    const current = () => (node.map ? node.map.get(node.mapKey) : read(node).value);
    const form = make("div");
    const fields = make("div", "strip-form");
    const input = make("input", "strip-input");
    const go = make("button", "tab small", running ? "Run now" : "Save");
    go.type = "button";
    const result = make("div", "strip-result");
    if (running) {
      input.placeholder = current().length ? 'values, e.g. 5, "gold"' : "no values needed";
    } else {
      const now = current();
      input.value = typeof now === "string" ? now : JSON.stringify(now);
    }
    input.setAttribute("aria-label", running ? `Values for ${node.path}` : `New value for ${node.path}`);
    fields.append(input, go);
    form.append(fields, result);

    // Errors from the page's own code are shown here, not on the status light
    const apply = async () => {
      try {
        if (running) {
          let args;
          try {
            args = JSON.parse(`[${input.value}]`);
          } catch {
            result.textContent = 'Separate values with commas and put text in "quotes".';
            return;
          }
          result.textContent = "Running...";
          const out = await Reflect.apply(current(), node.self, args);
          result.textContent = `Ran. Returned: ${preview(node.label, out)}`;
        } else {
          let next = input.value;
          if (typeof current() !== "string") {
            try {
              next = JSON.parse(input.value);
            } catch {
              result.textContent = "Type a number, true, false, null or a list like [1, 2].";
              return;
            }
          }
          write(node, next);
          refresh();
          result.textContent = "Saved. The page may overwrite it again.";
        }
      } catch (err) {
        result.textContent = `Failed: ${err?.message || err}`;
      }
    };
    go.addEventListener("click", apply);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) apply();
    });
    return { form, input };
  };

  // One row. Objects get an arrow that opens what is inside, as deep as it goes.
  const makeRow = (node, short) => {
    const row = make("div", "strip-row");
    const line = make("div", "strip-line");
    const arrow = make("button", "strip-arrow", "\u25B8");
    arrow.type = "button";
    const label = make("span", "strip-label");
    const name = make("span", "strip-name");
    const value = make("span", "strip-value");
    label.append(name, value);
    line.append(arrow, label);
    row.append(line);

    let info;
    const refresh = () => {
      try {
        info = describe(node);
      } catch {
        info = { text: "(could not read)", note: "" };
      }
      name.textContent = `${IMPORTANT.test(node.label) ? "\u2605 " : ""}${short ? node.label : node.path}`;
      value.textContent = ` ${info.text}`;
    };
    refresh();

    const inner = childrenOf(node);
    if (inner.length) {
      let box = null;
      arrow.setAttribute("aria-expanded", "false");
      arrow.setAttribute("aria-label", `Open ${node.path}`);
      arrow.addEventListener("click", () => {
        if (box) {
          box.remove();
          box = null;
        } else {
          box = make("div", "strip-inner");
          box.append(...ranked(childrenOf(node)).map((child) => makeRow(child, true)));
          row.append(box);
        }
        arrow.textContent = box ? "\u25BE" : "\u25B8";
        arrow.setAttribute("aria-expanded", String(Boolean(box)));
      });
    } else {
      arrow.disabled = true;
      arrow.textContent = "";
    }

    if (info.action) {
      const open = make("button", "tab small", info.action);
      open.type = "button";
      line.append(open);
      let form = null;
      open.addEventListener("click", () => {
        if (form) {
          form.remove();
          form = null;
          return;
        }
        const made = makeForm(node, info.action, refresh);
        form = made.form;
        line.after(form);
        made.input.focus({ preventScroll: true });
      });
    } else if (info.note) {
      line.append(make("span", "strip-note", info.note));
    }
    return row;
  };

  // Likely important names go first
  const ranked = (nodes) =>
    [...nodes].sort((a, b) => IMPORTANT.test(b.label) - IMPORTANT.test(a.label));

  // Which nodes each category lists
  const listFor = (title) => {
    if (title === "Storage" || title === "Page") return found[title];
    // Functions are gathered from every depth; the others open like folders
    const pool = title === "Functions" ? found.all : found.roots;
    return pool.filter((node) => sortInto(node) === title);
  };

  const matches = (node, query) => {
    if (node.path.toLowerCase().includes(query)) return true;
    const now = read(node);
    if (now.getter || now.gone || (now.value && typeof now.value === "object")) return false;
    if (typeof now.value === "function") return false;
    const text = preview(node.label, now.value);
    return !text.startsWith("(hidden") && text.toLowerCase().includes(query);
  };

  // Draws the current category, or search results from everything
  const renderStrip = () => {
    if (!found) return;
    const query = search.value.trim().toLowerCase();
    for (const chip of chips.children) {
      chip.setAttribute("aria-pressed", String(!query && chip.dataset.name === category));
    }
    const pool = query
      ? [...found.all, ...found.Storage, ...found.Page].filter((node) => {
          try {
            return matches(node, query);
          } catch {
            return false;
          }
        })
      : listFor(category);
    const rows = ranked(pool).slice(0, LIMIT.shown).map((node) => makeRow(node, false));
    stripLog.replaceChildren(...rows);
    if (pool.length > LIMIT.shown) {
      stripLog.append(make("div", "strip-more", `${pool.length - LIMIT.shown} more. Search to narrow it down.`));
    }
    if (!pool.length) {
      stripLog.textContent = query ? "No matches." : `No ${category.toLowerCase()} found on this page.`;
    }
    if (found.cut) {
      stripLog.append(make("div", "strip-more", "This page is very large or deep, so search may miss some things. Open objects by hand to go further."));
    }
    stripLog.scrollTop = 0;
  };

  const strip = () => {
    const known = builtIns();
    const roots = [];
    for (const key of Object.getOwnPropertyNames(window)) {
      if (known?.has(key) || /^(\d+$|panettone)/.test(key)) continue;
      try {
        const node = prop(key, key, window, key);
        const { value } = read(node);
        // Without a blank page to compare with, skip the browser's own functions
        if (!known && typeof value === "function" && String(value).includes("[native code]")) continue;
        roots.push(node);
      } catch {
        // Some properties refuse to be read; leave them out
      }
    }
    const Page = pageNodes();
    // Search also looks inside the page's JSON blocks
    const deep = walk([...roots, ...Page.filter((n) => typeof n.value === "object")]);
    found = {
      roots,
      all: deep.all.filter((n) => !Page.includes(n)),
      cut: deep.cut,
      Storage: storageNodes(),
      Page,
    };

    chips.replaceChildren(
      ...CATEGORIES.map((title) => {
        const chip = make("button", "tab small", `${title} ${listFor(title).length}`);
        chip.type = "button";
        chip.dataset.name = title;
        chip.addEventListener("click", () => {
          category = title;
          search.value = "";
          renderStrip();
        });
        return chip;
      })
    );
    renderStrip();
    return known ? true : { warning: "could not compare with a blank page, results may include extras" };
  };
  stripButton.addEventListener("click", () => run("Site Stripper", strip));
  let typing = 0;
  search.addEventListener("input", () => {
    clearTimeout(typing);
    typing = setTimeout(renderStrip, 150);
  });
  // Keep typing from triggering the page's keyboard shortcuts
  for (const type of ["keydown", "keyup", "keypress"]) {
    stripper.addEventListener(type, (e) => e.stopPropagation());
  }

  // Console: keeps the page's logs and errors from the moment Panettone loads
  const consolePanel = make("div", "stripper");
  const consoleBar = make("div", "strip-bar");
  const clearButton = make("button", "tab small", "Clear");
  clearButton.type = "button";
  const filter = make("input", "strip-input");
  filter.placeholder = "Filter messages";
  filter.setAttribute("aria-label", "Filter messages");
  consoleBar.append(filter, clearButton);
  const consoleLog = make("div", "strip-log");
  consoleLog.setAttribute("role", "log");
  consolePanel.append(consoleBar, consoleLog);

  const MAX_LOGS = 200;
  let logs = []; // { level, text }

  const asText = (value) => {
    try {
      if (value instanceof Error) return value.stack || String(value);
      if (typeof value === "string") return value;
      if (value && typeof value === "object") return JSON.stringify(value) ?? String(value);
      return String(value);
    } catch {
      return "(could not show this value)";
    }
  };

  const logRow = ({ level, text }) => {
    const row = make("div", `strip-row log-${level}`, text);
    row.style.whiteSpace = "pre-wrap";
    return row;
  };
  const shows = (entry) => entry.text.toLowerCase().includes(filter.value.trim().toLowerCase());

  const renderLogs = () => {
    consoleLog.replaceChildren(...logs.filter(shows).map(logRow));
    consoleLog.scrollTop = consoleLog.scrollHeight;
  };

  const addLog = (level, args) => {
    let list = [...args];
    // Drop the styling that goes with %c
    if (typeof list[0] === "string" && list[0].includes("%c")) {
      const styles = list[0].split("%c").length - 1;
      list = [list[0].replaceAll("%c", ""), ...list.slice(1 + styles)];
    }
    const entry = { level, text: list.map(asText).join(" ").slice(0, 1000) };
    logs.push(entry);
    const dropped = logs.length > MAX_LOGS ? logs.shift() : null;
    if (!consolePanel.isConnected) return;
    if (dropped && shows(dropped)) consoleLog.firstChild?.remove();
    if (!shows(entry)) return;
    // Only follow new messages if already at the bottom
    const atEnd = consoleLog.scrollHeight - consoleLog.scrollTop - consoleLog.clientHeight < 20;
    consoleLog.append(logRow(entry));
    if (atEnd) consoleLog.scrollTop = consoleLog.scrollHeight;
  };

  let listening = true;
  const hooks = ["log", "info", "warn", "error", "debug"].map((level) => {
    const original = console[level];
    const wrapper = function (...args) {
      Reflect.apply(original, console, args);
      if (listening) addLog(level, args);
    };
    console[level] = wrapper;
    return { level, original, wrapper };
  });
  const onError = (e) => addLog("error", [`Uncaught: ${e.message}`]);
  const onRejection = (e) => addLog("error", ["Unhandled rejection:", e.reason]);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  // Puts the page's console back
  const unhook = () => {
    listening = false;
    for (const { level, original, wrapper } of hooks) {
      // Leave it alone if something else wrapped it after us
      if (console[level] === wrapper) console[level] = original;
    }
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };

  clearButton.addEventListener("click", () => {
    logs = [];
    renderLogs();
  });
  filter.addEventListener("input", renderLogs);
  for (const type of ["keydown", "keyup", "keypress"]) {
    consolePanel.addEventListener(type, (e) => e.stopPropagation());
  }

  // Autoclicker: clicks wherever the mouse is pointing
  const clickPanel = make("div");
  const cpsNow = make("div", "fps-now", "0");
  const cpsInput = make("input", "strip-input");
  cpsInput.type = "text"; // a number box's arrows push the value off center
  cpsInput.inputMode = "numeric";
  cpsInput.value = "10";
  cpsInput.style.cssText = "flex: none; box-sizing: border-box; width: 90px; text-align: center;";
  cpsInput.setAttribute("aria-label", "Clicks per second, 1 to 100");
  let cps = 10;
  const applyButton = make("button", "tab small", "Apply");
  applyButton.type = "button";
  const cpsRow = make("div", "strip-form");
  cpsRow.style.cssText = "justify-content: center; margin-bottom: 14px;";
  cpsRow.append(cpsInput, applyButton);
  const divider = make("div");
  divider.style.cssText = "margin-top: 14px; border-top: 2px solid var(--line);";
  let shortcut = "F4"; // a key combination, or "Mouse1", "Mouse2" and so on
  let choosing = false;
  const keyButton = make("button", "tab action");
  keyButton.type = "button";
  const showShortcut = () => {
    keyButton.textContent = choosing
      ? "Press a key or a non-left mouse button (Esc cancels)"
      : shortcut.replace(/Key|Digit/, "").replace("Mouse1", "Middle click").replace("Mouse2", "Right click");
  };
  keyButton.addEventListener("click", () => {
    stopClicks();
    choosing = true;
    showShortcut();
  });
  clickPanel.append(
    cpsNow,
    make("div", "content-text", "current clicks per second"),
    make("div", "content-title", "Custom CPS (1 to 100)"),
    cpsRow,
    make("div", "content-title", "Start / stop shortcut (select to change)"),
    keyButton,
    divider
  );
  showShortcut();

  // Under the line: how the shortcut behaves
  let hold = false;
  const modeRow = make("div", "strip-form");
  modeRow.style.justifyContent = "center";
  const modeHint = make("div", "set-hint");
  const modeButtons = ["Toggle", "Hold"].map((name) => {
    const el = make("button", "tab small", name);
    el.type = "button";
    el.style.minWidth = "72px";
    el.addEventListener("click", () => setMode(name === "Hold"));
    modeRow.append(el);
    return el;
  });
  const setMode = (next) => {
    stopClicks();
    hold = next;
    modeButtons.forEach((el, i) => el.setAttribute("aria-pressed", String(Boolean(i) === hold)));
    modeHint.textContent = hold
      ? "Clicks only while you hold the shortcut"
      : "Press once to start, press again to stop";
  };
  clickPanel.append(make("div", "content-title", "Mode"), modeRow, modeHint);
  divider.style.marginBottom = "10px";

  let clicking = 0;
  let meter = 0;
  let recent = [];
  let mouse = null; // last mouse position
  const stopClicks = () => {
    clearTimeout(clicking);
    clearInterval(meter);
    clicking = 0;
    recent = [];
    cpsNow.textContent = "0";
  };
  const startClicks = () => {
    const gap = 1000 / cps;
    let due = performance.now() + gap;
    const clickOnce = () => {
      // Aim each click at an even beat, and skip missed beats instead of bunching them up
      due += gap;
      const now = performance.now();
      if (due < now) due = now + gap;
      clicking = setTimeout(clickOnce, due - now);
      const target = mouse && document.elementFromPoint(mouse.x, mouse.y);
      // Never click the menu itself
      if (!target || target === host) return;
      target.dispatchEvent(new MouseEvent("click", {
        bubbles: true, cancelable: true, composed: true, clientX: mouse.x, clientY: mouse.y,
      }));
      recent.push(performance.now());
    };
    clicking = setTimeout(clickOnce, gap);
    meter = setInterval(() => {
      recent = recent.filter((at) => performance.now() - at <= 1000);
      cpsNow.textContent = recent.length;
    }, 200);
  };
  // The new speed takes effect on Apply or Enter
  const applyCps = () => {
    cps = Math.max(1, Math.min(Math.round(Number(cpsInput.value)) || cps, 100));
    cpsInput.value = cps;
    if (!clicking) return;
    stopClicks();
    startClicks();
  };
  applyButton.addEventListener("click", applyCps);
  setMode(false);
  cpsInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyCps();
  });
  for (const type of ["keydown", "keyup", "keypress"]) {
    cpsInput.addEventListener(type, (e) => e.stopPropagation());
  }

  // Keys and mouse buttons either set the shortcut or use it
  const press = (e, name) => {
    if (choosing) {
      e.preventDefault();
      e.stopPropagation();
      if (name !== "Escape") shortcut = name;
      choosing = false;
      showShortcut();
    } else if (name === shortcut) {
      e.preventDefault();
      if (!clicking) startClicks();
      else if (!hold) stopClicks();
    }
  };
  const onClickKey = (e) => {
    if (e.repeat || /^(Control|Alt|Shift|Meta)/.test(e.key)) return;
    const mods = [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta"].filter(Boolean);
    // A plain key shouldn't fire while someone is typing
    const typingIn = e.composedPath()[0];
    if (!choosing && !mods.length && (typingIn.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(typingIn.tagName))) return;
    press(e, [...mods, e.code].join("+"));
  };
  const onMouseButton = (e) => {
    if (e.button !== 0) press(e, `Mouse${e.button}`);
  };
  // In Hold mode, letting go of any part of the shortcut stops the clicking
  const onRelease = (e) => {
    if (!hold || !clicking) return;
    const parts = shortcut.split("+");
    const name = e.type === "mouseup" ? `Mouse${e.button}` : e.code;
    const modifier = { Control: "Ctrl", Alt: "Alt", Shift: "Shift", Meta: "Meta" }[e.key];
    if (name === parts.at(-1) || parts.includes(modifier)) stopClicks();
  };
  // A release can be missed if the window loses focus
  const onBlur = (e) => {
    if (hold && e.target === window) stopClicks();
  };
  const onMouseMove = (e) => (mouse = { x: e.clientX, y: e.clientY });
  const onMenu = (e) => {
    if (shortcut === "Mouse2") e.preventDefault();
  };
  const listeners = [
    ["keydown", onClickKey], ["mousedown", onMouseButton], ["mousemove", onMouseMove], ["contextmenu", onMenu],
    ["keyup", onRelease], ["mouseup", onRelease], ["blur", onBlur],
  ];
  for (const [type, fn] of listeners) window.addEventListener(type, fn, true);
  const removeClicker = () => {
    stopClicks();
    for (const [type, fn] of listeners) window.removeEventListener(type, fn, true);
  };

  // Ad Blocker: hides ads rather than deleting them, so mistakes can be undone.
  // It never presses a page's X or Skip button, because fake ones open more ads.
  const adPanel = make("div", "settings");
  const AD_HOSTS = /(^|\.)(doubleclick\.net|googlesyndication\.com|googleadservices\.com|adnxs\.com|amazon-adsystem\.com|taboola\.com|outbrain\.com|mgid\.com|revcontent\.com|criteo\.(com|net)|pubmatic\.com|rubiconproject\.com|openx\.net|adform\.net)$/i;
  const AD_SELECTOR = [
    "ins.adsbygoogle", '[id^="google_ads_"]', '[id^="div-gpt-ad"]', "[data-ad-slot]",
    '[id^="taboola-"]', ".OUTBRAIN", '[id^="rc-widget"]',
    ".ad-banner", ".ad-container", ".ad-slot", ".advertisement",
  ].join(",");
  let hidden = []; // newest last: { el, style, frames, sound, unlocked }
  const kept = new WeakSet(); // brought back by the user, so leave these alone
  let autoBlock = false; // true while auto block is on
  let adTimer = 0;
  let shield = null; // covers the page while picking, so ads never get the click
  let outline = null;

  const blocking = { boxes: true, videos: true, scams: true };
  const KINDS = { boxes: "Ad box", videos: "Video ad", scams: "Scam pop-up", picked: "Picked by you" };
  let autoplayOff = false;
  const paused = new WeakSet(); // paused once, so pressing play still works
  let openWrapper = null;
  let realOpen = null;
  let tabsBlocked = 0;

  const adButton = (text, className, onClick) => {
    const button = make("button", `tab ${className}`, text);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  };
  const adHead = (title) => adPanel.append(make("div", "set-head", title));
  // Same layout as Settings: name and hint on the left, On / Off on the right
  const adSwitch = (label, hint, get, set) => {
    const row = make("div", "set-row");
    const words = make("div", "set-words");
    const hintLine = make("div", "set-hint", hint);
    words.append(make("div", "content-title", label), hintLine);
    const group = make("div", "set-options");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    const buttons = [true, false].map((on) =>
      adButton(on ? "On" : "Off", "swatch", () => {
        set(on);
        showAds();
      })
    );
    group.append(...buttons);
    row.append(words, group);
    adPanel.append(row);
    return () => {
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(get() === !i)));
      return hintLine;
    };
  };

  const pickButton = adButton("", "action", () => (shield ? stopPicking() : startPicking()));
  pickButton.style.cssText = "width: 100%; padding: 10px; margin-bottom: 14px;";
  adPanel.append(pickButton);

  adHead("Protection");
  const categorySwitch = (label, hint, key) =>
    adSwitch(label, hint, () => blocking[key], (on) => {
      blocking[key] = on;
      if (!on) hidden.filter((item) => item.kind === key).forEach((item) => showItem(item, false));
      else if (autoBlock) run("Ad Blocker", scanAds);
    });
  const switches = [
    adSwitch("Auto block", "Hides the things below as they appear", () => Boolean(autoBlock), (on) => setAutoBlock(on)),
    categorySwitch("Ad boxes", "Banners and sponsored story grids", "boxes"),
    categorySwitch("Video ads", "Floating videos with a close or skip button", "videos"),
    categorySwitch("Scam pop-ups", "Fake virus warnings and prize claims", "scams"),
  ];

  adHead("Extras");
  switches.push(
    adSwitch("Stop autoplay", "Pauses videos that start by themselves", () => autoplayOff, (on) => setAutoplay(on))
  );
  const tabSwitch = adSwitch("Block new tabs", "", () => Boolean(openWrapper), (on) => setTabBlock(on));

  const listHead = make("div", "set-head");
  const hiddenList = make("div");
  const restoreButton = adButton("Show everything", "action", () => {
    setAutoBlock(false);
    restoreAds();
    showAds();
  });
  adPanel.append(listHead, hiddenList, restoreButton);

  const showAds = () => {
    switches.forEach((refresh) => refresh());
    tabSwitch().textContent = tabsBlocked
      ? `${tabsBlocked} stopped. Turn off if a login won't open`
      : "Stops the page opening pop-up tabs";
    pickButton.textContent = shield ? "Click the ad to hide it (Esc to finish)" : "Pick an ad to hide";
    listHead.textContent = `Hidden (${hidden.length})`;
    hiddenList.replaceChildren(
      ...hidden.map((item) => {
        const row = make("div", "set-row");
        row.append(make("div", "", `${KINDS[item.kind]} \u00b7 ${item.size}`), adButton("Show", "small", () => showItem(item)));
        return row;
      })
    );
    if (!hidden.length) hiddenList.append(make("div", "set-hint set-note", "Nothing hidden yet."));
    restoreButton.style.display = hidden.length > 1 ? "" : "none";
  };

  const hideAd = (el, kind) => {
    if (hidden.some((item) => item.el === el || item.el.contains(el))) return;
    const inside = (selector) => [...(el.matches(selector) ? [el] : []), ...el.querySelectorAll(selector)];
    // Hidden media keeps making noise, so stop it too
    const sound = inside("video, audio").filter((m) => !m.paused);
    sound.forEach((m) => m.pause());
    const frames = inside("iframe[src]").map((frame) => [frame, frame.getAttribute("src")]);
    frames.forEach(([frame]) => frame.setAttribute("src", "about:blank"));
    const box = el.getBoundingClientRect();
    const size = `${Math.round(box.width)}\u00d7${Math.round(box.height)}`;
    const item = { el, kind, size, style: el.getAttribute("style"), frames, sound, unlocked: [] };
    el.style.setProperty("display", "none", "important");
    // Full-screen pop-ups often stop the page from scrolling
    if (box.width * box.height > window.innerWidth * window.innerHeight * 0.5) {
      for (const page of [document.documentElement, document.body]) {
        if (getComputedStyle(page).overflowY !== "hidden") continue;
        item.unlocked.push([page, page.getAttribute("style")]);
        page.style.setProperty("overflow", "auto", "important");
      }
    }
    hidden.push(item);
    showAds();
  };

  const setStyle = (el, style) =>
    style === null ? el.removeAttribute("style") : el.setAttribute("style", style);

  // keep = true means auto block should leave it alone from now on
  const showItem = (item, keep = true) => {
    hidden.splice(hidden.indexOf(item), 1);
    if (keep) kept.add(item.el);
    setStyle(item.el, item.style);
    item.unlocked.forEach(([page, style]) => setStyle(page, style));
    item.frames.forEach(([frame, src]) => frame.setAttribute("src", src));
    item.sound.forEach((m) => m.play()?.catch(() => {}));
    showAds();
  };

  const restoreAds = () => {
    while (hidden.length) showItem(hidden[hidden.length - 1]);
  };

  // Climbs to wrappers about the same size, so no empty frame or stray X is left
  const wrapperOf = (el) => {
    let box = el.getBoundingClientRect();
    while (el.parentElement && ![document.body, document.documentElement].includes(el.parentElement)) {
      const outer = el.parentElement.getBoundingClientRect();
      if (outer.width > box.width + 24 || outer.height > box.height + 56) break;
      el = el.parentElement;
      box = outer;
    }
    return el;
  };

  const isAdFrame = (frame) => {
    try {
      return AD_HOSTS.test(new URL(frame.src, location.href).hostname);
    } catch {
      return false;
    }
  };

  const hasCloseButton = (box) =>
    [...box.querySelectorAll('button, [role="button"], [aria-label], [class*="close" i], [class*="skip" i]')].some((el) =>
      [el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].some((words) =>
        /^\s*(x|\u00d7|\u2715|\u2716|close( (this )?(ad|video))?|skip( (this )?(ad|video))?( in \d+)?|dismiss( ad)?)\s*$/i.test(words || "")
      ) || /(^|[-_ ])(close|skip)([-_ ]|$)/i.test(el.getAttribute("class") || "")
    );

  // The floating or stuck box around a video, if it has a way to close it
  const floatingBox = (video) => {
    for (let el = video; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (!["fixed", "sticky"].includes(getComputedStyle(el).position)) continue;
      return !el.matches("header, nav, main, article") && el.textContent.length < 1500 && hasCloseButton(el) ? el : null;
    }
    return null;
  };

  const SCAM = /virus(es)? (detected|found)|your (computer|pc|device|phone) (is|has been|may be) (infected|at risk|locked|compromised)|you('ve| have) (been selected|won)|congratulations,? you|claim your (free )?(prize|reward|gift)|call (microsoft|apple|windows) support/i;

  // Only pop-ups with little text, so articles about scams are left alone
  const scamBoxes = () =>
    [...document.querySelectorAll("div, section, aside, dialog")].filter((el) => {
      const text = el.textContent;
      if (text.length > 600 || !SCAM.test(text)) return false;
      return el.matches("dialog, [role=dialog], [role=alertdialog]") || ["fixed", "sticky"].includes(getComputedStyle(el).position);
    });

  const pauseAutoplay = () => {
    for (const video of document.querySelectorAll("video[autoplay]")) {
      if (paused.has(video)) continue;
      paused.add(video);
      video.autoplay = false;
      video.pause();
    }
  };

  const scanAds = () => {
    // Some pages switch an ad back on after it is hidden
    for (const { el } of hidden) {
      if (el.style.display !== "none") el.style.setProperty("display", "none", "important");
    }
    // Most specific first, so each item gets the right label
    const ads = [
      ...(blocking.scams ? scamBoxes().map((el) => [el, "scams"]) : []),
      ...(blocking.videos ? [...document.querySelectorAll("video")].map(floatingBox).filter(Boolean).map((el) => [el, "videos"]) : []),
      ...(blocking.boxes
        ? [...document.querySelectorAll(AD_SELECTOR), ...[...document.querySelectorAll("iframe[src]")].filter(isAdFrame)].map((el) => [el, "boxes"])
        : []),
    ];
    for (const [ad, kind] of ads) {
      const target = wrapperOf(ad);
      const box = target.getBoundingClientRect();
      // Skip empty slots and anything the user asked to keep
      if (box.width < 20 || box.height < 20 || kept.has(ad) || kept.has(target)) continue;
      hideAd(target, kind);
    }
    return hidden.length;
  };

  // Watches for late content while auto block or stop autoplay is on
  let pageWatcher = null;
  const watchPage = () => {
    pageWatcher?.disconnect();
    clearTimeout(adTimer);
    adTimer = 0;
    pageWatcher = null;
    if (!autoBlock && !autoplayOff) return;
    pageWatcher = new MutationObserver(() => {
      if (adTimer) return;
      adTimer = setTimeout(() => {
        adTimer = 0;
        if (autoplayOff) pauseAutoplay();
        if (autoBlock) run("Ad Blocker", scanAds);
      }, 500);
    });
    pageWatcher.observe(document.documentElement, { childList: true, subtree: true });
  };

  const setAutoplay = (on) => {
    autoplayOff = on;
    if (on) pauseAutoplay();
    watchPage();
  };

  const setTabBlock = (on) => {
    if (on === Boolean(openWrapper)) return;
    if (on) {
      realOpen = window.open;
      openWrapper = () => {
        tabsBlocked++;
        showAds();
        return null;
      };
      window.open = openWrapper;
    } else {
      if (window.open === openWrapper) window.open = realOpen;
      openWrapper = null;
    }
  };

  const setAutoBlock = (on) => {
    autoBlock = on;
    watchPage();
    if (on) run("Ad Blocker", scanAds);
    showAds();
  };

  const under = (x, y) => {
    const el = document.elementsFromPoint(x, y).find(
      (el) => ![shield, outline, host, document.body, document.documentElement].includes(el)
    );
    return el ? wrapperOf(el) : null;
  };

  const stopPicking = () => {
    shield?.remove();
    outline?.remove();
    shield = outline = null;
    window.removeEventListener("keydown", onPickKey, true);
    showAds();
  };
  const onPickKey = (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    stopPicking();
  };

  const startPicking = () => {
    stopClicks();
    shield = make("div");
    outline = make("div");
    const layer = "all: initial; position: fixed; z-index: 2147483647;";
    shield.style.cssText = `${layer} inset: 0; cursor: crosshair;`;
    outline.style.cssText = `${layer} display: none; pointer-events: none; box-sizing: border-box; border: 3px solid #d93a34; background: rgba(217, 58, 52, 0.18);`;
    shield.addEventListener("pointermove", (e) => {
      const box = under(e.clientX, e.clientY)?.getBoundingClientRect();
      outline.style.display = box ? "block" : "none";
      if (box) Object.assign(outline.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    });
    shield.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.isTrusted) return; // the autoclicker must not hide things
      const target = under(e.clientX, e.clientY);
      if (!target) return;
      outline.style.display = "none";
      run("Ad Blocker", () => hideAd(target, "picked") ?? true);
    });
    for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup"]) {
      shield.addEventListener(type, (e) => e.stopPropagation());
    }
    // Added before the menu in the page, so the menu stays on top
    document.documentElement.insertBefore(shield, host);
    document.documentElement.insertBefore(outline, host);
    window.addEventListener("keydown", onPickKey, true);
    showAds();
  };

  showAds();

  const removeAdBlocker = () => {
    stopPicking();
    setAutoBlock(false);
    setAutoplay(false);
    setTabBlock(false);
    restoreAds();
  };

  // Time & Date: the time in your own zone, or one you pick
  const clockPanel = make("div");
  const clockNow = make("div", "fps-now");
  const clockDate = make("div", "content-text");
  const clockZone = make("div", "content-text");
  clockDate.style.marginBottom = "2px";
  // Every UTC offset in use from +14 down to -12, including half and quarter hours
  const OFFSETS = [
    14, 13.75, 13, 12.75, 12, 11, 10.5, 10, 9.5, 9, 8.75, 8, 7, 6.5, 6, 5.75, 5.5, 5, 4.5, 4,
    3.5, 3, 2, 1, 0, -1, -2, -2.5, -3, -3.5, -4, -5, -6, -7, -8, -9, -9.5, -10, -11, -12,
  ];
  const offsetName = (hours) => {
    const minutes = Math.abs(hours * 60);
    const part = minutes % 60 ? `:${minutes % 60}` : "";
    return `UTC${hours < 0 ? "\u2212" : "+"}${Math.floor(minutes / 60)}${part}`;
  };
  const ZONES = [["Automatic", ""], ...OFFSETS.map((hours) => [offsetName(hours), hours])];
  let zone = ""; // hours from UTC; empty means the device's own zone
  let hourCycle = "h23";
  let clockTimer = 0;

  const drawClock = () => {
    const now = new Date();
    const own = -now.getTimezoneOffset() / 60;
    const hours = zone === "" ? own : zone;
    // Shift the moment by the offset, then read it as if it were UTC
    const shifted = new Date(now.getTime() + hours * 3600000);
    clockDate.textContent = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit", month: "long", year: "numeric", timeZone: "UTC",
    }).format(shifted);
    clockNow.textContent = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit", minute: "2-digit", hourCycle, timeZone: "UTC",
    }).format(shifted);
    clockZone.textContent = zone === "" ? `${offsetName(own)} (your time zone)` : offsetName(zone);
  };

  // A titled, evenly spaced grid where one button is picked at a time
  const clockChoice = (title, columns, options, get, set) => {
    const grid = make("div", "set-options");
    grid.style.cssText = `display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr));`;
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", title);
    const buttons = options.map(([text, value]) => {
      const button = make("button", "tab swatch", text);
      button.type = "button";
      button.style.justifyContent = "center";
      if (value === "") button.style.gridColumn = "1 / -1";
      button.addEventListener("click", () => {
        set(value);
        mark();
        drawClock();
      });
      grid.append(button);
      return button;
    });
    const mark = () =>
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(get() === options[i][1])));
    mark();
    clockPanel.append(make("div", "set-head", title), grid);
  };

  clockPanel.append(clockNow, clockDate, clockZone);
  clockChoice("Format", 2, [["24 hour", "h23"], ["12 hour", "h12"]], () => hourCycle, (v) => (hourCycle = v));
  clockChoice("Time zone", 4, ZONES, () => zone, (v) => (zone = v));

  const showClock = () => {
    content.replaceChildren(clockPanel);
    clearInterval(clockTimer);
    run("Time & Date", drawClock);
    clockTimer = setInterval(() => {
      // Stop once another panel replaces this one
      if (clockPanel.isConnected) drawClock();
      else clearInterval(clockTimer);
    }, 1000);
  };

  // Timer: counts down, and keeps going while you use other tabs
  const timerPanel = make("div");
  const timerNow = make("div", "fps-now");
  const timerNote = make("div", "content-text");
  timerNote.setAttribute("role", "status");
  let setFor = 300000; // the length Reset goes back to
  let remaining = setFor;
  let endAt = 0; // 0 while stopped
  let timerTick = 0;
  let audio = null;
  let repeat = false;
  const bar = make("div");
  bar.style.cssText = "height: 8px; margin: 4px 0 12px; border-radius: 99px; background: var(--hover); overflow: hidden;";
  const barFill = make("div");
  barFill.style.cssText = "height: 100%; background: var(--mark);";
  bar.append(barFill);

  const timerGrid = (columns) => {
    const grid = make("div", "set-options");
    grid.style.cssText = `display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr));`;
    return grid;
  };
  const timerButton = (text, onClick) => {
    const button = make("button", "tab swatch", text);
    button.type = "button";
    button.style.justifyContent = "center";
    button.addEventListener("click", onClick);
    return button;
  };

  const fields = timerGrid(3);
  const [hoursIn, minutesIn, secondsIn] = ["Hours", "Minutes", "Seconds"].map((label) => {
    const box = make("div");
    const input = make("input", "strip-input");
    input.inputMode = "numeric";
    input.maxLength = 2;
    input.setAttribute("aria-label", label);
    input.style.cssText = "box-sizing: border-box; width: 100%; text-align: center; font-size: 15px;";
    box.append(input, make("div", "set-hint", label));
    fields.append(box);
    return input;
  });

  const drawTimer = () => {
    const left = endAt ? Math.max(0, endAt - Date.now()) : remaining;
    const total = Math.ceil(left / 1000);
    timerNow.textContent = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    startButton.textContent = endAt ? "Pause" : remaining > 0 && remaining < setFor ? "Resume" : "Start";
    for (const input of [hoursIn, minutesIn, secondsIn]) input.disabled = Boolean(endAt);
    barFill.style.width = `${setFor ? Math.min(100, (left / setFor) * 100) : 0}%`;
    repeatButton.textContent = `Repeat: ${repeat ? "On" : "Off"}`;
    repeatButton.setAttribute("aria-pressed", String(repeat));
    // Finish time in your own zone
    const ends = endAt
      ? `Ends at ${new Date(endAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`
      : "";
    if (!timerNote.textContent.startsWith("Time's up")) timerNote.textContent = ends;
  };

  const fillFields = () => {
    const total = setFor / 1000;
    hoursIn.value = Math.floor(total / 3600);
    minutesIn.value = Math.floor(total / 60) % 60;
    secondsIn.value = total % 60;
  };

  const stopTimer = () => {
    if (endAt) remaining = Math.max(0, endAt - Date.now());
    endAt = 0;
    clearInterval(timerTick);
  };

  // Three short beeps. Some sites or browsers may keep this silent.
  const beep = () => {
    if (!audio) return;
    for (const start of [0, 0.4, 0.8]) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = 880;
      volume.gain.value = 0.15;
      tone.connect(volume).connect(audio.destination);
      tone.start(audio.currentTime + start);
      tone.stop(audio.currentTime + start + 0.25);
    }
  };

  const startTimer = () => {
    if (remaining <= 0) remaining = setFor;
    if (!remaining) return;
    // Sound has to be set up from a click
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    } catch {
      audio = null;
    }
    timerNote.textContent = "";
    endAt = Date.now() + remaining;
    clearInterval(timerTick);
    timerTick = setInterval(() => {
      if (Date.now() >= endAt) {
        timerNote.textContent = "Time's up!";
        beep();
        if (repeat) {
          endAt = Date.now() + setFor;
          timerNote.textContent = "Time's up! Started again.";
        } else {
          stopTimer();
          // Bring the timer into view
          setCollapsed(false);
          const tab = easyTabs.find((t) => t.textContent === "Timer");
          if (!warned) selectTab(tab);
        }
      }
      drawTimer();
    }, 200);
  };

  const setTimer = (ms) => {
    stopTimer();
    setFor = remaining = ms;
    timerNote.textContent = "";
    drawTimer();
  };

  for (const input of [hoursIn, minutesIn, secondsIn]) {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "");
      setTimer((Number(hoursIn.value) * 3600 + Number(minutesIn.value) * 60 + Number(secondsIn.value)) * 1000);
    });
    for (const type of ["keydown", "keyup", "keypress"]) {
      input.addEventListener(type, (e) => e.stopPropagation());
    }
  }

  // Wipes the timer completely; used when another mod takes over
  const destroyTimer = () => {
    repeat = false;
    setTimer(300000);
    fillFields();
    audio?.close().catch(() => {});
    audio = null;
  };

  const startButton = timerButton("Start", () => {
    if (endAt) stopTimer();
    else startTimer();
    drawTimer();
  });
  const controls = timerGrid(2);
  controls.append(startButton, timerButton("Reset", () => {
    setTimer(setFor);
    fillFields();
  }));
  const repeatButton = timerButton("", () => {
    repeat = !repeat;
    drawTimer();
  });
  const extras = timerGrid(2);
  extras.append(
    timerButton("+1 min", () => {
      // Works while running, paused or stopped, up to 99:59:59
      const more = Math.min(60000, 359999000 - setFor);
      setFor += more;
      if (endAt) endAt += more;
      else remaining += more;
      timerNote.textContent = "";
      fillFields();
      drawTimer();
    }),
    repeatButton
  );
  const presets = timerGrid(4);
  presets.append(
    ...[1, 3, 5, 10, 15, 25, 30, 60].map((minutes) =>
      timerButton(`${minutes} min`, () => {
        setTimer(minutes * 60000);
        fillFields();
      })
    )
  );
  timerPanel.append(
    timerNow,
    bar,
    timerNote,
    controls,
    extras,
    make("div", "set-head", "Set time"),
    fields,
    make("div", "set-head", "Quick picks"),
    presets
  );
  fillFields();
  drawTimer();

  // Mod Template: a guide to panettone.addMod with examples you can copy
  const guidePanel = make("div", "settings");
  const guide = (title, words, code) => {
    guidePanel.append(make("div", "set-head", title), make("div", "set-note", words));
    if (!code) return;
    const source = code.join("\n");
    const block = make("pre", "code", source);
    const copy = make("button", "tab small", "Copy code");
    copy.type = "button";
    copy.style.marginBottom = "14px";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(source);
        copy.textContent = "Copied";
      } catch {
        // Some sites block the clipboard, so select the code instead
        const range = document.createRange();
        range.selectNodeContents(block);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = "Press Ctrl+C or Cmd+C";
      }
      setTimeout(() => (copy.textContent = "Copy code"), 2000);
    });
    guidePanel.append(block, copy);
  };

  guide("How mods work",
    "A mod is one JavaScript object with a name and some tabs. Paste it into the DevTools console and it takes the extra slot. EasyPanettone steps aside: the autoclicker and ad blocker pause and the timer is cleared. BACK returns you. Only paste code you understand, because a mod can do anything the page can.");

  guide("1. Your first mod",
    "name is required and shows above the tabs. info is optional and is added to the Information tab. A tab can be plain text.",
    [
      'panettone.addMod({',
      '  name: "My First Mod",',
      '  info: "Says hello.",',
      '  tabs: {',
      '    "Hello": "This tab is just text.",',
      '  },',
      '});',
    ]);

  guide("2. Text and buttons",
    "Give a tab a function to build it. It receives the panel. panel.text() adds a line and panel.button() adds a button. Both return the element, so you can change it later. Each function runs once, when the mod loads, not each time the tab is opened.",
    [
      'panettone.addMod({',
      '  name: "Counter",',
      '  tabs: {',
      '    "Count": (panel) => {',
      '      let count = 0;',
      '      const label = panel.text("Clicks: 0");',
      '      panel.button("Add one", () => {',
      '        count++;',
      '        label.textContent = "Clicks: " + count;',
      '      });',
      '    },',
      '  },',
      '});',
    ]);

  guide("3. Your own inputs",
    "The panel is a normal element, so you can add anything to it. Use createElement, not innerHTML, which some sites block. The classes strip-input, set-head and set-hint match the menu's look. Stop key events so typing does not trigger the page's shortcuts.",
    [
      'panettone.addMod({',
      '  name: "Greeter",',
      '  tabs: {',
      '    "Greet": (panel) => {',
      '      const input = document.createElement("input");',
      '      input.className = "strip-input";',
      '      input.placeholder = "Your name";',
      '      input.addEventListener("keydown", (e) => e.stopPropagation());',
      '      panel.append(input);',
      '      panel.button("Greet me", () => {',
      '        output.textContent = "Hi, " + (input.value || "friend") + "!";',
      '      });',
      '      const output = panel.text("");',
      '    },',
      '  },',
      '});',
    ]);

  guide("4. Clean up after yourself",
    "Anything that keeps going (intervals, event listeners, changes to the page) must be undone. Return a function from the tab and it runs when the user presses BACK or loads another mod.",
    [
      'panettone.addMod({',
      '  name: "Stopwatch",',
      '  tabs: {',
      '    "Watch": (panel) => {',
      '      let seconds = 0;',
      '      const label = panel.text("0 s");',
      '      const id = setInterval(() => {',
      '        label.textContent = ++seconds + " s";',
      '      }, 1000);',
      '      return () => clearInterval(id); // cleanup',
      '    },',
      '  },',
      '});',
    ]);

  guide("5. Use the status light",
    "Button actions and tab functions report to the light in the header. Return nothing for green, { warning: \"why\" } for yellow, null for purple and { blocked: \"why\" } for red. An error turns it purple or red. Red also opens the warning screen. Both can be async.",
    [
      'panettone.addMod({',
      '  name: "Page Tools",',
      '  tabs: {',
      '    "Headings": (panel) => {',
      '      const output = panel.text("");',
      '      panel.button("Find the main heading", () => {',
      '        const heading = document.querySelector("h1");',
      '        if (!heading) return { warning: "this page has no h1" };',
      '        output.textContent = heading.textContent;',
      '      });',
      '    },',
      '  },',
      '});',
    ]);

  guide("6. Loading and removing",
    "Loading a new mod replaces the old one. Use BACK, or the commands below. If you paste a mod before Panettone, add it to the queue and it loads when Panettone starts.",
    [
      'panettone.back();  // return to EasyPanettone',
      'panettone.help();  // list every command',
      '',
      '// Only for pasting BEFORE Panettone:',
      '(window.panettoneQueue ||= []).push({',
      '  name: "Early Mod",',
      '  tabs: { "Hi": "Loaded from the queue." },',
      '});',
    ]);

  guide("What makes a great mod",
    "Do one job well. Use a few clearly named tabs (\"Information\" is taken). Say what each button does and show the result. Start nothing risky until the user presses a button. Always clean up. Test it, press BACK, then load it again to check nothing was left running.");

  const easyTabs = [
    makeTab("FPS Viewer", showFps),
    makeTab("Site Stripper", () => content.replaceChildren(stripper)),
    makeTab("Console", () => {
      content.replaceChildren(consolePanel);
      renderLogs();
    }),
    makeTab("Autoclicker", () => content.replaceChildren(clickPanel)),
    makeTab("Ad Blocker", () => content.replaceChildren(adPanel)),
    makeTab("Time & Date", showClock),
    makeTab("Timer", () => content.replaceChildren(timerPanel)),
    makeTab("Mod Template", () => content.replaceChildren(guidePanel)),
    makeTab("Settings", () => content.replaceChildren(settingsPanel)),
  ];

  // Risk dots: how likely a tab is to get an account suspended or break a page
  const RISKS = {
    green: { color: "#2e9e52", text: "Low risk" },
    yellow: { color: "#ffd60a", text: "Some risk of suspension or breaking the page" },
    red: { color: "#d93a34", text: "High risk of suspension or breaking the page" },
  };
  const TAB_RISKS = {
    "Information": "green",
    "FPS Viewer": "green",
    "Site Stripper": "red",
    "Console": "green",
    "Autoclicker": "red",
    "Ad Blocker": "yellow",
    "Time & Date": "green",
    "Timer": "green",
    "Mod Template": "green",
    "Settings": "green",
  };
  for (const tab of [infoTab, ...easyTabs]) {
    const risk = TAB_RISKS[tab.textContent];
    const light = make("span", "risk");
    light.style.background = RISKS[risk].color;
    light.setAttribute("aria-hidden", "true");
    tab.dataset.risk = risk;
    tab.prepend(light);
  }

  // Warning screen, shown instead of the tabs while the light is red
  const warningPanel = make("div");
  const warningText = make("div", "content-text");
  const failedList = make("div", "content-text");
  const fixButton = make("button", "tab action danger", "Attempt Fix");
  fixButton.type = "button";
  const skipButton = make("button", "tab action", "Go back to menu");
  skipButton.type = "button";
  warningPanel.append(warningText, failedList, fixButton, skipButton);
  let warned = null; // what to restore afterwards; null when no warning is up
  const ignored = new Set(); // failures the user chose to go past

  // Swaps the whole tool. Information stays in every one.
  const setTool = (label, extraTabs) => {
    toolName.replaceChildren(make("span", "", label));
    if (current) {
      const back = make("button", "tab back", "BACK");
      back.type = "button";
      back.addEventListener("click", () => removeMod());
      toolName.prepend(back);
    }
    warned = null;
    tabs.style.display = "";
    tabButtons = [infoTab, ...extraTabs];
    tabs.replaceChildren(...tabButtons);
    selectTab(infoTab);
  };

  tool.append(tabs, content);
  body.append(toolName, tool);
  setTool("EasyPanettone Mod [Default]", easyTabs);

  menu.append(
    header,
    body,
    make("div", "footer", "Version 1.0.0 · Updated 2026-12-22")
  );
  const grip = make("div", "grip");
  grip.title = "Drag to resize";
  menu.appendChild(grip);
  root.appendChild(menu);
  document.documentElement.appendChild(host);

  // Status light: listed from least to most serious
  const STATUS = {
    green: { color: "#2e9e52", text: "All scripts work" },
    yellow: { color: "#ffd60a", text: "Scripts work, but not as intended" },
    purple: { color: "#8b46c9", text: "Something was missing or returned null" },
    red: { color: "#d93a34", text: "A script failed to load or run" },
  };
  const results = new Map(); // script name -> { state, detail }

  // The light shows the most serious result of all scripts
  const showStatus = () => {
    let worst = { state: "green", detail: "" };
    const order = Object.keys(STATUS);
    for (const [name, r] of results) {
      if (order.indexOf(r.state) > order.indexOf(worst.state)) {
        worst = { state: r.state, detail: `${name}: ${r.detail}` };
      }
    }
    const label = [STATUS[worst.state].text, worst.detail].filter(Boolean).join(" - ");
    dot.style.background = STATUS[worst.state].color;
    dot.title = label;
    dot.setAttribute("aria-label", label);
    updateWarning();
  };

  const failures = () => [...results].filter(([, r]) => r.state === "red");

  const openWarning = () => {
    const selected = tabButtons.find((t) => t.getAttribute("aria-selected") === "true");
    warned = { title: [...toolName.childNodes], tab: selected };
    toolName.replaceChildren(make("span", "", "WARNING"));
    tabs.style.display = "none";
    warningText.textContent = "This site is blocking one or more scripts from working.";
    fixButton.textContent = "Attempt Fix";
    fixButton.disabled = false;
    skipButton.style.display = "none";
    content.replaceChildren(warningPanel);
    content.scrollTop = 0;
  };

  const closeWarning = () => {
    const { title, tab } = warned;
    warned = null;
    toolName.replaceChildren(...title);
    tabs.style.display = "";
    selectTab(tab);
  };

  const updateWarning = () => {
    const red = failures();
    // A script that recovers can raise the warning again later
    for (const name of ignored) {
      if (results.get(name)?.state !== "red") ignored.delete(name);
    }
    failedList.textContent = red.map(([name, r]) => `${name}: ${r.detail}`).join("\n");
    failedList.style.cssText = "white-space: pre-wrap; overflow-wrap: anywhere; font-size: 11px;";
    if (!red.length) {
      if (warned) closeWarning();
    } else if (!warned && red.some(([name]) => !ignored.has(name))) {
      openWarning();
    }
  };

  fixButton.addEventListener("click", async () => {
    fixButton.disabled = true;
    fixButton.textContent = "Trying...";
    skipButton.style.display = "none";
    for (const [name, r] of failures()) await run(name, r.script);
    if (!warned) return; // everything works again
    warningText.textContent =
      "The fix did not work. The site is still blocking these, and Panettone cannot override the site's security rules.";
    fixButton.textContent = "Try again";
    fixButton.disabled = false;
    skipButton.style.display = "";
  });
  skipButton.addEventListener("click", () => {
    failures().forEach(([name]) => ignored.add(name));
    closeWarning();
  });

  // Every tool runs through here so the light stays accurate.
  // Return null for "not found", { warning: "..." } for "not as
  // intended", or { blocked: "..." } when something stopped it from working.
  const run = async (name, script) => {
    let state = "green";
    let detail = "";
    let value;
    try {
      value = await script();
      if (value === null) {
        state = "purple";
        detail = "returned null";
      } else if (value?.blocked) {
        state = "red";
        detail = value.blocked;
      } else if (value?.warning) {
        state = "yellow";
        detail = value.warning;
      }
    } catch (err) {
      const missing =
        err?.name === "ReferenceError" ||
        /\b(null|undefined)\b/.test(err?.message);
      state = missing ? "purple" : "red";
      detail = err?.message || String(err);
      console.error(`[Panettone] ${name}`, err);
    }
    results.set(name, { state, detail, script });
    showStatus();
    return value;
  };

  showStatus();
  // Like dual booting: EasyPanettone's running features pause while a mod is loaded
  let asleep = null; // what to switch back on; null while EasyPanettone is in use
  const pauseEasy = () => {
    if (asleep) return;
    asleep = {
      auto: autoBlock,
      autoplay: autoplayOff,
      tabs: Boolean(openWrapper),
      hidden: hidden.map(({ el, kind }) => ({ el, kind })),
    };
    destroyTimer();
    removeClicker();
    choosing = false;
    showShortcut();
    stopPicking();
    setAutoBlock(false);
    setAutoplay(false);
    setTabBlock(false);
    while (hidden.length) showItem(hidden[hidden.length - 1], false);
  };
  const resumeEasy = () => {
    if (!asleep) return;
    const was = asleep;
    asleep = null;
    for (const [type, fn] of listeners) window.addEventListener(type, fn, true);
    was.hidden.forEach(({ el, kind }) => el.isConnected && hideAd(el, kind));
    setAutoplay(was.autoplay);
    setTabBlock(was.tabs);
    setAutoBlock(was.auto);
  };

  // switching is true when another mod is about to take this one's place
  const removeMod = (switching) => {
    const mod = current;
    if (!mod) return;
    current = null;
    for (const cleanup of mod.cleanups) {
      try {
        cleanup();
      } catch (err) {
        console.error(`[Panettone] ${mod.name} cleanup`, err);
      }
    }
    mod.keys.forEach((key) => results.delete(key));
    setTool("EasyPanettone Mod [Default]", easyTabs);
    if (switching !== true) resumeEasy();
    showStatus();
  };

  // Loads a mod: { name, info, tabs: [{ name, load(panel) }] }.
  // load may return a cleanup function.
  const addMod = async (info) => {
    const name = String(info?.name ?? "").trim();
    // tabs can be { "Tab name": text or function } or a list of { name, load }
    const tabsIn = info?.tabs ?? {};
    const list = Array.isArray(tabsIn)
      ? tabsIn
      : Object.entries(tabsIn).map(([tabName, v]) => ({
          name: tabName,
          load: typeof v === "string" ? (panel) => void panel.text(v) : v,
        }));
    const valid = list.every(
      (t) => t?.name && t.name !== "Information" && typeof t.load === "function"
    );
    if (!name || !list.length || !valid) {
      console.warn("[Panettone] A mod needs a name and tabs, each with a name and load(panel).");
      return;
    }
    removeMod(true); // one mod at a time
    pauseEasy();
    const mod = { name, info: info.info, cleanups: [], keys: [] };
    current = mod;
    const pages = list.map((t) => {
      const panel = make("div");
      // Shortcuts so mods don't have to build elements by hand
      panel.text = (words) => {
        const el = make("div", "content-text", words);
        panel.append(el);
        return el;
      };
      panel.button = (label, onClick) => {
        const el = make("button", "tab action", label);
        el.type = "button";
        const key = `${name}: ${t.name} (${label})`;
        el.addEventListener("click", () => {
          if (!mod.keys.includes(key)) mod.keys.push(key);
          run(key, onClick);
        });
        panel.append(el);
        return el;
      };
      const tab = makeTab(t.name, () => content.replaceChildren(panel));
      return { tab, panel, load: t.load, key: `${name}: ${t.name}` };
    });
    setTool(name, pages.map((p) => p.tab));
    console.log(`[Panettone] Loaded mod: ${name}`);
    for (const p of pages) {
      if (current !== mod) return;
      mod.keys.push(p.key);
      await run(p.key, async () => {
        if (current !== mod) return;
        p.panel.replaceChildren();
        const value = await p.load(p.panel);
        if (typeof value !== "function") return value;
        if (current === mod) mod.cleanups.push(value);
        else value(); // removed while it was still loading
      });
    }
  };

  window.panettone = { run, addMod, removeMod };

  // Mods pasted before Panettone wait in this queue
  (window.panettoneQueue || []).splice(0).forEach(addMod);

  // Notice if something else (anti-cheat, or the page itself) removes the menu.
  // It stays removed; the console explains why it vanished.
  const watcher = new MutationObserver(() => {
    if (host.isConnected) return;
    results.set("menu", { state: "red", detail: "removed by the page" });
    showStatus();
    console.log(
      "%c[Panettone] The menu was removed by the page or an anti-cheat.",
      "color: #d93a34; font-weight: bold;"
    );
    destroy();
  });
  watcher.observe(document.documentElement, { childList: true });

  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

  // Moves the menu, never letting it leave the window
  const moveTo = (x, y) => {
    const maxX = document.documentElement.clientWidth - menu.offsetWidth - GAP;
    const maxY = window.innerHeight - menu.offsetHeight - GAP;
    host.style.setProperty("left", `${Math.max(GAP, Math.min(x, maxX))}px`, "important");
    host.style.setProperty("top", `${Math.max(GAP, Math.min(y, maxY))}px`, "important");
  };

  // Start in the top-right corner
  moveTo(Infinity, 20);

  // Up arrow hides the menu into a small button; down arrow brings it back
  let savedSize = null;
  const setCollapsed = (collapsed) => {
    if (collapsed) {
      savedSize = { width: menu.style.width, height: menu.style.height };
      menu.style.width = menu.style.height = "";
    } else if (savedSize) {
      Object.assign(menu.style, savedSize);
    }
    menu.classList.toggle("collapsed", collapsed);
    toggle.textContent = collapsed ? "\u25BC" : "\u25B2";
    toggle.title = collapsed ? "Show menu" : "Hide menu";
    toggle.setAttribute("aria-label", toggle.title);
    const box = host.getBoundingClientRect();
    moveTo(box.left, box.top);
    appear(menu, "scale(0.92)");
  };
  toggle.addEventListener("click", () =>
    setCollapsed(!menu.classList.contains("collapsed"))
  );
  setCollapsed(false);

  let drag = null;

  header.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target === toggle || settings.locked) return;
    const box = host.getBoundingClientRect();
    drag = { dx: e.clientX - box.left, dy: e.clientY - box.top };
    header.setPointerCapture(e.pointerId);
    header.classList.add("dragging");
    e.preventDefault();
  });

  header.addEventListener("pointermove", (e) => {
    if (drag) moveTo(e.clientX - drag.dx, e.clientY - drag.dy);
  });

  const endDrag = () => {
    drag = null;
    header.classList.remove("dragging");
  };
  header.addEventListener("pointerup", endDrag);
  header.addEventListener("lostpointercapture", endDrag);

  // Resize from the bottom-right corner, within the limits and the window
  let sizing = null;

  grip.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || settings.locked) return;
    sizing = { x: e.clientX, y: e.clientY, w: menu.offsetWidth, h: menu.offsetHeight };
    grip.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  grip.addEventListener("pointermove", (e) => {
    if (!sizing) return;
    const box = host.getBoundingClientRect();
    const roomW = document.documentElement.clientWidth - box.left - GAP;
    const roomH = window.innerHeight - box.top - GAP;
    const w = sizing.w + e.clientX - sizing.x;
    const h = sizing.h + e.clientY - sizing.y;
    menu.style.width = `${clamp(w, SIZE.minW, Math.min(SIZE.maxW, roomW))}px`;
    menu.style.height = `${clamp(h, SIZE.minH, Math.min(SIZE.maxH, roomH))}px`;
  });

  grip.addEventListener("lostpointercapture", () => (sizing = null));

  // Keep the menu on screen when the window is resized
  const onResize = () => {
    const box = host.getBoundingClientRect();
    moveTo(box.left, box.top);
  };
  window.addEventListener("resize", onResize);

  const onShortcut = (e) => {
    if (!settings.shortcut || !e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.code !== "KeyP") return;
    e.preventDefault();
    setCollapsed(!menu.classList.contains("collapsed"));
  };
  window.addEventListener("keydown", onShortcut, true);

  // Cleans up the old menu when the script is pasted again
  const destroy = () => {
    removeMod();
    unhook();
    removeClicker();
    removeAdBlocker();
    clearInterval(clockTimer);
    destroyTimer();
    watcher.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", onShortcut, true);
    cancelAnimationFrame(frameId);
    document.removeEventListener("visibilitychange", forgetLast);
    host.remove();
    delete window.panettone;
  };
  host.addEventListener("panettone:destroy", destroy);

  // Console commands
  const paint = (color) => {
    header.style.background = color;
    menu.querySelector(".footer").style.background = color;
  };
  const commands = {
    help: [() => console.table(Object.fromEntries(
      Object.entries(commands).map(([name, c]) => [`panettone.${name}`, c[1]])
    )), "help() - list the commands"],
    hide: [() => setCollapsed(true), "hide() - shrink to a button"],
    show: [() => setCollapsed(false), "show() - open the menu"],
    move: [(x, y) => moveTo(Number(x) || 0, Number(y) || 0), "move(100, 50) - place the menu"],
    resize: [(w, h) => {
      setCollapsed(false);
      menu.style.width = `${clamp(Number(w) || SIZE.w, SIZE.minW, SIZE.maxW)}px`;
      menu.style.height = `${clamp(Number(h) || SIZE.h, SIZE.minH, SIZE.maxH)}px`;
      onResize();
    }, "resize(700, 600) - change the size"],
    theme: [(color) => {
      if (!CSS.supports("color", color)) return console.warn("[Panettone] Not a color:", color);
      paint(color);
    }, 'theme("pink") - recolor the top and bottom'],
    spin: [() => {
      menu.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], 700);
    }, "spin() - spin the menu"],
    status: [() => dot.title, "status() - what the light means right now"],
    back: [() => removeMod(), "back() - return to EasyPanettone"],
    reset: [() => {
      setCollapsed(false);
      if (!current) resetSettings(); // EasyPanettone settings stay put under a mod
      menu.style.width = menu.style.height = "";
      moveTo(Infinity, 20);
    }, "reset() - default size, color and place"],
    close: [() => destroy(), "close() - remove Panettone"],
  };
  for (const [name, c] of Object.entries(commands)) window.panettone[name] = c[0];
  loadSettings();
  console.log("[Panettone] Ready. Type panettone.help() to see the commands.");
})();