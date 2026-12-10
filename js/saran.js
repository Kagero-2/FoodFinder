var statusSaran = {
  menunggu: { nama: "Menunggu ditinjau", warna: "#D97706" },
  disetujui: { nama: "Disetujui", warna: "#2A9D8F" },
  ditolak: { nama: "Tidak disetujui", warna: "#DC2626" }
};

function isiPilihan() {
  var kategori = '<option value="">Pilih jenis…</option>';
  for (var i = 0; i < kategoriSaran.length; i++) {
    kategori += '<option value="' + kategoriSaran[i] + '">' + kategoriSaran[i] + "</option>";
  }
  document.getElementById("saranKategori").innerHTML = kategori;
  var jam = '<option value="">—</option>';
  for (var h = 0; h < 24; h++) {
    jam += '<option value="' + h + '">' + String(h).padStart(2, "0") + ".00</option>";
  }
  document.getElementById("saranBuka").innerHTML = jam;
  document.getElementById("saranTutup").innerHTML = jam;
}

function hurufSaja(teks) {
  return teks.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function bersihkanError() {
  var error = document.querySelectorAll("#formSaran .error");
  for (var i = 0; i < error.length; i++) {
    error[i].hidden = true;
  }
  var isian = document.querySelectorAll("#formSaran input, #formSaran select, #formSaran textarea");
  for (var j = 0; j < isian.length; j++) {
    isian[j].removeAttribute("aria-invalid");
    isian[j].removeAttribute("aria-describedby");
  }
  document.getElementById("ringkasanError").hidden = true;
}

function tandai(idIsian, pesan) {
  var isian = document.getElementById(idIsian);
  var error = document.getElementById(idIsian + "Error");
  error.textContent = pesan;
  error.hidden = false;
  isian.setAttribute("aria-invalid", "true");
  isian.setAttribute("aria-describedby", idIsian + "Error");
}

function rapikanHarga() {
  var input = document.getElementById("saranHarga");
  var angka = ambilAngka(input.value);
  input.value = isNaN(angka) ? "" : Math.min(angka, 999999).toLocaleString("id-ID");
}

function hitungSaran() {
  document.getElementById("jumlahSaran").textContent = document.getElementById("saranCatatan").value.length + "/200";
}

function kirimSaran() {
  bersihkanError();
  document.getElementById("pesanBerhasil").hidden = true;
  var nama = document.getElementById("saranNama").value.trim();
  var kategori = document.getElementById("saranKategori").value;
  var menu = document.getElementById("saranMenu").value.trim();
  var harga = ambilAngka(document.getElementById("saranHarga").value);
  var tempat = document.getElementById("saranTempat").value.trim();
  var buka = document.getElementById("saranBuka").value;
  var tutup = document.getElementById("saranTutup").value;
  var catatan = document.getElementById("saranCatatan").value.trim();
  var salah = [];

  var sudahAda = null;
  for (var i = 0; i < daftarWarung.length; i++) {
    var a = hurufSaja(daftarWarung[i].nama);
    var b = hurufSaja(nama);
    if (a === b || (b.length >= 6 && a.indexOf(b) >= 0)) {
      sudahAda = daftarWarung[i];
    }
  }
  var pernah = null;
  for (var j = 0; j < data.saran.length; j++) {
    if (hurufSaja(data.saran[j].nama) === hurufSaja(nama) && data.saran[j].status !== "ditolak") {
      pernah = data.saran[j];
    }
  }

  if (nama.length < 3) {
    tandai("saranNama", "Isi nama warung, minimal 3 huruf");
    salah.push("saranNama");
  } else if (sudahAda) {
    tandai("saranNama", sudahAda.nama + " sudah ada di daftar FoodFinder");
    salah.push("saranNama");
  } else if (pernah) {
    tandai("saranNama", "Sudah kamu sarankan pada " + tanggalPendek(pernah.waktu) + ", statusnya " + statusSaran[pernah.status].nama.toLowerCase());
    salah.push("saranNama");
  }
  if (!kategori) {
    tandai("saranKategori", "Pilih jenis makanan");
    salah.push("saranKategori");
  }
  if (menu.length < 3) {
    tandai("saranMenu", 'Isi menu andalan, misalnya "Pempek lenjer + cuko"');
    salah.push("saranMenu");
  }
  if (isNaN(harga)) {
    tandai("saranHarga", "Isi harga mulai, misalnya 12.000");
    salah.push("saranHarga");
  } else if (harga < 1000 || harga > 200000) {
    tandai("saranHarga", "Harga mulai antara Rp 1.000 dan Rp 200.000");
    salah.push("saranHarga");
  }
  if (tempat.length < 5) {
    tandai("saranTempat", 'Isi alamat atau patokan, misalnya "Lorong Damai, 50 m dari gerbang kampus"');
    salah.push("saranTempat");
  }
  if ((buka === "") !== (tutup === "")) {
    tandai("saranBuka", "Isi jam buka dan jam tutup, atau kosongkan keduanya");
    salah.push("saranBuka");
  } else if (buka !== "" && buka === tutup) {
    tandai("saranBuka", "Jam buka dan jam tutup tidak boleh sama");
    salah.push("saranBuka");
  }

  if (salah.length > 0) {
    var ringkasan = document.getElementById("ringkasanError");
    ringkasan.textContent = salah.length + " isian perlu diperbaiki sebelum dikirim";
    ringkasan.hidden = false;
    document.getElementById(salah[0]).focus();
    return;
  }

  var saranBaru = {
    kunci: buatKunci("saran"),
    nama: nama.slice(0, 60),
    kategori: kategori,
    menu: menu.slice(0, 60),
    harga: harga,
    tempat: tempat.slice(0, 100),
    buka: buka === "" ? null : Number(buka),
    tutup: tutup === "" ? null : Number(tutup),
    catatan: catatan.slice(0, 200),
    waktu: Date.now(),
    status: "menunggu",
    catatanPeninjau: ""
  };
  var lama = data.saran.slice();
  data.saran.unshift(saranBaru);
  simpanData();
  document.getElementById("formSaran").reset();
  hitungSaran();
  var berhasil = document.getElementById("pesanBerhasil");
  berhasil.textContent = 'Terima kasih. "' + saranBaru.nama + '" masuk antrean dan akan ditinjau tim sebelum tampil di daftar warung.';
  berhasil.hidden = false;
  berhasil.focus();
  tampilkanHalaman();
  tampilkanToast('Saran "' + saranBaru.nama + '" terkirim ke antrean tinjauan', function () {
    data.saran = lama;
    simpanData();
    document.getElementById("pesanBerhasil").hidden = true;
    tampilkanHalaman();
  });
}

function tarikSaran(kunci) {
  var lama = data.saran.slice();
  var nama = "";
  data.saran = data.saran.filter(function (s) {
    if (s.kunci === kunci) {
      nama = s.nama;
      return false;
    }
    return true;
  });
  simpanData();
  tampilkanHalaman();
  tampilkanToast('Saran "' + nama + '" ditarik', function () {
    data.saran = lama;
    simpanData();
    tampilkanHalaman();
  });
  document.getElementById("judulDaftarSaran").focus();
}

function salinSaran() {
  var menunggu = data.saran.filter(function (s) { return s.status === "menunggu"; });
  var teks = "Saran warung baru FoodFinder (" + menunggu.length + "):\n";
  for (var i = 0; i < menunggu.length; i++) {
    var s = menunggu[i];
    teks += (i + 1) + ". " + s.nama + " (" + s.kategori + ") · " + s.menu + " · mulai " + rupiah(s.harga) + " · " + s.tempat;
    if (s.buka !== null) {
      teks += " · " + String(s.buka).padStart(2, "0") + ".00–" + String(s.tutup).padStart(2, "0") + ".00";
    }
    if (s.catatan) {
      teks += " · Catatan: " + s.catatan;
    }
    teks += "\n";
  }
  salinTeks(teks, "Daftar saran disalin. Tempel ke chat atau email tim peninjau");
}

var ILUS_SARAN = { "Mi & bakso": "Soto & Bakso", "Minuman & jajanan": "Sarapan", Lainnya: "Rumahan" };

function jam2(h) {
  return String(h).padStart(2, "0") + ".00";
}

function perbaruiPratinjau() {
  var nama = document.getElementById("saranNama").value.trim();
  var kategori = document.getElementById("saranKategori").value;
  var menu = document.getElementById("saranMenu").value.trim();
  var harga = ambilAngka(document.getElementById("saranHarga").value);
  var tempat = document.getElementById("saranTempat").value.trim();
  var buka = document.getElementById("saranBuka").value;
  var tutup = document.getElementById("saranTutup").value;
  var terisi = [nama, kategori, menu, harga > 0, tempat].filter(Boolean).length;
  var jamTeks = buka !== "" && tutup !== "" ? "Buka " + jam2(buka) + "–" + jam2(tutup) : "Jam buka belum diisi";
  document.getElementById("pratinjauSaran").innerHTML =
    '<article class="kartu-pratinjau">' +
    '<div class="foto-pratinjau">' + ilustrasiMakanan(ILUS_SARAN[kategori] || kategori || "Rumahan", 96) +
    '<span class="status-pratinjau">' + ikon("clock", 14) + "Menunggu ditinjau</span></div>" +
    '<div class="isi-pratinjau">' +
    '<span class="kat-pratinjau' + (kategori ? "" : " belum-isi") + '">' + aman(kategori || "Jenis makanan") + "</span>" +
    '<h3 class="' + (nama ? "" : "belum-isi") + '">' + aman(nama || "Nama warung") + "</h3>" +
    '<p class="' + (menu ? "" : "belum-isi") + '">' + aman(menu || "Menu andalan") + "</p>" +
    '<p class="harga-pratinjau' + (harga > 0 ? "" : " belum-isi") + '">' + (harga > 0 ? "Mulai " + rupiah(harga) : "Harga mulai") + "</p>" +
    '<p class="meta-pratinjau' + (tempat ? "" : " belum-isi") + '">' + ikon("pin", 14) + aman(tempat || "Alamat atau patokan") + "</p>" +
    '<p class="meta-pratinjau' + (buka !== "" && tutup !== "" ? "" : " belum-isi") + '">' + ikon("clock", 14) + jamTeks + "</p>" +
    "</div></article>";
  document.getElementById("kelengkapanSaran").textContent = terisi + "/5 wajib terisi";
  document.getElementById("kelengkapanSaran").classList.toggle("lengkap", terisi === 5);
  document.getElementById("barKelengkapan").style.width = terisi / 5 * 100 + "%";
}

function tampilkanHalaman() {
  perbaruiPratinjau();
  var bagian = document.getElementById("bagianDaftar");
  if (data.saran.length === 0) {
    bagian.hidden = true;
    return;
  }
  bagian.hidden = false;
  document.getElementById("judulDaftarSaran").textContent = "Saranmu (" + data.saran.length + ")";
  var html = "";
  var adaMenunggu = false;
  for (var i = 0; i < data.saran.length; i++) {
    var s = data.saran[i];
    var st = statusSaran[s.status];
    if (s.status === "menunggu") {
      adaMenunggu = true;
    }
    html += '<li class="kotak" style="gap:4px"><div class="baris-antara" style="align-items:flex-start"><p class="tebal">' + aman(s.nama) + '</p><span class="status-saran"><span class="titik" style="background:' + st.warna + '"></span>' + st.nama + "</span></div>";
    html += '<p class="menu">' + aman(s.kategori) + " · mulai " + rupiah(s.harga) + (s.buka !== null ? " · " + String(s.buka).padStart(2, "0") + ".00–" + String(s.tutup).padStart(2, "0") + ".00" : "") + "</p>";
    html += '<p class="kecil-teks">' + aman(s.tempat) + " · Dikirim " + tanggalPendek(s.waktu) + "</p>";
    if (s.catatanPeninjau) {
      html += '<p class="menu">Catatan peninjau: ' + aman(s.catatanPeninjau) + "</p>";
    }
    if (s.status === "menunggu") {
      html += '<button type="button" class="tombol-teks" style="align-self:flex-start;color:var(--red)" aria-label="Tarik saran ' + aman(s.nama) + '" onclick="tarikSaran(\'' + s.kunci + '\')">Tarik saran</button>';
    }
    html += "</li>";
  }
  document.getElementById("daftarSaran").innerHTML = html;
  document.getElementById("tombolSalinSaran").hidden = !adaMenunggu;
}

isiPilihan();
document.getElementById("formSaran").addEventListener("input", perbaruiPratinjau);
document.getElementById("formSaran").addEventListener("change", perbaruiPratinjau);
Array.prototype.forEach.call(document.querySelectorAll(".ikon-tips"), function (el) {
  el.innerHTML = ikon(el.getAttribute("data-ikon"), 18);
});
mulaiHalaman("");
