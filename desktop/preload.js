// What the game can ask of the app. The Android app offers the same functions.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("YakoviaApp", {
  version: () => ipcRenderer.sendSync("version"),
  exit: () => ipcRenderer.send("exit"),
  startUpdate: () => ipcRenderer.send("update-start"),
  cancelUpdate: () => ipcRenderer.send("update-cancel"),
});
