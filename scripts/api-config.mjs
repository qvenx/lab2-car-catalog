import { mkdir, writeFile } from "node:fs/promises";

export function apiOrigin(value = "") {
    if (!value) return "";
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
        url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
        throw new Error("CATALOG_API_URL должен быть адресом HTTPS без пути.");
    }
    return url.origin;
}

export async function writeDesktopApi() {
    await mkdir(new URL("../dist/", import.meta.url), { recursive: true });
    await writeFile(new URL("../dist/catalog-api.json", import.meta.url),
        JSON.stringify({ apiUrl: apiOrigin(process.env.CATALOG_API_URL) }) + "\n");
}
