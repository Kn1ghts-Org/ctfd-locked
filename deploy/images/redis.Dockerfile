FROM redis:7-alpine
# Refresh Alpine patches in the Redis runtime.
# hadolint ignore=DL3017
RUN apk upgrade --no-cache
