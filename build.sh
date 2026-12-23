#!/usr/bin/env bash
set -u

frontend_pid=""
backend_pid=""
database_pid=""
frontend_status=0
backend_status=0
database_status=0

(
  cd ./client && docker buildx build ./ -t hjgraves/invman-frontend --platform linux/amd64,linux/arm64
) &
frontend_pid=$!

(
  cd ./server && docker buildx build ./ -t hjgraves/invman-backend --platform linux/amd64,linux/arm64
) &
backend_pid=$!

(
  cd ./database && docker buildx build ./ -t hjgraves/invman-database --platform linux/amd64,linux/arm64
)
database_pid=$!

wait "$frontend_pid" || frontend_status=$?
wait "$backend_pid" || backend_status=$?
wait "$database_pid" || database_status=$?

if [[ $frontend_status -ne 0 || $backend_status -ne 0  || $database_status -ne 0 ]]; then
  echo "Build failed (frontend: $frontend_status, backend: $backend_status, database: $database_status)" >&2
  exit 1
fi

clear

if [[ $frontend_status -eq 0 ]]; then
  echo "image hjgraves/invman-frontend built."
fi

if [[ $backend_status -eq 0 ]]; then
  echo "image hjgraves/invman-backend built."
fi

if [[ $database_status -eq 0 ]]; then
  echo "image hjgraves/invman-database built."
fi

echo ""

read -r -p "Deploy images to Docker Hub? [Y/n] " answer
case "$answer" in
  [Nn]*)
    echo "Skipped deploy — images built locally."
    ;;
  *)
    bash ./deploy.sh
    ;;
esac

echo ""
echo "done."