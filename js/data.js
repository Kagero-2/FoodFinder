var daftarKos = [
  { id: "kos-srijaya", nama: "Kos Srijaya", alamat: "Jl. Srijaya Negara", lat: -2.986, lng: 104.7315 },
  { id: "kos-bukit-lama", nama: "Kos Bukit Lama", alamat: "Jl. Bukit Lama", lat: -2.9826, lng: 104.7289 },
  { id: "kos-pakjo", nama: "Kos Pakjo", alamat: "Jl. Inspektur Marzuki (Pakjo)", lat: -2.9886, lng: 104.7351 },
  { id: "kos-demang", nama: "Kos Demang Lebar Daun", alamat: "Jl. Demang Lebar Daun", lat: -2.9901, lng: 104.7282 }
];

var daftarWarung = [
  {
    id: "warung-nasi-bu-yanti", alamat: "Jl. Srijaya Negara, dekat gerbang kampus", nama: "Warung Nasi Bu Yanti", kategori: "Rumahan", menuAndalan: "Nasi, sayur lodeh, tempe & telur",
    harga: 12000, jarak: 350, arah: 40, rating: 4.5, buka: 7, tutup: 21, tag: ["isiPiringku"], ikon: "utensils",
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "colokan"], jamRamai: "12.00-13.00",
    pesan: ["bungkus", "wadah", "gofood", "grabfood"], diet: ["halal", "nabati", "tidakPedas"],
    menu: [["Nasi, sayur lodeh, tempe & telur", 12000], ["Nasi + ayam goreng + sayur", 15000], ["Nasi + ikan nila goreng", 14000], ["Es teh manis", 3000]],
    ulasan: [
      ["Rizky A.", "Manajemen Informatika · 2023", 5, "2 hari lalu", "Porsinya banyak, lauk tinggal tunjuk. Penyelamat akhir bulan."],
      ["Nadia P.", "Akuntansi · 2024", 4, "1 minggu lalu", "Sayurnya selalu baru. Jam makan siang agak antre."],
      ["Fajar S.", "Teknik Sipil · 2022", 4, "3 minggu lalu", "Bisa bayar QRIS, enak buat yang jarang pegang tunai."]
    ]
  },
  {
    id: "pempek-cek-wan", alamat: "Jl. Bukit Lama, sebelah minimarket simpang tiga", nama: "Pempek Cek Wan", kategori: "Pempek", menuAndalan: "Pempek kapal selam + cuko",
    harga: 15000, jarak: 650, arah: 110, rating: 4.6, buka: 10, tutup: 21, tag: ["protein", "berminyak"], ikon: "fish",
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "lesehan"], jamRamai: "12.00-13.30",
    pesan: ["bungkus", "wadah", "gofood", "grabfood", "shopeefood", "wa"], diet: ["halal", "protein"],
    menu: [["Pempek kapal selam + cuko", 15000], ["Pempek campur (5 pcs)", 12000], ["Tekwan kuah udang", 13000], ["Model ikan", 14000]],
    ulasan: [
      ["Salsa M.", "Administrasi Bisnis · 2023", 5, "4 hari lalu", "Cukonya kental, kapal selamnya besar. Pempek wajib anak Bukit."],
      ["Dimas R.", "Teknik Mesin · 2022", 4, "2 minggu lalu", "Tekwannya segar, kuah udangnya terasa. Siang agak ramai."]
    ]
  },
  {
    id: "martabak-har-kak-rudi", alamat: "Jl. Inspektur Marzuki (Pakjo), depan deretan ruko", nama: "Martabak HAR Kak Rudi", kategori: "Martabak", menuAndalan: "Martabak telur + kuah kari kentang",
    harga: 17000, jarak: 480, arah: 200, rating: 4.4, buka: 17, tutup: 23, tag: ["protein", "berminyak"], ikon: "utensils",
    bayar: ["tunai", "qris"], fasilitas: ["kursi"], jamRamai: "18.30-20.00",
    pesan: ["bungkus", "gofood", "shopeefood"], diet: ["halal", "protein", "tidakPedas", "bebasAlergen"],
    menu: [["Martabak telur + kuah kari kentang", 17000], ["Martabak telur bebek", 22000], ["Roti canai + kari", 10000], ["Teh tarik", 6000]],
    ulasan: [
      ["Bagas W.", "Teknik Elektro · 2023", 5, "kemarin", "Kuah karinya gurih, martabaknya renyah. Buat makan malam pas."],
      ["Intan L.", "Bahasa Inggris · 2024", 4, "1 minggu lalu", "Baru buka sore. Roti canainya murah buat yang hemat."],
      ["Yoga P.", "Teknik Kimia · 2022", 4, "1 bulan lalu", "Teh tariknya enak, tempatnya rame anak kampus."]
    ]
  },
  {
    id: "lakso-burgo-wak-yan", alamat: "Jl. Demang Lebar Daun, dekat pertigaan lampu merah", nama: "Lakso & Burgo Wak Yan", kategori: "Lakso & Burgo", menuAndalan: "Burgo kuah santan + telur",
    harga: 13000, jarak: 800, arah: 300, rating: 4.7, buka: 6, tutup: 14, tag: ["kuah", "protein", "berminyak"], ikon: "bowl", baru: true,
    bayar: ["tunai"], fasilitas: ["kursi", "musala"], jamRamai: "07.00-08.30",
    pesan: ["bungkus", "wadah"], diet: ["halal", "protein", "tidakPedas"],
    menu: [["Burgo kuah santan + telur", 13000], ["Lakso kuah santan", 12000], ["Laksan", 12000], ["Kopi susu", 5000]],
    ulasan: [
      ["Aulia N.", "Manajemen Informatika · 2023", 5, "3 hari lalu", "Kuah santannya gurih, pas buat sarapan sebelum kuliah pagi."],
      ["Rafi H.", "Teknik Sipil · 2024", 4, "2 minggu lalu", "Datang sebelum jam 12, sering habis siang. Siapkan tunai."]
    ]
  },
  {
    id: "gado-gado-bu-ros", alamat: "Jl. Srijaya Negara, samping apotek", nama: "Gado-Gado Bu Ros", kategori: "Sayuran", menuAndalan: "Gado-gado lontong & kerupuk",
    harga: 13000, jarak: 420, arah: 160, rating: 4.5, buka: 9, tutup: 17, tag: ["isiPiringku"], ikon: "utensils",
    bayar: ["tunai"], fasilitas: ["kursi"], jamRamai: "12.00-13.00",
    pesan: ["bungkus", "wadah", "wa"], diet: ["halal", "nabati", "tidakPedas"],
    menu: [["Gado-gado lontong & kerupuk", 13000], ["Pecel sayur + lontong", 12000], ["Rujak mie", 12000], ["Es teh tawar", 2000]],
    ulasan: [
      ["Citra D.", "Akuntansi · 2023", 5, "5 hari lalu", "Sayurnya lengkap, bumbu kacang bisa minta tidak pedas."],
      ["Hendra K.", "Administrasi Bisnis · 2022", 4, "3 minggu lalu", "Bikin kenyang tanpa bikin ngantuk di kelas siang."]
    ]
  },
  {
    id: "pindang-meranjat-cek-nur", alamat: "Jl. Bukit Lama, seberang masjid", nama: "Pindang Meranjat Cek Nur", kategori: "Pindang", menuAndalan: "Pindang ikan baung, nasi & lalapan",
    harga: 20000, jarak: 950, arah: 250, rating: 4.8, buka: 10, tutup: 20, tag: ["isiPiringku", "kuah"], ikon: "fish", baru: true,
    bayar: ["tunai", "qris"], fasilitas: ["lesehan", "kursi", "wifi", "musala"], jamRamai: "12.00-13.30",
    pesan: ["bungkus", "wadah", "gofood", "grabfood"], diet: ["halal"],
    menu: [["Pindang ikan baung, nasi & lalapan", 20000], ["Pindang patin + nasi", 22000], ["Brengkes tempoyak ikan", 18000], ["Sambal mangga + lalapan", 5000]],
    ulasan: [
      ["Putri A.", "Bahasa Inggris · 2023", 5, "2 hari lalu", "Rasanya kayak masakan rumah. Kuah pindangnya segar asam pedas."],
      ["Galih F.", "Teknik Elektro · 2022", 5, "1 minggu lalu", "Tempatnya lesehan, enak buat makan bareng teman."],
      ["Maya S.", "Teknik Kimia · 2024", 4, "1 bulan lalu", "Sedikit di atas budget harian, tapi porsinya sepadan."]
    ]
  },
  {
    id: "bubur-ayam-mang-udin", alamat: "Jl. Srijaya Negara, depan halte kampus", nama: "Bubur Ayam Mang Udin", kategori: "Bubur", menuAndalan: "Bubur ayam komplit + cakwe",
    harga: 12000, jarak: 250, arah: 20, rating: 4.3, buka: 6, tutup: 11, tag: ["kuah"], ikon: "bowl",
    bayar: ["tunai", "qris"], fasilitas: ["kursi"], jamRamai: "06.30-07.30",
    pesan: ["bungkus", "wadah"], diet: ["halal", "tidakPedas"],
    menu: [["Bubur ayam komplit + cakwe", 12000], ["Bubur ayam biasa", 9000], ["Sate telur puyuh (per tusuk)", 3000], ["Sate ati ampela (per tusuk)", 3000]],
    ulasan: [
      ["Kevin T.", "Teknik Mesin · 2024", 4, "kemarin", "Buka pagi sekali, cocok sebelum kelas jam 7."],
      ["Rani O.", "Akuntansi · 2023", 5, "2 minggu lalu", "Kuah kuningnya kental, tim diaduk pasti suka."]
    ]
  },
  {
    id: "nasi-gemuk-wak-inah", alamat: "Jl. Inspektur Marzuki (Pakjo), gang samping warung kelontong", nama: "Nasi Gemuk Wak Inah", kategori: "Sarapan", menuAndalan: "Nasi gemuk, telur balado & bihun",
    harga: 11000, jarak: 300, arah: 330, rating: 4.4, buka: 5, tutup: 12, tag: ["protein", "berminyak"], ikon: "utensils",
    bayar: ["tunai"], fasilitas: ["kursi"], jamRamai: "06.30-07.30",
    pesan: ["bungkus", "wadah", "wa"], diet: ["halal", "protein", "tidakPedas"],
    menu: [["Nasi gemuk, telur balado & bihun", 11000], ["Nasi gemuk + ayam goreng", 15000], ["Nasi gemuk + ikan teri kacang", 12000], ["Gorengan (per pcs)", 1500]],
    ulasan: [
      ["Ilham Z.", "Manajemen Informatika · 2023", 4, "3 hari lalu", "Murah dan cepat. Tutup jam 12, jangan kesiangan."],
      ["Sekar R.", "Administrasi Bisnis · 2024", 5, "2 minggu lalu", "Nasi gemuknya wangi santan, telur baladonya pas."]
    ]
  },
  {
    id: "pindang-tulang-yai-bakri", alamat: "Jl. Demang Lebar Daun, dekat jembatan kecil", nama: "Pindang Tulang Yai Bakri", kategori: "Pindang", menuAndalan: "Pindang tulang iga sapi + nasi",
    harga: 25000, jarak: 1200, arah: 75, rating: 4.7, buka: 11, tutup: 21, tag: ["kuah", "protein"], ikon: "bowl", baru: true,
    bayar: ["tunai", "qris", "debit"], fasilitas: ["kursi", "ac", "colokan", "wifi"], jamRamai: "18.00-19.30",
    pesan: ["bungkus", "gofood", "grabfood", "shopeefood", "wa"], diet: ["halal", "protein", "bebasAlergen"],
    menu: [["Pindang tulang iga sapi + nasi", 25000], ["Pindang daging + nasi", 22000], ["Pindang tulang (tanpa nasi)", 20000], ["Es jeruk kunci", 6000]],
    ulasan: [
      ["Dewi K.", "Akuntansi · 2022", 5, "4 hari lalu", "Iganya empuk, kuahnya kaya rempah. Menu buat hari gajian."],
      ["Arif M.", "Teknik Sipil · 2023", 4, "1 minggu lalu", "Agak jauh dan mahal, tapi worth it sesekali."],
      ["Lia N.", "Bahasa Inggris · 2024", 5, "3 minggu lalu", "Bisa bayar debit dan QRIS, tempatnya bersih."]
    ]
  },
  {
    id: "lontong-sayur-uni-des", alamat: "Jl. Srijaya Negara, deretan gerobak pagi", nama: "Lontong Sayur & Nasi Uduk Uni Des", kategori: "Sarapan", menuAndalan: "Lontong sayur + telur",
    harga: 10000, jarak: 340, arah: 85, rating: 4.4, buka: 5.5, tutup: 10.5, tag: [], ikon: "coffee",
    bayar: ["tunai"], fasilitas: ["kursi"], jamRamai: "06.30-07.30",
    pesan: ["bungkus", "wadah"], diet: ["halal", "tidakPedas"],
    menu: [["Lontong sayur + telur", 10000], ["Nasi uduk + telur balado", 11000], ["Gorengan (per pcs)", 1500], ["Teh hangat", 3000]],
    ulasan: []
  },
  {
    id: "nasi-padang-uda-ril", alamat: "Jl. Bukit Lama, sebelah fotokopi", nama: "Nasi Padang Uda Ril", kategori: "Rumahan", menuAndalan: "Nasi + ayam gulai + sayur nangka",
    harga: 15000, jarak: 580, arah: 285, rating: 4.5, buka: 9, tutup: 21, tag: ["protein", "berminyak"], ikon: "utensils",
    bayar: ["tunai", "qris"], fasilitas: ["kursi"], jamRamai: "12.00-13.30",
    pesan: ["bungkus", "gofood", "grabfood"], diet: ["halal", "protein"],
    menu: [["Nasi + ayam gulai + sayur nangka", 15000], ["Nasi + rendang", 19000], ["Nasi + telur dadar", 12000], ["Es teh manis", 3000]],
    ulasan: []
  },
  {
    id: "warteg-bahari-mahasiswa", alamat: "Jl. Srijaya Negara, seberang gerbang kos putri", nama: "Warteg Bahari Prasmanan", kategori: "Rumahan", menuAndalan: "Nasi + 2 sayur + tempe",
    harga: 12000, jarak: 290, arah: 275, rating: 4.2, buka: 6, tutup: 22, tag: ["isiPiringku"], ikon: "home",
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "colokan"], jamRamai: "12.00-13.00",
    pesan: ["bungkus", "wadah"], diet: ["halal", "nabati", "protein", "tidakPedas"],
    menu: [["Nasi + 2 sayur + tempe", 12000], ["Nasi + ayam + sayur", 15000], ["Nasi + telur + sayur", 13000], ["Es jeruk", 4000]],
    ulasan: []
  },
  {
    id: "ayam-geprek-bang-jo", alamat: "Jl. Inspektur Marzuki (Pakjo), samping minimarket", nama: "Ayam Geprek Bang Jo", kategori: "Ayam & Lele", menuAndalan: "Ayam geprek + nasi",
    harga: 15000, jarak: 870, arah: 105, rating: 4.6, buka: 10, tutup: 22, tag: ["protein", "berminyak"], ikon: "utensils",
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "wifi"], jamRamai: "18.00-19.30",
    pesan: ["bungkus", "gofood", "grabfood", "shopeefood"], diet: ["halal", "protein", "bebasAlergen"],
    menu: [["Ayam geprek + nasi", 15000], ["Ayam penyet + nasi", 16000], ["Tahu tempe geprek + nasi", 11000], ["Es teh manis", 3000]],
    ulasan: []
  },
  {
    id: "soto-ayam-cak-har", alamat: "Jl. Bukit Lama, dekat pos ronda", nama: "Soto Ayam Cak Har", kategori: "Soto & Bakso", menuAndalan: "Soto ayam + nasi",
    harga: 13000, jarak: 570, arah: 80, rating: 4.5, buka: 7, tutup: 15, tag: ["kuah", "protein"], ikon: "bowl", baru: true,
    bayar: ["tunai", "qris"], fasilitas: ["kursi"], jamRamai: "11.30-13.00",
    pesan: ["bungkus", "wadah"], diet: ["halal", "protein", "tidakPedas"],
    menu: [["Soto ayam + nasi", 13000], ["Soto ayam + lontong", 13000], ["Sate usus (per tusuk)", 2000], ["Es jeruk", 4000]],
    ulasan: []
  },
  {
    id: "bakso-mie-ayam-pak-slamet", alamat: "Jl. Srijaya Negara, depan lapangan", nama: "Bakso & Mie Ayam Pak Slamet", kategori: "Soto & Bakso", menuAndalan: "Mie ayam bakso",
    harga: 14000, jarak: 1050, arah: 275, rating: 4.4, buka: 11, tutup: 22, tag: ["kuah"], ikon: "bowl",
    bayar: ["tunai", "qris"], fasilitas: ["kursi"], jamRamai: "18.30-20.00",
    pesan: ["bungkus", "gofood", "shopeefood"], diet: ["halal", "tidakPedas", "bebasAlergen"],
    menu: [["Mie ayam bakso", 14000], ["Bakso urat", 15000], ["Mie ayam biasa", 12000], ["Es teh manis", 3000]],
    ulasan: []
  },
  {
    id: "lotek-bik-sari", alamat: "Jl. Demang Lebar Daun, mulut gang", nama: "Lotek & Gado-Gado Bik Sari", kategori: "Sayuran", menuAndalan: "Lotek + lontong",
    harga: 12000, jarak: 780, arah: 215, rating: 4.3, buka: 9, tutup: 17, tag: ["isiPiringku"], ikon: "leaf",
    bayar: ["tunai"], fasilitas: ["kursi"], jamRamai: "12.00-13.00",
    pesan: ["bungkus", "wadah", "wa"], diet: ["halal", "nabati", "tidakPedas"],
    menu: [["Lotek + lontong", 12000], ["Gado-gado + lontong", 13000], ["Karedok", 11000], ["Es teh tawar", 2000]],
    ulasan: []
  },
  {
    id: "sup-sayur-dapur-ibu", alamat: "Jl. Demang Lebar Daun, rumah pagar hijau", nama: "Sup Sayur Dapur Ibu", kategori: "Sayuran", menuAndalan: "Sup sayur + tahu tempe + nasi",
    harga: 13000, jarak: 1080, arah: 180, rating: 4.5, buka: 8, tutup: 20, tag: ["isiPiringku", "kuah"], ikon: "leaf", baru: true,
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "musala"], jamRamai: "12.00-13.00",
    pesan: ["bungkus", "wadah", "wa"], diet: ["halal", "nabati", "tidakPedas", "bebasAlergen"],
    menu: [["Sup sayur + tahu tempe + nasi", 13000], ["Capcay kuah + nasi", 15000], ["Sayur bening + tempe", 12000], ["Air jahe hangat", 4000]],
    ulasan: []
  },
  {
    id: "pecel-lele-mas-agus", alamat: "Jl. Srijaya Negara, tenda dekat halte", nama: "Pecel Lele Lamongan Mas Agus", kategori: "Ayam & Lele", menuAndalan: "Pecel lele + nasi",
    harga: 14000, jarak: 520, arah: 310, rating: 4.6, buka: 17, tutup: 23.5, tag: ["protein", "berminyak"], ikon: "fish",
    bayar: ["tunai", "qris"], fasilitas: ["kursi", "lesehan"], jamRamai: "18.30-20.30",
    pesan: ["bungkus", "gofood", "grabfood"], diet: ["halal", "protein"],
    menu: [["Pecel lele + nasi", 14000], ["Ayam goreng lamongan + nasi", 17000], ["Tahu tempe + nasi", 10000], ["Es teh manis", 3000]],
    ulasan: []
  },
  {
    id: "nasi-goreng-kang-dedi", alamat: "Jl. Inspektur Marzuki (Pakjo), pinggir jalan dekat ruko", nama: "Nasi Goreng Tek-Tek Kang Dedi", kategori: "Nasi Goreng & Bowl", menuAndalan: "Nasi goreng telur",
    harga: 15000, jarak: 1100, arah: 220, rating: 4.5, buka: 18, tutup: 24, tag: ["berminyak"], ikon: "utensils",
    bayar: ["tunai"], fasilitas: ["kursi"], jamRamai: "20.00-22.00",
    pesan: ["bungkus", "wadah"], diet: ["halal", "tidakPedas"],
    menu: [["Nasi goreng telur", 15000], ["Mie goreng telur", 15000], ["Nasi goreng ayam", 18000], ["Teh hangat", 3000]],
    ulasan: []
  },
  {
    id: "beef-bowl-corner", alamat: "Jl. Demang Lebar Daun, lantai dasar ruko", nama: "Beef Slice Rice Bowl Corner", kategori: "Nasi Goreng & Bowl", menuAndalan: "Beef slice rice bowl",
    harga: 28000, jarak: 1100, arah: 135, rating: 4.6, buka: 11, tutup: 22, tag: ["protein"], ikon: "bowl", baru: true,
    bayar: ["tunai", "qris", "debit"], fasilitas: ["kursi", "ac", "wifi", "colokan"], jamRamai: "18.00-19.30",
    pesan: ["bungkus", "gofood", "grabfood", "shopeefood"], diet: ["halal", "protein", "tidakPedas", "bebasAlergen"],
    menu: [["Beef slice rice bowl", 28000], ["Wagyu slice rice bowl", 32000], ["Beef bowl telur onsen", 30000], ["Es lemon tea", 8000]],
    ulasan: []
  }
];

var namaBayar = { tunai: "Tunai", qris: "QRIS", debit: "Kartu debit" };
var namaFasilitas = { kursi: "Tempat duduk", lesehan: "Lesehan", colokan: "Colokan", wifi: "Wi-Fi", ac: "Ber-AC", musala: "Dekat musala" };
var namaPesan = { bungkus: "Bisa bungkus", wadah: "Boleh bawa wadah sendiri", gofood: "GoFood", grabfood: "GrabFood", shopeefood: "ShopeeFood", wa: "Pesan via WA" };

var pilihanDiet = [
  { id: "halal", nama: "Halal", ket: "Tanpa babi dan alkohol" },
  { id: "nabati", nama: "Vegetarian / nabati", ket: "Ada menu tanpa daging dan ikan" },
  { id: "protein", nama: "Tinggi protein", ket: "Lauk utama telur, ikan, atau daging" },
  { id: "tidakPedas", nama: "Tidak pedas", ket: "Ada pilihan yang tidak pedas" },
  { id: "bebasAlergen", nama: "Bebas seafood/kacang", ket: "Menu tanpa ikan, udang, dan kacang" }
];

var kategoriManual = [
  { id: "masak", nama: "Masak sendiri", ikon: "pot" },
  { id: "jajan", nama: "Jajan / kopi", ikon: "coffee" },
  { id: "luar", nama: "Makan di luar", ikon: "utensils" },
  { id: "online", nama: "Pesan online", ikon: "bike" }
];

var tagUlasan = ["Porsi Banyak", "Sayur Segar", "Ramah Kantong", "Pelayanan Ramah"];
var kataBintang = ["", "Kurang", "Biasa saja", "Lumayan", "Enak", "Mantap"];

var frasaKategori = { Rumahan: "warung nasi", Pempek: "pempek", Martabak: "martabak", "Lakso & Burgo": "lakso & burgo", Sayuran: "gado-gado", Pindang: "pindang", Bubur: "bubur", Sarapan: "sarapan", "Ayam & Lele": "ayam dan lele", "Soto & Bakso": "soto dan bakso", "Nasi Goreng & Bowl": "nasi goreng dan rice bowl" };

var kategoriSaran = ["Rumahan", "Pempek", "Pindang", "Martabak", "Lakso & Burgo", "Sayuran", "Bubur", "Sarapan", "Ayam & Lele", "Soto & Bakso", "Nasi Goreng & Bowl", "Mi & bakso", "Minuman & jajanan", "Lainnya"];

var grupFilter = [
  { id: "waktu", nama: "Waktu & jarak" },
  { id: "bayar", nama: "Pembayaran & pesan" },
  { id: "gizi", nama: "Gizi & menu" },
  { id: "tempat", nama: "Tempat" }
];

var daftarFilter = [
  { id: "buka", nama: "Buka sekarang", grup: "waktu" },
  { id: "dekat", nama: "Dekat (< 500 m)", grup: "waktu" },
  { id: "waktu-pagi", nama: "Makan pagi", grup: "waktu" },
  { id: "waktu-siang", nama: "Makan siang", grup: "waktu" },
  { id: "waktu-malam", nama: "Makan malam", grup: "waktu" },
  { id: "sarapan", nama: "Sarapan cepat", grup: "waktu", konteks: true },
  { id: "sepi", nama: "Buka & tidak ramai", grup: "waktu", konteks: true },
  { id: "malam", nama: "Buka sampai malam", grup: "waktu", konteks: true },
  { id: "qris", nama: "Bisa QRIS", grup: "bayar" },
  { id: "debit", nama: "Kartu debit", grup: "bayar" },
  { id: "online", nama: "Ada di ojek online", grup: "bayar" },
  { id: "piring", nama: "Isi Piringku", grup: "gizi" },
  { id: "protein", nama: "Tinggi protein", grup: "gizi" },
  { id: "kuah", nama: "Berkuah", grup: "gizi" },
  { id: "nyaman", nama: "Nyaman nongkrong", grup: "tempat" },
  { id: "baru", nama: "Baru di FoodFinder", grup: "tempat" },
  { id: "tanggal-tua", nama: "Tanggal Tua (≤ Rp13rb)", grup: "harga", konteks: true }
];

var daftarKategori = ["Pempek", "Pindang", "Bubur", "Lakso & Burgo", "Martabak", "Sayuran", "Rumahan", "Sarapan", "Ayam & Lele", "Soto & Bakso", "Nasi Goreng & Bowl"];

var daftarDaerah = [
  { id: "palembang", nama: "Palembang", ilus: "Pempek", foto: "pempek", ket: "Pempek, pindang, burgo, martabak HAR" },
  { id: "minang", nama: "Minang", ilus: "Sarapan", foto: "rumahan", ket: "Nasi padang, lontong sayur" },
  { id: "jawa", nama: "Jawa", ilus: "Soto & Bakso", foto: "soto-bakso", ket: "Soto, bakso, pecel lele, warteg" },
  { id: "sunda-betawi", nama: "Sunda & Betawi", ilus: "Sayuran", foto: "sayuran", ket: "Bubur ayam, lotek, gado-gado" },
  { id: "rumahan", nama: "Rumahan Nusantara", ilus: "Rumahan", foto: "rumahan", ket: "Nasi sayur, lauk rumahan" },
  { id: "asia", nama: "Asia & kekinian", ilus: "Nasi Goreng & Bowl", foto: "nasi-goreng-bowl", ket: "Rice bowl dan sejenisnya" }
];

var DAERAH_WARUNG = {
  "pempek-cek-wan": "palembang", "martabak-har-kak-rudi": "palembang", "lakso-burgo-wak-yan": "palembang",
  "pindang-meranjat-cek-nur": "palembang", "nasi-gemuk-wak-inah": "palembang", "pindang-tulang-yai-bakri": "palembang",
  "nasi-padang-uda-ril": "minang", "lontong-sayur-uni-des": "minang",
  "warteg-bahari-mahasiswa": "jawa", "ayam-geprek-bang-jo": "jawa", "soto-ayam-cak-har": "jawa",
  "bakso-mie-ayam-pak-slamet": "jawa", "pecel-lele-mas-agus": "jawa",
  "bubur-ayam-mang-udin": "sunda-betawi", "lotek-bik-sari": "sunda-betawi", "nasi-goreng-kang-dedi": "sunda-betawi", "gado-gado-bu-ros": "sunda-betawi",
  "warung-nasi-bu-yanti": "rumahan", "sup-sayur-dapur-ibu": "rumahan",
  "beef-bowl-corner": "asia"
};

for (var iDaerah = 0; iDaerah < daftarWarung.length; iDaerah++) {
  daftarWarung[iDaerah].daerah = DAERAH_WARUNG[daftarWarung[iDaerah].id] || "rumahan";
}

function cariDaerah(id) {
  for (var i = 0; i < daftarDaerah.length; i++) {
    if (daftarDaerah[i].id === id) {
      return daftarDaerah[i];
    }
  }
  return null;
}

var daftarSponsor = [
  { id: "pempek-cek-wan", judul: "Kapal selam + es teh cuma Rp17rb", sub: "Tunjukkan KTM, berlaku setiap hari kuliah", tema: "jingga", ikon: "fish" },
  { id: "pindang-meranjat-cek-nur", judul: "Pindang baung porsi kenyang", sub: "Gratis es teh untuk kunjungan pertama", tema: "hijau", ikon: "pot" },
  { id: "martabak-har-kak-rudi", judul: "Martabak HAR berdua lebih hemat", sub: "Diskon 10% bayar QRIS di atas jam 7 malam", tema: "emas", ikon: "utensils" },
  { id: "bubur-ayam-mang-udin", judul: "Sarapan dulu sebelum kelas pagi", sub: "Sudah buka dari jam 05.00, dekat kampus", tema: "biru", ikon: "bowl" }
];

var TIM_PEMBUAT = [
  { nama: "Nama Lengkap Anggota 1", foto: "assets/img/tim/anggota-1" },
  { nama: "Nama Lengkap Anggota 2", foto: "assets/img/tim/anggota-2" },
  { nama: "Nama Lengkap Anggota 3", foto: "assets/img/tim/anggota-3" },
  { nama: "Nama Lengkap Anggota 4", foto: "assets/img/tim/anggota-4" }
];
