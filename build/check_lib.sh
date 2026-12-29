#!/usr/bin/env bash
set -u
cd /workspace/mishkat
export CLOUDFLARE_API_TOKEN=$(cat .cf_token)
export CLOUDFLARE_ACCOUNT_ID=a4d5b576c143f433c7adb707b88fa642
export CI=true
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --json --command \
 "SELECT b.n, b.title, b.file_id, f.id AS fid, f.chunks, f.size FROM library_books b LEFT JOIN files f ON f.id=b.file_id ORDER BY b.n" > /tmp/librows.json 2>&1
python3 - <<'PY'
import json
t = open('/tmp/librows.json').read()
i = t.find('[')
if i < 0:
    print(t[:400]); raise SystemExit
for r in json.loads(t[i:])[0]['results']:
    print(r)
PY
