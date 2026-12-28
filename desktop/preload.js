// What the game can ask of the app. The Android app offers the same functions.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("YakoviaApp", {
  version: () => ipcRenderer.sendSync("version"),
  pace: (fps, busy) => ipcRenderer.sendSync("pace", fps, busy),
  screenHz: () => ipcRenderer.sendSync("screen-hz"),
  savePicture: (data, name) => ipcRenderer.invoke("picture", data, name),
  exit: () => ipcRenderer.send("exit"),
  startUpdate: () => ipcRenderer.send("update-start"),
  cancelUpdate: () => ipcRenderer.send("update-cancel"),
});
