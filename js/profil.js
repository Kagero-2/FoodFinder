var dataImpor = null;

function tampilkanIdentitas() {
  if (!sudahMasuk()) {
    var tamu = '<div class="kartu-tamu"><span class="avatar" aria-hidden="true">' + ikon("user", 28) + '</span><div class="kolom" style="flex:1;gap:4px"><h2 id="judulIdentitas">Kamu sedang jadi tamu</h2><p class="kecil-teks">Pengaturan di bawah hanya tersimpan di perangkat ini. Masuk supaya jurnal, ulasan, dan warung tersimpan ikut akunmu.</p></div></div>';
    tamu += '<div class="baris"><a class="tombol utama" href="' + tautanMasuk("masuk") + '">Masuk</a><a class="tombol" href="' + tautanMasuk("daftar") + '">Daftar gratis</a></div>';
    document.getElementById("kotakIdentitas").innerHTML = tamu;
    return;
  }
  var p = data.profil;
  var ulasan = 0;
  for (var id in data.ulasanSaya) {
    ulasan += data.ulasanSaya[id].length;
  }
  var catatan = Object.keys(data.catatanPribadi).length;
  var html = '<div class="baris" style="align-items:flex-start;flex-wrap:nowrap;gap:14px"><span class="avatar" aria-hidden="true">' + aman(p.nama.charAt(0).toUpperCase()) + '</span><div class="kolom" style="flex:1;gap:2px"><h2 id="judulIdentitas">' + aman(p.nama) + '</h2><p class="kecil-teks">' + (aman(gabungInfo([p.prodi, p.kampus, p.angkatan ? "angkatan " + p.angkatan : ""])) || "Lengkapi kampus, prodi, dan angkatan lewat Edit") + '</p></div><button type="button" class="tombol" onclick="bukaEditProfil()">' + ikon("edit", 18) + 'Edit<span class="sr"> profil</span></button></div>';
  html += '<p class="kecil-teks tebal">Ringkasan aktivitasmu</p><div class="grid-2">';
  html += '<div class="statistik"><span class="label">Tersimpan</span><span class="nilai">' + data.tersimpan.length + ' <span class="kecil-teks">warung</span></span></div>';
  html += '<div class="statistik"><span class="label">Riwayat makan</span><span class="nilai">' + data.riwayat.length + ' <span class="kecil-teks">catatan</span></span></div>';
  html += '<div class="statistik"><span class="label">Ulasanmu</span><span class="nilai">' + ulasan + ' <span class="kecil-teks">ulasan</span></span></div>';
  html += '<div class="statistik"><span class="label">Catatan pribadi</span><span class="nilai">' + catatan + ' <span class="kecil-teks">warung</span></span></div>';
  html += "</div>";
  document.getElementById("kotakIdentitas").innerHTML = html;
}

function bukaEditProfil() {
  var p = data.profil;
  document.getElementById("profilNama").value = p.nama;
  document.getElementById("profilKampus").value = p.kampus;
  document.getElementById("profilProdi").value = p.prodi;
  document.getElementById("profilAngkatan").value = p.angkatan;
  document.getElementById("errorNama").hidden = true;
  document.getElementById("profilNama").removeAttribute("aria-invalid");
  document.getElementById("dialogProfil").showModal();
  document.getElementById("profilNama").focus();
}

function simpanProfil() {
  var nama = document.getElementById("profilNama").value.trim();
  if (nama.length < 2) {
    var input = document.getElementById("profilNama");
    document.getElementById("errorNama").hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "errorNama");
    input.focus();
    return;
  }
  data.profil.nama = nama.slice(0, 40);
  data.profil.kampus = document.getElementById("profilKampus").value.trim() || data.profil.kampus;
  data.profil.prodi = document.getElementById("profilProdi").value.trim() || data.profil.prodi;
  data.profil.angkatan = document.getElementById("profilAngkatan").value;
  simpanData();
  document.getElementById("dialogProfil").close();
  tampilkanIdentitas();
  tampilkanToast("Profil disimpan");
}

function tampilkanTema() {
  var pilihan = [["otomatis", "Otomatis", "contrast"], ["terang", "Terang", "sun"], ["gelap", "Gelap", "moon"]];
  var html = "";
  for (var i = 0; i < pilihan.length; i++) {
    html += '<button type="button" class="tombol" aria-pressed="' + (data.tema === pilihan[i][0]) + '" onclick="pilihTema(\'' + pilihan[i][0] + '\')">' + ikon(pilihan[i][2], 18) + pilihan[i][1] + "</button>";
  }
  document.getElementById("pilihanTema").innerHTML = html;
}

function pilihTema(tema) {
  data.tema = tema;
  simpanData();
  terapkanTema();
  tampilkanTema();
}

function tampilkanBudgetProfil() {
  var masuk = semuaWarung().filter(function (w) { return w.harga <= data.budget; }).length;
  var html = '<div class="baris-antara" style="align-items:flex-start"><div class="kolom"><h2 id="judulBudgetProfil">Budget makan</h2><p class="kecil-teks">Dipakai untuk chip "Harga mahasiswa", rekomendasi, dan jatah 7 hari</p></div><button type="button" class="tombol" onclick="bukaBudget()">' + ikon("edit", 18) + "Ubah budget</button></div>";
  html += '<div class="grid-2"><div class="statistik"><span class="label">Per makan</span><span class="nilai" style="font-size:20px">' + rupiah(data.budget) + '</span></div><div class="statistik"><span class="label">Jatah 7 hari · ' + (data.jatahMingguan ? "diatur sendiri" : "otomatis") + '</span><span class="nilai" style="font-size:20px">' + rupiah(jatahMingguan()) + "</span></div></div>";
  html += '<div class="baris-antara"><p class="baris kecil-teks" style="color:var(--green)">' + ikon("check", 16) + masuk + " dari " + daftarWarung.length + " warung masuk budget (&le; " + rupiah(data.budget) + ')</p><a class="tombol" href="warung.html">Lihat warung</a></div>';
  document.getElementById("kotakBudgetProfil").innerHTML = html;
}

function tampilkanDiet() {
  var html = "";
  for (var i = 0; i < pilihanDiet.length; i++) {
    var d = pilihanDiet[i];
    var jumlah = daftarWarung.filter(function (w) { return w.diet.indexOf(d.id) >= 0; }).length;
    html += '<label class="pilihan-kotak"><input type="checkbox" value="' + d.id + '"' + (data.diet.indexOf(d.id) >= 0 ? " checked" : "") + ' onchange="gantiDiet(this)"><span class="kolom" style="gap:0"><span class="tebal">' + d.nama + '</span><span class="kecil-teks">' + d.ket + " · " + jumlah + " warung</span></span></label>";
  }
  document.getElementById("pilihanDiet").innerHTML = html;
  tampilkanIndikatorDiet();
}

function tampilkanIndikatorDiet() {
  document.getElementById("ringkasDiet").textContent = data.diet.length ? teksDiet() : "Belum dipilih";
  var indikator = document.getElementById("indikatorDiet");
  if (data.diet.length === 0) {
    indikator.className = "kecil-teks tebal";
    indikator.textContent = "Belum ada preferensi: semua " + daftarWarung.length + " warung bisa direkomendasikan";
    return;
  }
  var cocok = daftarWarung.filter(cocokDiet).length;
  indikator.className = cocok > 0 ? "tag hijau" : "tag oranye";
  indikator.textContent = teksDiet() + ": " + cocok + " dari " + daftarWarung.length + " warung cocok" + (cocok === 0 ? ". Rekomendasi tetap menampilkan semua warung" : "");
}

function gantiDiet(kotak) {
  if (kotak.checked) {
    data.diet.push(kotak.value);
  } else {
    data.diet.splice(data.diet.indexOf(kotak.value), 1);
  }
  data.urutanRekomendasi = 0;
  simpanData();
  tampilkanIndikatorDiet();
}

function tampilkanKos() {
  document.getElementById("ringkasKos").textContent = kosAktif().nama;
  var list = semuaKos();
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var k = list[i];
    var aktif = k.id === kosAktif().id;
    var terdekat = null;
    var jumlahDekat = 0;
    for (var j = 0; j < daftarWarung.length; j++) {
      var jarak = jarakMeter(k, posisiWarung(daftarWarung[j], k));
      if (jarak < 500) {
        jumlahDekat++;
      }
      if (!terdekat || jarak < terdekat.jarak) {
        terdekat = { nama: daftarWarung[j].nama, jarak: jarak };
      }
    }
    var sendiri = k.id.indexOf("kos-sendiri") === 0;
    html += '<div class="kolom" style="gap:4px"><label class="pilihan-kotak"><input type="radio" name="kos" value="' + k.id + '"' + (aktif ? " checked" : "") + ' onchange="pilihKos(this.value)"><span class="kolom" style="gap:2px"><span class="baris"><span class="tebal">' + aman(k.nama) + "</span>" + (aktif ? '<span class="tag oranye">Aktif</span>' : "") + (sendiri ? '<span class="tag">Buatanmu</span>' : "") + '</span><span class="kecil-teks">' + aman(k.alamat || "Lokasi tersimpan") + '</span>' + (aktif ? '<span class="kecil-teks" style="color:var(--green)">Perkiraan terdekat: ' + aman(terdekat.nama) + " · ±" + Math.ceil(terdekat.jarak / 80) + " mnt · " + jumlahDekat + " warung &lt; 500 m</span>" : "") + "</span></label>";
    if (sendiri) {
      html += '<button type="button" class="tombol-teks" style="align-self:flex-start;color:var(--red)" onclick="hapusKos(\'' + k.id + '\')">Hapus ' + aman(k.nama) + "</button>";
    }
    html += "</div>";
  }
  document.getElementById("pilihanKos").innerHTML = html;
}

function pilihKos(id) {
  data.kosId = id;
  simpanData();
  tampilkanKos();
  tampilkanBudgetProfil();
  tampilkanToast("Lokasi aktif: " + kosAktif().nama + ". Peta perkiraan disusun ulang");
}

function hapusKos(id) {
  var posisi = -1;
  for (var i = 0; i < data.kosSendiri.length; i++) {
    if (data.kosSendiri[i].id === id) {
      posisi = i;
    }
  }
  var dihapus = data.kosSendiri.splice(posisi, 1)[0];
  var idLama = data.kosId;
  if (data.kosId === id) {
    data.kosId = "kos-srijaya";
  }
  simpanData();
  tampilkanKos();
  tampilkanToast(dihapus.nama + " dihapus", function () {
    data.kosSendiri.splice(posisi, 0, dihapus);
    data.kosId = idLama;
    simpanData();
    tampilkanKos();
  });
  document.getElementById("judulKos").focus();
}

function bukaTambahKos() {
  document.getElementById("kosNama").value = "";
  document.getElementById("kosAlamat").value = "";
  document.getElementById("kosLat").value = "";
  document.getElementById("kosLng").value = "";
  document.getElementById("detailKoordinat").open = false;
  document.getElementById("statusLokasi").textContent = "";
  aturGps(false);
  var error = document.querySelectorAll("#dialogKos .error");
  for (var i = 0; i < error.length; i++) {
    error[i].hidden = true;
  }
  var input = document.querySelectorAll("#dialogKos input");
  for (var j = 0; j < input.length; j++) {
    input[j].removeAttribute("aria-invalid");
  }
  document.getElementById("dialogKos").showModal();
  document.getElementById("kosNama").focus();
}

function aturGps(mencari) {
  var tombol = document.getElementById("tombolGps");
  tombol.disabled = mencari;
  tombol.classList.toggle("memuat-gps", mencari);
  tombol.setAttribute("aria-busy", mencari ? "true" : "false");
  document.getElementById("teksGps").textContent = mencari ? "Mencari lokasi…" : "Gunakan lokasi saat ini";
}

function tulisStatusLokasi(teks, mencari) {
  var status = document.getElementById("statusLokasi");
  status.textContent = "";
  if (mencari) {
    var putar = document.createElement("span");
    putar.className = "putar-kecil";
    putar.setAttribute("aria-hidden", "true");
    status.appendChild(putar);
  }
  status.appendChild(document.createTextNode(teks));
}

function pakaiLokasiSaatIni() {
  if (!navigator.geolocation) {
    tulisStatusLokasi("Browser ini tidak mendukung lokasi. Isi koordinat manual di bawah.", false);
    document.getElementById("detailKoordinat").open = true;
    return;
  }
  aturGps(true);
  tulisStatusLokasi("Mencari lokasimu, bisa sampai 10 detik. Izinkan akses lokasi jika browser bertanya.", true);
  navigator.geolocation.getCurrentPosition(function (posisi) {
    aturGps(false);
    var titik = { lat: posisi.coords.latitude, lng: posisi.coords.longitude };
    if (jarakMeter(daftarKos[0], titik) > 3000) {
      tulisStatusLokasi("Lokasimu di luar area FoodFinder (lebih dari 3 km dari Bukit Besar). Isi koordinat manual atau pilih kos yang ada.", false);
      document.getElementById("detailKoordinat").open = true;
      return;
    }
    document.getElementById("kosLat").value = titik.lat.toFixed(6);
    document.getElementById("kosLng").value = titik.lng.toFixed(6);
    document.getElementById("detailKoordinat").open = true;
    tulisStatusLokasi("Lokasi ditemukan, koordinat sudah diisi. Tekan Simpan lokasi.", false);
  }, function (galat) {
    aturGps(false);
    if (galat.code === 1) {
      tulisStatusLokasi("Izin lokasi ditolak. Izinkan lokasi di pengaturan browser, atau isi koordinat manual di bawah.", false);
    } else if (galat.code === 3) {
      tulisStatusLokasi("Lokasi terlalu lama ditemukan. Coba lagi di tempat terbuka, atau isi koordinat manual.", false);
    } else {
      tulisStatusLokasi("Lokasi tidak bisa ditemukan. Isi koordinat manual di bawah.", false);
    }
    document.getElementById("detailKoordinat").open = true;
  }, { enableHighAccuracy: true, timeout: 10000 });
}

function tandaiError(idInput, idError, pesan) {
  var input = document.getElementById(idInput);
  var error = document.getElementById(idError);
  error.textContent = pesan;
  error.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", idError);
}

function simpanKos() {
  var nama = document.getElementById("kosNama").value.trim();
  var latTeks = document.getElementById("kosLat").value.trim().replace(",", ".");
  var lngTeks = document.getElementById("kosLng").value.trim().replace(",", ".");
  var lat = Number(latTeks);
  var lng = Number(lngTeks);
  var pertama = null;
  var error = document.querySelectorAll("#dialogKos .error");
  for (var i = 0; i < error.length; i++) {
    error[i].hidden = true;
  }
  if (nama.length < 3) {
    tandaiError("kosNama", "errorKosNama", "Isi nama lokasi, minimal 3 huruf");
    pertama = pertama || "kosNama";
  }
  if (latTeks === "" || lngTeks === "") {
    tandaiError("kosLat", "errorKosLat", "Pakai tombol Gunakan lokasi saat ini, atau isi lintang dan bujur");
    document.getElementById("detailKoordinat").open = true;
    pertama = pertama || "kosLat";
  } else if (isNaN(lat) || isNaN(lng)) {
    tandaiError("kosLat", "errorKosLat", "Koordinat harus angka, misalnya -2.986 dan 104.731");
    document.getElementById("detailKoordinat").open = true;
    pertama = pertama || "kosLat";
  } else if (jarakMeter(daftarKos[0], { lat: lat, lng: lng }) > 3000) {
    tandaiError("kosLat", "errorKosLat", "Titik ini lebih dari 3 km dari Bukit Besar. FoodFinder baru mencakup sekitar Polsri dan Unsri Bukit");
    document.getElementById("detailKoordinat").open = true;
    pertama = pertama || "kosLat";
  }
  if (pertama) {
    document.getElementById(pertama).focus();
    return;
  }
  var kos = { id: buatKunci("kos-sendiri"), nama: nama.slice(0, 40), alamat: document.getElementById("kosAlamat").value.trim().slice(0, 80), lat: lat, lng: lng };
  data.kosSendiri.push(kos);
  data.kosId = kos.id;
  simpanData();
  document.getElementById("dialogKos").close();
  tampilkanKos();
  tampilkanToast(kos.nama + " ditambahkan dan dijadikan lokasi aktif");
}

function tampilkanRingkasanSaran() {
  var menunggu = data.saran.filter(function (s) { return s.status === "menunggu"; }).length;
  document.getElementById("ringkasSaranJudul").textContent = data.saran.length ? data.saran.length + " saran" : "Belum ada";
  document.getElementById("ringkasanSaran").textContent = data.saran.length ? data.saran.length + " saran terkirim · " + menunggu + " menunggu ditinjau" : "Belum ada saran. Warung langgananmu belum ada di FoodFinder? Sarankan di sini";
}

function eksporData() {
  var isi = JSON.stringify({ aplikasi: "FoodFinder", versi: 1, diekspor: new Date().toISOString(), data: data }, null, 2);
  var berkas = new Blob([isi], { type: "application/json" });
  var tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(berkas);
  tautan.download = "foodfinder-data-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(tautan);
  tautan.click();
  tautan.remove();
  setTimeout(function () { URL.revokeObjectURL(tautan.href); }, 1000);
  tampilkanToast("Data diekspor ke " + tautan.download);
}

function salinData() {
  salinTeks(JSON.stringify({ aplikasi: "FoodFinder", versi: 1, diekspor: new Date().toISOString(), data: data }), "Data disalin. Tempel ke catatan atau chat untuk cadangan");
}

function pilihImpor() {
  document.getElementById("berkasImpor").click();
}

function bacaImpor(input) {
  var berkas = input.files[0];
  var pesan = document.getElementById("pesanImpor");
  pesan.hidden = true;
  document.getElementById("konfirmasiImpor").hidden = true;
  if (!berkas) {
    return;
  }
  if (berkas.size > 1024 * 1024) {
    pesan.textContent = "File terlalu besar (maksimal 1 MB).";
    pesan.hidden = false;
    input.value = "";
    return;
  }
  var pembaca = new FileReader();
  pembaca.onload = function () {
    var isi;
    try {
      isi = JSON.parse(pembaca.result);
    } catch (e) {
      isi = null;
    }
    input.value = "";
    if (!isi || isi.aplikasi !== "FoodFinder" || !isi.data || typeof isi.data !== "object") {
      pesan.textContent = "File ini bukan cadangan FoodFinder yang valid. Pilih file hasil Ekspor data.";
      pesan.hidden = false;
      return;
    }
    dataImpor = rapikanData(isi.data);
    var ulasan = 0;
    for (var id in dataImpor.ulasanSaya) {
      ulasan += dataImpor.ulasanSaya[id].length;
    }
    document.getElementById("ringkasanImpor").textContent = "File berisi " + dataImpor.riwayat.length + " catatan makan, " + dataImpor.tersimpan.length + " warung tersimpan, " + ulasan + " ulasan, " + dataImpor.kosSendiri.length + " lokasi kos buatan, " + dataImpor.saran.length + " saran warung, " + dataImpor.masukan.length + " masukan. Data di perangkat ini akan diganti.";
    document.getElementById("konfirmasiImpor").hidden = false;
    document.getElementById("tombolTimpa").focus();
  };
  pembaca.readAsText(berkas);
}

function batalImpor() {
  dataImpor = null;
  document.getElementById("konfirmasiImpor").hidden = true;
  document.getElementById("tombolImpor").focus();
}

function timpaData() {
  if (!dataImpor) {
    return;
  }
  var lama = data;
  data = dataImpor;
  dataImpor = null;
  simpanData();
  document.getElementById("konfirmasiImpor").hidden = true;
  terapkanTema();
  tampilkanHalaman();
  tampilkanToast("Data berhasil diimpor", function () {
    data = lama;
    simpanData();
    terapkanTema();
    tampilkanHalaman();
  });
}

function tanyaHapusSemua() {
  document.getElementById("konfirmasiHapusSemua").hidden = false;
  document.getElementById("tombolYaHapusSemua").focus();
}

function batalHapusSemua() {
  document.getElementById("konfirmasiHapusSemua").hidden = true;
  document.getElementById("tombolHapusSemua").focus();
}

function hapusSemua() {
  var lama = data;
  data = dataAwal();
  data.riwayat = [];
  data.sudahPaham = lama.sudahPaham;
  simpanData();
  document.getElementById("konfirmasiHapusSemua").hidden = true;
  terapkanTema();
  tampilkanHalaman();
  tampilkanToast("Semua data dihapus", function () {
    data = lama;
    simpanData();
    terapkanTema();
    tampilkanHalaman();
  });
}

document.addEventListener("click", function (e) {
  var tautan = e.target.closest && e.target.closest('a[href="profil.html#kos"]');
  if (tautan && location.hash === "#kos") {
    bukaLipatanDariAlamat();
  }
});

function tampilkanHalaman() {
  tampilkanIdentitas();
  tampilkanTema();
  tampilkanBudgetProfil();
  tampilkanDiet();
  tampilkanKos();
  tampilkanRingkasanSaran();
}

// Tautan seperti profil.html#kos membuka bagian yang dituju.
function bukaLipatanDariAlamat() {
  var id = location.hash.slice(1).replace(/[^A-Za-z]/g, "");
  var kartu = id && document.getElementById(id);
  if (!kartu || !kartu.classList.contains("lipat-kartu")) {
    return;
  }
  kartu.open = true;
  requestAnimationFrame(function () {
    kartu.scrollIntoView();
  });
}

window.addEventListener("hashchange", bukaLipatanDariAlamat);

mulaiHalaman("profil");
bukaLipatanDariAlamat();
