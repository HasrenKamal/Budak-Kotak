# Budak Kotak

Game ini adalah tujuan pembelajaran.

Permainan 3D dalam pelayar tentang seorang budak berkepala kotak di sebuah kampung Malaysia. Percuma, tanpa iklan, tanpa akaun, dan boleh dimain di telefon atau komputer.

*A 3D browser game about a box-headed kid in a Malaysian village. Free, no ads, no accounts, works on phones and computers.*

**Main di sini / Play here: https://hasrenkamal.github.io/Budak-Kotak/**

## Cara main / How to play

Buka `index.html` dalam pelayar. Tiada pemasangan atau binaan diperlukan. *(Open `index.html` in a browser. Nothing to install or build.)*

| Gerak / Action | Papan kekunci / Keyboard | Telefon / Phone |
|---|---|---|
| Jalan / Walk | WASD, anak panah / arrows | Kayu ria kiri / left stick |
| Lari / Run | Shift | Tolak kayu ria penuh / push stick fully |
| Lompat, basikal, guna / Jump, ride, use | Space, B, E | Butang / buttons |
| Kamera / Camera | Seret / drag | Seret / drag |

## Aktiviti / Activities

| | Belajar / Practises |
|---|---|
| Gerai Kira Duit / Fruit stall | Tambah, tolak, beri baki / adding, subtracting, giving change |
| Congkak (lawan Atuk atau 2 orang / vs Atuk or 2 players) | Mengira, strategi / counting, strategy |
| Rumah Batik / Batik house | Warna, corak; hasilnya jadi baju / colour and pattern, worn as a shirt |
| Memancing / Fishing | 10 hidupan laut dengan fakta / 10 sea creatures with facts |
| Hantar makanan / Delivery | Baca peta, berhati-hati / map reading, care |
| Sepak raga, lumba basikal / Keep-up, bike race | Ketepatan masa / timing |
| 12 kotak tersembunyi / hidden boxes | Peribahasa Melayu / Malay proverbs |

Tiga tahap: **Santai** (si kecil: tiada masa, tiada kalah), **Biasa**, **Cabaran**. Ada tulisan besar, dua bahasa, dan butang baca kuat jika peranti ada suara.

## Kod / Code

Plain JavaScript, no build step. Files load in this order:

- `js/core.js` – save data, language, difficulty, sound
- `js/data.js` – fish, proverbs, shop items, places. Start here to add content
- `js/world.js` – the village, day and night, collisions
- `js/people.js` – characters, bikes, pets
- `js/ui.js` – panels, map, shop, scrapbook, settings
- `js/games.js` – fishing, stall, batik, keep-up, congkak
- `js/main.js` – player, camera, delivery, race, goals, main loop
- `vendor/three.min.js` – three.js r160 (MIT)

`sw.js` and `manifest.webmanifest` make it installable and playable offline once it is hosted on HTTPS. Progress is saved in the browser.
