var filterAktif = [];
var kataCari = "";
var urutan = "dekat";
var halaman = 1;
var PER_HALAMAN = 8;
var tandaTerakhir = "";
var sorotId = null;
var sorotBaru = false;
var terakhirAcak = "";
var timerSorot = null;
var timerMuat = null;
var pilihanUrut = [
  { id: "dekat", nama: "Terdekat" },
  { id: "murah", nama: "Harga terendah" },
  { id: "mahal", nama: "Harga tertinggi" },
  { id: "rating", nama: "Rating tertinggi" },
  { id: "rating-rendah", nama: "Rating terendah" }
];

function bacaAlamat() {
  var param = new URLSearchParams(location.search);
  if (param.get("f")) {
    filterAktif = param.get("f").split(",");
  } else if (!param.has("f") && !param.get("q")) {
    filterAktif = ["murah"];
  }
  kataCari = param.get("q") || "";
  if (pilihanUrut.some(function (p) { return p.id === param.get("urut"); })) {
    urutan = param.get("urut");
  }
  if (Number(param.get("hal")) >= 1) {
    halaman = Math.floor(Number(param.get("hal")));
  }
}

function tulisAlamat() {
  var param = new URLSearchParams();
  if (filterAktif.length > 0) {
    param.set("f", filterAktif.join(","));
  } else {
    param.set("f", "");
  }
  if (kataCari) {
    param.set("q", kataCari);
  }
  if (urutan !== "dekat") {
    param.set("urut", urutan);
  }
  if (halaman > 1) {
    param.set("hal", halaman);
  }
  history.replaceState(null, "", "warung.html?" + param.toString());
}

function namaFilter(id) {
  if (id === "murah") {
    return "Harga mahasiswa (≤ Rp" + data.budget / 1000 + "rb)";
  }
  for (var i = 0; i < daftarFilter.length; i++) {
    if (daftarFilter[i].id === id) {
      return daftarFilter[i].nama;
    }
  }
  return id;
}

function lolosFilter(w, id) {
  var jam = new Date().getHours() + new Date().getMinutes() / 60;
  if (id === "murah") {
    return w.harga <= data.budget;
  }
  if (id === "buka") {
    return w.bukaSekarang;
  }
  if (id === "dekat") {
    return w.jarakKos < 500;
  }
  if (id === "piring") {
    return w.tag.indexOf("isiPiringku") >= 0;
  }
  if (id === "protein") {
    return w.tag.indexOf("protein") >= 0;
  }
  if (id === "kuah") {
    return w.tag.indexOf("kuah") >= 0;
  }
  if (id === "qris") {
    return w.bayar.indexOf("qris") >= 0;
  }
  if (id === "nyaman") {
    return w.fasilitas.indexOf("colokan") >= 0 || w.fasilitas.indexOf("wifi") >= 0 || w.fasilitas.indexOf("ac") >= 0 || w.fasilitas.indexOf("lesehan") >= 0;
  }
  if (id === "waktu-pagi") {
    return w.buka < 10 && w.tutup > 6;
  }
  if (id === "waktu-siang") {
    return w.buka <= 13 && w.tutup >= 12;
  }
  if (id === "waktu-malam") {
    return w.tutup >= 19;
  }
  if (id === "sarapan") {
    return w.bukaSekarang && w.buka <= 7;
  }
  if (id === "sepi") {
    return w.bukaSekarang && !sedangRamai(w, jam);
  }
  if (id === "malam") {
    return w.bukaSekarang && w.tutup >= 21;
  }
  if (id === "tanggal-tua") {
    return w.harga <= 13000;
  }
  if (id === "baru") {
    return w.baru === true;
  }
  return true;
}

function semuaFilterDipakai() {
  var list = filterAktif.slice();
  if (data.tanggalTua && list.indexOf("tanggal-tua") < 0) {
    list.push("tanggal-tua");
  }
  return list;
}

function cocokCari(w) {
  if (!kataCari) {
    return true;
  }
  var kata = kataCari.toLowerCase();
  var teks = [w.nama, w.menuAndalan, w.kategori];
  for (var i = 0; i < w.bayar.length; i++) {
    teks.push(namaBayar[w.bayar[i]]);
  }
  for (var m = 0; m < w.menu.length; m++) {
    teks.push(w.menu[m][0]);
  }
  for (var j = 0; j < teks.length; j++) {
    if (teks[j].toLowerCase().indexOf(kata) >= 0) {
      return true;
    }
  }
  return false;
}

function hasilWarung() {
  var dipakai = semuaFilterDipakai();
  var hasil = semuaWarung().filter(function (w) {
    if (!cocokCari(w)) {
      return false;
    }
    for (var i = 0; i < dipakai.length; i++) {
      if (!lolosFilter(w, dipakai[i])) {
        return false;
      }
    }
    return true;
  });
  hasil.sort(bandingkanWarung);
  return hasil;
}

function bandingkanWarung(a, b) {
  var selisih = 0;
  if (urutan === "dekat") {
    return Number(b.bukaSekarang) - Number(a.bukaSekarang) || a.jarakKos - b.jarakKos;
  }
  if (urutan === "murah") {
    selisih = a.harga - b.harga;
  } else if (urutan === "mahal") {
    selisih = b.harga - a.harga;
  } else if (urutan === "rating") {
    selisih = b.rating - a.rating;
  } else if (urutan === "rating-rendah") {
    selisih = a.rating - b.rating;
  }
  return selisih || a.jarakKos - b.jarakKos;
}

function tampilkanFilter() {
  var dipakai = semuaFilterDipakai();
  var html = '<button type="button" class="chip" onclick="bukaFilterLain()" aria-haspopup="dialog">' + ikon("filter", 18) + "Filter lainnya";
  var lainAktif = 0;
  for (var i = 0; i < dipakai.length; i++) {
    var f = cariFilter(dipakai[i]);
    if (f && !f.utama && !f.konteks) {
      lainAktif++;
    }
  }
  if (lainAktif > 0) {
    html += " (" + lainAktif + ")";
  }
  html += "</button>";
  for (var u = 0; u < daftarFilter.length; u++) {
    var item = daftarFilter[u];
    var aktif = dipakai.indexOf(item.id) >= 0;
    if (item.utama || item.id === "baru" || (item.konteks && aktif)) {
      html += '<button type="button" class="chip" aria-pressed="' + aktif + '" onclick="gantiFilter(\'' + item.id + '\')">' + (aktif ? ikon("check", 18) : "") + namaFilter(item.id) + "</button>";
    }
  }
  document.getElementById("daftarFilter").innerHTML = html;
}

function cariFilter(id) {
  for (var i = 0; i < daftarFilter.length; i++) {
    if (daftarFilter[i].id === id) {
      return daftarFilter[i];
    }
  }
  return null;
}

function gantiFilter(id) {
  var posisi = filterAktif.indexOf(id);
  if (id === "tanggal-tua" && data.tanggalTua) {
    data.tanggalTua = false;
    simpanData();
    if (posisi >= 0) {
      filterAktif.splice(posisi, 1);
    }
  } else if (posisi >= 0) {
    filterAktif.splice(posisi, 1);
  } else {
    filterAktif.push(id);
  }
  halaman = 1;
  tulisAlamat();
  tampilkanHalaman();
}

function resetFilter() {
  filterAktif = [];
  kataCari = "";
  halaman = 1;
  if (data.tanggalTua) {
    data.tanggalTua = false;
    simpanData();
  }
  document.getElementById("cari").value = "";
  perbaruiTombolHapus();
  tulisAlamat();
  tampilkanHalaman();
  document.getElementById("cari").focus();
}

function terapkanSorot() {
  if (!sorotId) {
    return;
  }
  var tautan = document.querySelector('#gridWarung a[href="detail.html?id=' + sorotId + '"]');
  if (!tautan) {
    return;
  }
  sorotId = null;
  var kartu = tautan.closest(".kartu-warung");
  var lama = document.querySelectorAll("#gridWarung .kartu-warung.sorot");
  for (var i = 0; i < lama.length; i++) {
    lama[i].classList.remove("sorot");
  }
  var halus = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  kartu.classList.add("sorot");
  kartu.scrollIntoView({ block: "center", behavior: halus });
  tautan.focus({ preventScroll: true });
  clearTimeout(timerSorot);
  timerSorot = setTimeout(function () {
    kartu.classList.remove("sorot");
  }, 3200);
}

function pilihAcak() {
  var semua = hasilWarung();
  var kandidat = semua.filter(function (w) {
    return w.bukaSekarang;
  });
  if (kandidat.length === 0) {
    tampilkanToast(semua.length === 0 ? "Belum ada warung yang cocok. Reset filter dulu" : "Belum ada warung buka yang cocok dengan filter ini");
    return;
  }
  if (kandidat.length > 1) {
    kandidat = kandidat.filter(function (w) {
      return w.id !== terakhirAcak;
    });
  }
  var pilihan = kandidat[Math.floor(Math.random() * kandidat.length)];
  terakhirAcak = pilihan.id;
  var indeks = 0;
  for (var i = 0; i < semua.length; i++) {
    if (semua[i].id === pilihan.id) {
      indeks = i;
    }
  }
  sorotId = pilihan.id;
  sorotBaru = true;
  var tujuan = Math.floor(indeks / PER_HALAMAN) + 1;
  if (tujuan !== halaman) {
    halaman = tujuan;
    tulisAlamat();
    tampilkanDaftar();
  } else {
    sorotBaru = false;
    terapkanSorot();
  }
  tampilkanToast("Coba makan di " + pilihan.nama + " hari ini");
}

function tampilkanDaftar() {
  if (!sorotBaru) {
    sorotId = null;
  }
  sorotBaru = false;
  var hasil = hasilWarung();
  var jumlahFilter = semuaFilterDipakai().length;
  var jumlahHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
  if (halaman > jumlahHalaman) {
    halaman = jumlahHalaman;
  }
  var info = '<p class="tebal" id="jumlahHasil" tabindex="-1">' + hasil.length + " tempat ditemukan" + (kataCari ? ' untuk "' + aman(kataCari) + '"' : "") + "</p>";
  if (jumlahFilter > 0 || kataCari) {
    info += '<button type="button" class="tombol-teks" onclick="resetFilter()">Reset filter</button>';
  }
  if (semuaFilterDipakai().indexOf("piring") >= 0) {
    info += '<button type="button" class="tombol-teks tombol-piring" aria-haspopup="dialog" onclick="bukaInfoPiring()">Apa itu Isi Piringku?</button>';
  }
  document.getElementById("infoHasil").innerHTML = info;
  var grid = document.getElementById("gridWarung");
  if (hasil.length === 0) {
    grid.className = "";
    grid.innerHTML = '<div class="kotak kosong"><span class="ikon-kosong" aria-hidden="true">' + ikon("search", 36) + '</span><p class="tebal">Tidak ada warung yang cocok</p><p class="redup">Coba kurangi filter atau ganti kata pencarian.</p><div class="baris"><button type="button" class="tombol utama" onclick="resetFilter()">Reset semua filter</button><a class="tombol" href="saran.html">Sarankan warung baru</a></div></div>';
    document.getElementById("halamanWarung").innerHTML = "";
    return;
  }
  grid.className = "grid-kartu";
  var mulai = (halaman - 1) * PER_HALAMAN;
  var html = "";
  for (var i = mulai; i < hasil.length && i < mulai + PER_HALAMAN; i++) {
    html += kartuWarung(hasil[i]);
  }
  var tanda = JSON.stringify([semuaFilterDipakai(), kataCari, urutan, halaman, data.kosId]);
  var baru = tanda !== tandaTerakhir;
  tandaTerakhir = tanda;
  clearTimeout(timerMuat);
  if (baru) {
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = kerangkaKartu(Math.min(hasil.length - mulai, PER_HALAMAN));
    timerMuat = setTimeout(function () {
      grid.innerHTML = html;
      grid.removeAttribute("aria-busy");
      animasiMasuk(grid);
      terapkanSorot();
    }, JEDA_MUAT);
  } else {
    grid.removeAttribute("aria-busy");
    grid.innerHTML = html;
    terapkanSorot();
  }
  tampilkanNomorHalaman(jumlahHalaman, hasil.length);
}

function tampilkanNomorHalaman(jumlahHalaman, jumlahHasil) {
  var nav = document.getElementById("halamanWarung");
  if (jumlahHalaman <= 1) {
    nav.innerHTML = "";
    return;
  }
  var mulai = (halaman - 1) * PER_HALAMAN + 1;
  var akhir = Math.min(jumlahHasil, halaman * PER_HALAMAN);
  var html = '<p class="kecil-teks">Menampilkan ' + mulai + "–" + akhir + " dari " + jumlahHasil + "</p><ul>";
  html += '<li><button type="button" class="nomor-halaman" aria-label="Halaman sebelumnya"' + (halaman === 1 ? ' aria-disabled="true"' : "") + ' onclick="pindahHalaman(' + (halaman - 1) + ')">' + ikon("chevL") + "</button></li>";
  for (var n = 1; n <= jumlahHalaman; n++) {
    html += '<li><button type="button" class="nomor-halaman" aria-label="Halaman ' + n + '"' + (n === halaman ? ' aria-current="page"' : "") + ' onclick="pindahHalaman(' + n + ')">' + n + "</button></li>";
  }
  html += '<li><button type="button" class="nomor-halaman" aria-label="Halaman berikutnya"' + (halaman === jumlahHalaman ? ' aria-disabled="true"' : "") + ' onclick="pindahHalaman(' + (halaman + 1) + ')">' + ikon("chevR") + "</button></li>";
  html += "</ul>";
  nav.innerHTML = html;
}

function pindahHalaman(n) {
  var jumlahHalaman = Math.max(1, Math.ceil(hasilWarung().length / PER_HALAMAN));
  if (n < 1 || n > jumlahHalaman || n === halaman) {
    return;
  }
  halaman = n;
  tulisAlamat();
  tampilkanDaftar();
  var judul = document.getElementById("jumlahHasil");
  judul.scrollIntoView({ behavior: "smooth", block: "start" });
  judul.focus({ preventScroll: true });
}

function tampilkanCariCepat() {
  var cepat = [["pempek", "Pempek"], ["pindang", "Pindang"], ["bubur", "Bubur"], ["qris", "Bisa QRIS"]];
  var html = "";
  for (var i = 0; i < cepat.length; i++) {
    var aktif = kataCari.toLowerCase() === cepat[i][0];
    html += '<button type="button" class="chip" aria-pressed="' + aktif + '" onclick="cariCepat(\'' + cepat[i][0] + '\')">' + cepat[i][1] + "</button>";
  }
  document.getElementById("cariCepat").innerHTML = html;
}

function cariCepat(kata) {
  kataCari = kataCari.toLowerCase() === kata ? "" : kata;
  document.getElementById("cari").value = kataCari;
  perbaruiTombolHapus();
  halaman = 1;
  tulisAlamat();
  tampilkanHalaman();
}

function tampilkanUrut() {
  var teks = "Terdekat";
  var html = "";
  for (var i = 0; i < pilihanUrut.length; i++) {
    var dipilih = pilihanUrut[i].id === urutan;
    if (dipilih) {
      teks = pilihanUrut[i].nama;
    }
    html += '<li role="option" id="urut-' + pilihanUrut[i].id + '" aria-selected="' + dipilih + '" onclick="pilihUrut(\'' + pilihanUrut[i].id + '\')">' + (dipilih ? ikon("check", 18) : '<span style="width:18px"></span>') + pilihanUrut[i].nama + "</li>";
  }
  document.getElementById("teksUrut").textContent = teks;
  document.getElementById("daftarUrut").innerHTML = html;
}

var urutSorot = 0;

function bukaUrut() {
  var daftar = document.getElementById("daftarUrut");
  var tombol = document.getElementById("tombolUrut");
  if (!daftar.hidden) {
    tutupUrut(true);
    return;
  }
  daftar.hidden = false;
  tombol.setAttribute("aria-expanded", "true");
  for (var i = 0; i < pilihanUrut.length; i++) {
    if (pilihanUrut[i].id === urutan) {
      urutSorot = i;
    }
  }
  sorotUrut(urutSorot);
  daftar.focus();
}

function sorotUrut(nomor) {
  urutSorot = nomor;
  var daftar = document.getElementById("daftarUrut");
  var item = daftar.querySelectorAll("li");
  for (var i = 0; i < item.length; i++) {
    item[i].classList.toggle("disorot", i === nomor);
  }
  daftar.setAttribute("aria-activedescendant", "urut-" + pilihanUrut[nomor].id);
}

function tutupUrut(kembalikanFokus) {
  document.getElementById("daftarUrut").hidden = true;
  document.getElementById("tombolUrut").setAttribute("aria-expanded", "false");
  if (kembalikanFokus) {
    document.getElementById("tombolUrut").focus();
  }
}

function pilihUrut(id) {
  urutan = id;
  halaman = 1;
  tutupUrut(true);
  tulisAlamat();
  tampilkanUrut();
  tampilkanDaftar();
}

function tombolUrutKey(event) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    bukaUrut();
  }
}

function daftarUrutKey(event) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    sorotUrut((urutSorot + 1) % pilihanUrut.length);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    sorotUrut((urutSorot - 1 + pilihanUrut.length) % pilihanUrut.length);
  } else if (event.key === "Home") {
    event.preventDefault();
    sorotUrut(0);
  } else if (event.key === "End") {
    event.preventDefault();
    sorotUrut(pilihanUrut.length - 1);
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    pilihUrut(pilihanUrut[urutSorot].id);
  } else if (event.key === "Escape" || event.key === "Tab") {
    tutupUrut(event.key === "Escape");
  }
}

document.addEventListener("click", function (event) {
  if (!event.target.closest(".urut-wadah")) {
    tutupUrut(false);
  }
});

function bukaFilterLain() {
  var dipakai = semuaFilterDipakai();
  var html = "";
  for (var i = 0; i < daftarFilter.length; i++) {
    var f = daftarFilter[i];
    if (f.utama) {
      continue;
    }
    html += '<label class="pilihan-kotak"><input type="checkbox" value="' + f.id + '"' + (dipakai.indexOf(f.id) >= 0 ? " checked" : "") + '><span>' + namaFilter(f.id) + "</span></label>";
  }
  document.getElementById("isiFilterLain").innerHTML = html;
  document.getElementById("dialogFilter").showModal();
}

function terapkanFilterLain() {
  var kotak = document.querySelectorAll("#isiFilterLain input");
  for (var i = 0; i < kotak.length; i++) {
    var id = kotak[i].value;
    var posisi = filterAktif.indexOf(id);
    if (kotak[i].checked && posisi < 0) {
      filterAktif.push(id);
    }
    if (!kotak[i].checked && posisi >= 0) {
      filterAktif.splice(posisi, 1);
    }
    if (id === "tanggal-tua" && !kotak[i].checked && data.tanggalTua) {
      data.tanggalTua = false;
      simpanData();
    }
  }
  document.getElementById("dialogFilter").close();
  halaman = 1;
  tulisAlamat();
  tampilkanHalaman();
}

function hapusFilterLain() {
  var kotak = document.querySelectorAll("#isiFilterLain input");
  for (var i = 0; i < kotak.length; i++) {
    kotak[i].checked = false;
  }
}

function tampilkanHalaman() {
  document.getElementById("tombolAcak").innerHTML = ikon("shuffle", 18) + "Acak warung";
  tampilkanFilter();
  tampilkanCariCepat();
  tampilkanUrut();
  tampilkanDaftar();
}

function jalankanCari(kata) {
  kataCari = kata;
  document.getElementById("cari").value = kata;
  perbaruiTombolHapus();
  tutupSaranCari();
  halaman = 1;
  tulisAlamat();
  tampilkanHalaman();
}

function setelahHapusCari() {
  if (kataCari) {
    kataCari = "";
    halaman = 1;
    tulisAlamat();
    tampilkanHalaman();
  }
}

bacaAlamat();
mulaiHalaman("warung");
document.getElementById("cari").value = kataCari;
perbaruiTombolHapus();
