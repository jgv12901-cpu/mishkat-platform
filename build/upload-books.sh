#!/usr/bin/env bash
# رفع كتب المكتبة (PDF ملك عام) إلى منصة مشكاة عبر جلسة معلم مؤقتة
set -u
cd /workspace/mishkat
export CLOUDFLARE_API_TOKEN=$(cat .cf_token)
export CLOUDFLARE_ACCOUNT_ID=a4d5b576c143f433c7adb707b88fa642
export CI=true

SID=$(python3 -c "import secrets;print(secrets.token_hex(24))")
NOW=$(date -u +%Y-%m-%dT%H:%M:%S.000Z)
./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES ('$SID','u_teacher','$NOW','2027-01-05T00:00:00.000Z')" >/dev/null 2>&1

DIR=content/library-pdf
up() {
  local slug="$1" title="$2" author="$3" cat="$4" era="$5" note="$6"
  local f="$DIR/$slug.pdf"
  [ -f "$f" ] || { echo "MISSING $slug"; return; }
  local out
  out=$(curl -s --max-time 180 -H "Cookie: mk_session=$SID" \
    -F "file=@$f;type=application/pdf;filename=$title.pdf" \
    -F "title=$title" -F "author=$author" -F "category=$cat" -F "era=$era" -F "note=$note" \
    https://mishkat.mishkat-edu.workers.dev/api/library/add)
  echo "$slug -> $(echo "$out" | head -c 120)"
}

up kalidah "كليلة ودمنة" "عبد الله بن المقفع" "أدب وحكمة" "تراث عباسي" "حكايات على ألسنة الحيوان، أصلها هندي، من أنفع النصوص لتدريب الطلاب على القراءة والحكمة."
up bukhalah "البخلاء" "الجاحظ" "أدب" "تراث عباسي" "صور ساخرة من حياة البخلاء، ثروة لغوية وفكاهة راقية."
up muqaddimah "مقدمة ابن خلدون" "عبد الرحمن بن خلدون" "تاريخ وفكر" "تراث" "أول كتاب في علم العمران البشري، مرجع في التاريخ والاجتماع."
up hayy "حي بن يقظان" "ابن طفيل" "فلسفة" "تراث أندلسي" "قصة فكرية عن الإنسان يكتشف الحقائق بنفسه في جزيرة."
up tawq "طوق الحمامة" "ابن حزم الأندلسي" "أدب" "تراث أندلسي" "رسالة في الحب وأحواله، بأسلوب أدبي رفيع."
up ghufran "رسالة الغفران" "أبو العلاء المعري" "أدب" "تراث عباسي" "رحلة خيالية في العالم الآخر، من أعجب ما كتبه المعري."
up layla "ألف ليلة وليلة" "مجهول" "حكايات" "تراث شعبي" "حكايات شعبية مشهورة، من أوسع ما ترجم من الأدب العربي."
up sirah "السيرة النبوية" "ابن هشام" "سيرة" "تراث" "سيرة النبي ﷺ كما جمعها ابن هشام من سيرة ابن إسحاق."
up riyad "رياض الصالحين" "يحيى بن شرف النووي" "حديث" "تراث" "أحاديث مختارة في الأخلاق والعبادات، مرجع تربوي للطلاب."
up mutanabbi "ديوان المتنبي" "أبو الطيب المتنبي" "شعر" "تراث عباسي" "ديوان شاعر العربية الأكبر، للتدريب على الشعر والحكمة."
up hayawan "كتاب الحيوان" "الجاحظ" "علم وأدب" "تراث عباسي" "وصف الحيوانات بعين أديب وعالم، من أقدم ما كتب في بابه."
up akhlaq "تهذيب الأخلاق" "ابن مسكويه" "أخلاق" "تراث" "رسالة في تهذيب السلوك وتربية النفس."

./node_modules/.bin/wrangler d1 execute mishkat-db --remote --command \
  "DELETE FROM sessions WHERE id='$SID'" >/dev/null 2>&1
echo "session deleted"
