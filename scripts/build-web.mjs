import { apiOrigin } from "./api-config.mjs";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("dist-web/", root);
const repository = process.env.GITHUB_REPOSITORY ?? "qvenx/lab2-car-catalog";
const download = `https://github.com/${repository}/releases/latest/download/CarCatalog-Setup.exe`;

let html = await readFile(new URL("index.html", root), "utf8");
const configuredApi = process.env.CATALOG_API_URL;
const api = configuredApi === "same-origin" ? configuredApi : apiOrigin(configuredApi);
const connect = api === "same-origin" ? "'self'" : api || "'none'";
const policy = `default-src 'none'; script-src 'self'; style-src 'self'; form-action 'none'; base-uri 'none'; connect-src ${connect}`;
const styles = await readFile(new URL("style.css", root));
const renderer = await readFile(new URL("renderer.js", root));
const adapter = await readFile(new URL(api ? "api-client.js" : "web/demo.js", root));

function asset(name, extension, content) {
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 12);
    return `${name}.${hash}.${extension}`;
}

const stylesName = asset("style", "css", styles);
const rendererName = asset("renderer", "js", renderer);
const adapterName = asset(api ? "api-client" : "demo", "js", adapter);

html = html
    .replace('<html lang="ru">', '<html lang="ru" data-surface="web">')
    .replace("default-src 'none'; style-src file:; form-action 'none'", policy)
    .replace('href="style.css"', `href="./${stylesName}"`)
    .replace('</head>', `${api ? `    <meta name="catalog-api" content="${api}">\n` : ""}    <script defer src="./${adapterName}"></script>\n    <script defer src="./${rendererName}"></script>\n</head>`)
    .replace('<button id="exit" type="button">Выход</button>',
        `<a class="download-windows" href="${download}">Скачать версию для Windows</a>`);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all([
    writeFile(new URL("index.html", output), html),
    writeFile(new URL(stylesName, output), styles),
    writeFile(new URL(rendererName, output), renderer),
    writeFile(new URL(adapterName, output), adapter),
    writeFile(new URL(".nojekyll", output), "")
]);
