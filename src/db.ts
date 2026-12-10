import { Pool, type PoolClient } from "pg";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 4000,
    statement_timeout: 6000,
    allowExitOnIdle: true
});
pool.on("error", (error) => console.error(error.message));

export type Filters = {
    field: string;
    query: string;
    minPrice: string;
    maxPrice: string;
    minYear?: string;
    maxYear?: string;
    sort: string;
};

export type CarInput = {
    id: number | null;
    brand: string;
    model: string;
    bodyType: string;
    segment: string;
    year: number;
    price: string;
    color: string;
};

export async function listCars({ field, query, minPrice, maxPrice, sort, minYear = "", maxYear = "" }: Filters = {
    field: "", query: "", minPrice: "", maxPrice: "", sort: ""
}) {
    const years = [minYear, maxYear].map((value) => value === "" ? null : Number(value));
    if (years.some((value) => value !== null && (!Number.isInteger(value) || value < 1886 || value > 2100))) {
        throw new Error("Укажите целый год от 1886 до 2100.");
    }
    if (years[0] !== null && years[1] !== null && years[0] > years[1]) {
        throw new Error(`Некорректный диапазон лет: год «от» (${minYear}) не может быть больше года «до» (${maxYear}).`);
    }
    const result = await pool.query(`
        SELECT c.car_id, b.brand_name AS brand, m.model_name AS model,
               c.car_year AS production_year, c.car_price AS price, bt.body_name AS body_type, s.segment_name AS segment, cl.color_name AS color
        FROM public."Car" AS c
        JOIN public."Model" AS m ON c.model_id = m.model_id
        JOIN public."Brand" AS b ON m.brand_id = b.brand_id
        JOIN public."Body" AS bt ON m.body_id = bt.body_id
        JOIN public."Segment" AS s ON m.segment_id = s.segment_id
        LEFT JOIN public."Color" AS cl ON c.color_id = cl.color_id
        WHERE (
            $1 = '' OR strpos(lower(CASE $2
                WHEN 'id' THEN c.car_id::text
                WHEN 'brand' THEN b.brand_name
                WHEN 'model' THEN m.model_name
                WHEN 'year' THEN c.car_year::text
                WHEN 'price' THEN c.car_price::text
                WHEN 'color' THEN coalesce(cl.color_name, '')
                WHEN 'body' THEN bt.body_name
                WHEN 'segment' THEN s.segment_name
                ELSE concat_ws(' ', c.car_id, b.brand_name, m.model_name, c.car_year, c.car_price,
                               bt.body_name, s.segment_name, cl.color_name)
            END), lower($1)) > 0
        )
        AND ($3::numeric IS NULL OR c.car_price >= $3)
        AND ($4::numeric IS NULL OR c.car_price <= $4)
        AND ($6::integer IS NULL OR c.car_year >= $6)
        AND ($7::integer IS NULL OR c.car_year <= $7)
        ORDER BY CASE WHEN $5 = 'price-asc' THEN c.car_price END ASC NULLS LAST,
                 CASE WHEN $5 = 'price-desc' THEN c.car_price END DESC NULLS LAST,
                 c.car_id
    `, [query, field, minPrice || null, maxPrice || null, sort, ...years]);

    return result.rows;
}

export async function listOptions() {
    const result = await pool.query(`
        SELECT ARRAY(SELECT brand_name FROM public."Brand" ORDER BY brand_name) AS brands,
               ARRAY(SELECT body_name FROM public."Body" ORDER BY body_name) AS "body-types",
               ARRAY(SELECT segment_name FROM public."Segment" ORDER BY segment_name) AS segments,
               ARRAY(SELECT color_name FROM public."Color" ORDER BY color_name) AS colors
    `);
    return result.rows[0];
}

const lookupTables = {
    color: { table: 'public."Color"', id: "color_id", name: "color_name" },
    brand: { table: 'public."Brand"', id: "brand_id", name: "brand_name" },
    body_type: { table: 'public."Body"', id: "body_id", name: "body_name" },
    segment: { table: 'public."Segment"', id: "segment_id", name: "segment_name" }
} as const;
type LookupTable = keyof typeof lookupTables;

function getLookup(table: LookupTable) {
    if (table !== "brand" && table !== "body_type" && table !== "segment" && table !== "color") {
        throw new Error("Неизвестный справочник.");
    }
    return lookupTables[table];
}

export async function listLookups(table: LookupTable) {
    const lookup = getLookup(table);
    const reference = table === "color" ? 'public."Car"' : 'public."Model"';
    const result = await pool.query(`
        SELECT l.${lookup.id} AS id, l.${lookup.name} AS name,
               EXISTS (SELECT 1 FROM ${reference} r WHERE r.${lookup.id} = l.${lookup.id}) AS used
        FROM ${lookup.table} l ORDER BY l.${lookup.name}, l.${lookup.id}
    `);
    return result.rows;
}

export async function deleteLookup(table: LookupTable, id: number) {
    const lookup = getLookup(table);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Некорректный идентификатор.");
    try {
        // Foreign keys reject deletion of referenced values, including concurrent use.
        const result = await pool.query(`DELETE FROM ${lookup.table} WHERE ${lookup.id} = $1`, [id]);
        if (result.rowCount === 0) throw new Error("Значение уже удалено. Обновите справочник.");
    } catch (error) {
        if ((error as { code?: string }).code === "23503") {
            throw new Error("Нельзя удалить значение: оно уже используется автомобилями или моделями.");
        }
        throw error;
    }
}

async function getLookupId(client: PoolClient, table: LookupTable, name: string) {
    const lookup = lookupTables[table];
    const found = await client.query(
        `SELECT ${lookup.id} AS id FROM ${lookup.table}
         WHERE lower(${lookup.name}) = lower($1) ORDER BY ${lookup.id} LIMIT 1`,
        [name]
    );
    if (found.rows.length) return found.rows[0].id;

    const added = await client.query(
        `INSERT INTO ${lookup.table} (${lookup.name}) VALUES ($1) RETURNING ${lookup.id} AS id`,
        [name]
    );
    return added.rows[0].id;
}

async function inTransaction(action: (client: PoolClient) => Promise<void>) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await action(client);
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

export async function addLookup(table: LookupTable, name: string) {
    if (table !== "brand" && table !== "body_type" && table !== "segment" && table !== "color") {
        throw new Error("Неизвестный справочник.");
    }
    const value = name.trim();
    if (!value) throw new Error("Введите значение.");

    await inTransaction(async (client) => {
        await client.query(`LOCK TABLE ${lookupTables[table].table} IN SHARE ROW EXCLUSIVE MODE`);
        await getLookupId(client, table, table === "segment" ? value.toUpperCase() : value);
    });
}

export async function saveCar(car: CarInput) {
    await inTransaction(async (client) => {
        await client.query(`LOCK TABLE public."Brand", public."Body", public."Segment", public."Model", public."Color" IN SHARE ROW EXCLUSIVE MODE`);

        const brandId = await getLookupId(client, "brand", car.brand);
        const bodyTypeId = await getLookupId(client, "body_type", car.bodyType);
        const segmentId = await getLookupId(client, "segment", car.segment.toUpperCase());

        const color = car.color.trim();
        const colorId = color ? await getLookupId(client, "color", color) : null;

        const modelValues = [car.model, brandId, bodyTypeId, segmentId];
        let model = await client.query(`
            SELECT model_id FROM public."Model"
            WHERE lower(model_name) = lower($1) AND brand_id = $2 AND body_id = $3 AND segment_id = $4
            ORDER BY model_id LIMIT 1
        `, modelValues);
        if (!model.rows.length) {
            model = await client.query(`
                INSERT INTO public."Model" (model_name, brand_id, body_id, segment_id)
                VALUES ($1, $2, $3, $4) RETURNING model_id
            `, modelValues);
        }

        const values = [model.rows[0].model_id, car.year, car.price, colorId];
        if (car.id === null) {
            await client.query(`
                INSERT INTO public."Car" (model_id, car_year, car_price, color_id)
                VALUES ($1, $2, $3, $4)
            `, values);
        } else {
            const previous = await client.query(`
                SELECT model_id
                FROM public."Car"
                WHERE car_id = $1
                FOR UPDATE
            `, [car.id]);

            if (previous.rowCount === 0) {
                throw new Error("Автомобиль уже удалён.");
            }

            await client.query(`
                UPDATE public."Car"
                SET model_id = $1,
                    car_year = $2,
                    car_price = $3,
                    color_id = $4
                WHERE car_id = $5
            `, [...values, car.id]);

            await deleteUnusedModel(
                client,
                previous.rows[0].model_id
            );
        }
    });
}

async function deleteUnusedModel(
    client: PoolClient,
    modelId: number
) {
    await client.query(`
        DELETE FROM public."Model" AS m
        WHERE m.model_id = $1
        AND NOT EXISTS (
            SELECT 1
            FROM public."Car" AS c
            WHERE c.model_id = m.model_id
        )
    `, [modelId]);
}

export async function deleteCar(id: number) {
    await inTransaction(async (client) => {
        await client.query(`
            LOCK TABLE public."Model"
            IN SHARE ROW EXCLUSIVE MODE
        `);

        const result = await client.query(`
            DELETE FROM public."Car"
            WHERE car_id = $1
            RETURNING model_id
        `, [id]);

        if (result.rowCount === 0) {
            throw new Error("Автомобиль уже удалён.");
        }

        await deleteUnusedModel(
            client,
            result.rows[0].model_id
        );
    });
}

export function closeDb() {
    return pool.end();
}

export async function checkDatabase() {
    await pool.query('SELECT car_id FROM public."Car" LIMIT 1');
}

export async function initializeDatabase(scripts: string[]) {
    await inTransaction(async (client) => {
        await client.query("SELECT pg_advisory_xact_lock(128154, 1)");
        const result = await client.query(`SELECT to_regclass('public."Car"') AS catalog`);
        if (result.rows[0].catalog) return;
        for (const script of scripts) {
            const sql = script
                .replace(/^\\(?:un)?restrict.*$/gm, "")
                .replace(/^SET /gm, "SET LOCAL ")
                .replace("set_config('search_path', '', false)", "set_config('search_path', '', true)");
            await client.query(sql);
        }
    });
}
