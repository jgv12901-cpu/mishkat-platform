#!/usr/bin/env bash
set -u
cd /workspace/mishkat
export CLOUDFLARE_API_TOKEN=$(cat .cf_token)
export CLOUDFLARE_ACCOUNT_ID=a4d5b576c143f433c7adb707b88fa642
export CI=true
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --json --command \
 "SELECT file_id, COUNT(*) AS c, MIN(idx) AS mi, MAX(idx) AS ma FROM file_chunks GROUP BY file_id ORDER BY c DESC LIMIT 5" > /tmp/ch.json 2>&1
python3 - <<'PY'
import json
t = open('/tmp/ch.json').read()
i = t.find('[')
print(json.loads(t[i:])[0]['results'] if i >= 0 else t[:400])
PY
