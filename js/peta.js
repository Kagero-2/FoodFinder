var JANGKAUAN = 1300;
var SKALA = 44;
var hanyaBuka = false;
var hanyaMurah = false;
var petaTerpusat = false;

// Di layar sempit peta lebih lebar dari layar, jadi mulai dari tengah (posisi kos).
function pusatkanPeta() {
  var geser = document.getElementById("petaGeser");
  geser.scrollLeft = (geser.scrollWidth - geser.clientWidth) / 2;
}

function posisiPersen(meter) {
  var persen = 50 + meter / JANGKAUAN * SKALA;
  return Math.max(7, Math.min(93, persen));
}

// Posisi warung hanya ilustratif, jadi pin boleh digeser sedikit agar tidak saling menutup.
function renggangkanPin() {
  var peta = document.getElementById("peta");
  var pin = Array.prototype.slice.call(peta.querySelectorAll(".pin"));
  var lebar = peta.clientWidth;
  var tinggi = peta.clientHeight;
  if (!pin.length || !lebar || !tinggi) {
    return;
  }
  var titik = pin.map(function (p) {
    if (!p.dataset.x) {
      p.dataset.x = parseFloat(p.style.left);
      p.dataset.y = parseFloat(p.style.top);
    }
    return { x: p.dataset.x / 100 * lebar, y: p.dataset.y / 100 * tinggi };
  });
  var ukuran = pin[0].offsetWidth;
  var jarakPin = ukuran + 1;
  var jarakKos = ukuran / 2 + 24;
  var nama = peta.querySelector(".penanda-kos .nama");
  var kotakNama = null;
  if (nama) {
    var p0 = peta.getBoundingClientRect();
    var n0 = nama.getBoundingClientRect();
    var batas = ukuran / 2 + 1;
    kotakNama = { x1: n0.left - p0.left - peta.clientLeft - batas, x2: n0.right - p0.left - peta.clientLeft + batas, y1: n0.top - p0.top - peta.clientTop - batas, y2: n0.bottom - p0.top - peta.clientTop + batas };
  }
  var tepi = ukuran / 2 + 2;
  function dorong(a, bx, by, minimal, porsi, urutan) {
    var dx = a.x - bx;
    var dy = a.y - by;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d >= minimal) {
      return null;
    }
    if (d < 0.01) {
      dx = Math.cos(urutan);
      dy = Math.sin(urutan);
      d = 1;
    }
    var g = (minimal - d) * porsi;
    return { x: dx / d * g, y: dy / d * g };
  }
  for (var putaran = 0; putaran < 400; putaran++) {
    for (var i = 0; i < titik.length; i++) {
      for (var j = i + 1; j < titik.length; j++) {
        var v = dorong(titik[i], titik[j].x, titik[j].y, jarakPin, 0.5, i + j);
        if (v) {
          titik[i].x += v.x;
          titik[i].y += v.y;
          titik[j].x -= v.x;
          titik[j].y -= v.y;
        }
      }
      var k = dorong(titik[i], lebar / 2, tinggi / 2 + 6, jarakKos, 1, i);
      if (k) {
        titik[i].x += k.x;
        titik[i].y += k.y;
      }
      var t = titik[i];
      if (kotakNama && t.x > kotakNama.x1 && t.x < kotakNama.x2 && t.y > kotakNama.y1 && t.y < kotakNama.y2) {
        // keluar lewat sisi terdekat agar nama kos tetap terbaca
        var sisi = [[t.x - kotakNama.x1, -1, 0], [kotakNama.x2 - t.x, 1, 0], [kotakNama.y2 - t.y, 0, 1]].sort(function (a, b) { return a[0] - b[0]; })[0];
        t.x += sisi[1] * sisi[0];
        t.y += sisi[2] * sisi[0];
      }
      titik[i].x = Math.max(tepi, Math.min(lebar - tepi, titik[i].x));
      titik[i].y = Math.max(tepi, Math.min(tinggi - tepi, titik[i].y));
    }
  }
  pin.forEach(function (p, n) {
    p.style.left = titik[n].x / lebar * 100 + "%";
    p.style.top = titik[n].y / tinggi * 100 + "%";
  });
}

window.addEventListener("resize", function () {
  renggangkanPin();
  pusatkanPeta();
});
window.addEventListener("load", function () {
  renggangkanPin();
  pusatkanPeta();
});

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
  renggangkanPin();
  if (!petaTerpusat) {
    pusatkanPeta();
    petaTerpusat = true;
  }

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
