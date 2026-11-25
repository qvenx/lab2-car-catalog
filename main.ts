import { app, BrowserWindow, ipcMain } from "electron";
import { join } from "node:path";
import { loadEnvFile } from "node:process";

app.whenReady().then(() => {
    ipcMain.handle("cars:list", async () => {
        loadEnvFile(join(app.getAppPath(), ".env"));

        const { listCars } = await import("./src/db.js");
        return listCars();
    });

    const window = new BrowserWindow({
        title: "Каталог автомобилей",
        width: 900,
        height: 550,
        webPreferences: {
            preload: join(__dirname, "preload.js")
        }
    });

    window.webContents.openDevTools({ mode: "detach" });
    return window.loadFile(join(app.getAppPath(), "index.html"));
});

app.on("window-all-closed", () => app.quit());