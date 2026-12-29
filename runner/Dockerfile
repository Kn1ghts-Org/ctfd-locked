FROM python:3.11-slim-bookworm
WORKDIR /app
COPY runner/requirements.lock /app/requirements.lock
# Refresh distro packages and discard build tooling after installing the lock.
# hadolint ignore=DL3005
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip install --no-cache-dir -r requirements.lock \
    && python -m pip uninstall -y setuptools wheel pip
COPY runner /app/runner
COPY locked_core /app/locked_core
EXPOSE 9001
# Management-only process: requires local Docker socket access on the dedicated runner.
CMD ["uvicorn", "runner.app:app", "--host", "127.0.0.1", "--port", "9001", "--no-access-log"]
