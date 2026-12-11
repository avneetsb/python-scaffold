-- Runs once on first Postgres start (docker-entrypoint-initdb.d).
-- Enable the TimescaleDB extension so hypertables are available.
CREATE EXTENSION IF NOT EXISTS timescaledb;
-- One schema per service: migrations and tables stay isolated (scaffold-ogp.3.2.4).
CREATE SCHEMA IF NOT EXISTS example_service;
