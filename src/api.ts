import { createHash, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { join } from "node:path";
import { addLookup, deleteCar, deleteLookup, initializeDatabase, listCars, listLookups, listOptions, saveCar, checkDatabase, type Filters, type CarInput } from "./db";

const port = Number(process.env.PORT ?? 3000);
const editKey = process.env.CATALOG_EDIT_KEY;
const keyHash = editKey ? hash(editKey) : null;
const allowedOrigins = new Set((process.env.CATALOG_WEB_ORIGINS ?? "https://qvenx.github.io").split(",").map(value => value.trim()));
const lookupTables = ["brand", "color", "body_type", "segment"] as const;
const publicDir = join(__dirname, "../../dist-web");

class HttpError extends Error {
    constructor(readonly status: number, message: string) { super(message); }
}

function hash(value: string) { return createHash("sha256").update(value).digest(); }

function requireEditor(request: IncomingMessage) {
    const authorization = request.headers.authorization;
    if (!keyHash || !authorization?.startsWith("Bearer ") ||
        !timingSafeEqual(hash(authorization.slice(7)), keyHash)) {
        throw new HttpError(401, "Для изменения каталога нужен ключ редактирования.");
    }
}

function send(response: ServerResponse, status: number, body: unknown) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    response.end(JSON.stringify(body));
}

function integer(value: unknown, min: number, max: number) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
        throw new HttpError(400, "Число вне допустимого диапазона.");
    }
    return value;
}

function field(value: unknown, required = false, max = 160) {
    if (typeof value !== "string" || value.length > max || value.includes("\0") || (required && !value.trim())) {
        throw new HttpError(400, "Проверьте текстовые поля.");
    }
    return value.trim();
}

function price(value: unknown) {
    const text = field(value, true, 16);
    if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(text)) throw new HttpError(400, "Укажите цену цифрами, до двух знаков после точки.");
    return text;
}

function filters(params: URLSearchParams): Filters {
    const get = (name: string) => field(params.get(name) ?? "");
    const minPrice = get("minPrice");
    const maxPrice = get("maxPrice");
    const minYear = get("minYear");
    const maxYear = get("maxYear");
    if (minPrice) price(minPrice);
    if (maxPrice) price(maxPrice);
    if (minYear) integer(Number(minYear), 1886, 2100);
    if (maxYear) integer(Number(maxYear), 1886, 2100);
    if ((minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) ||
        (minYear && maxYear && Number(minYear) > Number(maxYear))) {
        throw new HttpError(400, "Начало диапазона больше его конца.");
    }
    return { field: get("field"), query: get("query"), minPrice, maxPrice, minYear, maxYear, sort: get("sort") };
}

async function body(request: IncomingMessage): Promise<Record<string, unknown>> {
    if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
        throw new HttpError(415, "Ожидается JSON.");
    }
    const chunks: Buffer[] = [];
    let length = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        length += chunk.length;
        if (length > 8_192) {
            request.resume();
            throw new HttpError(413, "Слишком большой запрос.");
        }
        chunks.push(chunk);
    }
    try {
        const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (!value || Array.isArray(value) || typeof value !== "object") throw new Error();
        return value;
    } catch {
        throw new HttpError(400, "Некорректный JSON.");
    }
}

function carInput(value: Record<string, unknown>, id: number | null): CarInput {
    return {
        id,
        brand: field(value.brand, true),
        model: field(value.model, true),
        bodyType: field(value.bodyType, true),
        segment: field(value.segment, true),
        year: integer(value.year, 1886, 2100),
        price: price(value.price),
        color: field(value.color ?? "")
    };
}

async function servePage(path: string, response: ServerResponse) {
    const name = path === "/" ? "index.html" : path.slice(1);
    if (!/^(?:index\.html|[a-z-]+\.[a-f0-9]{12}\.(?:js|css))$/.test(name)) {
        throw new HttpError(404, "Страница не найдена.");
    }
    const types = { html: "text/html", css: "text/css", js: "text/javascript" } as const;
    const extension = name.split(".").at(-1) as keyof typeof types;
    const content = await readFile(join(publicDir, name)).catch(() => { throw new HttpError(404, "Страница не найдена."); });
    response.writeHead(200, {
        "Content-Type": types[extension] + "; charset=utf-8",
        "Cache-Control": extension === "html" ? "no-cache" : "public, max-age=31536000, immutable"
    });
    response.end(content);
}

async function handle(request: IncomingMessage, response: ServerResponse) {
    const url = new URL(request.url ?? "/", "http://localhost");
    const method = request.method;
    const path = url.pathname;
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (request.headers.origin && allowedOrigins.has(request.headers.origin)) {
        response.setHeader("Access-Control-Allow-Origin", request.headers.origin);
        response.setHeader("Vary", "Origin");
    }

    if (method === "OPTIONS" && path.startsWith("/api/")) {
        response.writeHead(204, {
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
        }).end();
        return;
    }
    if (method === "GET" && path === "/api/health") {
        await checkDatabase();
        return send(response, 200, { ok: true });
    }
    if (method === "GET" && path === "/api/session") {
        requireEditor(request);
        return send(response, 200, { ok: true });
    }
    if (method === "GET" && path === "/api/cars") return send(response, 200, await listCars(filters(url.searchParams)));
    if (method === "GET" && path === "/api/options") return send(response, 200, await listOptions());

    const car = /^\/api\/cars(?:\/(\d+))?$/.exec(path);
    if (car && ((method === "POST" && !car[1]) || ((method === "PUT" || method === "DELETE") && car[1]))) {
        requireEditor(request);
        const id = car[1] ? integer(Number(car[1]), 1, 2147483647) : null;
        if (method === "DELETE" && id !== null) await deleteCar(id);
        else await saveCar(carInput(await body(request), id));
        return send(response, method === "POST" ? 201 : 200, { ok: true });
    }

    const lookup = /^\/api\/lookups\/([a-z_]+)(?:\/(\d+))?$/.exec(path);
    if (lookup) {
        const table = lookupTables.find(value => value === lookup[1]);
        if (!table) throw new HttpError(404, "Справочник не найден.");
        if (method === "GET" && !lookup[2]) return send(response, 200, await listLookups(table));
        if (method === "POST" && !lookup[2]) {
            requireEditor(request);
            await addLookup(table, field((await body(request)).name, true));
            return send(response, 201, { ok: true });
        }
        if (method === "DELETE" && lookup[2]) {
            requireEditor(request);
            await deleteLookup(table, integer(Number(lookup[2]), 1, 2147483647));
            return send(response, 200, { ok: true });
        }
    }

    if (method === "GET" && !path.startsWith("/api/")) return servePage(path, response);
    throw new HttpError(404, "Маршрут не найден.");
}

async function start() {
    if (process.env.CATALOG_INIT_DB === "true") {
        const sql = await Promise.all(["schema.sql", "seed.sql"].map(name =>
            readFile(join(__dirname, "../../sql", name), "utf8")));
        await initializeDatabase(sql);
    }
    const server = createServer((request, response) => {
        void handle(request, response).catch((error: unknown) => {
            if (error instanceof HttpError) return send(response, error.status, { message: error.message });
            if (error instanceof Error && /^(Автомобиль уже удалён|Значение уже удалено|Нельзя удалить значение)/.test(error.message)) {
                return send(response, 409, { message: error.message });
            }
            console.error(error instanceof Error ? error.message : "Ошибка запроса");
            return send(response, 503, { message: "Каталог временно недоступен." });
        });
    });
    server.listen(port, "0.0.0.0", () => console.log(`CarCatalog API listening on port ${port}`));
}

void start().catch(error => {
    console.error(error instanceof Error ? error.message : "Не удалось запустить API");
    process.exitCode = 1;
});
