function createHttpCatalog(baseUrl) {
    let editKey = "";

    async function request(path, method = "GET", data, key = editKey) {
        const headers = {};
        if (key) headers.Authorization = "Bearer " + key;
        if (data !== undefined) headers["Content-Type"] = "application/json";
        const response = await fetch(baseUrl + "/api" + path, {
            method, headers, body: data === undefined ? undefined : JSON.stringify(data),
            signal: AbortSignal.timeout(15000)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Ошибка сервера.");
        return result;
    }

    return {
        readOnly: true,
        async unlock(key) {
            await request("/session", "GET", undefined, key);
            editKey = key;
        },
        list: filters => request("/cars?" + new URLSearchParams(filters)),
        options: () => request("/options"),
        lookups: table => request("/lookups/" + encodeURIComponent(table)),
        async deleteLookup(table, id) {
            try {
                return await request("/lookups/" + encodeURIComponent(table) + "/" + id, "DELETE");
            } catch (error) {
                return { ok: false, message: error.message };
            }
        },
        addLookup: (table, name) => request("/lookups/" + encodeURIComponent(table), "POST", { name }),
        save: car => request(car.id === null ? "/cars" : "/cars/" + car.id, car.id === null ? "POST" : "PUT", car),
        remove: id => request("/cars/" + id, "DELETE")
    };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { createHttpCatalog };
} else {
    const origin = document.querySelector('meta[name="catalog-api"]').content;
    window.browserCatalog = createHttpCatalog(origin === "same-origin" ? "" : origin);
}
