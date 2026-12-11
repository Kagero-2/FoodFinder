var MAKS_MASUKAN = 300;

function hitungMasukan() {
  var panjang = document.getElementById("isiMasukan").value.length;
  document.getElementById("jumlahMasukan").textContent = panjang + "/" + MAKS_MASUKAN;
  document.getElementById("errorMasukan").hidden = true;
  document.getElementById("isiMasukan").removeAttribute("aria-invalid");
}

function kirimMasukan() {
  var area = document.getElementById("isiMasukan");
  var isi = area.value.trim();
  if (isi.length < 5) {
    var error = document.getElementById("errorMasukan");
    error.hidden = false;
    area.setAttribute("aria-invalid", "true");
    area.setAttribute("aria-describedby", "jumlahMasukan errorMasukan");
    area.focus();
    return;
  }
  var jenis = document.querySelector('input[name="jenisMasukan"]:checked').value;
  var lama = data.masukan.slice();
  data.masukan.unshift({ kunci: buatKunci("masukan"), jenis: jenis, isi: isi.slice(0, MAKS_MASUKAN), waktu: Date.now() });
  data.masukan = data.masukan.slice(0, 50);
  simpanData();
  var berhasil = document.getElementById("masukanBerhasil");
  if (!penyimpananAman) {
    data.masukan = lama;
    berhasil.textContent = "Masukan belum tersimpan karena browser menolak penyimpanan. Tulisanmu masih ada di kotak, salin dulu supaya tidak hilang.";
    berhasil.className = "kotak-info tebal";
    berhasil.style.background = "var(--tint-red)";
    berhasil.style.color = "var(--red)";
    berhasil.hidden = false;
    berhasil.focus();
    return;
  }
  document.getElementById("formMasukan").reset();
  hitungMasukan();
  berhasil.textContent = "Masukan (" + jenis + ") tersimpan di perangkat ini. FoodFinder belum punya server, jadi pesan ini belum terkirim ke tim. Salin masukanmu di bawah atau ikut dalam Ekspor data di Profil, lalu kirim sendiri.";
  berhasil.style.background = "var(--tint-green)";
  berhasil.style.color = "var(--green)";
  berhasil.hidden = false;
  tampilkanMasukanTersimpan();
  berhasil.focus();
}

function teksMasukan(m) {
  return "[" + m.jenis + "] " + tanggalPendek(m.waktu) + "\n" + m.isi;
}

function tampilkanMasukanTersimpan() {
  var kotak = document.getElementById("masukanTersimpan");
  var jumlah = data.masukan.length;
  if (jumlah === 0) {
    kotak.innerHTML = '<h3 id="judulMasukanTersimpan">Masukan tersimpan</h3>' +
      '<div class="kosong-masukan">' + ilustrasiMakanan("Bubur", 64) + "<p>Belum ada masukan di perangkat ini.</p></div>" +
      '<p class="kecil-teks tebal">Masukan yang paling membantu:</p>' +
      '<ul class="contoh-masukan"><li>Sebut halamannya, mis. "Peta" atau "Jurnal".</li><li>Ceritakan apa yang terjadi.</li><li>Tulis apa yang kamu harapkan.</li></ul>';
    return;
  }
  var html = '<div class="baris-antara"><h3 id="judulMasukanTersimpan">Masukan tersimpan (' + jumlah + ')</h3><button type="button" class="tombol" onclick="salinSemuaMasukan()">' + ikon("copy", 18) + "Salin semua</button></div>";
  html += '<p class="kecil-teks">Belum terkirim ke tim. Salin untuk dikirim sendiri.</p><ul class="daftar-polos daftar-masukan">';
  for (var i = 0; i < data.masukan.length; i++) {
    var m = data.masukan[i];
    html += '<li class="kotak-isi kolom" style="gap:6px"><div class="baris-antara"><p class="kecil-teks tebal">' + aman(m.jenis) + " · " + tanggalPendek(m.waktu) + '</p><button type="button" class="tombol-teks" onclick="hapusMasukan(\'' + m.kunci + '\')">Hapus<span class="sr"> masukan ' + aman(m.jenis) + "</span></button></div><p>" + aman(m.isi) + "</p></li>";
  }
  html += "</ul>";
  kotak.innerHTML = html;
}

function pasangIkonData() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-ikon]"), function (el) {
    el.innerHTML = ikon(el.getAttribute("data-ikon"), 20);
    el.classList.add("wadah-ikon");
  });
}

function tampilkanAngka() {
  var semua = semuaWarung();
  var termurah = Math.min.apply(null, semua.map(function (w) { return w.harga; }));
  var buka = semua.filter(function (w) { return w.bukaSekarang; }).length;
  var isi = [[semua.length, "warung terdata"], [daftarDaerah.length, "masakan daerah"], [buka, "buka sekarang"], [ribu(termurah), "harga termurah"]];
  document.getElementById("angkaFoodfinder").innerHTML = isi.map(function (x) {
    return "<div><dt>" + x[1] + "</dt><dd>" + x[0] + "</dd></div>";
  }).join("");
}

function pasangDaftarIsi() {
  var tautan = document.querySelectorAll(".daftar-isi-bantuan a");
  if (!("IntersectionObserver" in window)) {
    return;
  }
  var terlihat = {};
  var pengamat = new IntersectionObserver(function (entri) {
    entri.forEach(function (e) {
      terlihat[e.target.id] = e.isIntersecting;
    });
    var aktif = ["bantuan", "tentang", "masukan"].filter(function (id) { return terlihat[id]; })[0];
    if (!aktif) {
      return;
    }
    Array.prototype.forEach.call(tautan, function (a) {
      if (a.getAttribute("data-bagian") === aktif) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-30% 0px -55% 0px" });
  ["bantuan", "tentang", "masukan"].forEach(function (id) {
    pengamat.observe(document.getElementById(id));
  });
}

function salinSemuaMasukan() {
  var bagian = [];
  for (var i = 0; i < data.masukan.length; i++) {
    bagian.push(teksMasukan(data.masukan[i]));
  }
  salinTeks("Masukan FoodFinder\n\n" + bagian.join("\n\n"), "Semua masukan disalin");
}

function hapusMasukan(kunci) {
  var lama = data.masukan.slice();
  var nama = "";
  data.masukan = data.masukan.filter(function (m) {
    if (m.kunci === kunci) {
      nama = m.jenis;
      return false;
    }
    return true;
  });
  simpanData();
  tampilkanMasukanTersimpan();
  tampilkanToast("Masukan (" + nama + ") dihapus", function () {
    data.masukan = lama;
    simpanData();
    tampilkanMasukanTersimpan();
  });
}

function isiDariLaporan() {
  var id = new URLSearchParams(location.search).get("lapor");
  var w = id ? cariWarung(id) : null;
  if (!w) {
    return;
  }
  document.querySelector('input[name="jenisMasukan"][value="Info warung berubah"]').checked = true;
  document.getElementById("isiMasukan").value = "Info " + w.nama + " berubah: ";
  hitungMasukan();
  setTimeout(function () {
    var area = document.getElementById("isiMasukan");
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
  }, 100);
}

function tampilkanTim() {
  var daftar = document.getElementById("daftarTim");
  if (!daftar) {
    return;
  }
  daftar.innerHTML = TIM_PEMBUAT.map(function (a) {
    var foto = '<img src="' + a.foto + "." + EKSTENSI_FOTO[0] + '" data-dasar="' + a.foto + '" alt="" loading="lazy" decoding="async" onerror="if(!cobaFotoLain(this)){this.remove()}">';
    return '<li class="kartu-tim"><div class="foto-tim"><span class="ikon-foto-tim" aria-hidden="true">' + ikon("user", 40) + "</span>" + foto + '</div><div class="teks-tim"><strong>' + a.nama + "</strong></div></li>";
  }).join("");
}

function bukaPiringDariTautan() {
  if (location.hash === "#isiPiringku") {
    var rincian = document.getElementById("isiPiringku");
    if (rincian) {
      rincian.open = true;
      rincian.scrollIntoView({ block: "start" });
    }
  }
}

window.addEventListener("hashchange", bukaPiringDariTautan);

pasangIkonData();
mulaiHalaman("");
bukaPiringDariTautan();
tampilkanTim();
document.getElementById("porsiTentang").innerHTML = htmlDaftarPorsi();
tampilkanMasukanTersimpan();
tampilkanAngka();
pasangDaftarIsi();
isiDariLaporan();
