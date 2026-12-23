#!/usr/bin/env bash

clear

set -u

frontend_pid=""
backend_pid=""
database_pid=""
frontend_status=0
backend_status=0
database_status=0

echo "Uploading..."
echo ""

(
  docker push hjgraves/invman-frontend
) &
frontend_pid=$!

(
  docker push hjgraves/invman-backend
) &
backend_pid=$!

(
  docker push hjgraves/invman-database
)
database_pid=$!

wait "$frontend_pid" || frontend_status=$?
wait "$backend_pid" || backend_status=$?
wait "$database_pid" || database_status=$?


if [[ $frontend_status -ne 0 || $backend_status -ne 0  || $database_status -ne 0 ]]; then
  echo "Upload failed (frontend: $frontend_status, backend: $backend_status, database: $database_status)" >&2
  exit 1
fi

clear

if [[ $frontend_status -eq 0 ]]; then
  echo "image hjgraves/invman-frontend uploaded."
fi

if [[ $backend_status -eq 0 ]]; then
  echo "image hjgraves/invman-backend uploaded."
fi

if [[ $database_status -eq 0 ]]; then
  echo "image hjgraves/invman-database uploaded."
fi

echo ""
echo "Upload complete."