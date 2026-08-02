# Konsep UI & UX "Stitch" (Birthday Template App)

Biar nggak ada miskomunikasi lagi soal letak elemen, fungsionalitas, atau tampilan, ini adalah patokan utama (*source of truth*) buat seluruh UI/UX di web ini.

## 1. Prinsip Desain Utama
- **WYSIWYG (What You See Is What You Get):** Saat user mengedit di `/create`, tampilan harus **100% sama persis** dengan apa yang bakal dilihat penerima. Tidak boleh ada border aneh, teks bantuan "Admin Only" di layar utama, atau layout yang melenceng.
- **Mobile-First Design:** Semua template didesain khusus buat layar HP (vertical, rasio 9:16). Karena hasil akhirnya adalah link yang dikirim via chat (WhatsApp/dll).
- **Stateless:** Semua editan (foto, teks, warna) disimpan jadi string di dalam URL.

---

## 2. Struktur Halaman & Layout

### A. Home Page (`/`)
- **Fungsi:** Halaman landing utama dan tempat milih template.
- **Layout:**
  - **Header:** Logo Stitch minimalis.
  - **Hero Section:** Judul ajakan "Buat ucapan digital tanpa login".
  - **Katalog Template (Grid):** Menampilkan daftar template yang tersedia.
    - Tiap item punya: Gambar Thumbnail/Preview, Judul (misal: "Template 1: Soft Elegance"), dan tombol "Use Template".
- **Interaksi:** Klik "Use Template" -> User dilempar ke `/create?t=[id]`.

### B. Editor Page (`/create`)
- **Fungsi:** Tempat user mengedit foto dan isi teks dari template secara langsung.
- **Layout (Konsep "Canva Style"):**
  1. **Topbar (Sticky Atas):**
     - Kiri: Logo "Stitch Editor" buat balik ke Home.
     - Kanan: Tombol "Generate Link" warna hitam/primary.
  2. **Canvas Area (Tengah Layar):**
     - Area ini hanya merender komponen template itu sendiri.
     - **Frame HP (Desktop Only):** Jika dibuka di PC/Desktop, template dibungkus di dalam *frame* (max-width 450px) dengan rasio vertikal agar user sadar mereka sedang membuat konten mobile. Sisa layar kiri kanannya kosong (background abu-abu).
     - **Full Width (Mobile Only):** Jika diedit lewat HP, canvas memakan layar penuh (100% width).
  3. **Bottom Bar (Thumbnails Navigasi):**
     - Terletak menempel di bagian bawah layar.
     - Isinya daftar "Slide" atau "Section" dari template yang bersangkutan (misal: *Lock Screen*, *Hero*, *Gallery*, *Journey*, *Wishes*).
     - Berupa ikon & teks kecil (scrollable horizontal).
- **Interaksi & Fungsi:**
  - **Klik Thumbnail Bawah:** Canvas otomatis pindah/aktif di section yang ditekan. Mencegah capek scroll-scroll. Scroll bawaan template dimatikan di mode editor.
  - **Edit Teks:** User klik teks di canvas, langsung bisa ngetik di tempat.
  - **Edit Foto:** Klik gambar, akan muncul Modal *Upload* di tengah layar (pake portal, nutupin semuanya) buat masukin link atau upload via ImgBB.

### C. Viewer Page (`/v`)
- **Fungsi:** Halaman hasil akhir yang dilihat oleh si penerima ucapan pas ngeklik link.
- **Layout:**
  - Hanya merender murni `TemplateX.jsx` dengan mode `isEditing={false}`.
  - **Aspect Ratio Lock:** Jika dibuka di HP yang sangat panjang (rasio layar seperti 20:9 atau 21:9), layout tinggi dibatasi `max-h-[calc(100vw*16/9)]` (rasio 9:16). Bagian sisa atas bawahnya otomatis jadi *letterbox* kosong. Ini agar desain template tidak merenggang/pecah di HP orang.
- **Interaksi:**
  - **Lock Screen:** Jika ada, nampilin UI masukin PIN.
  - **Navigasi:** Interaksi geser (scroll/swipe/klik next) normal nyala 100%.
  - Tidak ada tombol edit atau modal upload yang nyala.

---

## 3. Komponen Spesifik (UI Details)

### 3.1. Lock Screen (Secret Access)
- **Editor Mode:** Input text biasa (biar user keliatan lagi ngetik password apa, ada placeholder "set pin..."). Tombol "Unlock" tetap ada tapi tidak melakukan navigasi pindah halaman (navigasi di editor cuma dari thumbnail bawah).
- **Viewer Mode:** Input password biasa (••••). Tombol "Unlock" berfungsi membuka layout utama.

### 3.2. Modal Upload Gambar (`EditableImage.jsx`)
- Harus di-render pake `createPortal` (React DOM) ke `document.body`.
- **Alasannya:** Gambar di dalam canvas sering ada di dalam `div` yang diputar (`rotate`), dikasih efek `overflow-hidden`, atau *parallax*. Kalau modal ditaruh di dalam komponen gambarnya, layout modal bakal ikut kepotong/miring. Dengan portal, modal selalu tampil *fixed* bersih di tengah monitor/HP.
- Punya dua tab: "Image URL" dan "Upload File" (via API ImgBB lokal).
