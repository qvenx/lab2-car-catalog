--
-- PostgreSQL database dump
--

\restrict qtb9d3zCWFpDZCmMWLSf9bERtQAEr8z5hp30JbXdXhQd3Xs9n38g4b4kiYWbjbx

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA IF NOT EXISTS public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Body; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Body" (
    body_id integer NOT NULL,
    body_name text NOT NULL
);


--
-- Name: Body_body_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Body" ALTER COLUMN body_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Body_body_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Brand; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Brand" (
    brand_id integer NOT NULL,
    brand_name text NOT NULL
);


--
-- Name: Brand_brand_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Brand" ALTER COLUMN brand_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Brand_brand_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Car; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Car" (
    car_id integer NOT NULL,
    model_id integer NOT NULL,
    car_year integer NOT NULL,
    car_price numeric(14,2) NOT NULL,
    color_id integer,
    CONSTRAINT "Car_car_price_check" CHECK ((car_price >= (0)::numeric)),
    CONSTRAINT "Car_car_year_check" CHECK (((car_year >= 1886) AND (car_year <= 2100)))
);


--
-- Name: Car_car_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Car" ALTER COLUMN car_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Car_car_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Color; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Color" (
    color_id integer NOT NULL,
    color_name text NOT NULL,
    CONSTRAINT "Color_color_name_check" CHECK (((color_name = btrim(color_name)) AND (color_name <> ''::text)))
);


--
-- Name: Color_color_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Color" ALTER COLUMN color_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Color_color_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Model; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Model" (
    model_id integer NOT NULL,
    model_name text NOT NULL,
    brand_id integer NOT NULL,
    body_id integer NOT NULL,
    segment_id integer NOT NULL
);


--
-- Name: Model_model_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Model" ALTER COLUMN model_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Model_model_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Segment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Segment" (
    segment_id integer NOT NULL,
    segment_name text NOT NULL
);


--
-- Name: Segment_segment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."Segment" ALTER COLUMN segment_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."Segment_segment_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: Body Body_body_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Body"
    ADD CONSTRAINT "Body_body_name_key" UNIQUE (body_name);


--
-- Name: Body Body_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Body"
    ADD CONSTRAINT "Body_pkey" PRIMARY KEY (body_id);


--
-- Name: Brand Brand_brand_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Brand"
    ADD CONSTRAINT "Brand_brand_name_key" UNIQUE (brand_name);


--
-- Name: Brand Brand_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Brand"
    ADD CONSTRAINT "Brand_pkey" PRIMARY KEY (brand_id);


--
-- Name: Car Car_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Car"
    ADD CONSTRAINT "Car_pkey" PRIMARY KEY (car_id);


--
-- Name: Color Color_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Color"
    ADD CONSTRAINT "Color_pkey" PRIMARY KEY (color_id);


--
-- Name: Model Model_model_name_brand_id_body_id_segment_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Model"
    ADD CONSTRAINT "Model_model_name_brand_id_body_id_segment_id_key" UNIQUE (model_name, brand_id, body_id, segment_id);


--
-- Name: Model Model_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Model"
    ADD CONSTRAINT "Model_pkey" PRIMARY KEY (model_id);


--
-- Name: Segment Segment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Segment"
    ADD CONSTRAINT "Segment_pkey" PRIMARY KEY (segment_id);


--
-- Name: Segment Segment_segment_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Segment"
    ADD CONSTRAINT "Segment_segment_name_key" UNIQUE (segment_name);


--
-- Name: car_color_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX car_color_id_idx ON public."Car" USING btree (color_id);


--
-- Name: color_name_normalized_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX color_name_normalized_unique ON public."Color" USING btree (lower(btrim(color_name)));


--
-- Name: Car Car_color_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Car"
    ADD CONSTRAINT "Car_color_id_fkey" FOREIGN KEY (color_id) REFERENCES public."Color"(color_id);


--
-- Name: Car Car_model_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Car"
    ADD CONSTRAINT "Car_model_id_fkey" FOREIGN KEY (model_id) REFERENCES public."Model"(model_id);


--
-- Name: Model Model_body_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Model"
    ADD CONSTRAINT "Model_body_id_fkey" FOREIGN KEY (body_id) REFERENCES public."Body"(body_id);


--
-- Name: Model Model_brand_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Model"
    ADD CONSTRAINT "Model_brand_id_fkey" FOREIGN KEY (brand_id) REFERENCES public."Brand"(brand_id);


--
-- Name: Model Model_segment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Model"
    ADD CONSTRAINT "Model_segment_id_fkey" FOREIGN KEY (segment_id) REFERENCES public."Segment"(segment_id);


--
-- PostgreSQL database dump complete
--

\unrestrict qtb9d3zCWFpDZCmMWLSf9bERtQAEr8z5hp30JbXdXhQd3Xs9n38g4b4kiYWbjbx

