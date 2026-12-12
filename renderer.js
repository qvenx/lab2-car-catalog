function desktopCatalog() {
    const { ipcRenderer } = require("electron");
    const remote = new URLSearchParams(window.location.search).get("mode") === "api";
    return {
        ...(remote ? { readOnly: true, unlock: (key) => ipcRenderer.invoke("catalog:unlock", key) } : {}),
        list: (filters) => ipcRenderer.invoke("cars:list", filters),
        options: () => ipcRenderer.invoke("cars:options"),
        lookups: (table) => ipcRenderer.invoke("lookups:list", table),
        deleteLookup: (table, id) => ipcRenderer.invoke("lookups:delete", table, id),
        addLookup: (table, name) => ipcRenderer.invoke("lookups:add", table, name),
        save: (car) => ipcRenderer.invoke("cars:save", car),
        remove: (id) => ipcRenderer.invoke("cars:delete", id),
        exit: () => ipcRenderer.invoke("catalog:exit")
    };
}

const catalog = typeof require === "function" ? desktopCatalog() : window.browserCatalog;

window.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main");
    const search = document.querySelector("#search");
    const body = document.querySelector("#cars");
    const statusLine = document.querySelector("#status");
    const catalogCount = document.querySelector("#catalog-count");
    const countValue = catalogCount?.querySelector("strong");
    const countLabel = catalogCount?.querySelector("span");
    const pluralRules = new Intl.PluralRules("ru");
    const add = document.querySelector("#add");
    const editor = document.querySelector("#editor");
    const carForm = document.querySelector("#car-form");
    const editorFields = carForm.querySelector("fieldset");
    const formError = document.querySelector("#form-error");
    const lookupEditor = document.querySelector("#lookup-editor");
    const lookupForm = document.querySelector("#lookup-form");
    const lookupFields = lookupForm.querySelector("fieldset");
    const lookupStatus = document.querySelector("#lookup-status");
    const lookupList = document.querySelector("#lookup-list");
    let readOnly = catalog.readOnly === true;
    const remote = typeof catalog.unlock === "function";
    const modeMessage = () => readOnly
        ? (remote ? "Войдите для редактирования." : "Демонстрационные данные. Редактирование доступно в приложении Windows.")
        : "";

    if (readOnly) {
        lookupForm.elements.lookupValue.disabled = true;
        lookupForm.querySelector('button[type="submit"]').disabled = true;
    }

    const columns = [
        "car_id", "brand", "model", "production_year", "price",
        "body_type", "segment", "color"
    ];
    const emptyFilters = { field: "", query: "", minPrice: "", maxPrice: "", minYear: "", maxYear: "", sort: "" };
    let filters = emptyFilters;
    let editingId = null;

    function button(label, handler, disabled = false) {
        const element = document.createElement("button");
        element.type = "button";
        element.textContent = label;
        element.disabled = disabled;
        element.addEventListener("click", handler);
        return element;
    }

    function setCatalogCount(total, label) {
        if (!catalogCount) return;
        const names = { one: "машина", few: "машины", many: "машин", other: "машин" };
        countValue.textContent = total === null ? "—" : `${total} ${names[pluralRules.select(total)]}`;
        countLabel.textContent = label;
    }

    async function loadCars(message = "") {
        main.inert = true;
        statusLine.classList.remove("error");
        statusLine.setAttribute("role", "status");
        statusLine.textContent = catalogCount ? "" : "Загрузка данных...";
        setCatalogCount(null, "Загрузка каталога");

        try {
            const cars = await catalog.list(filters);
            body.replaceChildren();

            for (const car of cars) {
                const row = body.insertRow();
                for (const column of columns) {
                    row.insertCell().textContent = car[column] ?? "—";
                }

                const actions = row.insertCell();
                actions.className = "actions";
                actions.append(
                    button("Изменить", () => openEditor(car), readOnly),
                    button("Удалить", () => removeCar(car), readOnly)
                );
            }

            const filtered = Boolean(filters.query || filters.minPrice || filters.maxPrice || filters.minYear || filters.maxYear);
            setCatalogCount(cars.length, filtered ? "по фильтрам" : "в каталоге");
            const count = !cars.length ? "Автомобили не найдены." : catalogCount ? "" : "Записей: " + cars.length;
            statusLine.textContent = [message, count, modeMessage()].filter(Boolean).join(" ");
            add.disabled = readOnly;
        } catch (error) {
            body.replaceChildren();
            add.disabled = true;
            const hint = remote ? "Проверьте подключение к серверу и повторите поиск." :
                readOnly ? "" : "Проверьте подключение к PostgreSQL и нажмите «Найти».";
            if (catalogCount) {
                setCatalogCount(null, "Каталог недоступен");
                statusLine.classList.add("error");
                statusLine.setAttribute("role", "alert");
            }
            statusLine.textContent = [message, "Не удалось загрузить каталог.", hint].filter(Boolean).join(" ");
            console.error(error);
        } finally {
            main.inert = false;
        }
    }

    search.addEventListener("submit", (event) => {
        event.preventDefault();
        const fields = search.elements;
        if (fields.minPrice.valueAsNumber > fields.maxPrice.valueAsNumber) {
            if (catalogCount) {
                statusLine.classList.add("error");
                statusLine.setAttribute("role", "alert");
            }
            statusLine.textContent = "Цена «от» должна быть меньше цены «до» или равна ей.";
            return;
        }

        if (fields.minYear.valueAsNumber > fields.maxYear.valueAsNumber) {
            statusLine.classList.add("error");
            statusLine.setAttribute("role", "alert");
            statusLine.textContent = `Некорректный диапазон лет: год «от» (${fields.minYear.value}) не может быть больше года «до» (${fields.maxYear.value}). Исправьте диапазон и повторите поиск.`;
            return;
        }

        filters = {
            field: fields.field.value,
            query: fields.query.value.trim(),
            minPrice: fields.minPrice.value,
            maxPrice: fields.maxPrice.value,
            minYear: fields.minYear.value,
            maxYear: fields.maxYear.value,
            sort: fields.sort.value
        };
        void loadCars();
    });

    search.addEventListener("reset", () => {
        filters = emptyFilters;
        void loadCars();
    });

    async function openEditor(car = null) {
        main.inert = true;

        try {
            const options = await catalog.options();
            for (const [id, values] of Object.entries(options)) {
                document.getElementById(id).replaceChildren(
                    ...values.map((value) => new Option(value, value))
                );
            }

            editingId = car?.car_id ?? null;
            document.querySelector("#editor-title").textContent = car
                ? "Редактирование автомобиля №" + car.car_id
                : "Добавление автомобиля";
            formError.textContent = "";

            const fields = carForm.elements;
            fields.brand.value = car?.brand ?? "";
            fields.model.value = car?.model ?? "";
            fields.bodyType.value = car?.body_type ?? "";
            fields.segment.value = car?.segment ?? "";
            fields.year.value = car?.production_year ?? "";
            fields.price.value = car?.price ?? "";
            fields.color.value = car?.color ?? "";
            editor.showModal();
        } catch (error) {
            statusLine.textContent = "Не удалось загрузить справочники.";
            console.error(error);
        } finally {
            main.inert = false;
        }
    }

    carForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (readOnly) return;
        const fields = carForm.elements;
        const car = {
            id: editingId,
            brand: fields.brand.value.trim(),
            model: fields.model.value.trim(),
            bodyType: fields.bodyType.value.trim(),
            segment: fields.segment.value.trim(),
            year: fields.year.valueAsNumber,
            price: fields.price.value,
            color: fields.color.value.trim()
        };

        formError.textContent = "";
        if (!car.brand || !car.model || !car.bodyType || !car.segment) {
            formError.textContent = "Заполните марку, модель, кузов и сегмент.";
            return;
        }
        editorFields.disabled = true;

        try {
            await catalog.save(car);
            editor.close();
            await loadCars("Автомобиль сохранён.");
        } catch (error) {
            formError.textContent = "Не удалось сохранить автомобиль. Проверьте поля и доступ к базе.";
            console.error(error);
        } finally {
            editorFields.disabled = false;
        }
    });

    editor.addEventListener("cancel", (event) => {
        if (editorFields.disabled) event.preventDefault();
    });

    async function removeCar(car) {
        if (!window.confirm("Удалить автомобиль №" + car.car_id + " (" + car.brand + " " + car.model + ")?")) return;

        main.inert = true;
        try {
            await catalog.remove(car.car_id);
            await loadCars("Автомобиль удалён.");
        } catch (error) {
            statusLine.textContent = "Не удалось удалить автомобиль. Обновите список кнопкой «Найти».";
            console.error(error);
        } finally {
            main.inert = false;
        }
    }

    add.addEventListener("click", () => openEditor());
    document.querySelector("#cancel").addEventListener("click", () => editor.close());
    function lookupMessage(message, error = false) {
        lookupStatus.textContent = message;
        lookupStatus.classList.toggle("error", error);
    }

    async function loadLookups(message = "", error = false) {
        lookupFields.disabled = true;
        lookupList.replaceChildren();
        try {
            const table = lookupForm.elements.lookupTable.value;
            const entries = await catalog.lookups(table);
            for (const entry of entries) {
                const row = lookupList.insertRow();
                row.insertCell().textContent = entry.name;
                row.insertCell().textContent = entry.used ? "Используется" : "Не используется";
                const remove = button("Удалить", async () => {
                    if (!window.confirm("Вы действительно хотите удалить «" + entry.name + "» из справочника?")) return;
                    lookupFields.disabled = true;
                    try {
                        const result = await catalog.deleteLookup(table, entry.id);
                        await loadLookups(result.ok ? "Значение удалено." : result.message, !result.ok);
                    } catch (error) {
                        lookupMessage("Не удалось удалить значение. Проверьте подключение к базе.", true);
                    } finally {
                        lookupFields.disabled = false;
                    }
                }, readOnly);
                remove.setAttribute("aria-label", "Удалить «" + entry.name + "»");
                row.insertCell().append(remove);
            }
            lookupMessage(message || (entries.length ? modeMessage() : "Справочник пуст."), error);
        } catch (error) {
            lookupMessage("Не удалось загрузить справочник.", true);
        } finally {
            lookupFields.disabled = false;
        }
    }

    document.querySelector("#open-lookups").addEventListener("click", () => {
        lookupForm.reset();
        lookupMessage("");
        lookupEditor.showModal();
        void loadLookups();
    });
    lookupForm.elements.lookupTable.addEventListener("change", () => {
        void loadLookups();
    });
    document.querySelector("#close-lookups").addEventListener("click", () => lookupEditor.close());
    lookupEditor.addEventListener("cancel", (event) => {
        if (lookupFields.disabled) event.preventDefault();
    });
    lookupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (readOnly) return;
        const { lookupTable, lookupValue } = lookupForm.elements;
        const name = lookupValue.value.trim();
        if (!name) {
            lookupMessage("Введите значение.", true);
            return;
        }

        lookupFields.disabled = true;
        lookupStatus.textContent = "";
        try {
            await catalog.addLookup(lookupTable.value, name);
            await loadLookups("Значение сохранено.");
            lookupValue.value = "";
        } catch (error) {
            lookupMessage("Не удалось сохранить значение.", true);
            console.error(error);
        } finally {
            lookupFields.disabled = false;
            lookupValue.focus();
        }
    });
    if (remote) {
        const unlock = document.querySelector("#unlock");
        const dialog = document.querySelector("#access-editor");
        const form = document.querySelector("#access-form");
        const errorLine = document.querySelector("#access-error");
        const submit = form.querySelector('button[type="submit"]');
        unlock.hidden = false;
        unlock.addEventListener("click", () => {
            errorLine.textContent = "";
            dialog.showModal();
        });
        document.querySelector("#close-access").addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", () => form.reset());
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            submit.disabled = true;
            try {
                await catalog.unlock(form.elements.key.value);
                readOnly = false;
                lookupForm.elements.lookupValue.disabled = false;
                lookupForm.querySelector('button[type="submit"]').disabled = false;
                unlock.hidden = true;
                dialog.close();
                await loadCars();
            } catch {
                errorLine.textContent = "Не удалось войти. Проверьте ключ и подключение к серверу.";
            } finally {
                submit.disabled = false;
            }
        });
    }
    document.querySelector("#exit")?.addEventListener("click", () => catalog.exit());
    void loadCars();
}, { once: true });
