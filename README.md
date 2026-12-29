# Grand Hotel GP

Game balap 3D antar departemen hotel, dimainkan langsung di browser.

Main di sini: https://nicoswiratama.github.io/grand-hotel-gp/

## Kontrol

| Tombol | Fungsi |
|---|---|
| Panah / WASD | Gas, rem, belok |
| Shift | Drift |
| Spasi | Pakai item |
| C | Ganti kamera |
| H | Klakson |
| Esc | Jeda |

Di HP, tombol muncul di layar.

## Isi repo

- `index.html`, `style.css`: halaman dan tampilan menu
- `js/engine.js`: tekstur, material, dan pembuat bentuk 3D
- `js/post.js`: langit dan efek kamera
- `js/people.js`: karakter, kendaraan, dan katalog gaya
- `js/world.js`: lintasan, dekorasi, dan cuaca
- `js/game.js`: aturan balapan, menu, dan simpanan

Tidak perlu proses build. Setiap perubahan di branch `main` langsung tayang lewat GitHub Pages.
Saat mengubah file di `js/` atau `style.css`, naikkan angka `?v=` di `index.html` supaya pemain mendapat versi terbaru.
