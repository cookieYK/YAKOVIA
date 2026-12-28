// Runs the web game in its own window and offers updates from GitHub releases.
const { app, BrowserWindow, ipcMain, net, protocol, screen } = require("electron");
const { autoUpdater, CancellationToken } = require("electron-updater");
const fs = require("fs");
const path = require("path");
const { nextPace } = require("./pace.js");
const { pathToFileURL } = require("url");

const GAME = path.join(__dirname, "game");
const VERSION = require("./game/version.json");
// Saved games belong to this address, so changing it would make players lose them.
const HOME = "game://yakovia/";
const FAILED = "The update didn't work. You can keep playing and try again later.";

protocol.registerSchemesAsPrivileged([
  { scheme: "game", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

// On a Steam Deck, or anything else opened from Steam's big screen, fill the screen: there is no F11 key there.
const BIG = process.platform === "linux" && (process.env.SteamDeck === "1" || process.env.SteamGamepadUI === "1" || process.env.XDG_CURRENT_DESKTOP === "gamescope");

// On a laptop with two graphics chips, use the fast one.
app.commandLine.appendSwitch("force_high_performance_gpu");

// Linux: some desktops hold a program at 60 pictures a second in the newer display mode (Wayland), whatever the screen can
// do. The game reports its speed; when it is held back, the next start tries the older mode (X11), and stays there only
// if that turns out faster. A start that is only a try is forgotten at once, so that a failed one can't repeat itself.
const PACE_FILE = path.join(app.getPath("userData"), "display.json");
const CAN_SWITCH = process.platform === "linux" && !BIG && !!process.env.WAYLAND_DISPLAY && !!process.env.DISPLAY;
let pace = {};
try { pace = JSON.parse(fs.readFileSync(PACE_FILE, "utf8")) || {}; } catch {}
const X11 = CAN_SWITCH && pace.mode === "x11";
const keepPace = (next) => {
  pace = next;
  try { fs.writeFileSync(PACE_FILE, JSON.stringify(pace)); } catch {}
};
if (X11) {
  app.commandLine.appendSwitch("ozone-platform", "x11");
  if (!pace.sure) keepPace({ mode: "", tries: pace.tries });
}

let win, download;

// Calls the pop-up built into the game.
const tell = (what, value = "") => {
  if (!win || win.isDestroyed()) return;
  win.webContents
    .executeJavaScript(`window.appUpdate&&appUpdate(${JSON.stringify(what)},${JSON.stringify(String(value))})`)
    .catch(() => {});
};

function serve(request) {
  const url = new URL(request.url);
  const file = path.join(GAME, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
  if (url.host !== "yakovia" || !file.startsWith(GAME + path.sep)) return new Response(null, { status: 404 });
  return net.fetch(pathToFileURL(file).href).catch(() => new Response(null, { status: 404 }));
}

function open() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 480,
    minHeight: 480,
    title: "Yakovia",
    backgroundColor: "#2a1b52",
    autoHideMenuBar: true,
    fullscreen: BIG,
    webPreferences: { preload: path.join(__dirname, "preload.js"), spellcheck: false },
  });
  win.removeMenu();
  win.on("page-title-updated", (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  win.webContents.on("before-input-event", (e, key) => {
    if (key.type === "keyDown" && key.key === "F11") win.setFullScreen(!win.isFullScreen());
  });
  win.webContents.once("did-finish-load", checkForUpdate);
  win.loadURL(HOME);
}

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
autoUpdater.on("error", (e) => console.warn("Update:", e.message));
autoUpdater.on("download-progress", (p) => tell("progress", Math.floor(p.percent)));

// Stays quiet when offline or already up to date.
async function checkForUpdate() {
  if (!app.isPackaged) return;
  const found = await autoUpdater.checkForUpdates().catch(() => null);
  if (found && found.isUpdateAvailable) tell("offer", found.updateInfo.version);
}

ipcMain.on("version", (e) => { e.returnValue = VERSION; });
// How many pictures a second the screen the game is on can show. 0 when unknown.
ipcMain.on("screen-hz", (e) => {
  try {
    e.returnValue = screen.getDisplayMatching(win.getBounds()).displayFrequency || 0;
  } catch {
    e.returnValue = 0;
  }
});
// Answers true when the next start will try the other mode.
ipcMain.on("pace", (e, fps, busy) => {
  e.returnValue = false;
  if (!CAN_SWITCH || !win || win.isDestroyed() || !win.isFocused()) return;
  let hz = 0;
  try { hz = screen.getDisplayMatching(win.getBounds()).displayFrequency || 0; } catch {}
  const next = nextPace(pace, { x11: X11, fps: Number(fps), busy: Number(busy), hz });
  if (next) keepPace(next);
  e.returnValue = !X11 && !!next;
});
// Photo mode: keeps a picture in the Pictures folder. Answers "" when it worked.
ipcMain.handle("picture", async (e, data, name) => {
  if (typeof data !== "string" || !/^Yakovia-[\d-]+\.jpg$/.test(name)) return "It could not be saved.";
  try {
    const folder = path.join(app.getPath("pictures"), "Yakovia");
    await fs.promises.mkdir(folder, { recursive: true });
    await fs.promises.writeFile(path.join(folder, name), Buffer.from(data, "base64"));
    return "";
  } catch {
    return "It could not be saved.";
  }
});
ipcMain.on("exit", () => app.quit());
ipcMain.on("update-cancel", () => { if (download) download.cancel(); });
ipcMain.on("update-start", async () => {
  const mine = (download = new CancellationToken());
  try {
    await autoUpdater.downloadUpdate(mine);
    if (mine.cancelled) return;
    tell("done");
    autoUpdater.quitAndInstall(true, true); // installs without questions, then reopens the game
  } catch (e) {
    if (!mine.cancelled) tell("failed", FAILED);
  }
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(() => {
    protocol.handle("game", serve);
    open();
  });
}
