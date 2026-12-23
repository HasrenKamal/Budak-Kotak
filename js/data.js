// Content tables. Text pairs are [Bahasa Melayu, English].
BK.FISH = [
  { id: 'kembung', n: ['Kembung', 'Mackerel'], c: '#4f8fa8', b: '#dfe9e6', len: 60, sp: .7, w: 10, rm: 6, f: ['Berenang dalam kumpulan besar dekat permukaan laut.', 'Swims in big schools near the surface.'] },
  { id: 'gelama', n: ['Gelama', 'Croaker'], c: '#b79a5b', b: '#f1e4c0', len: 66, sp: .8, w: 9, rm: 7, f: ['Boleh mengeluarkan bunyi menggunakan pundi renangnya.', 'Makes croaking sounds with its swim bladder.'] },
  { id: 'duri', n: ['Duri', 'Sea catfish'], c: '#59606e', b: '#c9ccd2', len: 74, sp: .9, w: 8, rm: 8, f: ['Ikan jantan mengeram telur di dalam mulutnya.', 'The father carries the eggs in his mouth.'] },
  { id: 'sotong', n: ['Sotong', 'Squid'], c: '#d9829a', b: '#f7d3dc', len: 70, sp: 1, w: 7, rm: 10, k: 'squid', f: ['Bukan ikan! Sotong ada tiga jantung.', 'Not a fish! A squid has three hearts.'] },
  { id: 'buntal', n: ['Buntal', 'Pufferfish'], c: '#d8b23c', b: '#fff3cc', len: 62, sp: .9, w: 6, rm: 11, k: 'puff', f: ['Kembungkan badan bila takut. Beracun, jangan dimakan!', 'Puffs up when scared. Poisonous, so never eat it!'] },
  { id: 'siakap', n: ['Siakap', 'Barramundi'], c: '#7f8f8c', b: '#e6ebe4', len: 88, sp: 1.15, w: 5, rm: 15, f: ['Kebanyakannya lahir jantan, kemudian bertukar menjadi betina.', 'Most start life male and later become female.'] },
  { id: 'kerapu', n: ['Kerapu', 'Grouper'], c: '#96502f', b: '#d99a6c', len: 92, sp: 1.2, w: 4, rm: 20, f: ['Suka bersembunyi di celah batu karang.', 'Loves hiding in gaps in the coral reef.'] },
  { id: 'pari', n: ['Pari', 'Stingray'], c: '#6b5a78', b: '#b9a7c4', len: 100, sp: 1.2, w: 3, rm: 24, k: 'ray', f: ['Tiada tulang keras. Rangkanya daripada rawan.', 'It has no hard bones. Its skeleton is cartilage.'] },
  { id: 'tenggiri', n: ['Tenggiri', 'Spanish mackerel'], c: '#2f6590', b: '#d5e3ea', len: 108, sp: 1.45, w: 2.5, rm: 30, f: ['Pemburu laju. Isinya selalu dibuat keropok lekor.', 'A fast hunter, often made into keropok lekor.'] },
  { id: 'layaran', n: ['Layaran', 'Sailfish'], c: '#1d3f8f', b: '#c4d2ee', len: 128, sp: 1.7, w: 1.2, rm: 60, k: 'sail', f: ['Antara ikan terpantas di lautan.', 'One of the fastest fish in the ocean.'] },
];
BK.PROVERBS = [
  ['Sikit-sikit, lama-lama jadi bukit.', 'Usaha kecil yang berterusan akan membuahkan hasil besar.', 'Little by little becomes a hill: small efforts add up.'],
  ['Bersatu teguh, bercerai roboh.', 'Kita kuat apabila bersama.', 'United we stand, divided we fall.'],
  ['Berakit-rakit ke hulu, berenang-renang ke tepian.', 'Bersusah dahulu, bersenang kemudian.', 'Work hard first, enjoy the rewards later.'],
  ['Di mana ada kemahuan, di situ ada jalan.', 'Kalau betul-betul mahu, pasti ada caranya.', 'Where there is a will, there is a way.'],
  ['Air yang tenang jangan disangka tiada buaya.', 'Jangan pandang rendah pada orang yang pendiam.', 'Calm water may still hide a crocodile: do not underestimate quiet people.'],
  ['Bagai aur dengan tebing.', 'Hidup saling membantu.', 'Like bamboo and the riverbank: we hold each other up.'],
  ['Seperti katak di bawah tempurung.', 'Orang yang tidak tahu dunia luar.', 'Like a frog under a coconut shell: someone who has not seen the wider world.'],
  ['Melentur buluh biarlah dari rebungnya.', 'Didiklah anak sejak kecil.', 'Bend bamboo while it is a shoot: teach while young.'],
  ['Berat sama dipikul, ringan sama dijinjing.', 'Susah senang dihadapi bersama.', 'Carry heavy loads together, and light ones too.'],
  ['Malu bertanya, sesat jalan.', 'Jangan segan bertanya kalau tidak tahu.', 'Too shy to ask, you lose your way.'],
  ['Genggam bara api biar sampai jadi arang.', 'Buat kerja sampai selesai walaupun susah.', 'Hold the ember until it turns to charcoal: finish what you start.'],
  ['Biar lambat, asalkan selamat.', 'Keselamatan lebih penting daripada kelajuan.', 'Better slow, as long as you arrive safely.'],
];
BK.SHOP = [
  { id: 'box-kraft', t: 'box', n: ['Kotak asal', 'Plain box'], c: '#cf9a5f', rm: 0 },
  { id: 'box-white', t: 'box', n: ['Kotak putih', 'White box'], c: '#f1ece2', rm: 40 },
  { id: 'box-pink', t: 'box', n: ['Kotak bandung', 'Rose syrup box'], c: '#f59ab0', rm: 60 },
  { id: 'box-teal', t: 'box', n: ['Kotak laut', 'Sea box'], c: '#4fc0bd', rm: 60 },
  { id: 'box-gold', t: 'box', n: ['Kotak emas', 'Golden box'], c: '#f3c02f', rm: 250 },
  { id: 'hat-none', t: 'hat', n: ['Tanpa topi', 'No hat'], c: '#ffffff', rm: 0 },
  { id: 'hat-songkok', t: 'hat', n: ['Songkok', 'Songkok'], c: '#1b1a22', rm: 50 },
  { id: 'hat-caping', t: 'hat', n: ['Terendak', 'Farmer hat'], c: '#e0bd72', rm: 50 },
  { id: 'hat-flower', t: 'hat', n: ['Bunga raya', 'Hibiscus'], c: '#d8263d', rm: 70 },
  { id: 'hat-tanjak', t: 'hat', n: ['Tanjak', 'Warrior headcloth'], c: '#7a1631', rm: 120 },
  { id: 'ride-bike', t: 'ride', n: ['Basikal', 'Bicycle'], c: '#d8263d', rm: 0, v: 12 },
  { id: 'ride-fast', t: 'ride', n: ['Basikal lumba', 'Racing bike'], c: '#1b7fc4', rm: 120, v: 14.5 },
  { id: 'ride-moto', t: 'ride', n: ['Motor kapcai', 'Kapcai scooter'], c: '#0b7a6f', rm: 300, v: 17 },
  { id: 'pet-none', t: 'pet', n: ['Tiada teman', 'No pet'], c: '#ffffff', rm: 0 },
  { id: 'pet-cat', t: 'pet', n: ['Kucing oren', 'Orange cat'], c: '#ee8a2e', rm: 80 },
  { id: 'pet-hen', t: 'pet', n: ['Ayam', 'Chicken'], c: '#f4eee0', rm: 80 },
];
BK.item = id => BK.SHOP.find(s => s.id === id);

// Places on the map. x east, z south, in metres. (px,pz) is where you stand.
BK.PLACES = [
  { id: 'rider', n: ['Warung Mak Som', "Mak Som's Diner"], a: ['Hantar makanan', 'Deliver food'], px: -36, pz: -3.6, c: '#d8263d' },
  { id: 'stall', n: ['Gerai Kira Duit', 'Fruit Stall'], a: ['Berniaga dan kira duit', 'Sell fruit, count money'], px: -18, pz: -3.6, c: '#f0a81c' },
  { id: 'batik', n: ['Rumah Batik', 'Batik House'], a: ['Warnakan batik', 'Colour a batik'], px: 0, pz: -3.6, c: '#8a3fa0' },
  { id: 'shop', n: ['Kedai Serbaneka', 'General Store'], a: ['Beli-belah', 'Go shopping'], px: 18, pz: -3.6, c: '#0b7a6f' },
  { id: 'raga', n: ['Padang', 'Playing Field'], a: ['Main sepak raga', 'Play keep-up'], px: -28, pz: 14, c: '#e2632b' },
  { id: 'congkak', n: ['Wakaf Atuk', "Atuk's Pavilion"], a: ['Main congkak', 'Play congkak'], px: 0, pz: 10.4, c: '#7b4a21' },
  { id: 'race', n: ['Garisan Mula', 'Starting Line'], a: ['Lumba basikal', 'Race bikes'], px: -13, pz: 33.4, c: '#222831' },
  { id: 'fish', n: ['Jeti', 'Jetty'], a: ['Memancing', 'Go fishing'], px: 81, pz: 0, c: '#1b7fc4' },
];
BK.place = id => BK.PLACES.find(p => p.id === id);
