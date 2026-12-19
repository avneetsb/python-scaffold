-- Runs once on first Postgres start (docker-entrypoint-initdb.d).
-- Enable the TimescaleDB extension so hypertables are available.
CREATE EXTENSION IF NOT EXISTS timescaledb;
-- One schema per service: migrations and tables stay isolated.
CREATE SCHEMA IF NOT EXISTS example_service;

-- MLflow tracking store: its own database, so its tables never mix with service schemas.
CREATE DATABASE mlflow;
