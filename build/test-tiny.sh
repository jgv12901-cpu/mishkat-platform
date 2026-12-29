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
curl -s -w "\nHTTP %{http_code}\n" --max-time 60 -H "Cookie: mk_session=$SID" \
  -F "file=@content/library-pdf/tiny-test.pdf;type=application/pdf" \
  -F "title=اختبار الحذف" -F "author=اختبار" -F "category=اختبار" \
  https://mishkat.mishkat-edu.workers.dev/api/library/add | tail -4
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "DELETE FROM sessions WHERE id='$SID'" >/dev/null 2>&1
echo "session deleted"
