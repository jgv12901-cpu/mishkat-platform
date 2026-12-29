# -*- coding: utf-8 -*-
import io

p = "src/extras/zbooks.js"
s = io.open(p, encoding="utf-8").read()

anchor = '  const one = path.match(/^\\/api\\/library\\/book\\/(\\d{1,4})$/);'
assert anchor in s

stream_ep = '''  // تنزيل الكتاب ببثّ متدرج (لا يُجمَّع الملف كاملًا في الذاكرة)
  const pdf = path.match(/^\\/api\\/library\\/pdf\\/(\\d{1,4})$/);
  if (pdf && req.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT f.id, f.filename, f.mime, f.size, f.chunks, b.title FROM library_books b JOIN files f ON f.id = b.file_id WHERE b.n = ?"
    )
      .bind(Number(pdf[1]))
      .first();
    if (!row) return new Response("لا يوجد كتاب بهذا الرقم", { status: 404 });
    const wantDl = url.searchParams.get("dl") === "1";
    const headers = new Headers();
    headers.set("content-type", row.mime || "application/pdf");
    headers.set("content-length", String(row.size));
    headers.set(
      "content-disposition",
      (wantDl ? "attachment" : "inline") + "; filename*=UTF-8''" + encodeURIComponent(row.filename || "book.pdf")
    );
    headers.set("cache-control", "public, max-age=86400");
    headers.set("access-control-allow-origin", "*");

    let idx = 0;
    const total = Number(row.chunks) || 1;
    const stream = new ReadableStream({
      async pull(controller) {
        if (idx >= total) { controller.close(); return; }
        const start = idx;
        const end = Math.min(start + 3, total);
        idx = end;
        try {
          const res = await env.DB.prepare(
            "SELECT idx, data FROM file_chunks WHERE file_id = ? AND idx >= ? AND idx < ? ORDER BY idx"
          ).bind(row.id, start, end).all();
          for (const r of res.results || []) {
            const d = r.data;
            let u8;
            if (d instanceof ArrayBuffer) u8 = new Uint8Array(d);
            else if (d && d.buffer instanceof ArrayBuffer) u8 = new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
            else u8 = Uint8Array.from(d || []);
            controller.enqueue(u8);
          }
        } catch (e) {
          controller.error(e);
        }
      },
    });
    return new Response(stream, { status: 200, headers });
  }

'''

s = s.replace(anchor, stream_ep + anchor, 1)

# اجعل الكتالوج والكتب تشير إلى المسار الجديد
s = s.replace('    url: "/api/files/" + row.file_id + "/download",\n    dl: "/api/files/" + row.file_id + "/download?dl=1",',
              '    url: "/api/library/pdf/" + row.n,\n    dl: "/api/library/pdf/" + row.n + "?dl=1",')
io.open(p, "w", encoding="utf-8").write(s)
print("ok", s.count("/api/library/pdf/"))
