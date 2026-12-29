#!/usr/bin/env bash
set -u
cd /workspace/mishkat
export CLOUDFLARE_API_TOKEN=$(cat .cf_token)
export CLOUDFLARE_ACCOUNT_ID=a4d5b576c143f433c7adb707b88fa642
export CI=true
SID=$(python3 -c "import secrets;print(secrets.token_hex(24))")
NOW=$(date -u +%Y-%m-%dT%H:%M:%S.000Z)
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES ('$SID','u_teacher','$NOW','2027-01-05T00:00:00.000Z')" >/dev/null 2>&1
B=https://mishkat.mishkat-edu.workers.dev
C="Cookie: mk_session=$SID"
echo "--- state"; curl -s -H "$C" "$B/api/game/state" | head -c 260; echo
echo "--- build light"; curl -s -X POST -H "$C" -H "content-type: application/json" -d '{"kind":"light"}' "$B/api/game/build" | head -c 160; echo
echo "--- train guard"; curl -s -X POST -H "$C" -H "content-type: application/json" -d '{"kind":"guard","count":2}' "$B/api/game/train" | head -c 160; echo
echo "--- enemy"; curl -s -H "$C" "$B/api/game/enemy?seed=33" | head -c 200; echo
echo "--- battle"; curl -s -X POST -H "$C" -H "content-type: application/json" -d '{"seed":33,"destroyed":72}' "$B/api/game/battle" | head -c 220; echo
echo "--- top"; curl -s -H "$C" "$B/api/game/top" | head -c 200; echo
echo "$SID" > /tmp/gamesid.txt
