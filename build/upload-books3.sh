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

# حذف كتاب الاختبار
curl -s -X DELETE -H "Cookie: mk_session=$SID" "$B/api/library/book/11" | head -c 60; echo

up() {
  local f="$1" title="$2" author="$3" cat="$4" era="$5" note="$6"
  local out
  out=$(curl -s --max-time 170 -H "Cookie: mk_session=$SID" \
    -F "file=@$f;type=application/pdf;filename=book.pdf" \
    -F "title=$title" -F "author=$author" -F "category=$cat" -F "era=$era" -F "note=$note" \
    "$B/api/library/add")
  echo "$title -> $(echo "$out" | head -c 110)"
}

sleep 3
up content/library-pdf/riyad-min.pdf "رياض الصالحين" "يحيى بن شرف النووي" "حديث" "تراث" "أحاديث مختارة في الأخلاق والعبادات، مرجع تربوي للطلاب."
sleep 4
up content/library-pdf/akhlaq.pdf "تهذيب الأخلاق" "ابن مسكويه" "أخلاق" "تراث" "رسالة في تهذيب السلوك وتربية النفس."

./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "DELETE FROM sessions WHERE id='$SID'" >/dev/null 2>&1
echo "session deleted"
