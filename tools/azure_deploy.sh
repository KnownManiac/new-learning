#!/bin/bash
# Create (or update) the hosted game on Azure App Service. It sets no secrets, and nobody can sign in until
# tools/azure_keys.py has been run. Needs `az login`. usage: tools/azure_deploy.sh <app-name> <new-empty-build-dir>
# Cost: one Basic B1 Linux plan, about $13 a month, until you delete the resource group.
# "Additional quota" error: that region has no room on your subscription. Try another, e.g. AZ_LOCATION=westus.
set -euo pipefail
APP="${1:?usage: tools/azure_deploy.sh <app-name> <new-empty-build-dir>}"; OUT="${2:?give a new empty folder for the build}"
RG="${AZ_GROUP:-errand-road-rg}"; PLAN="$APP-plan"; LOC="${AZ_LOCATION:-centralindia}"
cd "$(dirname "$0")/.."
# The Google client id is public (every visitor's browser sees it). It is built into the pages.
if [ -z "${HOSTED_GOOGLE_CLIENT_ID:-}" ] && [ -f .env.local ]; then
  HOSTED_GOOGLE_CLIENT_ID="$(grep -E '^NEXT_PUBLIC_GOOGLE_CLIENT_ID=' .env.local | cut -d= -f2- | tr -d "\"' ")"
fi
export HOSTED_GOOGLE_CLIENT_ID
tools/build_server.sh "$OUT"
az group show -n "$RG" -o none 2>/dev/null || az group create -n "$RG" -l "$LOC" -o none
az appservice plan show -g "$RG" -n "$PLAN" -o none 2>/dev/null || az appservice plan create -g "$RG" -n "$PLAN" --is-linux --sku B1 -l "$LOC" -o none
az webapp show -g "$RG" -n "$APP" -o none 2>/dev/null || az webapp create -g "$RG" -p "$PLAN" -n "$APP" --runtime "NODE:22-lts" -o none
# Azure sets HOSTNAME to the container's name, which the server would try to bind to.
az webapp config set -g "$RG" -n "$APP" --startup-file "HOSTNAME=0.0.0.0 node server.js" --always-on true --http20-enabled true --min-tls-version 1.2 --ftps-state Disabled -o none
az webapp update -g "$RG" -n "$APP" --https-only true -o none
# One server only: progress is a file on its disk (/home survives restarts and new versions).
az webapp config appsettings set -g "$RG" -n "$APP" -o none --settings SCM_DO_BUILD_DURING_DEPLOYMENT=false DATA_DIR=/home/data OPEN_SIGNUP=1 \
  LIMIT_PLAYER_DAILY_USD="${LIMIT_PLAYER_DAILY_USD:-0.50}" LIMIT_DAILY_USD="${LIMIT_DAILY_USD:-5}" LIMIT_MONTHLY_USD="${LIMIT_MONTHLY_USD:-50}" LIMIT_NEW_PLAYERS_DAILY="${LIMIT_NEW_PLAYERS_DAILY:-50}"
az webapp deploy -g "$RG" -n "$APP" --src-path "$OUT/server.zip" --type zip --timeout 1200000 --track-status false -o none
# A brand-new site restarts a few times while it is still empty, so wait for the game itself to answer.
for _ in $(seq 1 60); do
  [ "$(curl -s -m 20 -o /dev/null -w '%{http_code}' "https://$APP.azurewebsites.net/signin")" = 200 ] && break; sleep 10
done
echo "Deployed https://$APP.azurewebsites.net"
echo "Next: 1) add https://$APP.azurewebsites.net to the Google client's Authorized JavaScript origins"
echo "      2) python3 tools/azure_keys.py $APP"
