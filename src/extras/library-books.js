// ===== مكتبة الكتب الخارجية: نصوص ملك عام + روابط رسمية =====
function __booksPayload() {
  const groups = {};
  for (const b of BOOKS) {
    const key = b.subject || "all";
    if (!groups[key]) groups[key] = { subject: key, subjectName: key === "all" ? "كتب المناهج الرسمية" : (SUBJECT_NAME[key] || key), books: [] };
    groups[key].books.push({
      id: b.id,
      title: b.title,
      author: b.author,
      era: b.era || "",
      note: b.note || "",
      license: b.license || "",
      source: b.source || "",
      url: b.url
    });
  }
  const order = ["arabic", "islamic", "social", "math", "science", "english", "digital", "qudurat", "tahsili", "all"];
  const list = Object.values(groups).sort((a, b) => {
    const ia = order.indexOf(a.subject), ib = order.indexOf(b.subject);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  return { total: BOOKS.length, groups: list };
}

var __libOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/library/books" && req.method === "GET") {
    return json(__booksPayload());
  }
  return __libOrigFetch(req, env, ctx);
};
