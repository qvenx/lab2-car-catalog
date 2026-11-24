import { app, BrowserWindow } from "electron";
import { join } from "node:path";

app.whenReady().then(() => {
    const window = new BrowserWindow({
        title: "Каталог автомобилей",
        width: 900,
        height: 550
    });

    return window.loadFile(join(app.getAppPath(), "index.html"));
});

app.on("window-all-closed", () => app.quit());
