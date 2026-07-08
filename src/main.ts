import { app, BrowserWindow } from "electron";
import { createServer } from "./api/server";

const PORT = 4000;

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Mini POS - Toko Berkah Jaya",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadURL(`http://localhost:${PORT}/index.html`);
}

app.whenReady().then(() => {
  // Jalankan REST API (Express) secara embedded di dalam proses desktop -
  // GUI (renderer) tetap berkomunikasi lewat HTTP/REST, sesuai arsitektur
  // Client-Server MVC + REST API, tapi paket akhirnya adalah aplikasi desktop.
  const server = createServer();
  server.listen(PORT, () => {
    createWindow();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
