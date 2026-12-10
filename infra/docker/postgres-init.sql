-- Runs once on first Postgres start (docker-entrypoint-initdb.d).
-- Enable the TimescaleDB extension so hypertables are available.
CREATE EXTENSION IF NOT EXISTS timescaledb;
