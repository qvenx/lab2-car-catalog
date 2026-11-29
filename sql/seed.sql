--
-- PostgreSQL database dump
--

\restrict Se2qWzsnzfsISD4jKr3PsJi9gfwxNf1VkeKEE3cJ0KAwOLfjiPcVtu5EVIqZzm5

-- Dumped from database version 18.7 (Postgres.app)
-- Dumped by pg_dump version 18.7 (Postgres.app)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: Body; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (1, 'Sedan');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (4, 'Hatchback');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (5, 'Liftback');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (6, 'Wagon');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (7, 'Crossover');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (8, 'SUV');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (9, 'Pickup');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (10, 'Minivan');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (11, 'Coupe');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (12, 'Roadster');
INSERT INTO public."Body" (body_id, body_name) OVERRIDING SYSTEM VALUE VALUES (13, 'Convertible');


--
-- Data for Name: Brand; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (1, 'Toyota');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (4, 'Kia');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (5, 'Hyundai');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (6, 'Chevrolet');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (7, 'Lada');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (8, 'Volkswagen');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (9, 'Renault');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (10, 'Skoda');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (11, 'Ford');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (12, 'Mazda');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (13, 'BMW');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (14, 'Mercedes-Benz');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (15, 'Audi');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (16, 'Nissan');
INSERT INTO public."Brand" (brand_id, brand_name) OVERRIDING SYSTEM VALUE VALUES (17, 'Mitsubishi');


--
-- Data for Name: Color; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (1, 'Черный');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (2, 'Белый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (3, 'Серый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (4, 'Серебристый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (5, 'Красный');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (6, 'Синий');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (7, 'Зеленый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (8, 'Желтый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (9, 'Оранжевый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (10, 'Коричневый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (11, 'Бежевый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (13, 'Бронзовый');
INSERT INTO public."Color" (color_id, color_name) OVERRIDING SYSTEM VALUE VALUES (14, 'Хаки');


--
-- Data for Name: Segment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (1, 'C');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (4, 'A');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (5, 'B');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (6, 'D');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (7, 'E');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (8, 'F');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (9, 'J');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (10, 'M');
INSERT INTO public."Segment" (segment_id, segment_name) OVERRIDING SYSTEM VALUE VALUES (11, 'S');


--
-- Data for Name: Model; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (1, 'Corolla', 1, 1, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (4, 'Picanto', 4, 4, 4);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (5, 'i10', 5, 4, 4);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (6, 'Spark', 6, 4, 4);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (7, 'Granta', 7, 1, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (8, 'Vesta', 7, 1, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (9, 'Solaris', 5, 1, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (10, 'Rio', 4, 1, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (11, 'Polo', 8, 5, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (12, 'Logan', 9, 1, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (13, 'Rapid', 10, 5, 5);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (14, 'Focus', 11, 4, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (15, 'Golf', 8, 4, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (16, 'Ceed', 4, 6, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (17, 'Elantra', 5, 1, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (18, 'Octavia', 10, 5, 1);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (19, 'Camry', 1, 1, 6);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (20, 'K5', 4, 1, 6);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (21, '6', 12, 1, 6);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (22, 'Passat', 8, 6, 6);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (23, '5 Series', 13, 1, 7);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (24, 'E-Class', 14, 1, 7);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (25, 'A6', 15, 1, 7);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (26, '7 Series', 13, 1, 8);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (27, 'S-Class', 14, 1, 8);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (28, 'Creta', 5, 7, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (29, 'Duster', 9, 7, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (30, 'RAV4', 1, 7, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (31, 'Sportage', 4, 7, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (32, 'Qashqai', 16, 7, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (33, 'Land Cruiser', 1, 8, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (34, 'Pajero Sport', 17, 8, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (35, 'Hilux', 1, 9, 9);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (36, 'Touran', 8, 10, 10);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (37, 'MX-5', 12, 12, 11);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (38, '4 Series', 13, 11, 6);
INSERT INTO public."Model" (model_id, model_name, brand_id, body_id, segment_id) OVERRIDING SYSTEM VALUE VALUES (39, 'A8', 15, 11, 6);


--
-- Data for Name: Car; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (2, 1, 2024, 2200000.00, 2);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (3, 4, 2019, 850000.00, 8);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (4, 5, 2021, 1100000.00, 5);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (5, 6, 2018, 720000.00, 7);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (6, 7, 2020, 650000.00, 2);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (7, 8, 2022, 1250000.00, 4);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (8, 9, 2021, 1450000.00, 1);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (9, 10, 2020, 1320000.00, 6);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (10, 11, 2022, 1750000.00, 3);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (11, 12, 2019, 900000.00, 11);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (12, 13, 2021, 1580000.00, 5);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (13, 14, 2018, 1250000.00, 6);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (14, 15, 2020, 2100000.00, 2);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (15, 16, 2021, 1900000.00, 10);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (16, 17, 2022, 2350000.00, 3);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (17, 18, 2021, 2450000.00, 4);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (18, 1, 2023, 2650000.00, 6);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (19, 19, 2021, 3200000.00, 1);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (20, 20, 2022, 3400000.00, 2);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (21, 21, 2020, 2850000.00, 5);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (22, 22, 2019, 2750000.00, 10);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (23, 23, 2021, 5800000.00, 3);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (24, 24, 2020, 5500000.00, 1);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (25, 25, 2022, 6400000.00, 6);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (26, 26, 2021, 9200000.00, 1);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (28, 28, 2021, 2050000.00, 9);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (29, 29, 2020, 1650000.00, 14);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (30, 30, 2022, 4250000.00, 7);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (32, 32, 2020, 2300000.00, 13);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (33, 33, 2021, 8900000.00, 1);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (34, 34, 2022, 4700000.00, 2);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (35, 35, 2021, 3900000.00, 4);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (36, 36, 2019, 2250000.00, 11);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (37, 37, 2020, 3300000.00, 5);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (38, 38, 2022, 5900000.00, 6);
INSERT INTO public."Car" (car_id, model_id, car_year, car_price, color_id) OVERRIDING SYSTEM VALUE VALUES (39, 39, 2023, 6000000.00, 14);


--
-- Name: Body_body_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Body_body_id_seq"', 13, true);


--
-- Name: Brand_brand_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Brand_brand_id_seq"', 17, true);


--
-- Name: Car_car_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Car_car_id_seq"', 39, true);


--
-- Name: Color_color_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Color_color_id_seq"', 15, true);


--
-- Name: Model_model_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Model_model_id_seq"', 39, true);


--
-- Name: Segment_segment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Segment_segment_id_seq"', 11, true);


--
-- PostgreSQL database dump complete
--

\unrestrict Se2qWzsnzfsISD4jKr3PsJi9gfwxNf1VkeKEE3cJ0KAwOLfjiPcVtu5EVIqZzm5

