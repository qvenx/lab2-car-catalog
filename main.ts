import { app, BrowserWindow, ipcMain } from "electron";
import { autoUpdater } from "electron-updater";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "node:process";
import { listLookups, deleteLookup, addLookup, deleteCar, listCars, listOptions, saveCar } from "./src/db";

app.setName("CarCatalog");

app.whenReady().then(async () => {
    const envPath = [join(app.getPath("userData"), ".env"), join(app.getAppPath(), ".env")]
        .find((path) => existsSync(path));
    if (envPath) loadEnvFile(envPath);

    ipcMain.handle("cars:list", (_, filters) => listCars(filters));
    ipcMain.handle("cars:options", () => listOptions());
    ipcMain.handle("lookups:list", (_, table) => listLookups(table));
    ipcMain.handle("lookups:delete", async (_, table, id) => {
        try {
            await deleteLookup(table, id);
            return { ok: true };
        } catch (error) {
            return { ok: false, message: error instanceof Error ? error.message : "Не удалось удалить значение." };
        }
    });
    ipcMain.handle("lookups:add", (_, table, name) => addLookup(table, name));
    ipcMain.handle("cars:save", (_, car) => saveCar(car));
    ipcMain.handle("cars:delete", (_, id) => deleteCar(id));
    ipcMain.handle("catalog:exit", () => { app.quit(); });

    const window = new BrowserWindow({
        width: 1080,
        height: 670,
        webPreferences: { preload: join(app.getAppPath(), "renderer.js") }
    });

    window.webContents.on("preload-error", (_, file, error) => {
        console.error("Ошибка запуска интерфейса:", file, error);
    });
    window.webContents.on("console-message", (event) => {
        if (event.level === "error") console.error(event.message);
    });
    window.setMenuBarVisibility(false);
    await window.loadFile(join(app.getAppPath(), "index.html"));

    if (process.platform === "win32" && app.isPackaged) {
        autoUpdater.disableDifferentialDownload = true;
        autoUpdater.on("error", (error) => console.error("Не удалось обновить приложение:", error));
        void autoUpdater.checkForUpdates().catch(() => {
            // The updater reports this failure through its error event.
        });
    }
}).catch((error) => {
    console.error("Ошибка запуска приложения:", error);
    app.exit(1);
});

app.on("window-all-closed", () => app.quit());
