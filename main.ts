import { app, BrowserWindow, ipcMain } from "electron";
import { autoUpdater } from "electron-updater";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "node:process";
import { listLookups, deleteLookup, addLookup, deleteCar, listCars, listOptions, saveCar } from "./src/db";

app.setName("CarCatalog");

app.whenReady().then(async () => {
    const envPath = [join(app.getPath("userData"), ".env"), join(app.getAppPath(), ".env")]
        .find((path) => existsSync(path));
    if (envPath) loadEnvFile(envPath);

    const packagedConfig = join(app.getAppPath(), "dist", "catalog-api.json");
    const apiUrl = process.env.CATALOG_API_URL || (existsSync(packagedConfig)
        ? JSON.parse(readFileSync(packagedConfig, "utf8")).apiUrl as string
        : "");
    if (apiUrl) {
        const { createHttpCatalog } = require(join(app.getAppPath(), "api-client.js"));
        const catalog = createHttpCatalog(apiUrl.replace(/\/$/, ""));
        ipcMain.handle("catalog:unlock", (_, key) => catalog.unlock(key));
        ipcMain.handle("cars:list", (_, filters) => catalog.list(filters));
        ipcMain.handle("cars:options", () => catalog.options());
        ipcMain.handle("lookups:list", (_, table) => catalog.lookups(table));
        ipcMain.handle("lookups:delete", (_, table, id) => catalog.deleteLookup(table, id));
        ipcMain.handle("lookups:add", (_, table, name) => catalog.addLookup(table, name));
        ipcMain.handle("cars:save", (_, car) => catalog.save(car));
        ipcMain.handle("cars:delete", (_, id) => catalog.remove(id));
    } else {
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
    }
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
    await window.loadFile(join(app.getAppPath(), "index.html"), { query: apiUrl ? { mode: "api" } : {} });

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
