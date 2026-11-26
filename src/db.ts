import { Pool, type PoolClient } from "pg";

const pool = new Pool({ connectionTimeoutMillis: 4000, statement_timeout: 6000, allowExitOnIdle: true });
pool.on("error", (error) => console.error(error.message));

export type Filters = {
    field: string;
    query: string;
    minPrice: string;
    maxPrice: string;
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
    mileage: number;
    color: string;
};

export async function listCars({ field, query, minPrice, maxPrice, sort }: Filters = {
    field: "", query: "", minPrice: "", maxPrice: "", sort: ""
}) {
    const result = await pool.query(`
        SELECT c.car_id, b.name AS brand, m.name AS model,
               c.production_year, c.price, c.mileage_km,
               cl.name AS color, bt.name AS body_type, s.name AS segment
        FROM car AS c
        JOIN model AS m ON c.model_id = m.model_id
        JOIN brand AS b ON m.brand_id = b.brand_id
        JOIN body_type AS bt ON m.body_type_id = bt.body_type_id
        JOIN segment AS s ON m.segment_id = s.segment_id
        LEFT JOIN color AS cl ON c.color_id = cl.color_id
        WHERE (
            $1 = '' OR strpos(lower(CASE $2
                WHEN 'id' THEN c.car_id::text
                WHEN 'brand' THEN b.name
                WHEN 'model' THEN m.name
                WHEN 'year' THEN c.production_year::text
                WHEN 'price' THEN c.price::text
                WHEN 'mileage' THEN c.mileage_km::text
                WHEN 'color' THEN coalesce(cl.name, '')
                WHEN 'body' THEN bt.name
                WHEN 'segment' THEN s.name
                ELSE concat_ws(' ', c.car_id, b.name, m.name, c.production_year, c.price,
                               c.mileage_km, cl.name, bt.name, s.name)
            END), lower($1)) > 0
        )
        AND ($3::numeric IS NULL OR c.price >= $3)
        AND ($4::numeric IS NULL OR c.price <= $4)
        ORDER BY CASE WHEN $5 = 'price-asc' THEN c.price END ASC NULLS LAST,
                 CASE WHEN $5 = 'price-desc' THEN c.price END DESC NULLS LAST,
                 c.car_id
    `, [query, field, minPrice || null, maxPrice || null, sort]);

    return result.rows;
}

export async function listOptions() {
    const result = await pool.query(`
        SELECT ARRAY(SELECT name::text FROM brand ORDER BY name) AS brands,
               ARRAY(SELECT name::text FROM color ORDER BY name) AS colors,
               ARRAY(SELECT name::text FROM body_type ORDER BY name) AS "body-types",
               ARRAY(SELECT name::text FROM segment ORDER BY name) AS segments
    `);
    return result.rows[0];
}

type LookupTable = "brand" | "body_type" | "segment" | "color";

async function getLookupId(client: PoolClient, table: LookupTable, name: string) {
    const id = table + "_id";
    const found = await client.query(
        `SELECT ${id} AS id FROM ${table} WHERE lower(name) = lower($1) ORDER BY ${id} LIMIT 1`,
        [name]
    );
    if (found.rows.length) return found.rows[0].id;

    const added = await client.query(
        `INSERT INTO ${table} (name) VALUES ($1) RETURNING ${id} AS id`,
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
        await client.query(`LOCK TABLE ${table} IN SHARE ROW EXCLUSIVE MODE`);
        await getLookupId(client, table, table === "segment" ? value.toUpperCase() : value);
    });
}

export async function saveCar(car: CarInput) {
    await inTransaction(async (client) => {
        await client.query("LOCK TABLE brand, body_type, segment, color, model IN SHARE ROW EXCLUSIVE MODE");

        const brandId = await getLookupId(client, "brand", car.brand);
        const bodyTypeId = await getLookupId(client, "body_type", car.bodyType);
        const segmentId = await getLookupId(client, "segment", car.segment.toUpperCase());
        const colorId = car.color ? await getLookupId(client, "color", car.color) : null;

        const modelValues = [car.model, brandId, bodyTypeId, segmentId];
        let model = await client.query(`
            SELECT model_id FROM model
            WHERE lower(name) = lower($1) AND brand_id = $2 AND body_type_id = $3 AND segment_id = $4
            ORDER BY model_id LIMIT 1
        `, modelValues);
        if (!model.rows.length) {
            model = await client.query(`
                INSERT INTO model (name, brand_id, body_type_id, segment_id)
                VALUES ($1, $2, $3, $4) RETURNING model_id
            `, modelValues);
        }

        const values = [model.rows[0].model_id, car.year, car.price, car.mileage, colorId];
        if (car.id === null) {
            await client.query(`
                INSERT INTO car (model_id, production_year, price, mileage_km, color_id)
                VALUES ($1, $2, $3, $4, $5)
            `, values);
        } else {
            const result = await client.query(`
                UPDATE car SET model_id = $1, production_year = $2, price = $3,
                               mileage_km = $4, color_id = $5
                WHERE car_id = $6
            `, [...values, car.id]);
            if (result.rowCount === 0) throw new Error("Автомобиль уже удалён.");
        }
    });
}

export async function deleteCar(id: number) {
    const result = await pool.query("DELETE FROM car WHERE car_id = $1", [id]);
    if (result.rowCount === 0) throw new Error("Автомобиль уже удалён.");
}

export function closeDb() {
    return pool.end();
}
