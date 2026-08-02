# Product Requirements Document (PRD) - Digito

## 1. Tujuan Produk
Digito adalah sebuah platform pembuat undangan dan ucapan digital modern & minimalis. Fitur tanpa login, siapapun bisa pakai. Mendukung kustomisasi teks dan foto lalu nge-generate link pendek yang bisa dikirim ke penerima.

## 2. Arsitektur & Infrastruktur
- **Nama Platform**: Digito
- **Framework**: Next.js (App Router).
- **Domain Utama**: `digito.jeki.me` (Hub untuk Home, Editor, Preview).
- **Domain Shortener**: `hi.jeki.me/[slug]`.
- **Database (Shortener)**: Cloudflare KV (untuk auto-hapus data via TTL max 7 hari).
- **Image Storage**: ImgBB API (Anonymous upload langsung dari client-side).
- **Security & Anti-Abuse**: Cloudflare Turnstile & API Limiter.

## 3. Struktur Routing
1. **`/` (Home)**
   - Halaman landing utama dan galeri template.
   - User memilih template (berdasarkan kategori) di sini dan akan diarahkan ke `/create?cat=[category]&t=[index]`.
2. **`/create` (Editor Workspace)**
   - Halaman utama buat bikin undangan/ucapan.
   - Baca parameter `?cat=` dan `?t=` buat nentuin kategori dan template mana yang diload.
   - UI menggunakan arsitektur workspace (Sidebar kiri untuk properties, Topbar, dan Bottom Slide Navigator).
   - Canvas di tengah merender template.
3. **`/v` (Viewer)**
   - Mode *read-only*. Ngebaca data terkompresi dari parameter `?d=` dan merender template `?cat=` & `?t=`.
   - Menggunakan UI wrapper simpel: Fixed Top-Nav dan Footer, konten merender template hasil.
4. **`hi.jeki.me/[slug]` (Shortener)**
   - Rute pendek terpisah.
   - Mengambil *long URL* dari Cloudflare KV berdasarkan slug, lalu nge-redirect user ke `digito.jeki.me/v?...`.

## 4. Struktur Data URL (State)
Data state *stateless*, disimpan murni di URL setelah di-compress menggunakan `lz-string`. Struktur dinamis tergantung parameter template.

## 5. UI/UX
- **Desain Utama**: Mengikuti mockup plain HTML yang sudah disiapkan (`templates-plain/home.html` dan `editor.html`).
- **Tema Visual**: Modern, minimalis, *code-centric* editorial style. Menerapkan sistem warna khusus, typography (*Plus Jakarta Sans* & *Inter*), dan layouting yang bersih.
