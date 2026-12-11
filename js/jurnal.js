var tabAktif = new URLSearchParams(location.search).get("tab") === "tersimpan" ? "tersimpan" : "jurnal";

function gantiTab(tab) {
  tabAktif = tab;
  history.replaceState(null, "", tab === "tersimpan" ? "jurnal.html?tab=tersimpan" : "jurnal.html");
  tampilkanHalaman();
  document.getElementById("tab-" + tab).focus();
}

function tampilkanTab() {
  var html = '<button type="button" id="tab-jurnal" aria-pressed="' + (tabAktif === "jurnal") + '" onclick="gantiTab(\'jurnal\')">Jurnal & budget</button>';
  html += '<button type="button" id="tab-tersimpan" aria-pressed="' + (tabAktif === "tersimpan") + '" onclick="gantiTab(\'tersimpan\')">Tersimpan (' + data.tersimpan.length + ")</button>";
  document.getElementById("tabJurnal").innerHTML = html;
  document.getElementById("panelJurnal").hidden = tabAktif !== "jurnal";
  document.getElementById("panelTersimpan").hidden = tabAktif !== "tersimpan";
}

function catatanDalamRentang(hari) {
  return data.riwayat.filter(function (e) { return hariLalu(e.waktu) < hari; });
}

function tampilkanBudget() {
  var rentang = data.rentangJurnal;
  var list = catatanDalamRentang(rentang);
  var total = 0;
  var warungBeda = [];
  for (var i = 0; i < list.length; i++) {
    total += list[i].harga;
    var kunci = list[i].id || list[i].nama;
    if (warungBeda.indexOf(kunci) < 0) {
      warungBeda.push(kunci);
    }
  }
  var jatah = rentang === 7 ? jatahMingguan() : Math.round(jatahMingguan() / 7 * 30);
  var sisa = Math.max(0, jatah - total);
  var lebih = total > jatah;
  var persen = Math.min(100, Math.round(total / jatah * 100));
  var mulai = Date.now() - (rentang - 1) * SATU_HARI;
  var html = '<div class="baris-antara" style="align-items:flex-start"><div class="kolom"><h2 id="judulBudget2">Budget ' + rentang + ' hari terakhir</h2>';
  html += '<p class="kecil-teks">' + tanggalPendek(mulai) + " – " + tanggalPendek(Date.now()) + " · " + (data.jatahMingguan ? "jatah 7 hari diatur sendiri" : rupiah(data.budget) + " × 3 makan × 7 hari") + "</p></div>";
  html += '<button type="button" class="tombol" onclick="bukaBudget()">' + ikon("edit", 18) + "Ubah budget</button></div>";
  html += '<div class="segmen" role="group" aria-label="Rentang jurnal"><button type="button" aria-pressed="' + (rentang === 7) + '" onclick="gantiRentang(7)">7 hari</button><button type="button" aria-pressed="' + (rentang === 30) + '" onclick="gantiRentang(30)">30 hari</button></div>';
  html += '<p class="baris" style="align-items:baseline"><span class="redup">' + (lebih ? "Lebih" : "Sisa") + '</span><span class="angka-besar' + (lebih || sisa / jatah < 0.25 ? " merah" : "") + '" data-hitung="' + Math.round(lebih ? total - jatah : sisa) + '" data-format="rp">' + rupiah(lebih ? total - jatah : sisa) + '</span><span class="redup">dari ' + rupiah(jatah) + "</span></p>";
  html += '<div class="progress' + (lebih ? " merah" : "") + '" role="img" aria-label="Terpakai ' + persen + ' persen"><span style="width:' + persen + '%"></span></div>';
  html += lencanaProgres();
  var sisa7 = sisaJatah();
  var hari = perkiraanHari();
  var hariDenganCatatan = [];
  var total7 = 0;
  var list7 = catatanDalamRentang(7);
  for (var h = 0; h < list7.length; h++) {
    total7 += list7[h].harga;
    var hl = hariLalu(list7[h].waktu);
    if (hariDenganCatatan.indexOf(hl) < 0) {
      hariDenganCatatan.push(hl);
    }
  }
  html += '<div class="kotak-info baris" style="align-items:flex-start;flex-wrap:nowrap">' + ikon("clock", 18) + '<div class="kolom" style="gap:8px"><p class="kecil-teks tebal">Perkiraan sisa jatah</p>';
  if (sisa7 <= 0) {
    html += '<p class="tebal merah-teks" style="color:var(--red)">Jatah 7 hari sudah habis</p><p>Coba nyalakan Tanggal Tua atau ubah budget.</p>';
  } else {
    html += '<div class="kolom" style="gap:2px"><p class="kecil-teks">Berdasarkan budget (' + rupiah(data.budget) + " per makan × 3 makan per hari)</p>";
    html += '<p><strong style="font-size:16px">Cukup sekitar ' + teksHari(hari).replace("±", "") + " lagi</strong> sampai " + tanggalPanjang(Date.now() + Math.floor(hari) * SATU_HARI) + "</p>";
    html += "<p>±" + Math.floor(sisa7 / data.budget) + "× makan lagi sebelum jatah habis</p></div>";
    if (hariDenganCatatan.length > 0) {
      var rataHarian = total7 / hariDenganCatatan.length;
      html += '<div class="kolom" style="gap:2px"><p class="kecil-teks">Berdasarkan rata-rata pengeluaranmu (' + rupiah(rataHarian) + " per hari, dihitung dari " + hariDenganCatatan.length + " hari yang ada catatannya)</p>";
      html += "<p><strong>Cukup " + teksHari(sisa7 / rataHarian) + " lagi</strong> jika pola belanjamu sama</p></div>";
    } else {
      html += '<p class="kecil-teks">Perkiraan dari rata-rata pengeluaranmu muncul setelah ada catatan makan dalam 7 hari terakhir.</p>';
    }
  }
  html += "</div></div>";
  html += '<div class="grid-3">';
  html += '<div class="statistik"><span class="label">Terpakai</span><span class="nilai" data-hitung="' + Math.round(total) + '" data-format="rp">' + rupiah(total) + "</span></div>";
  html += '<div class="statistik"><span class="label">Rata-rata</span><span class="nilai" data-hitung="' + Math.round(list.length ? total / list.length : 0) + '" data-format="rp">' + rupiah(list.length ? total / list.length : 0) + '</span><span class="kecil-teks">per makan</span></div>';
  html += '<div class="statistik"><span class="label">Dicatat</span><span class="nilai" data-hitung="' + list.length + '" data-format="kali">' + list.length + '×</span><span class="kecil-teks">' + warungBeda.length + " tempat berbeda</span></div>";
  html += "</div>";
  html += buatGrafik(rentang);
  html += '<button type="button" class="tombol" style="align-self:flex-start" aria-pressed="' + data.tanggalTua + '" onclick="gantiTanggalTua()">' + (data.tanggalTua ? ikon("check", 18) : "") + "Mode Tanggal Tua</button>";
  html += '<div class="baris-antara"><p class="redup">Catat setiap makan supaya perkiraan tetap akurat.</p><button type="button" class="tombol utama" onclick="bukaCatat()">' + ikon("plus", 18) + "Catat pengeluaran</button></div>";
  var persenSisa = Math.round(sisa7 / jatahMingguan() * 100);
  html += '<label class="saklar" style="border-top:1px solid var(--line);padding-top:14px"><span class="kolom" style="gap:2px"><span class="tebal">Tanggal Tua otomatis</span><span class="kecil-teks">Aktifkan mode Tanggal Tua otomatis jika sisa jatah &lt; 25% (sisa jatah 7 hari sekarang ' + persenSisa + "%)</span></span>";
  html += '<input type="checkbox" role="switch"' + (data.ttOtomatis ? " checked" : "") + ' onchange="gantiTtOtomatis(this.checked)"></label>';
  var contoh = data.riwayat.filter(function (e) { return e.contoh; }).length;
  if (contoh > 0) {
    html += '<div class="baris" style="border-top:1px solid var(--line);padding-top:8px"><span class="kecil-teks">' + contoh + ' catatan contoh ikut dihitung</span><button type="button" class="tombol-teks" onclick="hapusContoh()">Hapus data contoh</button></div>';
  }
  document.getElementById("kotakBudget").innerHTML = html;
}

function buatGrafik(rentang) {
  var batas = data.budget * 3;
  var nilai = [];
  var tertinggi = batas * 1.2;
  for (var n = rentang - 1; n >= 0; n--) {
    var jumlah = 0;
    for (var i = 0; i < data.riwayat.length; i++) {
      if (hariLalu(data.riwayat[i].waktu) === n) {
        jumlah += data.riwayat[i].harga;
      }
    }
    nilai.push({ n: n, jumlah: jumlah });
    if (jumlah > tertinggi) {
      tertinggi = jumlah;
    }
  }
  var namaHariPendek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  var ringkas = [];
  var html = '<div class="baris-antara"><p class="kecil-teks">Pengeluaran per hari</p><p class="kecil-teks">- - - Batas harian ' + ribu(batas) + "</p></div>";
  html += '<div class="grafik" aria-hidden="true"><div class="batas" style="bottom:' + (batas / tertinggi * 100) + '%"></div>';
  for (var k = 0; k < nilai.length; k++) {
    var v = nilai[k];
    var tinggi = v.jumlah ? Math.max(4, v.jumlah / tertinggi * 100) : 2;
    var kelas = v.jumlah === 0 ? "nol" : v.jumlah > batas ? "lebih" : "";
    html += '<div class="kolom-grafik">' + (v.jumlah && rentang === 7 ? '<span class="nilai-batang">' + ribu(v.jumlah) + "</span>" : "") + '<div class="batang ' + kelas + '" style="height:' + tinggi + '%"></div></div>';
    var tanggal = new Date(Date.now() - v.n * SATU_HARI);
    ringkas.push((v.n === 0 ? "Hari ini" : tanggalPendek(tanggal)) + " " + (v.jumlah ? rupiah(v.jumlah) : "tidak ada catatan"));
  }
  html += '</div><div class="label-grafik" aria-hidden="true">';
  for (var l = 0; l < nilai.length; l++) {
    var tgl = new Date(Date.now() - nilai[l].n * SATU_HARI);
    var label = "";
    if (rentang === 7) {
      label = nilai[l].n === 0 ? "Hari ini" : namaHariPendek[tgl.getDay()];
    } else if (nilai[l].n % 5 === 0) {
      label = nilai[l].n === 0 ? "Ini" : String(tgl.getDate());
    }
    html += '<span style="' + (nilai[l].n === 0 ? "font-weight:600;color:var(--ink)" : "") + '">' + label + "</span>";
  }
  html += '</div><p class="sr">Grafik pengeluaran: ' + ringkas.join(", ") + "</p>";
  return html;
}

function gantiRentang(hari) {
  data.rentangJurnal = hari;
  simpanData();
  tampilkanBudget();
  tampilkanRekap();
  tampilkanRiwayat();
}

function gantiTtOtomatis(nyala) {
  data.ttOtomatis = nyala;
  simpanData();
  tampilkanToast(nyala ? "Tanggal Tua akan menyala otomatis saat sisa jatah di bawah 25%" : "Tanggal Tua otomatis dimatikan");
  cekTanggalTuaOtomatis();
  tampilkanBudget();
}

function hapusContoh() {
  var lama = data.riwayat.slice();
  data.riwayat = data.riwayat.filter(function (e) { return !e.contoh; });
  simpanData();
  tampilkanHalaman();
  tampilkanToast("Data contoh dihapus", function () {
    data.riwayat = lama;
    simpanData();
    tampilkanHalaman();
  });
}

function persenTeks(a, b) {
  if (b === 0) {
    return 0;
  }
  return Math.round(a / b * 100);
}

var sudahDisarankan = [];

function warungSaran(syarat) {
  var hasil = hitungRekomendasi(semuaWarung(), true).daftar;
  var cadangan = null;
  for (var i = 0; i < hasil.length; i++) {
    var w = hasil[i].warung;
    if (!syarat(w) || hasil[i].hariTerakhir === 0 || sudahDisarankan.indexOf(w.id) >= 0) {
      continue;
    }
    if (w.harga <= data.budget && w.bukaSekarang) {
      sudahDisarankan.push(w.id);
      return w;
    }
    if (!cadangan) {
      cadangan = w;
    }
  }
  if (cadangan) {
    sudahDisarankan.push(cadangan.id);
  }
  return cadangan;
}

function barisRekap(judul, nilai, keterangan, persen, bagus, statusBagus, statusKurang) {
  var html = '<li class="kolom" style="gap:6px;padding:12px 0;border-top:1px solid var(--line)">';
  html += '<div class="baris-antara"><span class="tebal">' + judul + "</span>";
  html += '<span class="tag ' + (bagus ? "hijau" : "oranye") + '">' + ikon(bagus ? "check" : "info", 14) + (bagus ? statusBagus : statusKurang) + "</span></div>";
  html += '<p><strong style="font-size:17px">' + nilai + '</strong> <span class="kecil-teks">' + keterangan + "</span></p>";
  if (persen !== null) {
    html += '<div class="progress' + (bagus ? "" : " oranye") + '" role="img" aria-label="' + judul + " " + persen + ' persen"><span style="width:' + Math.min(100, persen) + '%"></span></div>';
  }
  html += "</li>";
  return html;
}

function tampilkanRekap() {
  var rentang = data.rentangJurnal;
  var list = catatanDalamRentang(rentang);
  var kotak = document.getElementById("kotakRekap");
  var html = '<div class="kolom"><h2 id="judulRekap">Rekap pola makan ' + rentang + ' hari</h2><p class="kecil-teks">Ikut pilihan 7/30 hari di kartu Budget · gambaran pola makan, bukan nasihat medis</p></div>';
  if (list.length < 3) {
    html += '<p class="kotak-info">Belum cukup data: baru ' + list.length + " catatan dalam " + rentang + " hari terakhir. Catat minimal 3 kali makan supaya rekapnya berarti.</p>";
    html += '<button type="button" class="tombol" style="align-self:flex-start" onclick="bukaCatat()">' + ikon("plus", 18) + "Catat makan</button>";
    kotak.innerHTML = html;
    return;
  }

  var hari = [];
  var hariSarapan = [];
  var diketahui = 0;
  var ditebak = 0;
  var tanpaInfo = 0;
  var sayur = 0;
  var protein = 0;
  var seimbang = 0;
  var berminyak = 0;
  var jenis = {};
  for (var i = 0; i < list.length; i++) {
    var e = list[i];
    var n = hariLalu(e.waktu);
    if (hari.indexOf(n) < 0) {
      hari.push(n);
    }
    if (new Date(e.waktu).getHours() < 10 && hariSarapan.indexOf(n) < 0) {
      hariSarapan.push(n);
    }
    var namaJenis = e.manual ? namaKategoriManual(e.kategori) : cariWarung(e.id).kategori;
    jenis[namaJenis] = (jenis[namaJenis] || 0) + 1;
    var isi = isiPiring(e);
    if (isi === null) {
      tanpaInfo++;
      continue;
    }
    diketahui++;
    if (isi.tebakan) {
      ditebak++;
    }
    if (isi.sayur) {
      sayur++;
    }
    if (isi.protein) {
      protein++;
    }
    if (isi.sayur && isi.protein) {
      seimbang++;
    }
    if (isi.berminyak) {
      berminyak++;
    }
  }

  var makanPerHari = list.length / hari.length;
  var jumlahJenis = Object.keys(jenis).length;
  var jenisTerbanyak = "";
  var jumlahTerbanyak = 0;
  for (var j in jenis) {
    if (jenis[j] > jumlahTerbanyak) {
      jumlahTerbanyak = jenis[j];
      jenisTerbanyak = j;
    }
  }
  var persenSayur = persenTeks(sayur, diketahui);
  var persenProtein = persenTeks(protein, diketahui);
  var minyakPerHari = berminyak / hari.length;
  var persenTerbanyak = persenTeks(jumlahTerbanyak, list.length);

  var okMakan = makanPerHari >= 2;
  var okSayur = diketahui > 0 && persenSayur >= 50;
  var okProtein = diketahui > 0 && persenProtein >= 70;
  var okMinyak = minyakPerHari <= 1;
  var okVariasi = jumlahJenis >= 3 && persenTerbanyak <= 50;

  var bagus = [];
  var kurang = [];
  var penilaian = [[okSayur, "sayur/buah"], [okProtein, "protein"], [okMinyak, "gorengan/bersantan"], [okVariasi, "variasi"]];
  for (var p = 0; p < penilaian.length; p++) {
    if (penilaian[p][0]) {
      bagus.push(penilaian[p][1]);
    } else {
      kurang.push(penilaian[p][1]);
    }
  }
  html += '<div class="kotak-info kolom" style="gap:4px">';
  html += "<p><strong>" + seimbang + " dari " + diketahui + " makan</strong> sudah seimbang (ada sayur/buah dan protein).</p>";
  if (bagus.length) {
    html += '<p class="baris" style="color:var(--green)">' + ikon("check", 16) + "Sudah bagus: " + bagus.join(", ") + "</p>";
  }
  if (kurang.length) {
    html += '<p class="baris"><span style="color:var(--amber)">' + ikon("info", 16) + "</span>Bisa ditingkatkan: " + kurang.join(", ") + "</p>";
  }
  html += "</div>";

  html += '<button type="button" class="tombol-teks tombol-piring" aria-haspopup="dialog" onclick="bukaInfoPiring()">Apa itu Isi Piringku?</button>';

  html += '<ul class="daftar-polos" style="gap:0">';
  html += barisRekap("Pola makan", makanPerHari.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "× per hari", "dari " + hari.length + " hari yang tercatat · sarapan di " + hariSarapan.length + " hari", null, okMakan, "Teratur", "Sering terlewat?");
  html += barisRekap("Ada sayur/buah", persenSayur + "%", sayur + " dari " + diketahui + " makan · Isi Piringku menyarankan setengah piring sayur dan buah", persenSayur, okSayur, "Sudah bagus", "Bisa ditambah");
  html += barisRekap("Ada lauk protein", persenProtein + "%", protein + " dari " + diketahui + " makan · telur, ikan, ayam, tahu, atau tempe", persenProtein, okProtein, "Sudah bagus", "Bisa ditambah");
  html += barisRekap("Gorengan/bersantan", berminyak + "×", "rata-rata " + minyakPerHari.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " per hari · saran: paling banyak 1 kali sehari", null, okMinyak, "Wajar", "Coba dikurangi");
  html += barisRekap("Variasi", jumlahJenis + " jenis makanan", "paling sering " + jenisTerbanyak.toLowerCase() + " (" + persenTerbanyak + "%)", null, okVariasi, "Beragam", "Kurang variasi");
  html += "</ul>";

  var saran = [];
  sudahDisarankan = [];
  if (!okSayur) {
    var ws = warungSaran(function (w) { return tebakIsi(w).sayur; });
    if (ws) {
      saran.push("Tambah sayur: coba <a href=\"detail.html?id=" + ws.id + "\">" + aman(ws.nama) + "</a> (" + aman(ws.menuAndalan.toLowerCase()) + ", " + rupiah(ws.harga) + ").");
    }
  }
  if (!okProtein) {
    var wp = warungSaran(function (w) { return tebakIsi(w).protein; });
    if (wp) {
      saran.push("Tambah protein: coba <a href=\"detail.html?id=" + wp.id + "\">" + aman(wp.nama) + "</a> (" + aman(wp.menuAndalan.toLowerCase()) + ", " + rupiah(wp.harga) + ").");
    }
  }
  if (!okMinyak) {
    var wm = warungSaran(function (w) { return !tebakIsi(w).berminyak; });
    if (wm) {
      saran.push("Selingi yang tidak digoreng atau bersantan, misalnya <a href=\"detail.html?id=" + wm.id + "\">" + aman(wm.nama) + "</a>.");
    }
  }
  if (!okVariasi) {
    var wv = warungSaran(function (w) { return w.kategori !== jenisTerbanyak && !sudahPernah(w.id); });
    if (wv) {
      saran.push("Biar ngga bosan " + aman(jenisTerbanyak.toLowerCase()) + " terus, coba <a href=\"detail.html?id=" + wv.id + "\">" + aman(wv.nama) + "</a> (" + aman(wv.kategori.toLowerCase()) + ").");
    }
  }
  if (hariSarapan.length < hari.length / 2) {
    var wb = warungSaran(function (w) { return w.buka <= 7; });
    if (wb) {
      saran.push("Sarapan jarang tercatat. <a href=\"detail.html?id=" + wb.id + "\">" + aman(wb.nama) + "</a> buka dari jam " + jamTeks(wb.buka) + ".");
    }
  }
  if (saran.length) {
    html += '<div class="kolom" style="gap:6px"><h3>Saran untuk ' + (rentang === 7 ? "minggu" : "bulan") + ' depan</h3><ul class="daftar-polos" style="gap:6px">';
    for (var s = 0; s < saran.length && s < 3; s++) {
      html += '<li class="baris" style="align-items:flex-start;flex-wrap:nowrap">' + ikon("sparkle", 16) + "<span>" + saran[s] + "</span></li>";
    }
    html += "</ul></div>";
  }
  var catatanKecil = [];
  if (ditebak > 0) {
    catatanKecil.push(ditebak + " catatan isinya ditebak dari menu andalan warung");
  }
  if (tanpaInfo > 0) {
    catatanKecil.push(tanpaInfo + " catatan manual tanpa info isi piring tidak dihitung");
  }
  if (catatanKecil.length) {
    html += '<p class="kecil-teks">' + catatanKecil.join(" · ") + ". Centang isi piring saat mencatat supaya rekap lebih akurat.</p>";
  }
  kotak.innerHTML = html;
}

function tampilkanTips() {
  var tips = document.getElementById("tips");
  var beruntun = teksBeruntun();
  if (beruntun) {
    tips.hidden = false;
    tips.innerHTML = aman(beruntun) + ' nih. Lihat saran warung lain di <a href="index.html">Beranda</a>.';
    return;
  }
  var minggu = catatanDalamRentang(7);
  var adaPiring = minggu.some(function (e) {
    var isi = isiPiring(e);
    return isi !== null && isi.sayur && isi.protein;
  });
  if (minggu.length > 0 && !adaPiring) {
    tips.hidden = false;
    tips.innerHTML = 'Minggu ini belum ada menu Isi Piringku. Coba <a href="detail.html?id=gado-gado-bu-ros">Gado-Gado Bu Ros</a> atau <a href="detail.html?id=warung-nasi-bu-yanti">Warung Nasi Bu Yanti</a>.';
    return;
  }
  tips.hidden = true;
}

function tampilkanRiwayat() {
  var rentang = data.rentangJurnal;
  var list = catatanDalamRentang(rentang);
  list.sort(function (a, b) { return b.waktu - a.waktu; });
  var batas = data.budget * 3;
  var kotak = document.getElementById("daftarRiwayat");
  if (list.length === 0) {
    kotak.innerHTML = '<div class="kotak kosong"><p class="tebal">Belum ada catatan ' + rentang + ' hari terakhir</p><p class="redup">Catat makan pertamamu supaya sisa jatah terhitung.</p><button type="button" class="tombol utama" onclick="bukaCatat()">Catat makan</button></div>';
    return;
  }
  var html = "";
  var hariSebelum = -1;
  for (var i = 0; i < list.length; i++) {
    var e = list[i];
    var n = hariLalu(e.waktu);
    if (n !== hariSebelum) {
      if (hariSebelum !== -1) {
        html += "</ul></div>";
      }
      var jumlahHari = 0;
      for (var j = 0; j < list.length; j++) {
        if (hariLalu(list[j].waktu) === n) {
          jumlahHari += list[j].harga;
        }
      }
      html += '<div class="kolom" style="gap:6px"><div class="baris-antara" style="padding:0 4px"><h3>' + namaHari(n) + '</h3><p class="kecil-teks" style="' + (jumlahHari > batas ? "color:var(--red);font-weight:600" : "") + '">' + rupiah(jumlahHari) + (jumlahHari > batas ? " · lebih dari batas harian" : "") + '</p></div><ul class="daftar-polos">';
      hariSebelum = n;
    }
    var nama;
    var ket;
    var gambar;
    if (e.manual) {
      nama = e.nama;
      ket = namaKategoriManual(e.kategori);
      gambar = fotoTile(nama, "", "kotak kecil");
    } else {
      var w = cariWarung(e.id);
      nama = w.nama;
      ket = w.kategori;
      gambar = fotoWarung(w, "kotak kecil");
    }
    html += '<li><button type="button" class="item-riwayat" onclick="bukaCatat(null, \'' + e.kunci + '\')"><span class="sr">Ubah catatan: </span>' + gambar + '<span class="kolom" style="flex:1;gap:0"><span class="tebal">' + aman(nama) + '</span><span class="kecil-teks">' + aman(ket) + " · pukul " + pukul(e.waktu) + (e.contoh ? " · contoh" : "") + '</span></span><span class="tebal">' + rupiah(e.harga) + "</span>" + ikon("edit", 18) + "</button></li>";
  }
  html += "</ul></div>";
  kotak.innerHTML = html;
}

function tampilkanProgres() {
  var semua = semuaWarung();
  var sudah = semua.filter(function (w) { return sudahPernah(w.id); });
  var persen = Math.round(sudah.length / semua.length * 100);
  var html = '<div class="baris-antara"><h3>Eksplorasi sekitar kos</h3><span class="tebal" style="color:var(--accent-ink)">' + persen + "%</span></div>";
  html += '<p><strong style="font-size:18px">' + sudah.length + " dari " + semua.length + ' warung</strong> <span class="kecil-teks">sudah dicoba</span></p>';
  html += '<div class="progress oranye" role="img" aria-label="' + persen + ' persen warung sudah dicoba"><span style="width:' + persen + '%"></span></div>';
  if (sudah.length < semua.length) {
    html += '<div class="baris-antara"><p class="redup">Masih ada ' + (semua.length - sudah.length) + " warung sekitar " + aman(kosAktif().nama) + ' yang belum pernah kamu coba.</p><button type="button" class="tombol" onclick="cobaYangBaru()">' + ikon("sparkle", 18) + "Coba yang baru</button></div>";
  } else {
    html += '<p class="redup">Semua warung sudah kamu coba. Mantap!</p>';
  }
  document.getElementById("kotakProgres").innerHTML = html;
}

function cobaYangBaru() {
  var hasil = hitungRekomendasi(semuaWarung(), false).daftar;
  for (var i = 0; i < hasil.length; i++) {
    if (hasil[i].hariTerakhir === null) {
      location.href = "detail.html?id=" + hasil[i].warung.id;
      return;
    }
  }
}

function tampilkanPencapaian() {
  var batas = data.budget * 3;
  var hemat = 0;
  for (var n = 1; n <= 30; n++) {
    var total = 0;
    var ada = false;
    for (var i = 0; i < data.riwayat.length; i++) {
      if (hariLalu(data.riwayat[i].waktu) === n) {
        total += data.riwayat[i].harga;
        ada = true;
      }
    }
    if (!ada || total > batas) {
      break;
    }
    hemat++;
  }
  var hariPiring = [];
  var warungMinggu = [];
  var minggu = catatanDalamRentang(7);
  for (var m = 0; m < minggu.length; m++) {
    var isi = isiPiring(minggu[m]);
    if (isi !== null && isi.sayur && isi.protein && hariPiring.indexOf(hariLalu(minggu[m].waktu)) < 0) {
      hariPiring.push(hariLalu(minggu[m].waktu));
    }
    if (minggu[m].id && warungMinggu.indexOf(minggu[m].id) < 0) {
      warungMinggu.push(minggu[m].id);
    }
  }
  var lencana = [
    ["wallet", "Hemat beruntun", hemat, 3, hemat + " hari berturut-turut makan di bawah budget"],
    ["leaf", "Skor Isi Piringku", hariPiring.length, 4, hariPiring.length + "/7 hari ada menu seimbang"],
    ["compass", "Penjelajah", warungMinggu.length, 4, warungMinggu.length + " warung berbeda minggu ini"]
  ];
  var html = "";
  for (var l = 0; l < lencana.length; l++) {
    var dapat = lencana[l][2] >= lencana[l][3];
    var persen = Math.min(100, Math.round(lencana[l][2] / lencana[l][3] * 100));
    html += '<li class="kotak lencana"><span class="ikon-kotak" style="color:var(--ink-2)">' + ikon(lencana[l][0], 20) + '</span><div class="kolom" style="flex:1"><p class="tebal">' + lencana[l][1] + (dapat ? "" : ' <span class="kecil-teks">' + Math.min(lencana[l][2], lencana[l][3]) + "/" + lencana[l][3] + "</span>") + "</p>";
    if (dapat) {
      html += '<p class="kecil-teks tebal" style="color:var(--green)">Didapat</p>';
    }
    html += '<p class="kecil-teks">' + lencana[l][4] + '</p><div class="progress" role="img" aria-label="Progres ' + persen + ' persen"><span style="width:' + persen + '%"></span></div></div></li>';
  }
  document.getElementById("daftarLencana").innerHTML = html;
}

function tampilkanTersimpan() {
  var kotak = document.getElementById("gridTersimpan");
  var semua = semuaWarung().filter(function (w) { return data.tersimpan.indexOf(w.id) >= 0; });
  if (semua.length === 0) {
    kotak.className = "";
    kotak.innerHTML = '<div class="kotak kosong">' + ikon("heart", 32) + '<p class="tebal">Belum ada warung tersimpan</p><p class="redup">Tekan ikon hati di kartu warung untuk menyimpannya di sini.</p><a class="tombol utama" href="warung.html">Lihat daftar warung</a></div>';
    return;
  }
  kotak.className = "grid-kartu";
  var html = "";
  for (var i = 0; i < semua.length; i++) {
    html += kartuWarung(semua[i]);
  }
  kotak.innerHTML = html;
}

function tampilkanHalaman() {
  if (!sudahMasuk()) {
    tampilkanKunci("Jurnal makan khusus akun", "Masuk atau daftar gratis supaya catatan makan, sisa jatah, dan rekap pola makanmu tersimpan aman dan tidak tercampur dengan orang lain.");
    return;
  }
  tampilkanTab();
  if (tabAktif === "jurnal") {
    tampilkanBudget();
    tampilkanRekap();
    tampilkanTips();
    tampilkanRiwayat();
    tampilkanProgres();
    tampilkanPencapaian();
  } else {
    tampilkanTersimpan();
  }
}

mulaiHalaman("jurnal");
