#!/usr/bin/env bash
set -u
cd /workspace/mishkat
export CLOUDFLARE_API_TOKEN=$(cat .cf_token)
export CLOUDFLARE_ACCOUNT_ID=a4d5b576c143f433c7adb707b88fa642
export CI=true
mkdir -p public/books
# خريطة: رقم الكتاب -> ملف PDF المحلي (حسب ترتيب الرفع)
cat > /tmp/bookmap.txt <<'MAP'
1 kalidah
2 bukhalah
3 muqaddimah
4 hayy
5 tawq
6 ghufran
7 layla
8 sirah
9 mutanabbi
10 hayawan
11 amali
12 kamil
13 bayan
14 nawas
15 arbain
16 iqd
MAP
while read -r n slug; do
  src="content/library-pdf/$slug.pdf"
  if [ -f "$src" ]; then
    cp "$src" "public/books/$n.pdf"
    echo "$n <- $slug $(stat -c%s public/books/$n.pdf)"
  else
    echo "MISSING $n $slug"
  fi
done < /tmp/bookmap.txt
ls public/books | wc -l
du -sh public/books
