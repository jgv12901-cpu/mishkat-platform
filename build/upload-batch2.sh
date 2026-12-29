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
up() {
  local f="$1" title="$2" author="$3" cat="$4" era="$5" note="$6"
  [ -f "$f" ] || { echo "MISSING $f"; return; }
  local out
  out=$(curl -s --max-time 170 -H "Cookie: mk_session=$SID" \
    -F "file=@$f;type=application/pdf;filename=book.pdf" \
    -F "title=$title" -F "author=$author" -F "category=$cat" -F "era=$era" -F "note=$note" \
    "$B/api/library/add")
  echo "$title -> $(echo "$out" | head -c 100)"
  sleep 2
}
D=content/library-pdf
up $D/amali.pdf "الأمالي" "أبو علي القالي" "أدب" "تراث أندلسي" "مجالس أدبية ولغوية، من أجمع كتب اللغة والأدب."
up $D/kamil.pdf "الكامل في اللغة والأدب" "المبرد" "أدب" "تراث عباسي" "أصول اللغة والأدب مع شواهد شعرية ونثرية."
up $D/bayan.pdf "البيان والتبيين" "الجاحظ" "أدب" "تراث عباسي" "أشهر كتاب في البلاغة والبيان وأحوال الخطباء."
up $D/nawas.pdf "ديوان أبو نواس" "أبو نواس" "شعر" "تراث عباسي" "شاعر التجديد في العصر العباسي، ديوانه كاملًا."
up $D/arbain.pdf "الأربعون النووية" "يحيى بن شرف النووي" "حديث" "تراث" "اثنان وأربعون حديثًا جامعة لأصول الدين، تُدرَّس للطلاب."
up $D/hafiz.pdf "ديوان حافظ إبراهيم" "حافظ إبراهيم" "شعر" "شعر حديث" "شاعر النيل، ديوانه في الوطنية والاجتماع."
up $D/iqd.pdf "العقد الفريد" "ابن عبد ربه" "أدب" "تراث أندلسي" "موسوعة أدبية تاريخية في أخبار العرب وأنسابهم."
up $D/bidaya.pdf "بداية المجتهد ونهاية المقتصد" "ابن رشد" "فقه" "تراث أندلسي" "فقه مقارن يعرض الأدلة والخلاف بأسلوب تعليمي."
up $D/ihya.pdf "إحياء علوم الدين" "أبو حامد الغزالي" "أخلاق" "تراث" "من أعظم كتب التزكية والأخلاق في التراث الإسلامي."
up $D/jalalayn.pdf "تفسير الجلالين" "المحلي والسيوطي" "تفسير" "تراث" "تفسير موجز لآيات القرآن الكريم بقلم الإمامين الجلالين."
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "DELETE FROM sessions WHERE id='$SID'" >/dev/null 2>&1
echo "session deleted"
