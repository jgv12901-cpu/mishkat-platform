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
echo "--- hayawan 3.3MB (worked before)"
curl -s --max-time 120 -H "Cookie: mk_session=$SID" \
  -F "file=@content/library-pdf/hayawan.pdf;type=application/pdf;filename=book.pdf" \
  -F "title=اختبار ٢" -F "author=x" -F "category=اختبار" "$B/api/library/add" | head -c 130; echo
echo "--- riyad-min 2.4MB"
curl -s --max-time 120 -H "Cookie: mk_session=$SID" \
  -F "file=@content/library-pdf/riyad-min.pdf;type=application/pdf;filename=book.pdf" \
  -F "title=اختبار ٣" -F "author=x" -F "category=اختبار" "$B/api/library/add" | head -c 130; echo
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "DELETE FROM sessions WHERE id='$SID'" >/dev/null 2>&1
echo done
