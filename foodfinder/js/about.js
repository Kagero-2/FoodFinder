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
  var jenis = document.getElementById("jenisMasukan").value;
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
  kotak.hidden = jumlah === 0;
  if (jumlah === 0) {
    return;
  }
  var html = '<div class="baris-antara"><h3 id="judulMasukanTersimpan">Masukan tersimpan di perangkat ini (' + jumlah + ')</h3><button type="button" class="tombol" onclick="salinSemuaMasukan()">' + ikon("copy", 18) + "Salin semua</button></div>";
  html += '<p class="kecil-teks">Belum terkirim ke tim. Simpan atau salin untuk dikirim sendiri.</p><ul class="daftar-polos" style="gap:10px">';
  for (var i = 0; i < data.masukan.length; i++) {
    var m = data.masukan[i];
    html += '<li class="kotak-isi kolom" style="gap:6px"><div class="baris-antara"><p class="kecil-teks tebal">' + aman(m.jenis) + " · " + tanggalPendek(m.waktu) + '</p><button type="button" class="tombol-teks" onclick="hapusMasukan(\'' + m.kunci + '\')">Hapus<span class="sr"> masukan ' + aman(m.jenis) + "</span></button></div><p>" + aman(m.isi) + "</p></li>";
  }
  html += "</ul>";
  kotak.innerHTML = html;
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
  document.getElementById("jenisMasukan").value = "Info warung berubah";
  document.getElementById("isiMasukan").value = "Info " + w.nama + " berubah: ";
  hitungMasukan();
  setTimeout(function () {
    var area = document.getElementById("isiMasukan");
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
  }, 100);
}

mulaiHalaman("");
tampilkanMasukanTersimpan();
isiDariLaporan();
