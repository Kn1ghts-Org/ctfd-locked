FROM golang:1.27.4 AS gosu
WORKDIR /src
# Rebuild the upstream privilege drop helper with patched Go dependencies.
RUN git clone --depth 1 --branch 1.19 https://github.com/tianon/gosu.git . \
    && test "$(git rev-parse HEAD)" = 6456aaa0f3c854d199d0f037f068eb97515b7513 \
    && go get github.com/moby/sys/user@v0.4.1 golang.org/x/sys@v0.44.0 \
    && go mod verify \
    && CGO_ENABLED=0 go build -trimpath -o /gosu .

FROM mariadb:10.11
# Refresh Ubuntu security fixes while preserving MariaDB's release series.
# hadolint ignore=DL3005
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*
COPY --from=gosu /gosu /usr/local/bin/gosu
RUN gosu nobody true
