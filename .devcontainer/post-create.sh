#!/usr/bin/env bash
set -euo pipefail

# Docker creates the named volumes as root.
sudo chown node:node node_modules /home/node/.claude

# The bind mount can be owned by another user, so Git would refuse the
# repository as dubious.
sudo git config --system --add safe.directory "$PWD"

# npm 12 runs no install scripts of dependencies; the image ships an older npm.
sudo npm install --global npm@12

if [ -f package-lock.json ]; then
  npm ci
fi
