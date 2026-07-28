import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const slug = context.params.slug;
  const linksStore = getStore("links");
  const data = await linksStore.get(slug, { type: "json" });

  if (!data) {
    return new Response(notFoundHtml(), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const origin = new URL(req.url).origin;
  const imageUrl = `${origin}/img/${data.slug}`;
  const pageUrl = `${origin}/tools-linkmasking/${data.slug}`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta property="og:title" content="Cek promo terbaru!" />
<meta property="og:description" content="Klik gambar untuk lihat produknya" />
<meta property="og:image" content="${escapeAttr(imageUrl)}" />
<meta property="og:image:width" content="1080" />
<meta property="og:image:height" content="1080" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${escapeAttr(pageUrl)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta http-equiv="refresh" content="0;url=${escapeAttr(data.targetLink)}" />
<title>Mengalihkan...</title>
</head>
<body style="font-family:sans-serif;text-align:center;padding-top:40px;">
<p>Mengalihkan, mohon tunggu...</p>
<p><a href="${escapeAttr(data.targetLink)}">Klik di sini jika tidak otomatis</a></p>
<script>window.location.replace(${JSON.stringify(data.targetLink)});</script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
};

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

function notFoundHtml() {
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding-top:40px;"><p>Link tidak ditemukan.</p></body></html>`;
}

export const config = {
  path: "/tools-linkmasking/:slug",
};
