#!/usr/bin/env bash
set -u

frontend_pid=""
backend_pid=""
frontend_status=0
backend_status=0

(
  cd ./client && docker build ./ -t hjgraves/invman-frontend && docker push hjgraves/invman-frontend
) &
frontend_pid=$!

(
  cd ./server && docker build ./ -t hjgraves/invman-backend && docker push hjgraves/invman-backend
) &
backend_pid=$!

wait "$frontend_pid" || frontend_status=$?
wait "$backend_pid" || backend_status=$?

if [[ $frontend_status -ne 0 || $backend_status -ne 0 ]]; then
  echo "Build failed (frontend: $frontend_status, backend: $backend_status)" >&2
  exit 1
fi
echo ""
echo ""
read -r -p "Deploy images to Docker Hub? [Y/n] " answer
case "$answer" in
  [Nn]*)
    echo "Skipped deploy — images built locally."
    ;;
  *)
    bash ./deploy.sh && echo "" && echo "Upload complete."
    ;;
    
esac