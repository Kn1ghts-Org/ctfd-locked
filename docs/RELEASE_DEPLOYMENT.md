# Locked release candidate operations

Production is **NO-GO** until the exact candidate passes all Linux integration and image scans, the isolated two-host staging rehearsal, the matched recovery rehearsal, and organizer approval. Record the Git commit, workflow links, manifest digests, staging date, measured recovery objectives, and sign-offs together. Retain the scan and measurement artifacts with the release record.

## Candidate images

Run the existing Linux release checks against the candidate ref and retain the `locked-stack-measurements` artifact.

```bash
gh workflow run locked.yml --ref "$RC_REF"
gh run list --workflow locked.yml --branch "$RC_REF" --event workflow_dispatch --limit 5
gh run watch "$RUN_ID" --exit-status
gh run download "$RUN_ID" -n locked-stack-measurements -D release-evidence
cat release-evidence/locked-image-digests.txt
```

Use a protected registry. GitHub-hosted CI records the local image identifiers and reports. For promotion, build the same revision on the release build host, retain those images, and repeat the release checks and image scans against that exact build. Promote those tested bytes without rebuilding. The prompts below take the operator-selected registry, local image and destination tag.

```bash
read -r -p 'Approved registry hostname: ' registry_host
docker login "$registry_host"
read -r -p 'Scanned local image reference: ' source_image
read -r -p 'Approved registry/repository:release-tag: ' destination
docker image tag "$source_image" "$destination"
docker image push "$destination"
docker buildx imagetools inspect "$destination"
```

Repeat for the platform, runner, MariaDB, Redis, and each deployed challenge image. Record the registry-qualified `repository@sha256:…` shown by the registry and check the deployed host architecture. Pull and scan that immutable reference on staging. CI-local image names are only useful for matching the scan artifacts. The CI Nginx container tests proxy behavior. Capture `nginx -v` and vendor security status for the actual host Nginx separately. Maintain one row per release component in the manifest.

| Component                  | Where to pin its approved digest           |
| -------------------------- | ------------------------------------------ |
| Platform, worker, watchdog | `LOCKED_PLATFORM_IMAGE` on platform        |
| MariaDB                    | `LOCKED_MARIADB_IMAGE` on platform         |
| Redis                      | `LOCKED_REDIS_IMAGE` on platform           |
| Runner                     | `LOCKED_RUNNER_IMAGE` on runner            |
| Approved challenge images  | `runner/catalog.production.json` on runner |

## Host preparation

Use dedicated Linux hosts, Docker Engine with Compose v2, host Nginx, synchronized UTC clocks, and restricted operator SSH. Check out the exact candidate on both hosts at a path accessible to the deployment operator. Run all commands from that checkout. Use separate staging domains and credentials during rehearsal.

| Listener                              | Allowed ingress                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| Platform TCP 443                      | Participant network, serves the platform DNS name                                            |
| Runner TCP 443                        | Participant network, serves the wildcard challenge DNS name on a separate registrable domain |
| Each host private TCP 9443            | Peer host private IP only, with mutual TLS                                                   |
| TCP 22                                | Authorized operator VPN or bastion only                                                      |
| Platform TCP 8000 and runner TCP 9001 | Host loopback only                                                                           |
| MariaDB and Redis                     | Platform Compose network only, with no host port mapping                                     |

Point the platform DNS name at platform ingress and the wildcard gateway DNS name at runner ingress. Configure both private management DNS names against their corresponding private addresses. Configure both IP families on DNS and firewall if both are enabled. Allow the necessary outbound registry, DNS, time synchronization, inter-host management, and explicitly approved webhook traffic. Deny other inbound flows. Verify rules from a third host. The runner alone needs access to its local Docker socket. Do not publish any sample challenge port on either host.

On each host, copy its env template with private permissions. Populate the image variables with the recorded immutable references. Provide unique high-entropy platform session, database, digest and encryption keys. Use a URL-safe database user password for the Compose database URI. Use the same shared service token on both hosts. Generate the Fernet key in a trusted secret-handling environment. Set the authorized cutoff in `KN1GHTS_END_AT` as whole seconds with a UTC offset. Leave `LOCKED_WEBHOOK_HOSTS` empty if no delivery destination was approved. Retain worker and runner capacity settings from staging load measurements.

```bash
# Platform host
umask 077
install -m 600 .env.platform.example .env.platform
"$EDITOR" .env.platform

# Runner host
umask 077
install -m 600 .env.runner.example .env.runner
"$EDITOR" .env.runner
install -m 644 runner/catalog.json runner/catalog.production.json
"$EDITOR" runner/catalog.production.json
```

Replace sample catalog references with approved digests. Keep the names, protocols, and internal ports aligned with the platform templates. Install the public certificates and distinct management CA, client, and server credentials. Match hostnames and private bind addresses in the Nginx templates. Nginx reads its keys from `/etc/locked/tls`. The outbound client credentials are mounted from each checkout's `deploy/secrets`. Keep client keys readable only by the service account that needs them, including UID 1001 for the platform container. Keep CA signing keys offline.

## Start and verify staging

On the runner host, with staging traffic blocked, run the following and validate the Nginx config before reload. On a dedicated host, the example is a full Nginx config.

```bash
docker compose --env-file .env.runner -f deploy/compose.runner.yml config --quiet
docker compose --env-file .env.runner -f deploy/compose.runner.yml pull
docker compose --env-file .env.runner -f deploy/compose.runner.yml up --no-build --wait -d
cp deploy/nginx.runner.conf.example /tmp/locked-runner-nginx.conf
"$EDITOR" /tmp/locked-runner-nginx.conf
sudo install -m 644 /tmp/locked-runner-nginx.conf /etc/nginx/nginx.conf
sudo nginx -t
sudo systemctl reload nginx
docker compose --env-file .env.runner -f deploy/compose.runner.yml ps
```

Start database and cache on the platform host, initialize private volume ownership, then start CTFd. Its entrypoint runs database migrations before Gunicorn starts.

```bash
docker compose --env-file .env.platform -f deploy/compose.platform.yml config --quiet
docker compose --env-file .env.platform -f deploy/compose.platform.yml pull
docker compose --env-file .env.platform -f deploy/compose.platform.yml up --no-build --wait -d db cache
docker compose --env-file .env.platform -f deploy/compose.platform.yml run \
  --no-deps --rm --user 0:0 --entrypoint /bin/sh ctfd \
  -ec 'mkdir -p /var/locked/artifacts /var/uploads; chown 1001:1001 /var/locked /var/locked/artifacts /var/uploads'
docker compose --env-file .env.platform -f deploy/compose.platform.yml up --no-build --wait -d
cp deploy/nginx.platform.conf.example /tmp/locked-platform-nginx.conf
"$EDITOR" /tmp/locked-platform-nginx.conf
sudo install -m 644 /tmp/locked-platform-nginx.conf /etc/nginx/nginx.conf
sudo nginx -t
sudo systemctl reload nginx
docker compose --env-file .env.platform -f deploy/compose.platform.yml ps
```

Run the transport checks from the specified hosts after substituting staging hostnames. Confirm both no-certificate management requests fail. The public platform must return 404 for the service route and the public gateway must deny its management route. Validate authenticated service connectivity in **Admin → Locked monitoring** without putting the service token in a command log. Run the isolated Linux mock CTF in both modes, using only synthetic challenges, and record the browser result, timings, stop/cleanup, event close, and scores. Use [the staging acceptance checklist](kn1ghts/epics/EPIC-11-RELEASE.md).

```bash
# Participant test host
curl --fail --silent --show-error -o /dev/null "$STAGING_PLATFORM/"
test "$(curl --silent --show-error -o /dev/null -w '%{http_code}' \
  "$STAGING_PLATFORM/api/v1/locked/service/authorize")" = 404
test "$(curl --silent --show-error -o /dev/null -w '%{http_code}' \
  "$STAGING_GATEWAY_TEST_HOST/manage/v1/health")" = 404

# Platform host, check the runner rejects a peer without a client certificate.
test "$(curl --cacert deploy/secrets/management-ca.crt --silent --show-error \
  -o /dev/null -w '%{http_code}' "$STAGING_RUNNER_MANAGEMENT/manage/v1/health")" = 400

# Runner host, check the platform rejects a peer without a client certificate.
test "$(curl --cacert deploy/secrets/management-ca.crt --silent --show-error \
  -o /dev/null -w '%{http_code}' "$STAGING_PLATFORM_MANAGEMENT/api/v1/locked/service/authorize")" = 400
```

## Matched backup and restore

Block participant and staff writes at ingress. Record the final acknowledged solve, active revisions, queue watermark, and UTC time. Stop CTFd, its worker/watchdog, and the runner before pulling any snapshots. Create a separate absolute `BACKUP_DIR` on access-controlled encrypted storage on each host. Use the same backup identifier and manifest on both hosts.

```bash
# Platform host
umask 077
install -d -m 700 "$BACKUP_DIR"
platform=(docker compose --env-file .env.platform -f deploy/compose.platform.yml)
"${platform[@]}" stop worker watchdog ctfd
"${platform[@]}" exec -T db sh -ec \
  'export MYSQL_PWD="$MARIADB_ROOT_PASSWORD"; exec mariadb-dump -uroot --single-transaction --routines --events --databases ctfd --add-drop-database' \
  > "$BACKUP_DIR/ctfd.sql"
"${platform[@]}" run --no-deps --rm -T --user 0:0 --entrypoint /bin/sh ctfd \
  -ec 'tar -C / -cpf - var/uploads var/locked/artifacts' > "$BACKUP_DIR/ctfd-private.tar"
(cd "$BACKUP_DIR" && sha256sum ctfd.sql ctfd-private.tar > SHA256SUMS)

# Runner host
umask 077
install -d -m 700 "$BACKUP_DIR"
runner=(docker compose --env-file .env.runner -f deploy/compose.runner.yml)
"${runner[@]}" stop runner
"${runner[@]}" run --no-deps --rm -T --entrypoint /bin/sh runner \
  -ec 'tar -C /state -cpf - .' > "$BACKUP_DIR/runner-state.tar"
install -m 600 runner/catalog.production.json "$BACKUP_DIR/runner-catalog.json"
(cd "$BACKUP_DIR" && sha256sum runner-state.tar runner-catalog.json > SHA256SUMS)
```

Store the matching env, key versions, certificates, event configuration, and manifest through the approved secret and backup systems. Treat the database, private files, catalog and runner state as sensitive. Retain the previous validated snapshot until the replacement has passed restore testing.

Restore into new isolated staging hosts on the recorded revision, with the same keys and catalog and a new disposable network. Keep ingress blocked and workers stopped. Verify each manifest before writing. Restore archives only from trusted backups.

```bash
# Platform host, with the platform array defined above
(cd "$BACKUP_DIR" && sha256sum -c SHA256SUMS)
"${platform[@]}" up --no-build --wait -d db cache
"${platform[@]}" exec -T db sh -ec \
  'export MYSQL_PWD="$MARIADB_ROOT_PASSWORD"; exec mariadb -uroot' < "$BACKUP_DIR/ctfd.sql"
"${platform[@]}" exec -T db sh -ec \
  'export MYSQL_PWD="$MARIADB_ROOT_PASSWORD"; exec mariadb -uroot ctfd' \
  <<< 'UPDATE locked_grants SET revoked = TRUE WHERE revoked = FALSE;'
"${platform[@]}" run --no-deps --rm -T --user 0:0 --entrypoint /bin/sh ctfd \
  -ec 'tar -C / -xpf -' < "$BACKUP_DIR/ctfd-private.tar"

# Runner host, with the runner array defined above
(cd "$BACKUP_DIR" && sha256sum -c SHA256SUMS)
install -m 644 "$BACKUP_DIR/runner-catalog.json" runner/catalog.production.json
"${runner[@]}" run --no-deps --rm -T --entrypoint /bin/sh runner \
  -ec 'tar -C /state -xpf -' < "$BACKUP_DIR/runner-state.tar"
"${runner[@]}" up --no-build --wait -d
```

Start platform and worker/watchdog under isolated ingress. Reconcile runner state and recreate missing instances through ordinary provisioning. Verify old grants are denied, the expected team can retrieve its restored bytes, another team is denied, and a restored synthetic assignment and leaderboard agree with the manifest. Verify cutoff and queued cleanup after restart. Record RTO through validated service readiness and RPO from the last acknowledged write to the most recent restored write. Keep production blocked until staging and recovery evidence are accepted.
