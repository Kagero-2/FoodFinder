function sapaanWaktu() {
  var jam = new Date().getHours();
  if (jam < 11) {
    return "pagi";
  }
  if (jam < 15) {
    return "siang";
  }
  if (jam < 18) {
    return "sore";
  }
  return "malam";
}

function konteksWaktu() {
  var jam = new Date().getHours();
  if (jam >= 4 && jam < 10) {
    return { filter: "sarapan", pesan: "Waktunya sarapan", label: "Sarapan cepat" };
  }
  if (jam >= 10 && jam < 15) {
    return { filter: "sepi", pesan: "Jam makan siang", label: "Buka & tidak ramai" };
  }
  if (jam >= 15 && jam < 18) {
    return { filter: "kuah", pesan: "Sore, pas buat yang berkuah", label: "Lihat yang berkuah" };
  }
  return { filter: "malam", pesan: "Waktunya makan malam", label: "Buka sampai malam" };
}

function tampilkanSapaan() {
  var k = konteksWaktu();
  document.getElementById("konteks").textContent = k.pesan + ". Temukan warung yang pas di sekitarmu.";
  var chipCepat = [
    { filter: k.filter, label: k.label },
    { filter: "buka", label: "Buka sekarang" },
    { filter: "murah", label: "Harga mahasiswa" }
  ];
  var htmlChip = "";
  for (var c = 0; c < chipCepat.length; c++) {
    htmlChip += '<a class="chip" href="warung.html?f=' + chipCepat[c].filter + '">' + chipCepat[c].label + "</a>";
  }
  document.getElementById("aksiCepat").innerHTML = htmlChip;
}

function tampilkanPanduan() {
  var kotak = document.getElementById("panduan");
  if (data.sudahPaham) {
    kotak.hidden = true;
    return;
  }
  kotak.hidden = false;
  var html = '<div class="kolom"><h2 id="judulPanduan">Sesuaikan rekomendasimu</h2><p class="kecil-teks">Sekarang: ' + aman(kosAktif().nama) + " · " + rupiah(data.budget) + " per makan</p></div>";
  html += '<div class="baris"><a class="tombol" href="profil.html">Atur budget dan kos</a><button type="button" class="tombol-teks" onclick="sudahPaham()">Sudah paham</button></div>';
  kotak.innerHTML = html;
}

function sudahPaham() {
  data.sudahPaham = true;
  simpanData();
  tampilkanPanduan();
  document.getElementById("sapaan").focus();
}

function tampilkanKategori() {
  var warna = ["oranye", "merah", "kuning", "hijau", "biru", "ungu"];
  var html = "<ul>";
  for (var i = 0; i < daftarDaerah.length; i++) {
    var d = daftarDaerah[i];
    var jumlah = daftarWarung.filter(function (w) { return w.daerah === d.id; }).length;
    html += '<li><a class="ubin-kategori ' + warna[i % warna.length] + '" href="warung.html?daerah=' + d.id + '&f=" title="' + aman(d.ket) + '">';
    html += '<span class="ikon-ubin berilustrasi" aria-hidden="true">' + ilustrasiMakanan(d.ilus);
    html += '<img src="assets/img/kategori/' + d.id + "." + EKSTENSI_FOTO[0] + '" data-dasar="assets/img/kategori/' + d.id + '" data-cadangan="assets/img/kategori/' + d.foto + '" alt="" loading="lazy" decoding="async" onload="this.parentNode.classList.add(\'berfoto\')" onerror="fotoCadangan(this)"></span>';
    html += '<span class="nama-ubin">' + aman(d.nama) + '</span><span class="jumlah-ubin">' + jumlah + " warung</span></a></li>";
  }
  html += '<li><a class="ubin-kategori" href="warung.html?f="><span class="ikon-ubin" aria-hidden="true">' + ikon("compass", 28) + '</span><span class="nama-ubin">Semua</span><span class="jumlah-ubin">' + daftarWarung.length + " warung</span></a></li>";
  html += "</ul>";
  document.getElementById("kategori").innerHTML = html;
}

function warungUntukRekomendasi() {
  var semua = semuaWarung();
  var hasil = [];
  for (var i = 0; i < semua.length; i++) {
    if (data.tanggalTua && semua[i].harga > 13000) {
      continue;
    }
    hasil.push(semua[i]);
  }
  var cocok = hasil.filter(cocokDiet);
  if (data.diet.length > 0 && cocok.length > 0) {
    return { list: cocok, dietGagal: false };
  }
  return { list: hasil, dietGagal: data.diet.length > 0 };
}

function pilihanTeratas() {
  var sumber = warungUntukRekomendasi();
  var hitung = hitungRekomendasi(sumber.list, false);
  var segar = hitung.daftar.filter(function (x) { return x.hariTerakhir === null || x.hariTerakhir >= 2; });
  var bukaDanMasuk = segar.filter(function (x) { return x.warung.bukaSekarang && x.warung.harga <= data.budget; });
  var dasar = bukaDanMasuk.length >= 2 ? segar : hitung.daftar;
  var teratas = buatBeragam(dasar.filter(function (x) { return x.warung.bukaSekarang && x.warung.harga <= data.budget; }), 5);
  if (teratas.length < 3) {
    teratas = buatBeragam(dasar.filter(function (x) { return x.warung.harga <= data.budget; }), 5);
  }
  if (teratas.length === 0) {
    teratas = hitung.daftar.slice(0, 5);
  }
  return { teratas: teratas, hitung: hitung, dietGagal: sumber.dietGagal };
}

function tampilkanRekomendasi() {
  var kotak = document.getElementById("kotakRekomendasi");
  var lipatan = kotak.querySelector(".rek-atur");
  var terbuka = !!(lipatan && lipatan.open);
  var fokus = document.activeElement && kotak.contains(document.activeElement) ? document.activeElement.getAttribute("data-fokus") : null;
  var sekali = data.modeRekomendasi !== "paket";
  var isi = sekali ? isiSekaliMakan() : isiPaket();
  var html = "";
  if (data.tanggalTua) {
    html += '<p class="rek-catatan">Mode Tanggal Tua: hanya yang ≤ Rp 13.000. <button type="button" class="tombol-teks" onclick="gantiTanggalTua()">Matikan</button></p>';
  }
  if (data.diet.length > 0 && warungUntukRekomendasi().dietGagal) {
    html += '<p class="rek-catatan">Belum ada warung yang cocok dengan semua preferensimu (' + teksDiet() + "), jadi ditampilkan semua.</p>";
  }
  html += isi.utama;
  html += '<details class="rek-atur"' + (terbuka ? " open" : "") + '><summary data-fokus="atur">Atur rekomendasi</summary><div class="rek-atur-isi">';
  html += '<div class="segmen" role="group" aria-label="Jenis rekomendasi">';
  html += '<button type="button" data-fokus="sekali" aria-pressed="' + sekali + '" onclick="gantiMode(\'sekali\')">Sekali makan</button>';
  html += '<button type="button" data-fokus="paket" aria-pressed="' + !sekali + '" onclick="gantiMode(\'paket\')">Paket seharian</button>';
  html += "</div>";
  if (data.diet.length > 0 && !warungUntukRekomendasi().dietGagal) {
    html += '<p class="kecil-teks">Disesuaikan dengan preferensimu: ' + teksDiet() + "</p>";
  }
  html += isi.atur + "</div></details>";
  kotak.innerHTML = html;
  bukaTudung();
  if (fokus) {
    var tujuan = kotak.querySelector('[data-fokus="' + fokus + '"]');
    if (tujuan) {
      tujuan.focus({ preventScroll: true });
    }
  }
}

function isiSekaliMakan() {
  var hasil = pilihanTeratas();
  var teratas = hasil.teratas;
  var beruntun = teksBeruntun();
  var judul = '<h2 id="judulRekomendasi">' + (hasil.hitung.belumCukup ? "Pilihan buat kamu" : "Rekomendasi buat kamu") + "</h2>";
  var atur = "";
  if (!sudahMasuk()) {
    atur += '<p class="kecil-teks">Pilihan umum sesuai jam dan budget. <a href="' + tautanMasuk("masuk") + '">Masuk</a> lalu catat makanmu supaya rekomendasi belajar seleramu.</p>';
  } else if (hasil.hitung.belumCukup) {
    atur += '<p class="kecil-teks">Catat makan minimal 3 kali supaya rekomendasi belajar seleramu (sekarang ' + hasil.hitung.jumlahCatatan + ").</p>";
  } else {
    atur += '<p class="kecil-teks">' + (beruntun ? beruntun + ". " : "") + "Belajar dari " + hasil.hitung.jumlahCatatan + " catatan makan 30 hari terakhir, yang baru kamu makan sengaja dilewati.</p>";
  }
  var variasi = [["aman", "Favorit", "Lebih sering yang sudah kamu suka"], ["seimbang", "Seimbang", "Campuran favorit dan yang baru"], ["baru", "Coba baru", "Lebih banyak warung yang belum pernah dicoba"]];
  var petunjuk = "";
  atur += '<div class="baris"><div class="segmen" role="group" aria-label="Variasi rekomendasi" aria-describedby="petunjukVariasi">';
  for (var v = 0; v < variasi.length; v++) {
    atur += '<button type="button" data-fokus="' + variasi[v][0] + '" aria-pressed="' + (data.variasi === variasi[v][0]) + '" onclick="gantiVariasi(\'' + variasi[v][0] + '\')">' + variasi[v][1] + "</button>";
    if (data.variasi === variasi[v][0]) {
      petunjuk = variasi[v][2];
    }
  }
  atur += '</div><span id="petunjukVariasi" class="kecil-teks">' + petunjuk + "</span></div>";
  if (teratas.length === 0) {
    atur += tombolTampilkanLagi();
    return { utama: judul + '<p class="kotak-info">Belum ada warung yang cocok. Coba matikan mode Tanggal Tua atau tampilkan lagi warung yang disembunyikan.</p>', atur: atur };
  }
  var nomor = data.urutanRekomendasi % teratas.length;
  var pilihan = teratas[nomor];
  var w = pilihan.warung;
  var html = judul + '<div class="rek-unggulan" aria-live="polite">';
  html += '<div class="rek-foto">' + fotoWarung(w, "penuh") + svgTudung() + svgUap() + "</div>";
  html += '<div class="rek-isi"><div class="rek-teka" aria-hidden="true"><p class="judul-teka">Ada hidangan di balik tudung…</p><p class="kecil-teks">Tunggu sebentar, sedang dibuka</p><span class="garis-teka"></span><span class="garis-teka pendek"></span></div>';
  html += '<p id="namaRekomendasi" tabindex="-1">' + aman(w.nama) + "</p>";
  html += '<p class="meta">' + w.kategori + ' · <span class="meta-rating"><span class="bintang">' + ikon("star", 14) + "</span>" + w.rating.toFixed(1).replace(".", ",") + "</span></p>";
  html += '<p class="rek-jarak">±' + w.menit + " mnt jalan · ±" + w.jarakKos + " m (perkiraan)</p>";
  html += '<p class="harga">Mulai <strong>' + rupiah(w.harga) + "</strong> " + (w.harga <= data.budget ? '<span class="tag hijau">Sesuai budget</span>' : '<span class="tag oranye">Lebih ' + rupiah(w.harga - data.budget) + "</span>") + "</p>";
  if (!w.bukaSekarang) {
    html += '<p class="rek-tutup">Tutup, buka ' + jamTeks(w.buka) + "</p>";
  }
  html += '<div class="rek-aksi"><a class="tombol utama" href="detail.html?id=' + w.id + '">Lihat detail</a>';
  if (teratas.length > 1) {
    html += '<button type="button" class="tombol" data-fokus="lain" aria-label="Pilihan lain, sekarang pilihan ' + (nomor + 1) + " dari " + teratas.length + '" onclick="pilihanLain(' + teratas.length + ')">' + ikon("rotate", 18) + "Pilihan lain</button>";
  }
  html += "</div></div></div>";
  atur += '<ul class="baris daftar-polos" style="flex-direction:row;gap:4px 16px" aria-label="Kenapa ini?">';
  if (w.bukaSekarang) {
    atur += '<li class="baris hijau-teks kecil-teks" style="color:var(--green)">' + ikon("check", 14) + "Buka sampai " + jamTeks(w.tutup) + "</li>";
  } else {
    atur += '<li class="baris merah-teks kecil-teks" style="color:var(--red)">' + ikon("clock", 14) + "Tutup, buka " + jamTeks(w.buka) + "</li>";
  }
  if (w.harga <= data.budget) {
    atur += '<li class="baris kecil-teks" style="color:var(--green)">' + ikon("check", 14) + "Sesuai budget</li>";
  } else {
    atur += '<li class="baris kecil-teks" style="color:var(--amber)">Lebih ' + rupiah(w.harga - data.budget) + " dari budget</li>";
  }
  for (var a = 0; a < pilihan.alasan.length && a < 2; a++) {
    atur += '<li class="baris kecil-teks" style="color:var(--green)">' + ikon("check", 14) + aman(pilihan.alasan[a].t) + "</li>";
  }
  atur += "</ul>";
  atur += '<div class="baris"><button type="button" class="tombol-teks abu" aria-label="Kurang cocok: sembunyikan ' + aman(w.nama) + ' selama 7 hari" onclick="kurangCocok(\'' + w.id + '\')">Kurang cocok</button>' + tombolTampilkanLagi() + "</div>";
  return { utama: html, atur: atur };
}

function jumlahDisembunyikan() {
  var n = 0;
  for (var id in data.disembunyikan) {
    if (hariLalu(data.disembunyikan[id]) < 7) {
      n++;
    }
  }
  return n;
}

function tombolTampilkanLagi() {
  var n = jumlahDisembunyikan();
  if (n === 0) {
    return "";
  }
  return '<span class="kecil-teks">' + n + ' warung disembunyikan ·</span><button type="button" class="tombol-teks" onclick="tampilkanLagi()">Tampilkan lagi</button>';
}

function gantiMode(mode) {
  data.modeRekomendasi = mode;
  simpanData();
  tampilkanRekomendasi();
}

function gantiVariasi(v) {
  data.variasi = v;
  data.urutanRekomendasi = 0;
  simpanData();
  tampilkanRekomendasi();
}

function svgTudung() {
  return '<span class="tudung" aria-hidden="true"><svg viewBox="0 0 220 150" preserveAspectRatio="xMidYMax meet" focusable="false">' +
    '<defs>' +
    '<linearGradient id="gTudung" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4CD7A"/><stop offset=".5" stop-color="#D99A35"/><stop offset="1" stop-color="#9A5F18"/></linearGradient>' +
    '<pattern id="pAnyam" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="none"/><path d="M0 5h10M5 0v10" stroke="#6E420F" stroke-opacity=".32" stroke-width="1.6"/><path d="M0 2h5M5 7h5" stroke="#FFF1CF" stroke-opacity=".35" stroke-width="1"/></pattern>' +
    '<clipPath id="cKubah"><path d="M18 136 C18 48 60 20 110 20 C160 20 202 48 202 136 Z"/></clipPath>' +
    '</defs>' +
    '<ellipse cx="110" cy="140" rx="100" ry="8" fill="#3B2208" opacity=".18"/>' +
    '<path d="M18 136 C18 48 60 20 110 20 C160 20 202 48 202 136 Z" fill="url(#gTudung)"/>' +
    '<g clip-path="url(#cKubah)"><rect x="0" y="0" width="220" height="150" fill="url(#pAnyam)"/>' +
    '<path d="M44 118 C46 70 70 44 104 36" stroke="#FFF6DC" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
    '<path d="M30 100 C70 88 150 88 190 100" stroke="#7A3E1D" stroke-width="5" fill="none"/>' +
    '<path d="M30 100 C70 88 150 88 190 100" stroke="#F2A516" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>' +
    '<rect x="10" y="130" width="200" height="12" rx="6" fill="#7A4A12"/>' +
    '<rect x="10" y="130" width="200" height="5" rx="2.5" fill="#E8B054" opacity=".8"/>' +
    '<rect x="103" y="8" width="14" height="14" rx="4" fill="#7A4A12"/>' +
    '<circle cx="110" cy="8" r="8" fill="#7A3E1D"/><circle cx="107" cy="5" r="2.5" fill="#FFFFFF" opacity=".6"/>' +
    '</svg><span class="teks-tudung">Buka hidangan…</span></span>';
}

function svgUap() {
  return '<span class="uap" aria-hidden="true"><svg viewBox="0 0 120 60" focusable="false"><path d="M30 58 C20 46 40 38 30 24 C22 14 34 8 30 2"/><path d="M60 58 C50 46 70 38 60 24 C52 14 64 8 60 2"/><path d="M90 58 C80 46 100 38 90 24 C82 14 94 8 90 2"/></svg></span>';
}

var pengamatTudung = null;

function bukaTudung() {
  var tudung = document.querySelector("#kotakRekomendasi .tudung");
  if (!tudung) {
    return;
  }
  var bingkai = tudung.parentNode;
  var kurang = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (kurang) {
    bingkai.classList.add("tudung-terbuka", "tanpa-animasi");
    if (bingkai.closest(".rek-unggulan")) {
      bingkai.closest(".rek-unggulan").classList.add("terungkap");
    }
    return;
  }
  var waktuMulai = Date.now();
  function angkat() {
    var foto = bingkai.querySelector(".bingkai-foto");
    var siap = !foto || !foto.classList.contains("memuat");
    if (!siap && Date.now() - waktuMulai < 3000) {
      setTimeout(angkat, 100);
      return;
    }
    setTimeout(function () {
      if (bingkai.isConnected) {
        bingkai.classList.add("tudung-terbuka");
        var kartu = bingkai.closest(".rek-unggulan");
        if (kartu) {
          kartu.classList.add("terungkap");
        }
      }
    }, 650);
  }
  if (!("IntersectionObserver" in window)) {
    angkat();
    return;
  }
  if (pengamatTudung) {
    pengamatTudung.disconnect();
  }
  pengamatTudung = new IntersectionObserver(function (entri) {
    if (entri[0].isIntersecting) {
      pengamatTudung.disconnect();
      angkat();
    }
  }, { threshold: 0.5 });
  pengamatTudung.observe(bingkai);
}

var sedangGantiRek = false;
var JEDA_GANTI_REK = 170;

function pilihanLain(jumlah) {
  if (sedangGantiRek) {
    return;
  }
  sedangGantiRek = true;
  var kurang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tombol = document.querySelector('#kotakRekomendasi [data-fokus="lain"]');
  var kartu = document.querySelector("#kotakRekomendasi .rek-unggulan");
  if (tombol) {
    tombol.setAttribute("aria-disabled", "true");
    if (!kurang) {
      tombol.classList.add("memutar");
    }
  }
  if (kartu && !kurang) {
    kartu.classList.add("keluar");
  }
  setTimeout(function () {
    data.urutanRekomendasi = (data.urutanRekomendasi + 1) % jumlah;
    simpanData();
    tampilkanRekomendasi();
    var baru = document.querySelector('#kotakRekomendasi [data-fokus="lain"]');
    var kartuBaru = document.querySelector("#kotakRekomendasi .rek-unggulan");
    if (baru) {
      baru.setAttribute("aria-disabled", "true");
      if (!kurang) {
        baru.classList.add("memutar", "lanjut-putar");
      }
    }
    if (kartuBaru && !kurang) {
      kartuBaru.classList.add("masuk-rek");
    }
    document.getElementById("namaRekomendasi").focus();
    setTimeout(function () {
      sedangGantiRek = false;
      if (baru) {
        baru.removeAttribute("aria-disabled");
        baru.classList.remove("memutar", "lanjut-putar");
      }
      if (kartuBaru) {
        kartuBaru.classList.remove("masuk-rek");
      }
    }, kurang ? 0 : JEDA_GANTI_REK + 30);
  }, kurang ? 0 : JEDA_GANTI_REK);
}

function kurangCocok(id) {
  var lama = Object.assign({}, data.disembunyikan);
  data.disembunyikan[id] = Date.now();
  simpanData();
  tampilkanRekomendasi();
  tampilkanToast(cariWarung(id).nama + " disembunyikan dari rekomendasi selama 7 hari", function () {
    data.disembunyikan = lama;
    simpanData();
    tampilkanRekomendasi();
  });
}

function tampilkanLagi() {
  var lama = Object.assign({}, data.disembunyikan);
  data.disembunyikan = {};
  data.urutanRekomendasi = 0;
  simpanData();
  tampilkanRekomendasi();
  tampilkanToast("Warung yang disembunyikan ditampilkan lagi", function () {
    data.disembunyikan = lama;
    simpanData();
    tampilkanRekomendasi();
  });
}

function isiPaket() {
  var semua = semuaWarung();
  var skor = {};
  var hitung = hitungRekomendasi(semua, true);
  for (var i = 0; i < hitung.daftar.length; i++) {
    skor[hitung.daftar[i].warung.id] = hitung.daftar[i].skor;
  }
  var gagalDiet = 0;
  function siapkan(list) {
    if (data.tanggalTua) {
      list = list.filter(function (w) { return w.harga <= 13000; });
    }
    if (data.diet.length > 0) {
      var cocok = list.filter(cocokDiet);
      if (cocok.length === 0) {
        gagalDiet++;
      } else {
        list = cocok;
      }
    }
    list.sort(function (a, b) {
      var sa = skor[a.id] === undefined ? -99 : skor[a.id];
      var sb = skor[b.id] === undefined ? -99 : skor[b.id];
      return sb - sa;
    });
    return list;
  }
  var pagi = siapkan(semua.filter(function (w) { return w.buka <= 8; }));
  var siang = siapkan(semua.filter(function (w) { return w.buka <= 12 && w.tutup >= 14; }));
  var malam = siapkan(semua.filter(function (w) { return w.tutup >= 20; }));
  var putaran = data.putaranPaket;
  var dipakai = [];
  function ambil(list, geser) {
    var tersedia = list.filter(function (w) { return dipakai.indexOf(w.id) < 0; });
    if (tersedia.length === 0) {
      tersedia = list;
    }
    if (tersedia.length === 0) {
      return null;
    }
    var w = tersedia[(putaran + geser) % tersedia.length];
    dipakai.push(w.id);
    return w;
  }
  var slot = [["Pagi", ambil(pagi, 0), "coffee"], ["Siang", ambil(siang, 1), "sun"], ["Malam", ambil(malam, 2), "moon"]];
  var total = 0;
  var adaPiring = false;
  var html = '<div class="kolom"><h2 id="judulRekomendasi">Paket makan seharian</h2><p class="kecil-teks">Pagi, siang, dan malam dari warung yang buka di jam itu</p></div>';
  html += '<div class="grid-3" aria-live="polite">';
  for (var s = 0; s < slot.length; s++) {
    var w = slot[s][1];
    if (!w) {
      continue;
    }
    total += w.harga;
    if (w.tag.indexOf("isiPiringku") >= 0) {
      adaPiring = true;
    }
    html += '<div class="kotak-isi kolom kartu-paket"><p class="waktu-paket"><span class="ikon-paket">' + ikon(slot[s][2], 18) + "</span><strong>" + slot[s][0] + '</strong><span class="jam-paket">' + jamTeks(w.buka) + "–" + jamTeks(w.tutup) + '</span></p><a class="tautan-besar nama-paket" href="detail.html?id=' + w.id + '">' + aman(w.nama) + '</a><p class="menu">' + aman(w.menuAndalan) + '</p><p class="harga-paket">' + rupiah(w.harga) + "</p></div>";
  }
  html += "</div>";
  var jatahHarian = data.budget * 3;
  var selisih = jatahHarian - total;
  html += '<div class="baris-antara"><div class="kolom"><p>Total <strong data-hitung="' + Math.round(total) + '" data-format="rp">' + rupiah(total) + "</strong></p>";
  if (selisih >= 0) {
    html += '<p class="kecil-teks" style="color:var(--green)">Hemat ' + rupiah(selisih) + " dari jatah harian (" + rupiah(jatahHarian) + ")" + (adaPiring ? " · sudah termasuk Isi Piringku" : "") + "</p>";
  } else {
    html += '<p class="kecil-teks" style="color:var(--amber)">Lebih ' + rupiah(-selisih) + " dari jatah harian (" + rupiah(jatahHarian) + ")</p>";
  }
  if (gagalDiet > 0) {
    html += '<p class="kecil-teks" style="color:var(--amber)">' + gagalDiet + " slot belum ada yang cocok dengan semua preferensimu, diisi pilihan terdekat</p>";
  }
  html += '</div><button type="button" class="tombol" onclick="gantiKombinasi()">' + ikon("rotate", 18) + "Ganti kombinasi</button></div>";
  return { utama: html, atur: "" };
}

function gantiKombinasi() {
  data.putaranPaket = data.putaranPaket + 1;
  simpanData();
  tampilkanRekomendasi();
}

function buatDaftar(idDaftar, list) {
  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += kartuWarung(list[i], { tanpaBanding: true, pilMenit: true });
  }
  document.getElementById(idDaftar).innerHTML = html;
}

function tampilkanPopuler() {
  var populer = semuaWarung().sort(function (a, b) { return b.rating - a.rating || a.jarakKos - b.jarakKos; }).slice(0, 8);
  var html = "";
  for (var i = 0; i < populer.length; i++) {
    html += kartuWarung(populer[i], { tanpaBanding: true, peringkat: i + 1 });
  }
  var rel = document.getElementById("relTeratas");
  var posisi = rel.scrollLeft;
  rel.innerHTML = html;
  rel.scrollLeft = posisi;
  tandaiPanah();
}

function tandaiPanah() {
  var rel = document.getElementById("relTeratas");
  document.getElementById("panahKiri").disabled = rel.scrollLeft <= 2;
  document.getElementById("panahKanan").disabled = rel.scrollLeft + rel.clientWidth >= rel.scrollWidth - 2;
}

function geserRel(arah) {
  var rel = document.getElementById("relTeratas");
  var halus = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  rel.scrollBy({ left: arah * (rel.clientWidth + 14), behavior: halus });
}

document.getElementById("relTeratas").addEventListener("scroll", tandaiPanah);
window.addEventListener("resize", tandaiPanah);

function tampilkanDekat() {
  var semua = semuaWarung();
  var buka = semua.filter(function (w) { return w.bukaSekarang; });
  var catatan = document.getElementById("catatanDekat");
  if (buka.length === 0) {
    buka = semua;
    document.getElementById("judulDekat").textContent = "Terdekat dari kosmu";
    catatan.textContent = "Belum ada yang buka sekarang. Urut perkiraan jarak dari " + kosAktif().nama;
  } else {
    document.getElementById("judulDekat").textContent = "Dekat dan buka sekarang";
    catatan.textContent = buka.length + " warung buka, urut perkiraan jarak dari " + kosAktif().nama;
  }
  buka.sort(function (a, b) { return a.jarakKos - b.jarakKos; });
  buatDaftar("daftarDekat", buka.slice(0, 3));
  document.getElementById("lihatSemua").innerHTML = "Lihat semua (" + semua.length + ")" + ikon("chevR", 18);
}

var posisiSponsor = 1;
var putarSponsor = null;
var sponsorDitahan = false;
var akhirGulir = null;

function buatSlideSponsor(i, klon) {
  var s = daftarSponsor[i];
  var w = cariWarung(s.id);
  var html = '<div class="slide ' + s.tema + (klon ? " klon" : "") + '"' + (klon ? ' aria-hidden="true"' : ' role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " dari " + daftarSponsor.length + '"') + ">";
  html += imgFoto("assets/img/sponsor/" + s.id, "foto-slide", "this.parentNode.classList.add('berfoto')", "this.remove()");
  html += '<div class="slide-isi">';
  html += '<span class="label-sponsor">Sponsor · contoh</span>';
  html += '<p class="slide-kategori">' + aman(w.nama) + " · " + aman(w.kategori) + "</p>";
  html += '<p class="slide-judul">' + aman(s.judul) + "</p>";
  html += '<p class="slide-sub">' + aman(s.sub) + "</p>";
  html += '<a class="slide-tombol" href="detail.html?id=' + w.id + '"' + (klon ? ' tabindex="-1"' : "") + ">Lihat warung" + ikon("chevR", 18) + "</a>";
  html += "</div>";
  html += '<span class="harga-bulat">mulai <strong>' + ribu(w.harga) + "</strong></span>";
  html += "</div>";
  return html;
}

function tampilkanSponsor() {
  var jalur = document.getElementById("slideSponsor");
  if (jalur.innerHTML !== "") {
    return;
  }
  var jumlah = daftarSponsor.length;
  var html = buatSlideSponsor(jumlah - 1, true);
  var titik = "";
  for (var i = 0; i < jumlah; i++) {
    html += buatSlideSponsor(i, false);
    titik += '<button type="button" class="bulatan-slide" aria-label="Tampilkan sponsor ' + (i + 1) + '" onclick="keSponsor(' + (i + 1) + ', true)"></button>';
  }
  html += buatSlideSponsor(0, true);
  jalur.innerHTML = html;
  document.getElementById("titikSponsor").innerHTML = titik;
  jalur.addEventListener("scroll", saatGulirSponsor);
  window.addEventListener("resize", function () { letakkanSponsor(posisiSponsor, false); });
  var wadah = document.getElementById("bannerSponsor");
  wadah.addEventListener("mouseenter", function () { sponsorDitahan = true; });
  wadah.addEventListener("mouseleave", function () { sponsorDitahan = false; });
  wadah.addEventListener("focusin", function () { sponsorDitahan = true; });
  wadah.addEventListener("focusout", function () { sponsorDitahan = false; });
  letakkanSponsor(1, false);
  tandaiSponsor();
  mulaiPutarSponsor();
}

function mulaiPutarSponsor() {
  clearInterval(putarSponsor);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  putarSponsor = setInterval(function () {
    if (!sponsorDitahan && !document.hidden) {
      keSponsor(posisiSponsor + 1, false);
    }
  }, 4500);
}

function letakkanSponsor(n, halus) {
  var jalur = document.getElementById("slideSponsor");
  var slide = jalur.children[n];
  if (!slide) {
    return;
  }
  var selisih = slide.getBoundingClientRect().left - jalur.getBoundingClientRect().left;
  var tujuan = jalur.scrollLeft + selisih - (jalur.clientWidth - slide.clientWidth) / 2;
  jalur.scrollTo({ left: tujuan, behavior: halus ? "smooth" : "auto" });
}

function keSponsor(n, dariPengguna) {
  var jumlah = daftarSponsor.length;
  if (n < 0) {
    n = 0;
  }
  if (n > jumlah + 1) {
    n = jumlah + 1;
  }
  posisiSponsor = n;
  letakkanSponsor(n, true);
  tandaiSponsor();
  if (dariPengguna) {
    mulaiPutarSponsor();
  }
}

function geserSponsor(arah) {
  keSponsor(posisiSponsor + arah, true);
}

function sponsorTerdekat() {
  var jalur = document.getElementById("slideSponsor");
  var tengah = jalur.scrollLeft + jalur.clientWidth / 2;
  var terdekat = 1;
  var selisih = Infinity;
  for (var i = 0; i < jalur.children.length; i++) {
    var s = jalur.children[i];
    var pusat = s.offsetLeft - jalur.offsetLeft + s.clientWidth / 2;
    var jarak = Math.abs(pusat - tengah);
    if (jarak < selisih) {
      selisih = jarak;
      terdekat = i;
    }
  }
  return terdekat;
}

function saatGulirSponsor() {
  posisiSponsor = sponsorTerdekat();
  tandaiSponsor();
  clearTimeout(akhirGulir);
  akhirGulir = setTimeout(rapikanSponsor, 140);
}

function rapikanSponsor() {
  var jumlah = daftarSponsor.length;
  if (posisiSponsor === 0) {
    posisiSponsor = jumlah;
    letakkanSponsor(jumlah, false);
  } else if (posisiSponsor === jumlah + 1) {
    posisiSponsor = 1;
    letakkanSponsor(1, false);
  }
  tandaiSponsor();
}

function tandaiSponsor() {
  var jumlah = daftarSponsor.length;
  var titik = document.querySelectorAll("#titikSponsor .bulatan-slide");
  var slide = document.getElementById("slideSponsor").children;
  var nyata = posisiSponsor === 0 ? jumlah : posisiSponsor === jumlah + 1 ? 1 : posisiSponsor;
  for (var i = 0; i < titik.length; i++) {
    if (i + 1 === nyata) {
      titik[i].setAttribute("aria-current", "true");
    } else {
      titik[i].removeAttribute("aria-current");
    }
  }
  for (var j = 0; j < slide.length; j++) {
    slide[j].classList.toggle("aktif", j === posisiSponsor);
  }
}

var kerangkaAwal = true;
var kerangkaSelesai = false;
var timerKartu = null;

function tampilkanKerangka() {
  var dekat = document.getElementById("daftarDekat");
  var rel = document.getElementById("relTeratas");
  dekat.setAttribute("aria-busy", "true");
  rel.setAttribute("aria-busy", "true");
  dekat.innerHTML = kerangkaKartu(3);
  rel.innerHTML = kerangkaKartu(4);
  tandaiPanah();
}

function tampilkanKartu() {
  document.getElementById("daftarDekat").removeAttribute("aria-busy");
  document.getElementById("relTeratas").removeAttribute("aria-busy");
  tampilkanDekat();
  tampilkanPopuler();
  if (kerangkaSelesai) {
    animasiMasuk(document.getElementById("daftarDekat"));
    animasiMasuk(document.getElementById("relTeratas"));
  }
}

function tampilkanHalaman() {
  tampilkanSponsor();
  tampilkanKategori();
  tampilkanSapaan();
  tampilkanPanduan();
  tampilkanRekomendasi();
  clearTimeout(timerKartu);
  if (kerangkaAwal) {
    kerangkaAwal = false;
    tampilkanKerangka();
    timerKartu = setTimeout(function () {
      kerangkaSelesai = true;
      tampilkanKartu();
      kerangkaSelesai = false;
    }, JEDA_MUAT);
  } else {
    tampilkanKartu();
  }
}

mulaiHalaman("beranda");
