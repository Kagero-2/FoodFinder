var filterAktif = [];
var daerahAktif = [];
var hargaMaks = null;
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
  var adaParam = param.has("f") || param.has("q") || param.has("kat") || param.has("daerah") || param.has("harga");
  filterAktif = param.get("f") ? param.get("f").split(",") : [];
  var posMurah = filterAktif.indexOf("murah");
  if (posMurah >= 0) {
    filterAktif.splice(posMurah, 1);
    hargaMaks = data.budget;
  }
  filterAktif = filterAktif.filter(function (id) { return cariFilter(id); });
  if (param.get("daerah")) {
    daerahAktif = param.get("daerah").split(",").filter(function (d) { return cariDaerah(d); });
  }
  var harga = Number(param.get("harga"));
  if (harga >= HARGA_BAWAH && harga <= HARGA_ATAS) {
    hargaMaks = Math.round(harga);
  }
  if (!adaParam) {
    hargaMaks = data.budget;
  }
  kataCari = param.get("q") || "";
  if (param.get("kat") && !kataCari) {
    kataCari = param.get("kat").split(",")[0];
  }
  if (pilihanUrut.some(function (p) { return p.id === param.get("urut"); })) {
    urutan = param.get("urut");
  }
  if (Number(param.get("hal")) >= 1) {
    halaman = Math.floor(Number(param.get("hal")));
  }
}

function tulisAlamat() {
  var param = new URLSearchParams();
  if (daerahAktif.length > 0) {
    param.set("daerah", daerahAktif.join(","));
  }
  if (hargaMaks) {
    param.set("harga", hargaMaks);
  }
  param.set("f", filterAktif.join(","));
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

function cariFilter(id) {
  for (var i = 0; i < daftarFilter.length; i++) {
    if (daftarFilter[i].id === id) {
      return daftarFilter[i];
    }
  }
  return null;
}

function namaFilter(id) {
  var f = cariFilter(id);
  return f ? f.nama : id;
}

function namaHarga(nilai) {
  return "≤ Rp" + (nilai / 1000).toLocaleString("id-ID") + "rb";
}

function lolosFilter(w, id) {
  var jam = new Date().getHours() + new Date().getMinutes() / 60;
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
  if (id === "debit") {
    return w.bayar.indexOf("debit") >= 0;
  }
  if (id === "online") {
    return w.pesan.indexOf("gofood") >= 0 || w.pesan.indexOf("grabfood") >= 0 || w.pesan.indexOf("shopeefood") >= 0;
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
  if (w.daerah && cariDaerah(w.daerah)) {
    teks.push(cariDaerah(w.daerah).nama);
  }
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

function saring(semua, keadaan) {
  return semua.filter(function (w) {
    if (!cocokCari(w)) {
      return false;
    }
    if (keadaan.daerah.length > 0 && keadaan.daerah.indexOf(w.daerah) < 0) {
      return false;
    }
    if (keadaan.harga && w.harga > keadaan.harga) {
      return false;
    }
    for (var i = 0; i < keadaan.filter.length; i++) {
      if (!lolosFilter(w, keadaan.filter[i])) {
        return false;
      }
    }
    return true;
  });
}

function keadaanSekarang() {
  return { daerah: daerahAktif.slice(), harga: hargaMaks, filter: semuaFilterDipakai() };
}

function hasilWarung() {
  var hasil = saring(semuaWarung(), keadaanSekarang());
  hasil.sort(bandingkanWarung);
  return hasil;
}

function bandingkanWarung(a, b) {
  var kelompok = Number(b.bukaSekarang) - Number(a.bukaSekarang);
  if (kelompok) {
    return kelompok;
  }
  var selisih = 0;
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

function jumlahFilterAktif() {
  return daerahAktif.length + (hargaMaks ? 1 : 0) + semuaFilterDipakai().filter(function (id) { return id !== "tanggal-tua"; }).length + (data.tanggalTua || filterAktif.indexOf("tanggal-tua") >= 0 ? 1 : 0);
}

function chipFilter(aksi, aktif, label, jumlah, ekstra) {
  var kosong = jumlah === 0 && !aktif;
  return '<button type="button" class="chip chip-filter' + (kosong ? " habis" : "") + '" aria-pressed="' + aktif + '" onclick="' + aksi + '">' + (aktif ? ikon("check", 16) : "") + "<span>" + label + "</span>" + (ekstra || "") + (jumlah === null ? "" : '<span class="jumlah-chip" aria-label="' + jumlah + ' warung">' + jumlah + "</span>") + "</button>";
}

function bagianDaerah(semua) {
  var html = "";
  for (var i = 0; i < daftarDaerah.length; i++) {
    var d = daftarDaerah[i];
    var aktif = daerahAktif.indexOf(d.id) >= 0;
    var uji = keadaanSekarang();
    uji.daerah = [d.id];
    html += chipFilter("gantiDaerah('" + d.id + "')", aktif, aman(d.nama), saring(semua, uji).length);
  }
  return html;
}

var HARGA_BAWAH = 1000;
var HARGA_ATAS = 100000;
var LANGKAH_HARGA = (function () {
  var list = [];
  for (var h = 5000; h <= 30000; h += 1000) {
    list.push(h);
  }
  for (var j = 35000; j <= HARGA_ATAS; j += 5000) {
    list.push(j);
  }
  list.push(null);
  return list;
})();
var POSISI_TERAKHIR = LANGKAH_HARGA.length - 1;
var timerSlider = null;

function posisiHarga(harga) {
  if (!harga) {
    return POSISI_TERAKHIR;
  }
  for (var i = 0; i < POSISI_TERAKHIR; i++) {
    if (LANGKAH_HARGA[i] >= harga) {
      return i;
    }
  }
  return POSISI_TERAKHIR - 1;
}

function persenPosisi(pos) {
  return pos / POSISI_TERAKHIR * 100;
}

function teksHargaSlider(harga) {
  return harga ? "Maks " + rupiah(harga) : "Semua harga";
}

function jumlahDenganHarga(harga) {
  var uji = keadaanSekarang();
  uji.harga = harga || null;
  return saring(semuaWarung(), uji).length;
}

function bagianHarga() {
  var pos = posisiHarga(hargaMaks);
  var persenBudget = persenPosisi(posisiHarga(data.budget));
  var html = '<div class="slider-harga" style="--isi:' + persenPosisi(pos) + '%;--budget:' + persenBudget + '">';
  html += '<div class="slider-kepala"><output class="nilai-slider" aria-hidden="true">' + teksHargaSlider(hargaMaks) + '</output><span class="jumlah-slider">' + jumlahDenganHarga(hargaMaks) + " warung</span></div>";
  html += '<div class="jalur-slider"><input type="range" class="input-harga" min="0" max="' + POSISI_TERAKHIR + '" step="1" value="' + pos + '" aria-label="Harga maksimal per porsi" aria-valuetext="' + teksHargaSlider(hargaMaks) + '" oninput="geserHarga(this)" onchange="lepasHarga(this)">';
  html += '<span class="tanda-budget-slider" aria-hidden="true" title="Budget harianmu"></span></div>';
  var skala = [[5000, "5rb"], [15000, "15rb"], [30000, "30rb"], [null, "100rb+"]];
  html += '<div class="skala-slider" aria-hidden="true">';
  for (var k = 0; k < skala.length; k++) {
    html += '<span style="--x:' + persenPosisi(posisiHarga(skala[k][0])) + '">' + skala[k][1] + "</span>";
  }
  html += "</div>";
  html += '<div class="baris aksi-slider"><label class="ketik-harga"><span>Atau ketik</span><span class="kolom-rp">Rp<input type="text" inputmode="numeric" autocomplete="off" class="input-ketik-harga" placeholder="mis. 17500" value="' + (hargaMaks ? hargaMaks.toLocaleString("id-ID") : "") + '" aria-label="Ketik harga maksimal dalam rupiah" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ketikHarga(this)}" onblur="ketikHarga(this)"></span></label>';
  if (hargaMaks !== data.budget) {
    html += '<button type="button" class="tombol-teks" onclick="gantiHarga(' + data.budget + ')">Pakai budgetku (' + ribu(data.budget) + ")</button>";
  } else {
    html += '<span class="tanda-budget">sesuai budgetmu</span>';
  }
  if (hargaMaks) {
    html += '<button type="button" class="tombol-teks abu" onclick="gantiHarga(0)">Semua harga</button>';
  }
  html += '</div><p class="pesan-ketik kecil-teks" role="status"></p></div>';
  return html;
}

function ketikHarga(input) {
  var mentah = input.value.trim();
  var nilai = ambilAngka(mentah);
  var pesan = input.closest(".slider-harga").querySelector(".pesan-ketik");
  if (mentah === "") {
    if (hargaMaks !== null) {
      gantiHarga(0);
    }
    return;
  }
  if (!Number.isFinite(nilai) || nilai < HARGA_BAWAH || nilai > HARGA_ATAS) {
    pesan.textContent = "Isi antara Rp1.000 dan Rp100.000, atau kosongkan untuk semua harga.";
    input.setAttribute("aria-invalid", "true");
    return;
  }
  if (nilai === hargaMaks) {
    input.value = nilai.toLocaleString("id-ID");
    return;
  }
  hargaMaks = nilai;
  setelahGantiFilter();
}

var timerKunciTinggi = null;

function kunciTinggiHasil() {
  var kolom = document.querySelector(".kolom-hasil");
  if (kolom && !kolom.style.minHeight) {
    kolom.style.minHeight = kolom.offsetHeight + "px";
  }
  clearTimeout(timerKunciTinggi);
}

function lepasTinggiHasil() {
  clearTimeout(timerKunciTinggi);
  timerKunciTinggi = setTimeout(function () {
    var kolom = document.querySelector(".kolom-hasil");
    if (kolom) {
      kolom.style.minHeight = "";
    }
  }, JEDA_MUAT + 400);
}

function geserHarga(input) {
  kunciTinggiHasil();
  var harga = LANGKAH_HARGA[Number(input.value)];
  hargaMaks = harga || null;
  var teks = teksHargaSlider(hargaMaks);
  var jumlah = jumlahDenganHarga(hargaMaks) + " warung";
  var persen = persenPosisi(Number(input.value)) + "%";
  var semua = document.querySelectorAll(".slider-harga");
  for (var i = 0; i < semua.length; i++) {
    semua[i].style.setProperty("--isi", persen);
    semua[i].querySelector(".nilai-slider").textContent = teks;
    semua[i].querySelector(".jumlah-slider").textContent = jumlah;
    semua[i].querySelector(".input-ketik-harga").value = hargaMaks ? hargaMaks.toLocaleString("id-ID") : "";
    var lain = semua[i].querySelector(".input-harga");
    lain.setAttribute("aria-valuetext", teks);
    if (lain !== input) {
      lain.value = input.value;
    }
  }
  clearTimeout(timerSlider);
  timerSlider = setTimeout(function () {
    halaman = 1;
    tulisAlamat();
    document.getElementById("ringkasanFilter").innerHTML = ringkasanAktif();
    tampilkanDaftar();
    perbaruiTombolDialog();
  }, 120);
}

function lepasHarga(input) {
  clearTimeout(timerSlider);
  var wadah = input.closest("#panelFilter") ? "#panelFilter" : input.closest("#isiDialogFilter") ? "#isiDialogFilter" : "#filterCepat";
  var fokus = document.activeElement === input;
  geserHarga(input);
  clearTimeout(timerSlider);
  setelahGantiFilter();
  lepasTinggiHasil();
  if (fokus) {
    var baru = document.querySelector(wadah + " .input-harga");
    if (baru) {
      baru.focus({ preventScroll: true });
    }
  }
}

function bagianToggle(semua, grup) {
  var dipakai = semuaFilterDipakai();
  var html = "";
  for (var i = 0; i < daftarFilter.length; i++) {
    var f = daftarFilter[i];
    if (f.grup !== grup) {
      continue;
    }
    var aktif = dipakai.indexOf(f.id) >= 0;
    if (f.konteks && !aktif) {
      continue;
    }
    var uji = keadaanSekarang();
    if (!aktif) {
      uji.filter.push(f.id);
    }
    html += chipFilter("gantiFilter('" + f.id + "')", aktif, aman(f.nama), saring(semua, uji).length);
  }
  return html;
}

function sesiFilter(id, judul, isi, keterangan, terbuka) {
  return '<details class="sesi-filter" data-sesi="' + id + '"' + (terbuka ? " open" : "") + '><summary><span class="judul-sesi">' + judul + "</span>" + ikon("chevD", 18) + "</summary>" + (keterangan ? '<p class="kecil-teks redup">' + keterangan + "</p>" : "") + '<div class="baris-chip" role="group" aria-label="' + judul + '">' + isi + "</div></details>";
}

var sesiBuka = {};

function isiPanelFilter(tanpaHarga) {
  var semua = semuaWarung();
  var html = "";
  var buka = function (id) {
    return tanpaHarga ? true : !!sesiBuka[id];
  };
  var catatanHarga = "Geser sesuai budget. Dihitung dari menu termurah per porsi.";
  if (data.tanggalTua || filterAktif.indexOf("tanggal-tua") >= 0) {
    catatanHarga = 'Mode Tanggal Tua aktif (maks Rp13rb). <button type="button" class="tombol-teks" onclick="gantiFilter(\'tanggal-tua\')">Matikan</button>';
  }
  html += sesiFilter("daerah", "Masakan daerah", bagianDaerah(semua), "Boleh pilih lebih dari satu. Cari hidangan tertentu (mis. pempek) lewat kotak cari.", buka("daerah"));
  if (!tanpaHarga) {
    html += sesiFilter("harga", "Harga per porsi", bagianHarga(), catatanHarga, buka("harga"));
  }
  for (var g = 0; g < grupFilter.length; g++) {
    html += sesiFilter(grupFilter[g].id, grupFilter[g].nama, bagianToggle(semua, grupFilter[g].id), "", buka(grupFilter[g].id));
  }
  return html;
}

function ringkasanAktif() {
  var item = [];
  for (var i = 0; i < daerahAktif.length; i++) {
    item.push(["gantiDaerah('" + daerahAktif[i] + "')", "Masakan " + aman(cariDaerah(daerahAktif[i]).nama)]);
  }
  if (hargaMaks) {
    item.push(["gantiHarga(0)", namaHarga(hargaMaks)]);
  }
  var dipakai = semuaFilterDipakai();
  for (var f = 0; f < dipakai.length; f++) {
    item.push(["gantiFilter('" + dipakai[f] + "')", aman(namaFilter(dipakai[f]))]);
  }
  if (kataCari) {
    item.push(["hapusKataCari()", "“" + aman(kataCari) + "”"]);
  }
  if (item.length === 0) {
    return "";
  }
  var html = '<span class="kecil-teks redup">Filter aktif:</span>';
  for (var j = 0; j < item.length; j++) {
    html += '<button type="button" class="chip-aktif" onclick="' + item[j][0] + '" aria-label="Hapus filter ' + item[j][1].replace(/"/g, "") + '">' + item[j][1] + ikon("x", 14) + "</button>";
  }
  html += '<button type="button" class="tombol-teks" onclick="resetFilter()">Hapus semua</button>';
  return html;
}

function tampilkanFilter() {
  var lama = document.querySelectorAll("#panelFilter .sesi-filter");
  for (var i = 0; i < lama.length; i++) {
    sesiBuka[lama[i].getAttribute("data-sesi")] = lama[i].open;
  }
  var panel = isiPanelFilter(false);
  document.getElementById("panelFilter").innerHTML = '<div class="kepala-panel"><h2 class="judul-panel">' + ikon("filter", 20) + "Filter</h2>" + (jumlahFilterAktif() > 0 ? '<button type="button" class="tombol-teks" onclick="resetFilter()">Reset</button>' : "") + "</div>" + panel;
  var dialog = document.getElementById("dialogFilter");
  if (dialog.open) {
    gambarUlangDialog(isiPanelFilter(true));
  }
  var jumlah = jumlahFilterAktif();
  document.getElementById("filterCepat").innerHTML =
    '<div class="baris-filter-utama"><button type="button" class="tombol-filter-utama" onclick="bukaFilterLain()" aria-haspopup="dialog"' + (jumlah > 0 ? ' aria-label="Filter, ' + jumlah + ' aktif"' : "") + ">" + ikon("filter", 20) + "<span>Filter</span>" + (jumlah > 0 ? '<span class="lencana-filter" aria-hidden="true">' + jumlah + "</span>" : "") + "</button>" +
    '<span class="ringkas-jenis">' + ikon("utensils", 16) + "<span>" + teksJenisDipilih() + "</span></span></div>" +
    '<div class="slider-cepat">' + bagianHarga() + "</div>";
  document.getElementById("ringkasanFilter").innerHTML = ringkasanAktif();
}

function teksJenisDipilih() {
  if (daerahAktif.length === 0) {
    return "Semua masakan daerah";
  }
  var nama = daerahAktif.map(function (d) { return cariDaerah(d).nama; });
  if (nama.length <= 2) {
    return "Masakan " + aman(nama.join(", "));
  }
  return "Masakan " + aman(nama.slice(0, 2).join(", ")) + " +" + (nama.length - 2) + " lagi";
}

function gambarUlangDialog(panel) {
  var isi = document.getElementById("isiDialogFilter");
  var gulir = isi.scrollTop;
  var aktif = document.activeElement;
  var kunciFokus = aktif && isi.contains(aktif) ? (aktif.getAttribute("onclick") || (aktif.classList.contains("input-harga") ? "input-harga" : null)) : null;
  isi.innerHTML = panel;
  isi.scrollTop = gulir;
  if (kunciFokus) {
    var tujuan = kunciFokus === "input-harga" ? isi.querySelector(".input-harga") : isi.querySelector('[onclick="' + kunciFokus.replace(/"/g, '\\"') + '"]');
    if (tujuan) {
      tujuan.focus({ preventScroll: true });
    }
  }
}

function setelahGantiFilter() {
  halaman = 1;
  tulisAlamat();
  tampilkanFilter();
  tampilkanDaftar();
  perbaruiTombolDialog();
}

function gantiDaerah(k) {
  var pos = daerahAktif.indexOf(k);
  if (pos >= 0) {
    daerahAktif.splice(pos, 1);
  } else {
    daerahAktif.push(k);
  }
  setelahGantiFilter();
}

function gantiHarga(nilai) {
  hargaMaks = nilai && hargaMaks !== nilai ? nilai : null;
  setelahGantiFilter();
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
  setelahGantiFilter();
}

function hapusKataCari() {
  kataCari = "";
  document.getElementById("cari").value = "";
  perbaruiTombolHapus();
  setelahGantiFilter();
}

function resetFilter() {
  filterAktif = [];
  daerahAktif = [];
  hargaMaks = null;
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
  perbaruiTombolDialog();
}

function bukaFilterLain() {
  document.getElementById("isiDialogFilter").innerHTML = isiPanelFilter(true);
  perbaruiTombolDialog();
  document.getElementById("dialogFilter").showModal();
}

function perbaruiTombolDialog() {
  var tombol = document.getElementById("tombolLihatHasil");
  if (tombol) {
    tombol.textContent = "Lihat " + hasilWarung().length + " warung";
  }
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
  var namaNama = semua.map(function (w) { return w.nama; });
  var tombolAcak = document.getElementById("tombolAcak");
  tombolAcak.setAttribute("aria-disabled", "true");
  var lanjut = function () {
    tombolAcak.removeAttribute("aria-disabled");
    tampilkanHasilAcak(semua, pilihan);
  };
  if (typeof mesinAcak === "function") {
    mesinAcak(namaNama, pilihan.nama, lanjut);
  } else {
    lanjut();
  }
}

function tampilkanHasilAcak(semua, pilihan) {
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
    var jumlahHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
  if (halaman > jumlahHalaman) {
    halaman = jumlahHalaman;
  }
  var info = '<p class="tebal" id="jumlahHasil" tabindex="-1">' + hasil.length + " warung ditemukan" + (kataCari ? ' untuk "' + aman(kataCari) + '"' : "") + "</p>";
  if (semuaFilterDipakai().indexOf("piring") >= 0) {
    info += '<button type="button" class="tombol-teks tombol-piring" aria-haspopup="dialog" onclick="bukaInfoPiring()">Apa itu Isi Piringku?</button>';
  }
  document.getElementById("infoHasil").innerHTML = info;
  var grid = document.getElementById("gridWarung");
  if (hasil.length === 0) {
    grid.className = "";
    grid.innerHTML = '<div class="kotak kosong"><span class="ikon-kosong mangkuk-kosong" aria-hidden="true">' + ikon("bowl", 40) + '</span><p class="tebal">Mangkuknya masih kosong, belum ada warung yang cocok</p><p class="redup">Coba kurangi filter atau ganti kata pencarian.</p><div class="baris"><button type="button" class="tombol utama" onclick="resetFilter()">Reset semua filter</button><a class="tombol" href="saran.html">Sarankan warung baru</a></div></div>';
    document.getElementById("halamanWarung").innerHTML = "";
    return;
  }
  grid.className = "grid-kartu";
  var mulai = (halaman - 1) * PER_HALAMAN;
  var html = "";
  for (var i = mulai; i < hasil.length && i < mulai + PER_HALAMAN; i++) {
    html += kartuWarung(hasil[i]);
  }
  var tanda = JSON.stringify([semuaFilterDipakai(), daerahAktif, hargaMaks, kataCari, urutan, halaman, data.kosId]);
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

function tampilkanHalaman() {
  document.getElementById("tombolAcak").innerHTML = ikon("shuffle", 18) + "Acak warung";
  tampilkanFilter();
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

function pasangLetakPanel() {
  var panel = document.getElementById("panelFilter");
  if (!panel) {
    return;
  }
  function atur() {
    var tinggi = panel.offsetHeight;
    if (tinggi) {
      panel.style.setProperty("--atas-maks", Math.round(window.innerHeight - tinggi - 16) + "px");
    }
  }
  atur();
  window.addEventListener("resize", atur);
  if (window.ResizeObserver) {
    new ResizeObserver(atur).observe(panel);
  }
}

bacaAlamat();
mulaiHalaman("warung");
pasangLetakPanel();
document.getElementById("cari").value = kataCari;
perbaruiTombolHapus();
