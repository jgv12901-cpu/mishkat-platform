// دعم Range لملفات الكتب PDF — عشان سفاري على الجوال يقرأ صفحة صفحة بدل ما ينزّل الملف كله الأول.
// بعض الملفات كبيرة (٢٣ ميجا) وعلى شبكة ضعيفة المتصفح يقعد فاضي لحد ما التحميل يخلص، وده اللي بيخلي الكتاب «مش مقروء».
var __rangeOrigFetch = worker_default.fetch;

function __rangeHeaders(extra) {
  return Object.assign(
    {
      "content-type": "application/pdf",
      "accept-ranges": "bytes",
      "cache-control": "public, max-age=86400",
    },
    extra || {}
  );
}

worker_default.fetch = async function (req, env, ctx) {
  let url = null;
  try {
    url = new URL(req.url);
  } catch (e) {
    return __rangeOrigFetch(req, env, ctx);
  }
  const mRead = /^\/read\/([\w.-]+\.pdf)$/.exec(url.pathname);
  const isPdf = !!mRead;
  if (!isPdf || (req.method !== "GET" && req.method !== "HEAD")) return __rangeOrigFetch(req, env, ctx);

  const assetPath = mRead ? "/books/" + mRead[1] : url.pathname;
  const range = req.headers.get("range");
  try {
    // ١) نجرب نمرّر الـRange للتخزين نفسه — لو بيرجّع ٢٠٦ نسلّمه زي ما هو
    if (range) {
      const direct = await env.ASSETS.fetch(new Request(new URL(assetPath, url).toString(), { method: "GET", headers: { range: range } }));
      if (direct && direct.status === 206) {
        const h = new Headers(direct.headers);
        h.set("accept-ranges", "bytes");
        h.set("content-type", "application/pdf");
        return new Response(direct.body, { status: 206, headers: h });
      }
    }
    // ٢) غير كده نجيب الملف ونقطّعه بنفسنا
    const full = await env.ASSETS.fetch(new Request(new URL(assetPath, url).toString(), { method: "GET" }));
    if (!full || !full.ok) return __rangeOrigFetch(req, env, ctx);
    const buf = await full.arrayBuffer();
    const total = buf.byteLength;
    const etag = full.headers.get("etag") || '"' + total + '"';

    if (!range) {
      return new Response(req.method === "HEAD" ? null : buf, {
        status: 200,
        headers: __rangeHeaders({ "content-length": String(total), etag: etag }),
      });
    }
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : total - 1;
    if (!isFinite(start) || start < 0) start = 0;
    if (!isFinite(end) || end >= total) end = total - 1;
    if (start > end) {
      return new Response(null, { status: 416, headers: __rangeHeaders({ "content-range": "bytes */" + total }) });
    }
    const slice = buf.slice(start, end + 1);
    return new Response(req.method === "HEAD" ? null : slice, {
      status: 206,
      headers: __rangeHeaders({
        "content-range": "bytes " + start + "-" + end + "/" + total,
        "content-length": String(slice.byteLength),
        etag: etag,
      }),
    });
  } catch (e) {
    return __rangeOrigFetch(req, env, ctx);
  }
};
