const { ipcRenderer } = require("electron");

const catalog = {
    list: (filters) => ipcRenderer.invoke("cars:list", filters),
    options: () => ipcRenderer.invoke("cars:options"),
    addLookup: (table, name) => ipcRenderer.invoke("lookups:add", table, name),
    save: (car) => ipcRenderer.invoke("cars:save", car),
    remove: (id) => ipcRenderer.invoke("cars:delete", id),
    exit: () => ipcRenderer.invoke("catalog:exit")
};

window.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main");
    const search = document.querySelector("#search");
    const body = document.querySelector("#cars");
    const statusLine = document.querySelector("#status");
    const add = document.querySelector("#add");
    const editor = document.querySelector("#editor");
    const carForm = document.querySelector("#car-form");
    const editorFields = carForm.querySelector("fieldset");
    const formError = document.querySelector("#form-error");
    const lookupEditor = document.querySelector("#lookup-editor");
    const lookupForm = document.querySelector("#lookup-form");
    const lookupFields = lookupForm.querySelector("fieldset");
    const lookupStatus = document.querySelector("#lookup-status");

    const columns = [
        "car_id", "brand", "model", "production_year", "price",
        "mileage_km", "color", "body_type", "segment"
    ];
    const emptyFilters = { field: "", query: "", minPrice: "", maxPrice: "", sort: "" };
    let filters = emptyFilters;
    let editingId = null;

    function button(label, handler) {
        const element = document.createElement("button");
        element.type = "button";
        element.textContent = label;
        element.addEventListener("click", handler);
        return element;
    }

    async function loadCars(message = "") {
        main.inert = true;
        statusLine.textContent = "Загрузка данных...";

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
                    button("Изменить", () => openEditor(car)),
                    button("Удалить", () => removeCar(car))
                );
            }

            const count = cars.length ? "Записей: " + cars.length : "Автомобили не найдены.";
            statusLine.textContent = (message + " " + count).trim();
            add.disabled = false;
        } catch (error) {
            body.replaceChildren();
            add.disabled = true;
            statusLine.textContent = (message + " Не удалось загрузить каталог. " +
                "Проверьте подключение к PostgreSQL и нажмите «Найти».").trim();
            console.error(error);
        } finally {
            main.inert = false;
        }
    }

    search.addEventListener("submit", (event) => {
        event.preventDefault();
        const fields = search.elements;
        if (fields.minPrice.valueAsNumber > fields.maxPrice.valueAsNumber) {
            statusLine.textContent = "Цена «от» должна быть меньше цены «до» или равна ей.";
            return;
        }

        filters = {
            field: fields.field.value,
            query: fields.query.value.trim(),
            minPrice: fields.minPrice.value,
            maxPrice: fields.maxPrice.value,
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
            fields.color.value = car?.color ?? "";
            fields.year.value = car?.production_year ?? "";
            fields.price.value = car?.price ?? "";
            fields.mileage.value = car?.mileage_km ?? "";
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
        const fields = carForm.elements;
        const car = {
            id: editingId,
            brand: fields.brand.value.trim(),
            model: fields.model.value.trim(),
            bodyType: fields.bodyType.value.trim(),
            segment: fields.segment.value.trim(),
            year: fields.year.valueAsNumber,
            price: fields.price.value,
            mileage: fields.mileage.valueAsNumber,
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
    document.querySelector("#open-lookups").addEventListener("click", () => {
        lookupForm.reset();
        lookupStatus.textContent = "";
        lookupEditor.showModal();
    });
    document.querySelector("#close-lookups").addEventListener("click", () => lookupEditor.close());
    lookupEditor.addEventListener("cancel", (event) => {
        if (lookupFields.disabled) event.preventDefault();
    });
    lookupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const { lookupTable, lookupValue } = lookupForm.elements;
        const name = lookupValue.value.trim();
        if (!name) {
            lookupStatus.textContent = "Введите значение.";
            return;
        }

        lookupFields.disabled = true;
        lookupStatus.textContent = "";
        try {
            await catalog.addLookup(lookupTable.value, name);
            lookupStatus.textContent = "Значение сохранено.";
            lookupValue.value = "";
        } catch (error) {
            lookupStatus.textContent = "Не удалось сохранить значение.";
            console.error(error);
        } finally {
            lookupFields.disabled = false;
            lookupValue.focus();
        }
    });
    document.querySelector("#exit").addEventListener("click", () => catalog.exit());
    void loadCars();
}, { once: true });
