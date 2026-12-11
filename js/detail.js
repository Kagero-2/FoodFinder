var idWarung = new URLSearchParams(location.search).get("id");
var warungIni = cariWarung(idWarung);
if (warungIni && !String(warungIni.nama || "").trim()) {
  warungIni = null;
}
var bintangDipilih = 0;
var KUNCI_DRAF = "foodfinder-draf-" + idWarung;

function ambilTagTercentang() {
  var tag = [];
  var kotak = document.querySelectorAll("#pilihTag input:checked");
  for (var i = 0; i < kotak.length; i++) {
    tag.push(kotak[i].value);
  }
  return tag;
}

function simpanDraf() {
  if (sudahMasuk()) {
    return;
  }
  var draf = {
    ulasan: document.getElementById("teksUlasan").value,
    bintang: bintangDipilih,
    tag: ambilTagTercentang(),
    catatan: document.getElementById("catatanPribadi").value
  };
  var kosong = draf.ulasan.trim() === "" && draf.bintang === 0 && draf.tag.length === 0 && draf.catatan.trim() === "";
  try {
    if (kosong) {
      sessionStorage.removeItem(KUNCI_DRAF);
    } else {
      sessionStorage.setItem(KUNCI_DRAF, JSON.stringify(draf));
    }
  } catch (e) {
  }
}

function hapusDraf() {
  try {
    sessionStorage.removeItem(KUNCI_DRAF);
  } catch (e) {
  }
}

function pulihDraf() {
  var draf = null;
  try {
    draf = JSON.parse(sessionStorage.getItem(KUNCI_DRAF));
  } catch (e) {
    draf = null;
  }
  if (!draf || typeof draf !== "object") {
    return;
  }
  var dipulihkan = false;
  var adaUlasan = false;
  if (typeof draf.ulasan === "string" && draf.ulasan !== "") {
    document.getElementById("teksUlasan").value = draf.ulasan.slice(0, 200);
    hitungUlasan();
    dipulihkan = true;
  }
  if (Number.isInteger(draf.bintang) && draf.bintang >= 1 && draf.bintang <= 5) {
    document.getElementById("bintang" + draf.bintang).checked = true;
    pilihBintang(draf.bintang);
    dipulihkan = true;
  }
  if (Array.isArray(draf.tag)) {
    var kotak = document.querySelectorAll("#pilihTag input");
    for (var i = 0; i < kotak.length; i++) {
      if (draf.tag.indexOf(kotak[i].value) >= 0) {
        kotak[i].checked = true;
        dipulihkan = true;
      }
    }
  }
  adaUlasan = dipulihkan;
  if (typeof draf.catatan === "string" && draf.catatan !== "" && !data.catatanPribadi[idWarung]) {
    document.getElementById("catatanPribadi").value = draf.catatan.slice(0, 200);
    hitungCatatan();
    dipulihkan = true;
  }
  if (dipulihkan) {
    tampilkanToast(sudahMasuk() ? "Tulisanmu sebelum masuk dipulihkan. Periksa lalu kirim." : "Tulisanmu yang belum terkirim dipulihkan.");
  }
  if (dipulihkan) {
    return adaUlasan ? "bagianUlasan" : "bagianCatatan";
  }
}

function tampilkanInfoTamu() {
  var ids = ["infoTamuCatatan", "infoTamuUlasan"];
  for (var i = 0; i < ids.length; i++) {
    var kotak = document.getElementById(ids[i]);
    if (sudahMasuk()) {
      kotak.hidden = true;
    } else {
      kotak.hidden = false;
      kotak.innerHTML = ikon("info", 18) + '<span>Kamu belum masuk. Tulis dulu tidak apa-apa, tulisanmu disimpan sementara di tab ini dan kembali setelah masuk. <a href="' + tautanMasuk("masuk") + '">Masuk sekarang</a></span>';
    }
  }
}

function ambilWarungIni() {
  var semua = semuaWarung();
  for (var i = 0; i < semua.length; i++) {
    if (semua[i].id === idWarung) {
      return semua[i];
    }
  }
  return null;
}

var layarSempit = window.matchMedia("(max-width: 767px)");
layarSempit.addEventListener("change", function () {
  if (warungIni) {
    tampilkanAtas();
  }
});

function tampilkanAtas() {
  var w = ambilWarungIni();
  var disimpan = data.tersimpan.indexOf(w.id) >= 0;
  var dibanding = data.bandingkan.indexOf(w.id) >= 0;
  var langsung = statusLangsung(w);
  document.getElementById("fotoDetail").innerHTML = '<div class="foto-besar">' + fotoWarung(w, "penuh besar") + "</div>";
  document.getElementById("namaWarung").textContent = w.nama;
  var metaHero = '<p class="meta">' + w.kategori + ' · <span class="bintang">' + ikon("star", 14) + "</span>" + w.rating.toFixed(1).replace(".", ",") + " · ±" + w.menit + " mnt jalan</p>";
  var meta = '<p class="jalan-kaki">' + ikon("pin", 16) + "<span>±" + w.jarakKos + " m ke arah " + namaArah(w.arah) + " dari " + aman(kosAktif().nama) + " (perkiraan ilustratif)</span></p>";
  meta += '<p class="kecil-teks baris" style="gap:6px;flex-wrap:nowrap;align-items:flex-start">' + ikon("pin", 16) + "<span>" + aman(w.alamat) + "</span></p>";
  document.getElementById("metaHero").innerHTML = metaHero;
  document.getElementById("metaDetail").innerHTML = meta;
  document.getElementById("atasDetail").classList.add("hero-detail");
  document.getElementById("isiDetail").classList.add("mode-hero");
  var html = '<div class="tag-list">';
  if (w.bukaSekarang) {
    html += '<span class="tag hijau">' + ikon("clock", 14) + teksBuka(w) + "</span>";
  } else {
    html += '<span class="tag">' + ikon("clock", 14) + teksBuka(w) + "</span>";
  }
  if (langsung) {
    html += '<span class="tag"><span class="titik ' + langsung.warna + '"></span>' + langsung.teks + " · " + langsung.ket + "</span>";
  }
  if (w.tag.indexOf("isiPiringku") >= 0) {
    html += '<button type="button" class="tag hijau tag-info" aria-haspopup="dialog" onclick="bukaInfoPiring()">' + ikon("leaf", 14) + "Isi Piringku" + ikon("info", 14) + "</button>";
  }
  var terakhir = catatanTerakhir(w.id);
  if (terakhir === null) {
    html += '<span class="tag">Belum pernah kamu coba</span>';
  } else {
    var hari = hariLalu(terakhir);
    html += '<span class="tag">Terakhir kamu makan: ' + (hari === 0 ? "hari ini" : hari === 1 ? "kemarin" : hari + " hari lalu") + "</span>";
  }
  html += "</div>";
  html += '<p class="harga">Mulai <strong>' + rupiah(w.harga) + "</strong>" + (w.harga > data.budget ? ' <span class="tag oranye">Lebih ' + rupiah(w.harga - data.budget) + " dari budget</span>" : ' <span class="tag hijau">Sesuai budget</span>') + "</p>";
  var tombolSimpan = '<button type="button" class="tombol tombol-simpan-detail" aria-pressed="' + disimpan + '" onclick="toggleSimpan(\'' + w.id + '\')">' + ikon("heart", 18) + '<span class="teks-tombol">' + (disimpan ? "Tersimpan" : "Simpan") + "</span></button>";
  var tombolBanding = '<button type="button" class="tombol" aria-pressed="' + dibanding + '" onclick="toggleBanding(\'' + w.id + '\')">' + ikon(dibanding ? "check" : "columns", 18) + (dibanding ? "Dibandingkan" : "Bandingkan") + "</button>";
  var tombolCari = '<a id="tombolMaps" class="tombol utama" href="' + tautanCariMaps(w) + '" target="_blank" rel="noopener" aria-describedby="catatanMaps">' + ikon("map", 18) + "Cari di Google Maps<span class=\"sr\"> (buka di tab baru)</span></a>";
  var tombolCatat = '<button type="button" class="tombol" onclick="bukaCatat(\'' + w.id + '\')">' + ikon("plus", 18) + "Catat makan di sini</button>";
  var tombolBagi = '<button type="button" class="tombol" onclick="bagikan()">' + ikon("share", 18) + "Bagikan</button>";
  var urutan = layarSempit.matches ? [tombolCari, tombolSimpan, tombolCatat, tombolBanding, tombolBagi] : [tombolSimpan, tombolBanding, tombolCari, tombolCatat, tombolBagi];
  html += '<div class="baris aksi-detail">' + urutan.join("") + "</div>";
  html += '<p id="catatanMaps" class="kotak-info">Tombol Maps mencari nama warung dan jalannya, bukan menuju titik terverifikasi. Hasilnya bisa berbeda atau tidak ditemukan. Kalau tempatnya sudah benar, pilih Rute lalu Jalan kaki. <a href="peta.html?pilih=' + w.id + '">Lihat posisinya di peta FoodFinder</a></p>';
  document.getElementById("aksiDetail").innerHTML = html;
}

function tampilkanMenu() {
  var html = "";
  for (var i = 0; i < warungIni.menu.length; i++) {
    html += '<li class="baris-menu"><span>' + aman(warungIni.menu[i][0]) + (i === 0 ? ' <span class="tag oranye">Andalan</span>' : "") + '</span><span class="tebal">' + rupiah(warungIni.menu[i][1]) + "</span></li>";
  }
  document.getElementById("daftarMenu").innerHTML = html;
}

function tampilkanInfo() {
  var w = warungIni;
  var html = '<div class="kotak-isi kolom"><p class="kecil-teks">Alamat dan patokan</p><p class="tebal">' + aman(w.alamat) + '</p><p class="kecil-teks">Data contoh prototipe, lokasi tepatnya belum diverifikasi.</p></div>';
  html += '<div class="grid-2 lipat">';
  html += '<div class="kotak-isi kolom"><p class="kecil-teks">Jam buka</p><p class="tebal">' + jamTeks(w.buka) + "–" + jamTeks(w.tutup) + "</p></div>";
  html += '<div class="kotak-isi kolom"><p class="kecil-teks">Jam ramai</p><p class="tebal">' + w.jamRamai.replace("-", "–") + "</p></div>";
  html += "</div>";
  html += '<div class="kolom"><h3>Pembayaran</h3><div class="tag-list">';
  for (var b = 0; b < w.bayar.length; b++) {
    html += '<span class="tag">' + namaBayar[w.bayar[b]] + "</span>";
  }
  html += '</div></div><div class="kolom"><h3>Fasilitas</h3><div class="tag-list">';
  for (var f = 0; f < w.fasilitas.length; f++) {
    html += '<span class="tag">' + namaFasilitas[w.fasilitas[f]] + "</span>";
  }
  html += '</div></div><div class="kolom"><h3>Cara pesan</h3><div class="tag-list">';
  for (var p = 0; p < w.pesan.length; p++) {
    html += '<span class="tag">' + namaPesan[w.pesan[p]] + "</span>";
  }
  html += '</div><p class="kecil-teks">Nomor WA tidak ditampilkan. Tanyakan langsung di warung.</p></div>';
  html += '<div class="kolom"><h3>Preferensi makan</h3><div class="tag-list">';
  for (var d = 0; d < w.diet.length; d++) {
    html += '<span class="tag hijau">' + namaDiet(w.diet[d]) + "</span>";
  }
  html += '</div><p class="kecil-teks">Untuk alergi, selalu tanyakan langsung ke penjual.</p></div>';
  html += '<a class="tombol" style="align-self:flex-start" href="about.html?lapor=' + w.id + '#masukan">' + ikon("flag", 18) + "Laporkan info berubah</a>";
  document.getElementById("isiInfo").innerHTML = html;
}

function tampilkanCatatan() {
  var isi = data.catatanPribadi[idWarung] || "";
  document.getElementById("catatanPribadi").value = isi;
  hitungCatatan();
}

function hitungCatatan() {
  var panjang = document.getElementById("catatanPribadi").value.length;
  document.getElementById("jumlahCatatan").textContent = panjang + "/200";
}

function simpanCatatanPribadi() {
  if (!sudahMasuk()) {
    simpanDraf();
    mintaMasuk("Catatan pribadi tentang warung ini disimpan ke akunmu. Tulisanmu aman dan akan kembali setelah masuk.");
    return;
  }
  var isi = document.getElementById("catatanPribadi").value.trim();
  if (isi) {
    data.catatanPribadi[idWarung] = isi;
  } else {
    delete data.catatanPribadi[idWarung];
  }
  simpanData();
  hapusDraf();
  tampilkanToast(isi ? "Catatan pribadi disimpan" : "Catatan pribadi dihapus");
}

function semuaUlasan() {
  var hasil = [];
  var punyaSaya = data.ulasanSaya[idWarung] || [];
  for (var i = punyaSaya.length - 1; i >= 0; i--) {
    hasil.push({ nama: data.profil.nama + " (kamu)", info: gabungInfo([data.profil.prodi, data.profil.angkatan]), bintang: punyaSaya[i].bintang, waktu: namaHari(hariLalu(punyaSaya[i].waktu)), teks: punyaSaya[i].teks, tag: punyaSaya[i].tag || [], milikSaya: true, kunci: punyaSaya[i].kunci });
  }
  for (var j = 0; j < warungIni.ulasan.length; j++) {
    var u = warungIni.ulasan[j];
    hasil.push({ nama: u[0], info: u[1], bintang: u[2], waktu: u[3], teks: u[4], tag: [] });
  }
  return hasil;
}

function tampilkanUlasan() {
  var list = semuaUlasan();
  var total = 0;
  for (var i = 0; i < list.length; i++) {
    total += list[i].bintang;
  }
  var rata = list.length ? total / list.length : 0;
  document.getElementById("ringkasanUlasan").textContent = list.length ? "★ " + rata.toFixed(1).replace(".", ",") + " dari " + list.length + " ulasan (termasuk contoh prototipe)" : "Belum ada ulasan. Rating warung ini adalah data contoh prototipe.";
  var html = "";
  for (var j = 0; j < list.length; j++) {
    var u = list[j];
    html += '<li class="kotak" style="gap:6px"><div class="baris-antara"><div class="kolom" style="gap:0"><p class="tebal">' + aman(u.nama) + '</p><p class="kecil-teks">' + aman(u.info) + " · " + aman(u.waktu) + '</p></div><p class="bintang" aria-label="' + u.bintang + ' dari 5 bintang">' + "★".repeat(u.bintang) + '<span style="color:var(--line-2)">' + "★".repeat(5 - u.bintang) + "</span></p></div>";
    if (u.teks) {
      html += "<p>" + aman(u.teks) + "</p>";
    }
    if (u.tag.length) {
      html += '<div class="tag-list">';
      for (var t = 0; t < u.tag.length; t++) {
        html += '<span class="tag">' + aman(u.tag[t]) + "</span>";
      }
      html += "</div>";
    }
    if (u.milikSaya) {
      html += '<button type="button" class="tombol-teks" style="align-self:flex-start" onclick="hapusUlasan(\'' + u.kunci + '\')">Hapus ulasanku</button>';
    }
    html += "</li>";
  }
  document.getElementById("daftarUlasan").innerHTML = html;
}

function buatFormUlasan() {
  var html = "";
  for (var i = 1; i <= 5; i++) {
    html += '<input type="radio" name="bintang" id="bintang' + i + '" value="' + i + '" onchange="pilihBintang(' + i + ')"><label for="bintang' + i + '" id="labelBintang' + i + '">' + ikon("star", 28) + '<span class="sr">' + i + " bintang, " + kataBintang[i] + "</span></label>";
  }
  document.getElementById("pilihBintang").innerHTML = html;
  var tag = "";
  for (var t = 0; t < tagUlasan.length; t++) {
    tag += '<label class="chip"><input type="checkbox" value="' + tagUlasan[t] + '" onchange="simpanDraf()" style="width:18px;height:18px;accent-color:var(--accent)">' + tagUlasan[t] + "</label>";
  }
  document.getElementById("pilihTag").innerHTML = tag;
}

function pilihBintang(n) {
  var sebelumnya = bintangDipilih || 0;
  bintangDipilih = n;
  for (var i = 1; i <= 5; i++) {
    var label = document.getElementById("labelBintang" + i);
    var baru = i <= n && i > sebelumnya;
    label.style.setProperty("--tunda", baru ? (i - sebelumnya - 1) * 70 + "ms" : "0ms");
    label.className = i <= n ? (baru ? "nyala baru" : "nyala") : "";
  }
  document.getElementById("kataBintang").textContent = kataBintang[n];
  document.getElementById("errorBintang").hidden = true;
  simpanDraf();
}

function hitungUlasan() {
  document.getElementById("jumlahUlasan").textContent = document.getElementById("teksUlasan").value.length + "/200";
  document.getElementById("errorUlasan").hidden = true;
}

function kirimUlasan() {
  if (!sudahMasuk()) {
    simpanDraf();
    mintaMasuk("Ulasan dikirim atas nama akunmu supaya bisa dipercaya mahasiswa lain. Tulisanmu aman dan akan kembali setelah masuk.");
    return;
  }
  var teks = document.getElementById("teksUlasan").value.trim();
  var tag = [];
  var kotak = document.querySelectorAll("#pilihTag input:checked");
  for (var i = 0; i < kotak.length; i++) {
    tag.push(kotak[i].value);
  }
  if (bintangDipilih === 0) {
    document.getElementById("errorBintang").hidden = false;
    document.getElementById("bintang1").focus();
    return;
  }
  if (!teks && tag.length === 0) {
    var error = document.getElementById("errorUlasan");
    error.hidden = false;
    var area = document.getElementById("teksUlasan");
    area.setAttribute("aria-invalid", "true");
    area.setAttribute("aria-describedby", "jumlahUlasan errorUlasan");
    area.focus();
    return;
  }
  if (!data.ulasanSaya[idWarung]) {
    data.ulasanSaya[idWarung] = [];
  }
  data.ulasanSaya[idWarung].push({ kunci: buatKunci("u"), bintang: bintangDipilih, teks: teks, tag: tag, waktu: Date.now() });
  simpanData();
  hapusDraf();
  document.getElementById("teksUlasan").value = "";
  document.getElementById("teksUlasan").removeAttribute("aria-invalid");
  for (var k = 0; k < kotak.length; k++) {
    kotak[k].checked = false;
  }
  var radio = document.querySelectorAll('input[name="bintang"]');
  for (var r = 0; r < radio.length; r++) {
    radio[r].checked = false;
  }
  pilihBintang(0);
  document.getElementById("kataBintang").textContent = "";
  hitungUlasan();
  tampilkanUlasan();
  tampilkanToast("Terima kasih, ulasanmu tampil di atas");
}

function hapusUlasan(kunci) {
  var list = data.ulasanSaya[idWarung] || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].kunci === kunci) {
      var dihapus = list.splice(i, 1)[0];
      var posisi = i;
      simpanData();
      tampilkanUlasan();
      tampilkanToast("Ulasan dihapus", function () {
        data.ulasanSaya[idWarung].splice(posisi, 0, dihapus);
        simpanData();
        tampilkanUlasan();
      });
      return;
    }
  }
}

function bagikan() {
  var teks = warungIni.nama + " · " + warungIni.menuAndalan + " mulai " + rupiah(warungIni.harga) + " (FoodFinder)";
  if (navigator.share) {
    navigator.share({ title: warungIni.nama, text: teks }).catch(function () {});
    return;
  }
  salinTeks(teks, "Info warung disalin");
}

function tampilkanHalaman() {
  if (!warungIni) {
    return;
  }
  tampilkanAtas();
  tampilkanUlasan();
}

var indeksTabAktif = -1;

function letakkanPenanda() {
  var daftar = document.getElementById("tabDetail");
  var penanda = daftar.querySelector(".penanda-tab");
  var aktif = daftar.querySelector('[role=tab][aria-selected="true"]');
  if (!penanda || !aktif) {
    return;
  }
  penanda.style.width = aktif.offsetWidth + "px";
  penanda.style.transform = "translateX(" + aktif.offsetLeft + "px)";
}

function bukaTab(idPanel) {
  var tab = document.querySelectorAll("#tabDetail [role=tab]");
  var indeksBaru = -1;
  for (var i = 0; i < tab.length; i++) {
    if (tab[i].getAttribute("aria-controls") === idPanel) {
      indeksBaru = i;
    }
  }
  for (var j = 0; j < tab.length; j++) {
    var aktif = j === indeksBaru;
    tab[j].setAttribute("aria-selected", aktif ? "true" : "false");
    tab[j].tabIndex = aktif ? 0 : -1;
    document.getElementById(tab[j].getAttribute("aria-controls")).hidden = !aktif;
  }
  var panel = document.getElementById(idPanel);
  if (indeksTabAktif >= 0 && indeksTabAktif !== indeksBaru && panel) {
    panel.classList.remove("masuk-kanan", "masuk-kiri");
    void panel.offsetWidth;
    panel.classList.add(indeksBaru > indeksTabAktif ? "masuk-kanan" : "masuk-kiri");
  }
  indeksTabAktif = indeksBaru;
  letakkanPenanda();
}

function panelDariAlamat() {
  var id = location.hash.slice(1);
  return document.querySelector('#tabDetail [aria-controls="' + id.replace(/[^A-Za-z]/g, "") + '"]') ? id : "";
}

function pilihTab(tombol) {
  var idPanel = tombol.getAttribute("aria-controls");
  bukaTab(idPanel);
  history.replaceState(history.state, "", location.pathname + location.search + "#" + idPanel);
}

function bukaDariAlamat() {
  var idPanel = panelDariAlamat();
  if (!idPanel) {
    return;
  }
  bukaTab(idPanel);
  requestAnimationFrame(function () {
    document.getElementById("tabDetail").scrollIntoView();
  });
}

function siapkanTab(idAwal) {
  var daftar = document.getElementById("tabDetail");
  var penanda = document.createElement("span");
  penanda.className = "penanda-tab";
  penanda.setAttribute("aria-hidden", "true");
  penanda.style.transition = "none";
  daftar.insertBefore(penanda, daftar.firstChild);
  daftar.classList.add("ada-penanda");
  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      penanda.style.transition = "none";
      letakkanPenanda();
    }).observe(daftar);
  }
  daftar.addEventListener("click", function (e) {
    var tombol = e.target.closest("[role=tab]");
    if (tombol) {
      pilihTab(tombol);
    }
  });
  daftar.addEventListener("keydown", function (e) {
    var tab = Array.prototype.slice.call(daftar.querySelectorAll("[role=tab]"));
    var i = tab.indexOf(e.target);
    var tujuan = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tab.length - 1 }[e.key];
    if (i < 0 || tujuan === undefined) {
      return;
    }
    e.preventDefault();
    var tombol = tab[(tujuan + tab.length) % tab.length];
    tombol.focus();
    pilihTab(tombol);
  });
  window.addEventListener("hashchange", bukaDariAlamat);
  if (panelDariAlamat()) {
    bukaDariAlamat();
  } else {
    bukaTab(idAwal);
  }
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      penanda.style.transition = "";
    });
  });
}

if (!warungIni) {
  var bagianLain = document.querySelectorAll("#tabDetail, #isiDetail > section:not(#atasDetail)");
  for (var b = 0; b < bagianLain.length; b++) {
    bagianLain[b].remove();
  }
  document.getElementById("atasDetail").classList.add("kotak", "kosong");
  document.getElementById("fotoDetail").remove();
  document.getElementById("namaWarung").textContent = "Warung tidak ditemukan";
  document.getElementById("metaDetail").innerHTML = '<p class="redup">Tautannya mungkin salah atau warungnya sudah tidak ada.</p>';
  document.getElementById("aksiDetail").innerHTML = '<a class="tombol utama" href="warung.html">Lihat daftar warung</a>';
  document.title = "Warung tidak ditemukan · FoodFinder";
} else {
  document.title = warungIni.nama + " · FoodFinder";
  data.terakhirDilihat = data.terakhirDilihat.filter(function (id) { return id !== idWarung; });
  data.terakhirDilihat.unshift(idWarung);
  data.terakhirDilihat = data.terakhirDilihat.slice(0, 5);
  simpanData();
  tampilkanMenu();
  tampilkanInfo();
  tampilkanCatatan();
  buatFormUlasan();
  tampilkanInfoTamu();
  siapkanTab(pulihDraf() || "bagianMenu");
}
mulaiHalaman("warung");
