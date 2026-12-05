FROM python:3.11-slim-bookworm
# Refresh distro packages in the runtime image and omit Python build tools.
# hadolint ignore=DL3005
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip uninstall -y setuptools wheel pip
WORKDIR /app
COPY examples/web/app.py /app/app.py
USER 1001:1001
EXPOSE 8080
CMD ["python", "app.py"]
