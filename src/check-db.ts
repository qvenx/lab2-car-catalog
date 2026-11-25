import { listCars, closeDb } from "./db";

async function checkConnection() {
    try {
        const cars = await listCars();
        console.table(cars);
    } catch (error) {
        console.error("Не удалось получить список машин:", error);
        process.exitCode = 1;
    } finally {
        await closeDb();
    }
}

void checkConnection();