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
  var namaDepan = data.profil.nama.split(" ")[0];
  if (sudahMasuk()) {
    document.getElementById("sapaan").textContent = "Mau makan apa " + sapaanWaktu() + " ini, " + namaDepan + "?";
  } else {
    document.getElementById("sapaan").textContent = "Mau makan apa " + sapaanWaktu() + " ini?";
  }
  var k = konteksWaktu();
  document.getElementById("konteks").innerHTML = '<span class="redup">' + k.pesan + '</span><span class="baris">' + ikon("pin", 16) + "Dari " + aman(kosAktif().nama) + ' <a href="profil.html#kos">Ubah</a></span>';
  var chipCepat = [
    { filter: k.filter, label: k.label },
    { filter: "buka", label: "Buka sekarang" },
    { filter: "murah", label: "Harga mahasiswa" },
    { filter: "dekat", label: "Dekat < 500 m" },
    { filter: "piring", label: "Isi Piringku" }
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
  var html = '<div class="baris-antara"><div class="kolom"><h2 id="judulPanduan">Mulai dalam 3 langkah</h2><p class="redup">Sekarang: ' + aman(kosAktif().nama) + " · " + rupiah(data.budget) + " per makan</p></div>";
  html += '<div class="baris"><a class="tombol utama" href="profil.html">Atur budget dan kos</a><button type="button" class="tombol" onclick="sudahPaham()">Sudah paham</button></div></div>';
  html += '<ol class="deret-langkah">';
  html += '<li class="langkah"><span class="nomor">1</span>Atur budget dan kos</li>';
  html += '<li class="langkah"><span class="nomor">2</span>Pilih warung</li>';
  html += '<li class="langkah"><span class="nomor">3</span>Catat makanmu</li>';
  html += "</ol>";
  kotak.innerHTML = html;
}

function sudahPaham() {
  data.sudahPaham = true;
  simpanData();
  tampilkanPanduan();
  document.getElementById("sapaan").focus();
}

function lencanaProgres() {
  var streak = hitungStreakHemat();
  if (streak >= 1) {
    return '<a class="lencana-progres api" href="jurnal.html">' + ikon("flame", 18) + "<span><strong>Streak hemat " + streak + " hari</strong> · pengeluaran harian di bawah batas " + ribu(data.budget * 3) + "</span></a>";
  }
  var mingguan = hitungSeimbangMingguan();
  if (mingguan.total >= 1) {
    var persen = Math.round(mingguan.seimbang / mingguan.total * 100);
    return '<a class="lencana-progres daun" href="jurnal.html">' + ikon("leaf", 18) + "<span><strong>Isi Piringku " + mingguan.seimbang + " dari " + mingguan.total + " makan</strong> minggu ini</span>" + '<span class="mini-bar" aria-hidden="true"><span style="width:' + persen + '%"></span></span></a>';
  }
  return '<a class="lencana-progres mulai" href="jurnal.html">' + ikon("sparkle", 18) + "<span><strong>Catat makan pertamamu</strong> untuk mulai streak hemat</span></a>";
}

function tampilkanKategori() {
  var daftar = [
    ["Pempek", "fish", "oranye"],
    ["Pindang", "pot", "biru"],
    ["Bubur", "bowl", "kuning"],
    ["Lakso & Burgo", "utensils", "merah"],
    ["Martabak", "dome", "ungu"],
    ["Sayuran", "leaf", "hijau"],
    ["Rumahan", "home", "oranye"],
    ["Sarapan", "coffee", "biru"]
  ];
  var html = "<ul>";
  for (var i = 0; i < daftar.length; i++) {
    var jumlah = 0;
    for (var j = 0; j < daftarWarung.length; j++) {
      if (daftarWarung[j].kategori === daftar[i][0]) {
        jumlah++;
      }
    }
    html += '<li><a class="ubin-kategori ' + daftar[i][2] + '" href="warung.html?q=' + encodeURIComponent(daftar[i][0]) + '&f=">';
    var berkas = "assets/img/kategori/" + daftar[i][0].toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".jpg";
    html += '<span class="ikon-ubin" aria-hidden="true">' + ikon(daftar[i][1], 28);
    html += '<img src="' + berkas + '" alt="" onload="this.parentNode.classList.add(\'berfoto\')" onerror="this.remove()"></span>';
    html += '<span class="nama-ubin">' + aman(daftar[i][0]) + '</span><span class="jumlah-ubin">' + jumlah + " warung</span></a></li>";
  }
  html += "</ul>";
  document.getElementById("kategori").innerHTML = html;
}

function tampilkanJatah() {
  var kotakJatah = document.getElementById("kotakJatah");
  kotakJatah.classList.toggle("ringkas", !sudahMasuk());
  if (!sudahMasuk()) {
    var ajak = '<div class="ajak-masuk"><div class="ikon-bulat" aria-hidden="true">' + ikon("wallet", 22) + '</div><div class="kolom" style="flex:1;gap:2px"><p class="tebal">Pantau sisa jatah makan mingguanmu</p><p class="kecil-teks">Masuk untuk mencatat makan dan melihat rekap 7 hari.</p></div>';
    ajak += '<div class="baris"><a class="tombol utama" href="' + tautanMasuk("masuk") + '">Masuk</a><a class="tombol-teks" href="' + tautanMasuk("daftar") + '">Daftar gratis</a></div></div>';
    kotakJatah.innerHTML = ajak;
    return;
  }
  var sisa = sisaJatah();
  var jatah = jatahMingguan();
  var persenPakai = Math.min(100, Math.round((jatah - sisa) / jatah * 100));
  var menipis = sisa / jatah < 0.25;
  var html = '<div class="baris-antara"><div class="kolom">';
  html += '<p class="baris"><span>Sisa jatah 7 hari</span><a href="jurnal.html">Buka jurnal</a></p>';
  html += '<p class="baris"><span class="angka-besar' + (menipis ? " merah" : "") + '">' + rupiah(sisa) + '</span><span class="kecil-teks">Sesuai budget, cukup ' + teksHari(perkiraanHari()) + " lagi · ±" + Math.floor(sisa / data.budget) + "× makan</span></p>";
  html += '</div><div class="baris">';
  html += '<button type="button" class="tombol" onclick="bukaCatat()">' + ikon("plus", 18) + "Catat</button>";
  html += '<button type="button" class="tombol" aria-pressed="' + data.tanggalTua + '" onclick="gantiTanggalTua()">' + (data.tanggalTua ? ikon("check", 18) : "") + "Tanggal Tua</button>";
  html += "</div></div>";
  html += '<div class="progress' + (menipis ? " merah" : "") + '" role="img" aria-label="Terpakai ' + persenPakai + ' persen dari jatah 7 hari"><span style="width:' + persenPakai + '%"></span></div>';
  html += lencanaProgres();
  if (data.tanggalTua) {
    html += '<p class="kecil-teks">Mode Tanggal Tua aktif: rekomendasi dan daftar warung hanya menampilkan yang ≤ Rp 13.000.</p>';
  }
  kotakJatah.innerHTML = html;
}

function gantiTanggalTua() {
  data.tanggalTua = !data.tanggalTua;
  data.urutanRekomendasi = 0;
  simpanData();
  tampilkanHalaman();
  tampilkanToast(data.tanggalTua ? "Mode Tanggal Tua aktif" : "Mode Tanggal Tua dimatikan");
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
  var sekali = data.modeRekomendasi !== "paket";
  var html = '<div class="segmen" role="group" aria-label="Jenis rekomendasi">';
  html += '<button type="button" aria-pressed="' + sekali + '" onclick="gantiMode(\'sekali\')">Sekali makan</button>';
  html += '<button type="button" aria-pressed="' + !sekali + '" onclick="gantiMode(\'paket\')">Paket seharian</button>';
  html += "</div>";
  if (data.diet.length > 0) {
    var gagal = warungUntukRekomendasi().dietGagal;
    html += '<p class="tag ' + (gagal ? "oranye" : "hijau") + '">' + ikon("leaf", 14) + (gagal ? "Belum ada warung yang cocok dengan semua preferensimu (" + teksDiet() + "), jadi ditampilkan semua" : "Disesuaikan dengan preferensimu: " + teksDiet()) + "</p>";
  }
  if (sekali) {
    html += isiSekaliMakan();
  } else {
    html += isiPaket();
  }
  kotak.innerHTML = html;
}

function isiSekaliMakan() {
  var hasil = pilihanTeratas();
  var teratas = hasil.teratas;
  var html = "";
  var beruntun = teksBeruntun();
  html += '<div class="kolom"><h2 id="judulRekomendasi" class="baris"><span style="color:var(--accent-ink)">' + ikon("sparkle", 18) + "</span>" + (hasil.hitung.belumCukup ? "Pilihan buat kamu sekarang" : "Rekomendasi dari kebiasaanmu") + "</h2>";
  if (!sudahMasuk()) {
    html += '<p class="redup">Pilihan umum sesuai jam dan budget. <a href="' + tautanMasuk("masuk") + '">Masuk</a> lalu catat makanmu supaya rekomendasi belajar seleramu.</p>';
  } else if (hasil.hitung.belumCukup) {
    html += '<p class="redup">Catat makan minimal 3 kali supaya rekomendasi belajar seleramu (sekarang ' + hasil.hitung.jumlahCatatan + ").</p>";
  } else {
    html += '<p class="redup">' + (beruntun ? beruntun + ". " : "") + "Belajar dari " + hasil.hitung.jumlahCatatan + " catatan makan 30 hari terakhir, yang baru kamu makan sengaja dilewati.</p>";
  }
  html += "</div>";
  var variasi = [["aman", "Favorit", "Lebih sering yang sudah kamu suka"], ["seimbang", "Seimbang", "Campuran favorit dan yang baru"], ["baru", "Coba baru", "Lebih banyak warung yang belum pernah dicoba"]];
  var petunjuk = "";
  html += '<div class="baris"><div class="segmen" role="group" aria-label="Variasi rekomendasi" aria-describedby="petunjukVariasi">';
  for (var v = 0; v < variasi.length; v++) {
    html += '<button type="button" aria-pressed="' + (data.variasi === variasi[v][0]) + '" onclick="gantiVariasi(\'' + variasi[v][0] + '\')">' + variasi[v][1] + "</button>";
    if (data.variasi === variasi[v][0]) {
      petunjuk = variasi[v][2];
    }
  }
  html += '</div><span id="petunjukVariasi" class="kecil-teks">' + petunjuk + "</span></div>";
  if (teratas.length === 0) {
    html += '<p class="kotak-info">Belum ada warung yang cocok. Coba matikan mode Tanggal Tua atau tampilkan lagi warung yang disembunyikan.</p>';
    html += tombolTampilkanLagi();
    return html;
  }
  var nomor = data.urutanRekomendasi % teratas.length;
  var pilihan = teratas[nomor];
  var w = pilihan.warung;
  html += '<div aria-live="polite" class="baris" style="align-items:flex-start;gap:16px">';
  html += fotoWarung(w, "kotak sedang");
  html += '<div class="kolom"><p id="namaRekomendasi" tabindex="-1" style="font-size:19px;font-weight:600">' + aman(w.nama) + "</p>";
  html += '<p class="meta">' + w.kategori + " · ★ " + w.rating.toFixed(1).replace(".", ",") + "</p>";
  html += '<p class="jalan-kaki">' + ikon("pin", 16) + "<span>±" + w.menit + " mnt jalan · ±" + w.jarakKos + " m ke " + namaArah(w.arah) + " (perkiraan)</span></p>";
  html += '<p class="menu">' + aman(w.menuAndalan) + '</p><p class="harga">Mulai <strong style="font-size:15px">' + rupiah(w.harga) + "</strong></p></div></div>";
  html += '<ul class="baris daftar-polos" style="flex-direction:row;gap:4px 16px" aria-label="Kenapa ini?">';
  if (w.bukaSekarang) {
    html += '<li class="baris hijau-teks kecil-teks" style="color:var(--green)">' + ikon("check", 14) + "Buka sampai " + jamTeks(w.tutup) + "</li>";
  } else {
    html += '<li class="baris merah-teks kecil-teks" style="color:var(--red)">' + ikon("clock", 14) + "Tutup, buka " + jamTeks(w.buka) + "</li>";
  }
  if (w.harga <= data.budget) {
    html += '<li class="baris kecil-teks" style="color:var(--green)">' + ikon("check", 14) + "Sesuai budget</li>";
  } else {
    html += '<li class="baris kecil-teks" style="color:var(--amber)">Lebih ' + rupiah(w.harga - data.budget) + " dari budget</li>";
  }
  for (var a = 0; a < pilihan.alasan.length && a < 2; a++) {
    html += '<li class="baris kecil-teks" style="color:var(--green)">' + ikon("check", 14) + aman(pilihan.alasan[a].t) + "</li>";
  }
  html += "</ul>";
  html += '<div class="baris"><a class="tombol utama" href="detail.html?id=' + w.id + '">Lihat detail</a>';
  if (teratas.length > 1) {
    html += '<button type="button" class="tombol" aria-label="Pilihan lain, sekarang pilihan ' + (nomor + 1) + " dari " + teratas.length + '" onclick="pilihanLain(' + teratas.length + ')">' + ikon("rotate", 18) + "Pilihan lain (" + (nomor + 1) + "/" + teratas.length + ")</button>";
  }
  html += "</div>";
  html += '<div class="baris"><button type="button" class="tombol-teks abu" aria-label="Kurang cocok: sembunyikan ' + aman(w.nama) + ' selama 7 hari" onclick="kurangCocok(\'' + w.id + '\')">Kurang cocok</button>' + tombolTampilkanLagi() + "</div>";
  return html;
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

function pilihanLain(jumlah) {
  data.urutanRekomendasi = (data.urutanRekomendasi + 1) % jumlah;
  simpanData();
  tampilkanRekomendasi();
  document.getElementById("namaRekomendasi").focus();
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
  var slot = [["Pagi", ambil(pagi, 0)], ["Siang", ambil(siang, 1)], ["Malam", ambil(malam, 2)]];
  var total = 0;
  var adaPiring = false;
  var html = '<div class="kolom"><h2 id="judulRekomendasi">Paket makan seharian</h2><p class="redup">Pagi, siang, dan malam dari warung yang buka di jam itu</p></div>';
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
    html += '<div class="kotak-isi kolom"><p class="kecil-teks tebal">' + slot[s][0] + ' · buka ' + jamTeks(w.buka) + "–" + jamTeks(w.tutup) + '</p><a class="tautan-besar" href="detail.html?id=' + w.id + '">' + aman(w.nama) + '</a><p class="menu">' + aman(w.menuAndalan) + '</p><p class="harga"><strong style="font-size:15px">' + rupiah(w.harga) + "</strong></p></div>";
  }
  html += "</div>";
  var jatahHarian = data.budget * 3;
  var selisih = jatahHarian - total;
  html += '<div class="baris-antara"><div class="kolom"><p>Total <strong>' + rupiah(total) + "</strong></p>";
  if (selisih >= 0) {
    html += '<p class="kecil-teks" style="color:var(--green)">Hemat ' + rupiah(selisih) + " dari jatah harian (" + rupiah(jatahHarian) + ")" + (adaPiring ? " · sudah termasuk Isi Piringku" : "") + "</p>";
  } else {
    html += '<p class="kecil-teks" style="color:var(--amber)">Lebih ' + rupiah(-selisih) + " dari jatah harian (" + rupiah(jatahHarian) + ")</p>";
  }
  if (gagalDiet > 0) {
    html += '<p class="kecil-teks" style="color:var(--amber)">' + gagalDiet + " slot belum ada yang cocok dengan semua preferensimu, diisi pilihan terdekat</p>";
  }
  html += '</div><button type="button" class="tombol" onclick="gantiKombinasi()">' + ikon("rotate", 18) + "Ganti kombinasi</button></div>";
  return html;
}

function gantiKombinasi() {
  data.putaranPaket = data.putaranPaket + 1;
  simpanData();
  tampilkanRekomendasi();
}

function buatRel(idRel, list, opsi) {
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var pilihan = { tanpaBanding: true };
    if (opsi.menit) {
      pilihan.pilMenit = true;
    }
    if (opsi.peringkat) {
      pilihan.peringkat = i + 1;
    }
    html += kartuWarung(list[i], pilihan);
  }
  document.getElementById(idRel).innerHTML = html;
}

function tampilkanRel() {
  var semua = semuaWarung();
  var teratas = semua.slice().sort(function (a, b) { return b.rating - a.rating || a.jarakKos - b.jarakKos; }).slice(0, 6);
  buatRel("relTeratas", teratas, { peringkat: true });
  var baru = semua.filter(function (w) { return w.baru; });
  buatRel("relBaru", baru, {});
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
  buatRel("daftarDekat", buka, { menit: true });
  document.getElementById("lihatSemua").innerHTML = "Lihat semua (" + semua.length + ")" + ikon("chevR", 18);
}

function geserRel(id, arah) {
  var rel = document.getElementById(id);
  rel.scrollBy({ left: arah * (rel.clientWidth - 40), behavior: "smooth" });
}

var posisiSponsor = 1;
var putarSponsor = null;
var sponsorDitahan = false;
var akhirGulir = null;

function buatSlideSponsor(i, klon) {
  var s = daftarSponsor[i];
  var w = cariWarung(s.id);
  var html = '<div class="slide ' + s.tema + (klon ? " klon" : "") + '"' + (klon ? ' aria-hidden="true"' : ' role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " dari " + daftarSponsor.length + '"') + ">";
  html += '<span class="inisial-slide" aria-hidden="true">' + aman(inisialNama(w.nama)) + "</span>";
  html += '<img class="foto-slide" src="assets/img/sponsor/' + s.id + '.jpg" alt="" onload="this.parentNode.classList.add(\'berfoto\')" onerror="this.remove()">';
  html += '<div class="slide-isi">';
  html += '<span class="label-sponsor">Sponsor · contoh</span>';
  html += '<p class="slide-kategori">' + aman(w.nama) + " · " + aman(w.kategori) + "</p>";
  html += '<p class="slide-judul">' + aman(s.judul) + "</p>";
  html += '<p class="slide-sub">' + aman(s.sub) + "</p>";
  html += '<a class="slide-tombol" href="detail.html?id=' + w.id + '"' + (klon ? ' tabindex="-1"' : "") + ">Lihat warung" + ikon("chevR", 18) + "</a>";
  html += "</div>";
  html += '<span class="harga-bulat" aria-hidden="true">mulai<strong>' + ribu(w.harga) + "</strong></span>";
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

function tampilkanHalaman() {
  tampilkanSponsor();
  tampilkanKategori();
  tampilkanSapaan();
  tampilkanPanduan();
  tampilkanJatah();
  tampilkanRekomendasi();
  tampilkanRel();
}

mulaiHalaman("beranda");
