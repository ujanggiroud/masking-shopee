# Generator Link Masking

Tool buat generate link masking: upload gambar thumbnail + link target (Shopee affiliate),
dapet 1 link (`/tools-linkmasking/nama-slug`) yang:
- Waktu di-share ke Facebook, muncul preview gambar thumbnail-nya (via Open Graph tag).
- Waktu diklik oleh orang lain, langsung redirect ke link Shopee asli.

## Cara Kerja

1. Kamu isi form di halaman utama (target link, slug, upload gambar) + password.
2. Server nyimpen data (link + gambar) di **Netlify Blobs** (storage bawaan Netlify, gratis, gak perlu setup database sendiri).
3. Link hasil generate (`https://situskamu.com/tools-linkmasking/slug-kamu`) itu yang kamu paste ke post FB.
4. Facebook "crawler" baca meta tag `og:image` dari link itu buat nampilin gambar di preview post — makanya walau linknya dihapus dari caption, gambar tetap nempel di post (ini emang cara kerja FB link preview).
5. Kalau ada orang beneran klik link/gambar itu, function `view` langsung redirect ke link Shopee kamu.

## Deploy ke Netlify

### 1. Push ke GitHub (atau drag & drop)
Paling gampang: push folder ini ke repo GitHub, terus di Netlify pilih **Add new site > Import an existing project** dan connect repo-nya. Netlify otomatis detect `netlify.toml`.

Kalau males pakai GitHub, bisa juga drag-drop folder ini langsung ke Netlify dashboard (opsi "Deploy manually"), tapi functions tetap perlu build — cara GitHub lebih aman.

### 2. Set Environment Variable
Di Netlify dashboard: **Site settings > Environment variables**, tambahin:
```
ADMIN_PASSWORD = password_rahasia_kamu
```
Ini password yang dipakai buat login di form generator (ganti sesuai keinginan, jangan pakai contoh di atas).

### 3. Install dependency
Netlify otomatis `npm install` pas build karena ada `package.json` (isinya cuma `@netlify/blobs`).

### 4. Deploy
Klik deploy. Setelah selesai, buka `https://nama-site-kamu.netlify.app` — itu halaman admin/generator-nya.

## Custom Domain
Kalau mau pakai domain sendiri (misal `seciko.co.id`), tinggal set di **Domain settings** Netlify seperti biasa, nanti link masking-nya jadi `https://seciko.co.id/tools-linkmasking/slug-kamu`.

## Struktur File

```
netlify.toml               -> konfigurasi build & functions
package.json                -> dependency @netlify/blobs
public/index.html           -> halaman admin (form generator)
netlify/functions/
  create-link.mjs            -> proses submit form, simpan ke Blobs
  view.mjs                   -> serve halaman /tools-linkmasking/:slug (OG tags + redirect)
  image.mjs                  -> serve gambar thumbnail dari Blobs (/img/:slug)
```

## Catatan / Batasan versi ini

- **Resize gambar 1080x1080 otomatis belum diimplementasi** — gambar disimpan apa adanya. Kalau butuh auto-resize, bisa ditambahin pakai library `sharp`, tapi perlu setup bundling khusus di Netlify (function jadi lebih berat). Untuk sementara, resize manual sebelum upload aja biar gak kepotong di FB.
- Login masih simple (1 password global via env var), bukan sistem user/email beneran — cukup buat pemakaian sendiri/tim kecil.
- Slug otomatis di-lowercase dan karakter aneh dibuang, jadi kalau ketik "Berita Viral!!" jadi "berita-viral".
- Kalau slug udah kepake, sistem nolak (biar link lama gak ketimpa).

## Testing Lokal (opsional)

Kalau mau coba dulu sebelum deploy, install Netlify CLI:
```
npm install -g netlify-cli
netlify login
netlify link   # hubungkan ke site Netlify yang udah dibuat
netlify dev
```
`netlify dev` bisa emulate Blobs secara lokal, tapi paling akurat kalau udah linked ke site asli.
