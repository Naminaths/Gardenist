---
version: 1
slug: "apps-web-index-html"
primary_target: "apps/web/index.html"
related_targets: []
---

# Surface Brief: Gardenist Landing Page

Scope: `apps/web/index.html`
Mode: Persuade

## Direction contract

THESIS:
Perkenalkan pemantauan dan penyiraman kebun dengan identitas visual dashboard Gardenist dan contoh yang bisa dicoba langsung.

OWN-WORLD:
Latar putih, panel mint (#edf8eb), hijau terang (#86df62) untuk tindakan utama, dan Manrope mengikuti token dashboard. Panel bersandar pada garis pemisah tipis dan memakai bayangan hanya pada model 3D.

STORY:
Pengunjung mengenali probe, tangki, dan sensor udara pada model Three.js, lalu mencoba kelembaban tanah dan empat sakelar di simulator. Alur ESP32, Firebase, dan dashboard menerangkan bagaimana pembacaan perangkat tampil di layar.

FIRST VIEWPORT:
Judul dan dua tindakan berada di kiri. Model kebun yang bisa diputar berada di kanan dengan tiga pilihan komponen. Pada ponsel, judul dan kedua tindakan muncul sebelum model.

FORM:
Hero dua kolom, simulator, daftar sensor yang bisa dibuka, diagram alur, dan akses dashboard.

FINISH:
Model berbagi scene dengan dashboard. Foto kebun yang sudah ada menjadi pengganti saat WebGL 2 tidak tersedia. GSAP menggerakkan progres gulir dan penjelasan alur. Motion.dev merespons tindakan pengguna dengan gerak singkat.
