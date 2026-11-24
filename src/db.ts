import { Pool } from "pg";

const pool = new Pool();

async function listCars() {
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
        ORDER BY c.car_id
    `);

    return result.rows;
}

async function checkConnection () {
    try {
        const cars = await listCars();
        console.table(cars);
    } catch (error) {
        console.error("Ошибка подключения: ", error);
    } finally {
        await pool.end();
    }
}

void checkConnection();