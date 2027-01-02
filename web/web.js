// What the website adds to the game: full screen, updates, and fixes for how phone browsers behave.
(() => {
  if (location.hash === "#hero") { document.getElementById("wload")?.remove(); return; } // the player pages show one character in this window; nothing here is for them
  const VERSION = "__VERSION__", el = id => document.getElementById(id), root = document.documentElement;
  const make = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const agent = navigator.userAgent, pad = /iPad/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1), apple = pad || /iPhone|iPod/.test(agent);
  const asApp = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || (matchMedia("(display-mode: fullscreen)").matches && !document.fullscreenElement);

  if (apple && navigator.standalone === true) root.classList.add("homescreen");
  root.append(make("style", { textContent: `
html,body{overscroll-behavior:none;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}
input{-webkit-user-select:text;user-select:text}
#uname,#fname{font-size:max(16px,calc(16px/var(--z,1)))} /* iPhones zoom the whole page in on smaller ones */
/* Opened from the Home Screen, an iPhone starts the page too short by the height of the clock, and only stretches it for a page of 100vh.
   It answers "fullscreen" or "standalone" depending on the manifest, so both count. */
@media(display-mode:standalone),(display-mode:fullscreen){html{height:100vh}}
html.homescreen{height:100vh}
@media(orientation:portrait){html.homescreen{padding-top:calc(env(safe-area-inset-top,0px) + 18px)}} /* below the blur that iOS 26 lays under the clock */
:root{padding-bottom:0} /* the game runs down behind the bar at the bottom of an iPhone */
#tmain #tfull{position:absolute;right:max(14px,calc(env(safe-area-inset-right,0px)/var(--z,1)));top:12px;width:auto;margin:0;padding:7px 13px;font-size:13px;box-shadow:2px 2px 0 var(--ink)}
#bellask,#belltest{width:100%;margin:0 0 12px}
#fsys .cfoot{justify-content:flex-end}
#fsys ol{margin:4px 0 12px;padding:0;list-style:none;counter-reset:n}#fsys li{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:center;padding:8px 0;font:600 16px/1.35 var(--head);color:var(--fg)}
#fsys li::before{counter-increment:n;content:counter(n);display:grid;place-items:center;width:34px;height:34px;font:italic 800 19px var(--head);color:#170b30;background:#ffc857;border-radius:3px}
#fsys svg{width:19px;height:22px;margin:0 3px;vertical-align:-4px;fill:none;stroke:#5fb8ff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#fsys p{margin:0;font:600 14px/1.4 var(--head);color:#c9bfe6}#fsys #fsgo{background:#ffc857}` }));

  // ---- full screen ----
  const now = () => document.fullscreenElement || document.webkitFullscreenElement;
  const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
  async function toggle() {
    try {
      if (now()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: "hide" });
        // where the browser allows it, Escape opens menus instead of leaving full screen
        if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(["Escape"]).catch(() => {});
      }
    } catch (e) { if (apple) steps(); }
  }

  // iPhones only give the whole screen to pages opened from the Home Screen
  const share = '<svg viewBox="0 0 19 22" aria-hidden="true"><path d="M6 8H2v12h15V8h-4M9.500 14V2M5.500 5.500l4-4 4 4"/></svg>';
  const card = make("div", { id: "fsys", className: "card", hidden: true });
  card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true"); card.setAttribute("aria-labelledby", "fshead");
  card.innerHTML = `<div><h1 id="fshead">Play full screen</h1><ol><li><span>Tap Share ${share} in your browser. If you can't see it, tap the menu button first</span></li><li><span>Scroll down and tap Add to Home Screen, then Add</span></li><li><span>Open Yakovia from its new icon</span></li></ol><p id="fsnote"></p><div class="cfoot"><button id="fshere">Play here</button><button id="fsgo">Got it</button></div></div>`;
  document.body.append(card);
  const started = () => { try { return slots.list.some(Boolean); } catch (e) { return false; } };
  let then = null;
  function steps(next) {
    then = next || null;
    el("fsnote").textContent = started()
      ? "The icon starts with its own fresh save. The characters you made here stay on this page."
      : "Do this before you start: the icon keeps its own save, apart from this page.";
    el("fshere").hidden = !then; el("fsgo").hidden = !!then;
    card.hidden = false; el(then ? "fshere" : "fsgo").focus({ preventScroll: true });
  }
  const shut = () => { card.hidden = true; const go = then; then = null; if (go) go(); };
  el("fsgo").onclick = el("fshere").onclick = shut;
  card.addEventListener("click", e => { if (e.target === card) { then = null; shut(); } });
  card.addEventListener("keydown", e => { e.stopPropagation(); if (e.code === "Escape") { then = null; shut(); } });

  if (!asApp() && (can || apple)) {
    const press = () => can ? toggle() : steps(), names = [];
    const big = make("button", { id: "tfull", onclick: () => { big.blur(); press(); } }), small = make("button", { onclick: () => { small.blur(); if (!can) closeBag(); press(); } });
    names.push(big, small);
    el("tnotes").before(big);
    el("showhow").parentElement.before(make("div", { className: "set" }, make("b", { textContent: "Screen" }), small));
    const label = () => { for (const b of names) b.textContent = now() ? "Leave full screen" : "Full screen"; };
    for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, label);
    label();
    // On an iPhone, say it once before the first character is made: progress does not move to the icon
    if (!can) { const play = el("tplay"), go = play.onclick; let told = false; play.onclick = () => { if (told || started()) return go(); told = true; steps(go); }; }
  }

  // ---- told when a new version is out ----
  // Only if they ask for it. An iPhone allows it for the icon on the Home Screen, not for a page in the browser
  const BELL = "https://yakovia-rooms.yakovia.workers.dev/bell", rings = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (rings || (apple && !asApp())) {
    const spots = [], b = (id, cls) => { const e = make("button", { id, className: cls || "" }); spots.push(e); e.onclick = () => { e.blur(); ask(); }; return e; };
    const why = make("p", { className: "note", id: "bellnote", hidden: true });
    let on = false, busy = false;
    const test = make("button", { id: "belltest", className: "ghost", textContent: "Send a test", hidden: true });
    const draw = said => {
      for (const e of spots) { e.textContent = busy ? "One moment" : e.id === "bellset" ? (on ? "On" : "Off") : "Tell me when there's an update"; e.disabled = busy; if (e.id === "bellset") e.setAttribute("aria-pressed", on); else e.hidden = on; }
      test.hidden = !on; test.disabled = busy;
      if (said !== undefined) { why.textContent = said; why.hidden = !said; }
    };
    const reg = () => navigator.serviceWorker.getRegistration(), held = async () => { const r = await reg(); return r ? r.pushManager.getSubscription() : null; };
    const tell = (at, on) => fetch(BELL, { method: "POST", body: JSON.stringify({ at, on }) }).then(async r => { if (!r.ok) throw 0; return r.json(); });
    test.onclick = async () => {
      test.blur(); if (busy) return; busy = true; draw("");
      let said = "Sent. It should show up in a few seconds.";
      try {
        const s = await held(); if (!s) throw 0;
        await (await caches.open("yakovia-bell")).put("test", new Response(String(Date.now())));
        const r = await fetch(BELL, { method: "POST", body: JSON.stringify({ at: s.endpoint, test: true }) }); if (!r.ok || !(await r.json()).sent) throw 0;
      } catch (e) { said = "The test couldn't be sent. Turn update alerts off and on, then try again."; }
      busy = false; draw(said);
    };
    async function ask() {
      if (busy) return;
      if (!rings) { if (el("bag") && !el("bag").hidden) closeBag(); steps(); return; }
      busy = true; draw("");
      let said = "";
      try {
        if (on) { const s = await held(); if (s) { await tell(s.endpoint, false).catch(() => {}); await s.unsubscribe(); } on = false; }
        else if (await Notification.requestPermission() !== "granted") said = "Notifications are off for Yakovia. You can allow them in your " + (apple ? "iPhone's Settings app, under Notifications" : "browser's settings for this page") + ".";
        else {
          const r = await reg(); if (!r) throw 0;
          const key = (await (await fetch(BELL)).json()).key, raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
          const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
          if (!(await tell(s.endpoint, true)).on) { await s.unsubscribe(); throw 0; }
          on = true; said = "You'll get a notification when a new version is out.";
        }
      } catch (e) { said = "That didn't work. Check your internet and try again."; }
      busy = false; draw(said);
    }
    el("showhow").parentElement.before(make("div", { className: "set" }, make("b", { textContent: "Update alerts" }), b("bellset")), why, test);
    el("nlist").before(b("bellask", "ghost"));
    draw();
    // the browser can drop it by itself, so look at what it really holds. Saying it again keeps the server's side right too
    if (rings) addEventListener("load", () => setTimeout(async () => { try { const s = await held(); on = !!s && Notification.permission === "granted"; draw(); if (on) tell(s.endpoint, true).catch(() => {}); } catch (e) {} }, 3000));
  }

  // ---- phone browser habits that get in a game's way ----
  for (const n of ["gesturestart", "gesturechange"]) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  document.addEventListener("dblclick", e => e.preventDefault());
  // the keyboard can leave the page pushed up
  document.addEventListener("focusout", () => setTimeout(() => { if (!/INPUT/.test(document.activeElement.tagName)) scrollTo(0, 0); }, 60));
  // ask the browser not to clear saved games when space runs low
  if (navigator.storage && navigator.storage.persist) addEventListener("pointerup", () => navigator.storage.persist().catch(() => {}), { once: true });

  // ---- version and updates ----
  el("tver").textContent = "v" + VERSION; el("tver").hidden = false;
  let waiting = null;
  window.YakoviaWeb = {
    cancelUpdate() {},
    startUpdate() {
      let done = false; const again = () => { if (!done) { done = true; location.reload(); } };
      navigator.serviceWorker.addEventListener("controllerchange", again); setTimeout(again, 4000);
      waiting.postMessage("update");
    },
  };
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    const offer = async w => {
      waiting = w;
      const text = await fetch("sw.js", { cache: "no-store" }).then(r => r.text()).catch(() => ""), v = /Yakovia (\d+(?:\.\d+)+)/.exec(text);
      appUpdate("offer", v ? v[1] : "(new version)");
    };
    const watch = w => w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
    const begin = () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      if (reg.installing) watch(reg.installing);
      reg.addEventListener("updatefound", () => reg.installing && watch(reg.installing));
      // a page opened from the Home Screen can stay open for days
      let last = Date.now();
      document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - last > 6e5) { last = Date.now(); reg.update().catch(() => {}); } });
    }).catch(() => {});
    document.readyState === "complete" ? begin() : addEventListener("load", begin);
  }

  // the first picture is ready
  requestAnimationFrame(() => requestAnimationFrame(() => { const w = el("wload"); w.classList.add("done"); setTimeout(() => w.remove(), 500); }));
})();
