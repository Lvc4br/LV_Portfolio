#!/usr/bin/env bash
set -Eeuo pipefail

: "${OCI_SSH_HOST:?Set OCI_SSH_HOST to the public IP or DNS name of your Oracle Cloud VM}"
: "${OCI_SSH_USER:?Set OCI_SSH_USER to the deployment user on the VM}"

OCI_DEPLOY_PATH="${OCI_DEPLOY_PATH:-/var/www/luca-toniolo}"
SSH_PORT="${OCI_SSH_PORT:-22}"

if [[ ! -d "dist" || ! -f "dist/index.html" ]]; then
  echo "Build output not found. Run 'npm run build' first." >&2
  exit 1
fi

SSH_OPTS=(-p "$SSH_PORT" -o BatchMode=yes -o StrictHostKeyChecking=yes)
RSYNC_RSH="ssh -p $SSH_PORT -o BatchMode=yes -o StrictHostKeyChecking=yes"

echo "Checking SSH access to Oracle Cloud..."
ssh "${SSH_OPTS[@]}" "$OCI_SSH_USER@$OCI_SSH_HOST" "mkdir -p '$OCI_DEPLOY_PATH'"

echo "Uploading the static site to $OCI_SSH_HOST:$OCI_DEPLOY_PATH ..."
rsync -az --delete --checksum -e "$RSYNC_RSH" dist/ "$OCI_SSH_USER@$OCI_SSH_HOST:$OCI_DEPLOY_PATH/"

echo "Upload completed. Nginx serves the updated files automatically."
