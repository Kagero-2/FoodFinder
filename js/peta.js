var RADIUS_PANDANG = 1250;
var ZOOM_MIN = 1;
var ZOOM_MAKS = 3;
var R500_MINIMAL = 118;
var LANGKAH_ZOOM = 0.5;
var UKURAN_PIN = 46;
var TOLERANSI_JARAK = 0.12;

var hanyaBuka = false;
var hanyaMurah = false;
var daerahPeta = "";
var dipilih = null;
var zoom = null;
var tampilPeta = [];
var posisiPin = {};
var tataPeta = null;

function bacaPilihanAlamat() {
  var id = new URLSearchParams(location.search).get("pilih");
  return id && cariWarung(id) ? id : null;
}

function tulisPilihanAlamat() {
  var param = new URLSearchParams(location.search);
  if (dipilih) {
    param.set("pilih", dipilih);
  } else {
    param.delete("pilih");
  }
  var q = param.toString();
  history.replaceState(null, "", location.pathname + (q ? "?" + q : ""));
}

function hargaSingkat(harga) {
  return "Rp" + Math.round(harga / 1000) + "rb";
}

function saringPeta(semua) {
  return semua.filter(function (w) {
    if (hanyaBuka && !w.bukaSekarang) {
      return false;
    }
    if (hanyaMurah && w.harga > data.budget) {
      return false;
    }
    if (daerahPeta && w.daerah !== daerahPeta) {
      return false;
    }
    return true;
  }).sort(function (a, b) {
    return a.jarakKos - b.jarakKos;
  });
}

function svgKampung() {
  var acak = 7;
  function rnd() {
    acak = (acak * 9301 + 49297) % 233280;
    return acak / 233280;
  }
  var blok = "";
  for (var gx = 0; gx < 10; gx++) {
    for (var gy = 0; gy < 10; gy++) {
      if (rnd() < 0.18) {
        continue;
      }
      var x = gx * 100 + 14 + rnd() * 10;
      var y = gy * 100 + 14 + rnd() * 10;
      var l = 52 + rnd() * 22;
      var t = 46 + rnd() * 24;
      blok += '<rect class="pk-blok" x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '" width="' + l.toFixed(0) + '" height="' + t.toFixed(0) + '" rx="9"/>';
    }
  }
  return '<svg class="latar-kampung" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
    '<rect class="pk-tanah" width="1000" height="1000"/>' + blok +
    '<path class="pk-taman" d="M90 90c60-30 150-10 170 50s-30 120-100 120S20 200 30 150s20-45 60-60Z"/>' +
    '<path class="pk-taman" d="M690 620c50-20 130 0 140 60s-40 110-110 100-90-50-80-100 10-50 50-60Z"/>' +
    '<path class="pk-taman" d="M820 120c40-10 110 10 110 60s-60 80-110 70-60-40-50-80 20-45 50-50Z"/>' +
    '<path class="pk-air" d="M640 1010C680 900 760 860 860 840S1000 780 1010 700"/>' +
    '<path class="pk-tepi" d="M-10 545C200 520 360 560 520 540S820 500 1010 520"/>' +
    '<path class="pk-tepi kecil" d="M455 -10C470 200 430 360 470 540S520 820 500 1010"/>' +
    '<path class="pk-tepi kecil" d="M-10 230C180 250 320 210 470 250"/>' +
    '<path class="pk-tepi kecil" d="M520 540C640 640 700 760 720 1010"/>' +
    '<path class="pk-tepi kecil" d="M470 300C620 300 760 260 1010 290"/>' +
    '<path class="pk-jalan" d="M-10 545C200 520 360 560 520 540S820 500 1010 520"/>' +
    '<path class="pk-jalan kecil" d="M455 -10C470 200 430 360 470 540S520 820 500 1010"/>' +
    '<path class="pk-jalan kecil" d="M-10 230C180 250 320 210 470 250"/>' +
    '<path class="pk-jalan kecil" d="M520 540C640 640 700 760 720 1010"/>' +
    '<path class="pk-jalan kecil" d="M470 300C620 300 760 260 1010 290"/>' +
    '<path class="pk-marka" d="M-10 545C200 520 360 560 520 540S820 500 1010 520"/>' +
    '<path class="pk-gang" d="M180 545C190 650 170 760 200 1010M760 520C770 420 740 360 760 290M300 250C310 150 290 80 300 -10M120 840C260 820 380 850 500 830"/>' +
    "</svg>";
}

function ukurPeta() {
  var bingkai = document.getElementById("bingkaiPeta");
  var lebar = bingkai.clientWidth;
  var tinggi = bingkai.clientHeight;
  var dasar = (Math.min(lebar, tinggi) / 2 - 38) / RADIUS_PANDANG;
  ZOOM_MIN = Math.max(1, Math.ceil(R500_MINIMAL / (500 * dasar) * 100) / 100);
  ZOOM_MAKS = Math.max(3, ZOOM_MIN + 1.5);
  if (zoom === null) {
    zoom = ZOOM_MIN;
  }
  zoom = Math.min(ZOOM_MAKS, Math.max(ZOOM_MIN, zoom));
  var L = Math.round(lebar * zoom);
  var T = Math.round(tinggi * zoom);
  return {
    lebarLihat: lebar,
    tinggiLihat: tinggi,
    L: L,
    T: T,
    cx: L / 2,
    cy: T / 2,
    pxPerMeter: dasar * zoom
  };
}

function aturJarakPin(titik, tata) {
  var minimal = UKURAN_PIN + 12;
  var tepi = UKURAN_PIN / 2 + 6;
  var radiusKos = 52;
  var label = { x1: tata.cx - 62, x2: tata.cx + 62, y1: tata.cy + 14, y2: tata.cy + 62 };
  for (var putaran = 0; putaran < 600; putaran++) {
    var bergerak = false;
    for (var i = 0; i < titik.length; i++) {
      var a = titik[i];
      for (var j = i + 1; j < titik.length; j++) {
        var b = titik[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < minimal) {
          if (d < 0.01) {
            dx = Math.cos(i + j);
            dy = Math.sin(i + j);
            d = 1;
          }
          var g = (minimal - d) / 2;
          a.x += dx / d * g;
          a.y += dy / d * g;
          b.x -= dx / d * g;
          b.y -= dy / d * g;
          bergerak = true;
        }
      }
      var kx = a.x - tata.cx;
      var ky = a.y - tata.cy;
      var dk = Math.sqrt(kx * kx + ky * ky);
      if (dk < radiusKos) {
        if (dk < 0.01) {
          kx = Math.cos(i);
          ky = Math.sin(i);
          dk = 1;
        }
        a.x = tata.cx + kx / dk * radiusKos;
        a.y = tata.cy + ky / dk * radiusKos;
        bergerak = true;
      }
      if (a.x > label.x1 - tepi && a.x < label.x2 + tepi && a.y > label.y1 - tepi && a.y < label.y2 + tepi) {
        var pilihan = [[a.x - (label.x1 - tepi), -1, 0], [(label.x2 + tepi) - a.x, 1, 0], [(label.y2 + tepi) - a.y, 0, 1]];
        pilihan.sort(function (p, q) { return p[0] - q[0]; });
        a.x += pilihan[0][1] * pilihan[0][0];
        a.y += pilihan[0][2] * pilihan[0][0];
        bergerak = true;
      }
      var rx = a.x - tata.cx;
      var ry = a.y - tata.cy;
      var rSekarang = Math.sqrt(rx * rx + ry * ry) || 1;
      var rBawah = Math.max(radiusKos, a.r * (1 - TOLERANSI_JARAK));
      var rAtas = Math.max(radiusKos + minimal, a.r * (1 + TOLERANSI_JARAK));
      var r500 = 500 * tata.pxPerMeter;
      var r1000 = 1000 * tata.pxPerMeter;
      var meter = a.r / tata.pxPerMeter;
      if (meter < 500) {
        rAtas = Math.min(rAtas, r500 - 6);
      } else if (meter < 1000) {
        rBawah = Math.max(rBawah, r500 + 6);
        rAtas = Math.min(rAtas, r1000 - 6);
      } else {
        rBawah = Math.max(rBawah, r1000 + 6);
      }
      var rBaru = Math.max(rBawah, Math.min(rAtas, rSekarang));
      if (rBaru !== rSekarang) {
        a.x = tata.cx + rx / rSekarang * rBaru;
        a.y = tata.cy + ry / rSekarang * rBaru;
      }
      a.x = Math.max(tepi, Math.min(tata.L - tepi, a.x));
      a.y = Math.max(tepi, Math.min(tata.T - tepi, a.y));
    }
    if (!bergerak) {
      break;
    }
  }
}

function labelPin(w) {
  var d = cariDaerah(w.daerah);
  return aman(w.nama) + ", " + aman(w.kategori) + (d ? ", masakan " + aman(d.nama) : "") + ", perkiraan " + w.menit + " menit jalan kaki ke arah " + namaArah(w.arah) + ", mulai " + rupiah(w.harga) + ", " + (w.bukaSekarang ? "buka sekarang" : "sedang tutup");
}

function gambarKanvas() {
  var kos = kosAktif();
  var tata = ukurPeta();
  tataPeta = tata;
  var kanvas = document.getElementById("kanvasPeta");
  kanvas.style.width = tata.L + "px";
  kanvas.style.height = tata.T + "px";
  var titik = tampilPeta.map(function (w) {
    var s = selisihMeter(kos, w);
    var x = tata.cx + s.x * tata.pxPerMeter;
    var y = tata.cy - s.y * tata.pxPerMeter;
    return { id: w.id, x: x, y: y, r: Math.sqrt(s.x * s.x + s.y * s.y) * tata.pxPerMeter };
  });
  aturJarakPin(titik, tata);
  posisiPin = {};
  titik.forEach(function (t) {
    posisiPin[t.id] = t;
  });
  var r500 = 500 * tata.pxPerMeter;
  var r1000 = 1000 * tata.pxPerMeter;
  var html = svgKampung();
  html += '<div class="cincin-peta satu-km" style="left:' + tata.cx + "px;top:" + tata.cy + "px;width:" + r1000 * 2 + "px;height:" + r1000 * 2 + 'px" aria-hidden="true"><span>1 km</span></div>';
  html += '<div class="cincin-peta lima-ratus" style="left:' + tata.cx + "px;top:" + tata.cy + "px;width:" + r500 * 2 + "px;height:" + r500 * 2 + 'px" aria-hidden="true"><span>500 m</span></div>';
  html += '<svg id="rutePeta" class="rute-peta" width="' + tata.L + '" height="' + tata.T + '" aria-hidden="true" focusable="false"></svg>';
  html += '<span id="labelRute" class="label-rute" hidden aria-hidden="true"></span>';
  html += '<div class="kos-peta" style="left:' + tata.cx + "px;top:" + tata.cy + 'px"><span class="atap-kos">' + ikon("home", 20) + '</span><span class="label-kos-peta">' + aman(kos.nama) + "</span></div>";
  for (var i = 0; i < tampilPeta.length; i++) {
    var w = tampilPeta[i];
    var p = posisiPin[w.id];
    var aktif = w.id === dipilih;
    html += '<button type="button" class="pin-makanan' + (w.bukaSekarang ? "" : " tutup") + (aktif ? " dipilih" : "") + '" data-id="' + w.id + '" style="left:' + p.x.toFixed(1) + "px;top:" + p.y.toFixed(1) + "px;--urutan:" + i + ";z-index:" + (aktif ? 60 : 10 + Math.round(p.y / tata.T * 40)) + '" aria-pressed="' + aktif + '" aria-label="' + labelPin(w) + '" onclick="pilihWarung(\'' + w.id + '\', \'pin\')">' +
      '<span class="piring-pin">' + ilustrasiMakanan(w.kategori, 34) + "</span>" +
      '<span class="menit-pin" aria-hidden="true">' + w.menit + " mnt</span>" +
      '<span class="nama-pin" aria-hidden="true">' + aman(w.nama) + "</span></button>";
  }
  kanvas.innerHTML = html;
  kanvas.classList.toggle("pin-masuk", animasiPin);
  animasiPin = false;
  gambarRute();
}

function gambarRute() {
  var svg = document.getElementById("rutePeta");
  var label = document.getElementById("labelRute");
  if (!svg || !label) {
    return;
  }
  var p = dipilih && posisiPin[dipilih];
  if (!p) {
    svg.innerHTML = "";
    label.hidden = true;
    return;
  }
  var w = tampilPeta.filter(function (x) { return x.id === dipilih; })[0];
  var cx = tataPeta.cx;
  var cy = tataPeta.cy;
  var mx = (cx + p.x) / 2;
  var my = (cy + p.y) / 2;
  var nx = -(p.y - cy);
  var ny = p.x - cx;
  var nd = Math.sqrt(nx * nx + ny * ny) || 1;
  var lengkung = Math.min(40, nd * 0.18);
  var kx = mx + nx / nd * lengkung;
  var ky = my + ny / nd * lengkung;
  var d = "M" + cx.toFixed(1) + " " + cy.toFixed(1) + " Q" + kx.toFixed(1) + " " + ky.toFixed(1) + " " + p.x.toFixed(1) + " " + p.y.toFixed(1);
  svg.innerHTML = '<path class="rute-bayang" d="' + d + '"/><path class="rute-garis" d="' + d + '" pathLength="100"/>';
  label.hidden = false;
  label.textContent = "±" + w.menit + " mnt jalan";
  var halangan = [document.querySelector(".kos-peta"), document.querySelector('.pin-makanan[data-id="' + dipilih + '"]')].map(function (el) {
    return el.getBoundingClientRect();
  });
  var calon = [0.62, 0.75, 0.5, 0.86, 0.4];
  var geserTegak = [0, 24, -24, 44, -44];
  for (var i = 0; i < calon.length; i++) {
    for (var j = 0; j < geserTegak.length; j++) {
      var t = calon[i];
      var u = 1 - t;
      var x = u * u * cx + 2 * u * t * kx + t * t * p.x + nx / nd * geserTegak[j];
      var y = u * u * cy + 2 * u * t * ky + t * t * p.y + ny / nd * geserTegak[j];
      label.style.left = x.toFixed(1) + "px";
      label.style.top = y.toFixed(1) + "px";
      var r = label.getBoundingClientRect();
      var bebas = halangan.every(function (h) {
        return r.right + 4 <= h.left || r.left - 4 >= h.right || r.bottom + 4 <= h.top || r.top - 4 >= h.bottom;
      });
      if (bebas) {
        return;
      }
    }
  }
  label.hidden = true;
}

function gambarFilter() {
  var opsi = '<option value="">Semua masakan</option>';
  for (var i = 0; i < daftarDaerah.length; i++) {
    opsi += '<option value="' + daftarDaerah[i].id + '"' + (daerahPeta === daftarDaerah[i].id ? " selected" : "") + ">Masakan " + aman(daftarDaerah[i].nama) + "</option>";
  }
  document.getElementById("filterPeta").innerHTML =
    '<button type="button" class="chip" aria-pressed="' + hanyaBuka + '" onclick="gantiPeta(\'buka\')">' + (hanyaBuka ? ikon("check", 18) : ikon("clock", 18)) + "Buka sekarang</button>" +
    '<button type="button" class="chip" aria-pressed="' + hanyaMurah + '" onclick="gantiPeta(\'murah\')">' + (hanyaMurah ? ikon("check", 18) : ikon("wallet", 18)) + "&le; " + hargaSingkat(data.budget) + "</button>" +
    '<div class="pilih-daerah-peta">' + ikon("bowl", 18) + '<select id="daerahPeta" aria-label="Jenis masakan daerah" onchange="gantiDaerahPeta(this.value)">' + opsi + "</select></div>";
  jadikanDropdown(document.getElementById("daerahPeta"));
  document.getElementById("tombolTerdekat").innerHTML = ikon("sparkle", 18) + "Terdekat yang buka";
  document.getElementById("zoomMasuk").innerHTML = ikon("plus", 20);
  document.getElementById("zoomKeluar").innerHTML = ikon("minus", 20);
  document.getElementById("zoomPusat").innerHTML = ikon("locate", 20);
}

var daftarTerbuka = false;
var BARIS_RINGKAS = 5;

function aturRingkas() {
  var daftar = document.getElementById("daftarPeta");
  var tombol = document.getElementById("tombolSemuaPeta");
  var perlu = tampilPeta.length > BARIS_RINGKAS;
  daftar.classList.toggle("ringkas", perlu && !daftarTerbuka);
  tombol.hidden = !perlu;
  tombol.setAttribute("aria-expanded", daftarTerbuka ? "true" : "false");
  tombol.innerHTML = "<span>" + (daftarTerbuka ? "Tampilkan lebih sedikit" : "Tampilkan semua " + tampilPeta.length + " warung") + "</span>" + ikon("chevD", 18);
}

function alihkanDaftar() {
  daftarTerbuka = !daftarTerbuka;
  aturRingkas();
}

function bukaBarisBila(id) {
  for (var k = 0; k < tampilPeta.length; k++) {
    if (tampilPeta[k].id === id && k >= BARIS_RINGKAS && !daftarTerbuka) {
      daftarTerbuka = true;
      aturRingkas();
    }
  }
}

function gambarDaftar() {
  var buka = tampilPeta.filter(function (w) { return w.bukaSekarang; }).length;
  document.getElementById("ringkasPeta").textContent = tampilPeta.length + " warung · " + buka + " buka sekarang";
  var daftar = document.getElementById("daftarPeta");
  if (!tampilPeta.length) {
    daftar.innerHTML = '<li class="kosong-peta">' + ilustrasiMakanan("Bubur", 64) + "<p>Tidak ada warung yang cocok dengan filter ini.</p>" +
      '<button type="button" class="tombol" onclick="resetPeta()">' + ikon("rotate", 18) + "Hapus filter</button></li>";
    aturRingkas();
    return;
  }
  var html = "";
  for (var i = 0; i < tampilPeta.length; i++) {
    var w = tampilPeta[i];
    var aktif = w.id === dipilih;
    html += '<li class="baris-peta' + (aktif ? " dipilih" : "") + '" data-id="' + w.id + '">' +
      '<button type="button" class="pilih-baris" onclick="pilihWarung(\'' + w.id + '\', \'daftar\')"' + (aktif ? ' aria-current="true"' : "") + ">" +
      '<span class="ilus-baris">' + ilustrasiMakanan(w.kategori, 44) +
      '<img class="foto-baris" src="assets/img/warung/' + w.id + "." + EKSTENSI_FOTO[0] + '" data-dasar="assets/img/warung/' + w.id + '" alt="" loading="lazy" decoding="async" onload="this.parentNode.classList.add(\'ada-foto\')" onerror="if(!cobaFotoLain(this)){this.remove()}"></span>' +
      '<span class="isi-baris"><strong>' + aman(w.nama) + "</strong>" +
      '<span class="meta-baris">±' + w.menit + " mnt · " + w.jarakKos + " m " + namaArah(w.arah) + "</span>" +
      '<span class="meta-baris"><i class="titik-status' + (w.bukaSekarang ? " buka" : "") + '" aria-hidden="true"></i>' + (w.bukaSekarang ? "Buka" : "Tutup") + " · mulai " + hargaSingkat(w.harga) + "</span></span>" +
      '<span class="sr">, tunjukkan di peta</span></button>' +
      '<a class="ke-detail" href="detail.html?id=' + w.id + '" aria-label="Detail ' + aman(w.nama) + '">' + ikon("chevR", 20) + "</a></li>";
  }
  daftar.innerHTML = html;
  bukaBarisBila(dipilih);
  aturRingkas();
}

function gambarKartu() {
  var kartu = document.getElementById("kartuPilihan");
  var w = dipilih && tampilPeta.filter(function (x) { return x.id === dipilih; })[0];
  if (!w) {
    kartu.hidden = true;
    kartu.innerHTML = "";
    document.getElementById("bingkaiPeta").classList.remove("ada-pilihan");
    return;
  }
  var d = cariDaerah(w.daerah);
  var disimpan = data.tersimpan.indexOf(w.id) >= 0;
  kartu.innerHTML =
    '<button type="button" class="tutup-kartu" aria-label="Tutup ringkasan" onclick="tutupPilihan(true)">' + ikon("x", 18) + "</button>" +
    '<div class="kepala-pilihan"><span class="ilus-pilihan">' + ilustrasiMakanan(w.kategori, 56) + "</span>" +
    '<div><p class="kat-pilihan">' + aman(w.kategori) + (d ? " · Masakan " + aman(d.nama) : "") + "</p>" +
    "<h3>" + aman(w.nama) + "</h3>" +
    '<p class="status-pilihan' + (w.bukaSekarang ? " buka" : "") + '"><i class="titik-status' + (w.bukaSekarang ? " buka" : "") + '" aria-hidden="true"></i>' + teksBuka(w) + "</p></div></div>" +
    '<ul class="fakta-pilihan">' +
    "<li>" + ikon("pin", 16) + "±" + w.menit + " mnt · " + w.jarakKos + " m " + namaArah(w.arah) + "</li>" +
    "<li>" + ikon("wallet", 16) + "Mulai " + rupiah(w.harga) + "</li>" +
    "<li>" + ikon("star", 16) + String(w.rating).replace(".", ",") + "</li></ul>" +
    '<p class="andalan-pilihan">' + aman(w.menuAndalan) + "</p>" +
    '<div class="aksi-pilihan"><a class="tombol utama" href="detail.html?id=' + w.id + '">Lihat detail' + ikon("chevR", 18) + "</a>" +
    '<a class="tombol" href="' + tautanCariMaps(w) + '" target="_blank" rel="noopener">' + ikon("map", 18) + '<span><span class="teks-lebar">Google </span>Maps</span><span class="sr"> (buka di tab baru)</span></a>' +
    '<button type="button" class="hati-peta" aria-pressed="' + disimpan + '" aria-label="' + (disimpan ? "Hapus " + aman(w.nama) + " dari Tersimpan" : "Simpan " + aman(w.nama)) + '" onclick="toggleSimpan(\'' + w.id + '\')">' + ikon("heart", 20) + "</button></div>";
  kartu.hidden = false;
  document.getElementById("bingkaiPeta").classList.add("ada-pilihan");
}


function tandaiPilihan() {
  var pin = document.querySelectorAll(".pin-makanan");
  for (var i = 0; i < pin.length; i++) {
    var aktif = pin[i].getAttribute("data-id") === dipilih;
    pin[i].classList.toggle("dipilih", aktif);
    pin[i].setAttribute("aria-pressed", aktif);
    var p = posisiPin[pin[i].getAttribute("data-id")];
    pin[i].style.zIndex = aktif ? 60 : 10 + Math.round(p.y / tataPeta.T * 40);
  }
  var baris = document.querySelectorAll(".baris-peta");
  for (var j = 0; j < baris.length; j++) {
    var cocok = baris[j].getAttribute("data-id") === dipilih;
    baris[j].classList.toggle("dipilih", cocok);
    var tombol = baris[j].querySelector(".pilih-baris");
    if (cocok) {
      tombol.setAttribute("aria-current", "true");
    } else {
      tombol.removeAttribute("aria-current");
    }
  }
  bukaBarisBila(dipilih);
}

function gerakHalus() {
  return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function aturRuangKanvas(bawah, samping) {
  var kanvas = document.getElementById("kanvasPeta");
  kanvas.style.borderBottomWidth = bawah + "px";
  kanvas.style.borderLeftWidth = samping + "px";
  kanvas.style.borderRightWidth = samping + "px";
}

function pusatkanKe(id, halus) {
  var geser = document.getElementById("geserPeta");
  var tata = tataPeta;
  if (!tata) {
    return;
  }
  var p = id && posisiPin[id] ? posisiPin[id] : { x: tata.cx, y: tata.cy };
  var kartu = document.getElementById("kartuPilihan");
  var terbuka = id && !kartu.hidden;
  var W = tata.lebarLihat;
  var H = tata.tinggiLihat;
  var bawah = 0;
  var samping = 0;
  var targetX = W / 2;
  var targetY = H / 2;
  kartu.classList.remove("kanan");
  if (terbuka && W < 720) {
    bawah = kartu.offsetHeight + 12;
    targetY = (H - bawah) / 2;
  } else if (terbuka) {
    var lebarKartu = kartu.offsetWidth + 24;
    var kartuKiri = p.x >= tata.cx;
    kartu.classList.toggle("kanan", !kartuKiri);
    samping = Math.ceil(W / 2);
    targetX = kartuKiri ? lebarKartu + (W - lebarKartu) / 2 : (W - lebarKartu - 56) / 2;
  }
  aturRuangKanvas(bawah, samping);
  geser.scrollTo({
    left: Math.max(0, samping + p.x - targetX),
    top: Math.max(0, p.y - targetY),
    behavior: halus && gerakHalus() ? "smooth" : "auto"
  });
}

function pilihWarung(id, sumber) {
  var w = tampilPeta.filter(function (x) { return x.id === id; })[0];
  if (!w) {
    return;
  }
  dipilih = id;
  tandaiPilihan();
  gambarKartu();
  gambarRute();
  tulisPilihanAlamat();
  pusatkanKe(id, sumber !== "awal");
  document.getElementById("infoPeta").textContent = "Dipilih: " + w.nama + ", ±" + w.menit + " menit jalan kaki, " + (w.bukaSekarang ? "buka" : "tutup");
  if (sumber === "daftar") {
    var bingkai = document.getElementById("bingkaiPeta");
    var r = bingkai.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) {
      bingkai.scrollIntoView({ behavior: gerakHalus() ? "smooth" : "auto", block: "center" });
    }
  }
}

function tutupPilihan(kembalikanFokus) {
  var lama = dipilih;
  dipilih = null;
  aturRuangKanvas(0, 0);
  tandaiPilihan();
  gambarKartu();
  gambarRute();
  tulisPilihanAlamat();
  if (kembalikanFokus && lama) {
    var pin = document.querySelector('.pin-makanan[data-id="' + lama + '"]');
    if (pin) {
      pin.focus();
    }
  }
}

function pilihTerdekatBuka() {
  var buka = tampilPeta.filter(function (w) { return w.bukaSekarang; });
  if (!buka.length) {
    tampilkanToast("Belum ada warung yang buka untuk filter ini");
    return;
  }
  pilihWarung(buka[0].id, "tombol");
  var pin = document.querySelector('.pin-makanan[data-id="' + buka[0].id + '"]');
  if (pin) {
    pin.focus({ preventScroll: true });
  }
}

function ubahZoom(arah) {
  var baru = Math.round(Math.min(ZOOM_MAKS, Math.max(ZOOM_MIN, zoom + arah * LANGKAH_ZOOM)) * 100) / 100;
  if (baru === zoom) {
    return;
  }
  var geser = document.getElementById("geserPeta");
  var relX = (geser.scrollLeft + geser.clientWidth / 2) / tataPeta.L;
  var relY = (geser.scrollTop + geser.clientHeight / 2) / tataPeta.T;
  zoom = baru;
  gambarKanvas();
  perbaruiTombolZoom();
  if (dipilih && posisiPin[dipilih]) {
    pusatkanKe(dipilih, false);
  } else {
    geser.scrollLeft = relX * tataPeta.L - geser.clientWidth / 2;
    geser.scrollTop = relY * tataPeta.T - geser.clientHeight / 2;
  }
}

function perbaruiTombolZoom() {
  var masuk = document.getElementById("zoomMasuk");
  var keluar = document.getElementById("zoomKeluar");
  masuk.disabled = zoom >= ZOOM_MAKS - 0.001;
  keluar.disabled = zoom <= ZOOM_MIN + 0.001;
}

function gantiPeta(jenis) {
  animasiPin = true;
  if (jenis === "buka") {
    hanyaBuka = !hanyaBuka;
  } else {
    hanyaMurah = !hanyaMurah;
  }
  tampilkanHalaman();
}

function gantiDaerahPeta(id) {
  animasiPin = true;
  daerahPeta = id;
  tampilkanHalaman();
}

function resetPeta() {
  animasiPin = true;
  hanyaBuka = false;
  hanyaMurah = false;
  daerahPeta = "";
  tampilkanHalaman();
}

var petaSiap = false;
var animasiPin = true;

function fokusSekarang() {
  var el = document.activeElement;
  if (!el) {
    return null;
  }
  if (el.classList.contains("hati-peta")) {
    return ".hati-peta";
  }
  if (el.classList.contains("pin-makanan")) {
    return '.pin-makanan[data-id="' + el.getAttribute("data-id") + '"]';
  }
  if (el.closest(".baris-peta")) {
    return '.baris-peta[data-id="' + el.closest(".baris-peta").getAttribute("data-id") + '"] ' + (el.classList.contains("ke-detail") ? ".ke-detail" : ".pilih-baris");
  }
  return null;
}

function tampilkanHalaman() {
  var fokus = fokusSekarang();
  var semua = semuaWarung();
  tampilPeta = saringPeta(semua);
  if (dipilih && !tampilPeta.some(function (w) { return w.id === dipilih; })) {
    dipilih = null;
    tulisPilihanAlamat();
    aturRuangKanvas(0, 0);
  }
  document.getElementById("infoPeta").textContent = "Menampilkan " + tampilPeta.length + " dari " + semua.length + " warung di sekitar " + kosAktif().nama;
  gambarFilter();
  gambarKanvas();
  gambarDaftar();
  gambarKartu();
  perbaruiTombolZoom();
  if (fokus && document.querySelector(fokus)) {
    document.querySelector(fokus).focus({ preventScroll: true });
  }
  if (!petaSiap) {
    petaSiap = true;
    var awal = bacaPilihanAlamat();
    if (awal && tampilPeta.some(function (w) { return w.id === awal; })) {
      pilihWarung(awal, "awal");
    } else {
      pusatkanKe(null, false);
    }
  }
}

function pasangGeserTetikus() {
  var geser = document.getElementById("geserPeta");
  var awal = null;
  geser.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button, a")) {
      return;
    }
    awal = { x: e.clientX, y: e.clientY, kiri: geser.scrollLeft, atas: geser.scrollTop };
    geser.setPointerCapture(e.pointerId);
    geser.classList.add("menyeret");
  });
  geser.addEventListener("pointermove", function (e) {
    if (!awal) {
      return;
    }
    geser.scrollLeft = awal.kiri - (e.clientX - awal.x);
    geser.scrollTop = awal.atas - (e.clientY - awal.y);
  });
  function lepas() {
    awal = null;
    geser.classList.remove("menyeret");
  }
  geser.addEventListener("pointerup", lepas);
  geser.addEventListener("pointercancel", lepas);
}

function pasangUkurUlang() {
  var bingkai = document.getElementById("bingkaiPeta");
  var lebarLama = bingkai.clientWidth;
  var tinggiLama = bingkai.clientHeight;
  function cek() {
    if (bingkai.clientWidth === lebarLama && bingkai.clientHeight === tinggiLama) {
      return;
    }
    lebarLama = bingkai.clientWidth;
    tinggiLama = bingkai.clientHeight;
    gambarKanvas();
    pusatkanKe(dipilih, false);
  }
  if ("ResizeObserver" in window) {
    new ResizeObserver(cek).observe(bingkai);
  } else {
    window.addEventListener("resize", cek);
  }
}

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && dipilih && !document.querySelector("dialog[open]")) {
    tutupPilihan(true);
  }
});

mulaiHalaman("peta");
pasangGeserTetikus();
pasangUkurUlang();
