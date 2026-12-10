(() => {
    const cars = [
        { car_id: 2, brand: "Toyota", model: "Camry", production_year: 2024, price: "2200000.00", body_type: "Sedan", segment: "D", color: "White" },
        { car_id: 3, brand: "Kia", model: "Rio", production_year: 2019, price: "850000.00", body_type: "Sedan", segment: "B", color: "Blue" },
        { car_id: 29, brand: "Renault", model: "Duster", production_year: 2020, price: "1650000.00", body_type: "Crossover", segment: "SUV", color: "Green" },
        { car_id: 30, brand: "Toyota", model: "RAV4", production_year: 2022, price: "4250000.00", body_type: "Crossover", segment: "SUV", color: "Silver" },
        { car_id: 37, brand: "Mazda", model: "MX-5", production_year: 2020, price: "3300000.00", body_type: "Roadster", segment: "Sport", color: "Red" }
    ];
    const searchFields = {
        id: "car_id", brand: "brand", model: "model", year: "production_year",
        price: "price", color: "color", body: "body_type", segment: "segment"
    };

    window.browserCatalog = {
        readOnly: true,

        async list({ field, query, minPrice, maxPrice, minYear, maxYear, sort }) {
            const matches = cars.filter((car) => {
                const column = searchFields[field];
                const value = column ? car[column] : Object.values(searchFields).map((key) => car[key]).join(" ");
                return String(value).toLowerCase().includes(query.toLowerCase())
                    && (!minPrice || Number(car.price) >= Number(minPrice))
                    && (!maxPrice || Number(car.price) <= Number(maxPrice))
                    && (!minYear || car.production_year >= Number(minYear))
                    && (!maxYear || car.production_year <= Number(maxYear));
            });

            const direction = sort === "price-asc" ? 1 : sort === "price-desc" ? -1 : 0;
            return matches.sort((first, second) =>
                direction * (Number(first.price) - Number(second.price)) || first.car_id - second.car_id
            );
        },

        async lookups(table) {
            const names = [...new Set(cars.map((car) => car[table]))].sort();
            return names.map((name) => ({ name, used: true }));
        }
    };
})();
