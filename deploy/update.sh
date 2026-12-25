#!/bin/sh
# Switches the site to a build, by hand it is also the way to roll back: sh update.sh sha-a1b2c3d
# CI has a key that can only run this script, so its tag comes in SSH_ORIGINAL_COMMAND
# and the token of the registry in stdin
set -eu
cd "$(dirname "$0")"

IMAGE=ghcr.io/jettsba/jettsba
tag=${1:-${SSH_ORIGINAL_COMMAND:-}}
case "${tag#sha-}" in
  "$tag" | "" | *[!0-9a-f]*) echo "expected a tag like sha-a1b2c3d" >&2; exit 1 ;;
esac

if [ -n "${SSH_ORIGINAL_COMMAND:-}" ]; then
  docker login ghcr.io -u jettsba --password-stdin
  docker pull -q "$IMAGE:$tag"
  docker logout ghcr.io
fi

# .env keeps the last build that worked
if ! TAG=$tag docker compose up -d --wait --wait-timeout 60; then
  docker compose logs --tail 30 || true
  [ ! -f .env ] || docker compose up -d --wait
  exit 1
fi
echo "TAG=$tag" > .env

# The running build and two before it stay
docker images "$IMAGE" --format '{{.Repository}}:{{.Tag}}' | tail -n +4 | xargs -r docker rmi || true
