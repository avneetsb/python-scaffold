# MLflow tracking server with a PostgreSQL backend store.
# The upstream image has no PostgreSQL driver, so one pinned driver is added on top of the
# pinned upstream image. Both pins are deliberate: bump them together and re-run the MLflow
# compose checks (tests/test_mlflow_service.py and the live probe in docs/guides/DOCKER.md).
FROM ghcr.io/mlflow/mlflow:v2.22.0@sha256:191fb7f5390f92ee7f95b3a08a77ce9eb4c01dd2721107ec2460e5ba37a0a97c
RUN pip install --no-cache-dir "psycopg2-binary==2.9.10"
