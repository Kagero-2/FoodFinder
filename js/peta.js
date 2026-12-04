var JANGKAUAN = 1300;
var SKALA = 44;
var hanyaBuka = false;
var hanyaMurah = false;

function posisiPersen(meter) {
  var persen = 50 + meter / JANGKAUAN * SKALA;
  return Math.max(7, Math.min(93, persen));
}

function gantiPeta(jenis) {
  if (jenis === "buka") {
    hanyaBuka = !hanyaBuka;
  } else {
    hanyaMurah = !hanyaMurah;
  }
  tampilkanHalaman();
}

function tampilkanHalaman() {
  var kos = kosAktif();
  var semua = semuaWarung();
  var tampil = semua.filter(function (w) {
    if (hanyaBuka && !w.bukaSekarang) {
      return false;
    }
    if (hanyaMurah && w.harga > data.budget) {
      return false;
    }
    return true;
  });
  document.getElementById("filterPeta").innerHTML =
    '<button type="button" class="chip" aria-pressed="' + hanyaBuka + '" onclick="gantiPeta(\'buka\')">' + (hanyaBuka ? ikon("check", 18) : "") + "Buka sekarang</button>" +
    '<button type="button" class="chip" aria-pressed="' + hanyaMurah + '" onclick="gantiPeta(\'murah\')">' + (hanyaMurah ? ikon("check", 18) : "") + "Harga mahasiswa (&le; Rp" + data.budget / 1000 + "rb)</button>";
  document.getElementById("infoPeta").textContent = "Menampilkan " + tampil.length + " dari " + semua.length + " warung di sekitar " + kos.nama + " (posisi perkiraan)";

  var diameter500 = 500 / JANGKAUAN * SKALA * 2;
  var diameter1000 = 1000 / JANGKAUAN * SKALA * 2;
  var html = '<span class="label-peta" style="left:calc(100% - 32px);top:20px;white-space:nowrap" aria-hidden="true">U ↑</span>';
  html += '<div class="lingkaran satu-km" style="left:50%;top:50%;width:' + diameter1000 + "%;height:" + diameter1000 + '%"></div>';
  html += '<div class="lingkaran lima-ratus" style="left:50%;top:50%;width:' + diameter500 + "%;height:" + diameter500 + '%"></div>';
  html += '<span class="label-peta" style="left:50%;top:' + (50 - diameter1000 / 2) + '%">1 km</span>';
  html += '<span class="label-peta" style="left:50%;top:' + (50 - diameter500 / 2) + '%;color:var(--green)">500 m</span>';
  html += '<div class="penanda-kos" style="left:50%;top:50%"><span class="bulat">' + ikon("home", 18) + '</span><span class="nama">' + aman(kos.nama) + "</span></div>";
  for (var i = 0; i < tampil.length; i++) {
    var w = tampil[i];
    var geser = selisihMeter(kos, w);
    var kiri = posisiPersen(geser.x);
    var atas = posisiPersen(-geser.y);
    var arah = (atas < 32 ? " tip-bawah" : "") + (kiri < 28 ? " tip-kiri" : kiri > 72 ? " tip-kanan" : "");
    var status = w.bukaSekarang ? "buka" : "tutup";
    html += '<a class="pin' + (w.bukaSekarang ? "" : " tutup") + '" href="detail.html?id=' + w.id + '" style="left:' + kiri + "%;top:" + atas + '%" aria-label="' + aman(w.nama) + ", perkiraan " + w.menit + " menit jalan kaki ke arah " + namaArah(w.arah) + ", mulai " + rupiah(w.harga) + ", " + status + '">' + w.menit;
    html += '<span class="tip-pin' + arah + '" aria-hidden="true"><strong>' + aman(w.nama) + "</strong><span>±" + w.menit + " mnt jalan · ±" + w.jarakKos + " m " + namaArah(w.arah) + "</span><span>Mulai " + rupiah(w.harga) + " · " + status + "</span><span>" + aman(w.alamat) + "</span></span></a>";
  }
  document.getElementById("peta").innerHTML = html;

  tampil.sort(function (a, b) { return a.jarakKos - b.jarakKos; });
  var daftar = "";
  for (var j = 0; j < tampil.length; j++) {
    var x = tampil[j];
    daftar += '<li class="baris-menu"><a href="detail.html?id=' + x.id + '">' + aman(x.nama) + '</a><span class="kecil-teks">' + "±" + x.menit + " mnt · ±" + x.jarakKos + " m " + namaArah(x.arah) + " · " + (x.bukaSekarang ? "buka" : "tutup") + "</span></li>";
  }
  document.getElementById("daftarPeta").innerHTML = daftar;
}

document.addEventListener("keydown", function (event) {
  var peta = document.getElementById("peta");
  if (event.key === "Escape" && peta) {
    peta.classList.add("tip-mati");
  }
});

document.getElementById("peta").addEventListener("pointerover", function (event) {
  if (event.target.closest(".pin")) {
    this.classList.remove("tip-mati");
  }
});

document.getElementById("peta").addEventListener("focusin", function (event) {
  if (event.target.closest(".pin")) {
    this.classList.remove("tip-mati");
  }
});

mulaiHalaman("peta");
