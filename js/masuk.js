var modeMasuk = "masuk";
var sedangKirim = false;
var salahSandi = 0;
var nomorKutipan = 0;

var daftarKutipan = [
  ["Sekarang tahu persis sisa uang makan sampai akhir minggu.", "Rani, Teknik Sipil"],
  ["Rekap 30 harinya bikin sadar kurang makan sayur.", "Dimas, Akuntansi"],
  ["Nyari pempek dekat kos jadi cepat banget.", "Salsa, Manajemen Informatika"]
];

function alamatKembali() {
  var kembali = new URLSearchParams(location.search).get("kembali") || "index.html";
  if (!/^[a-z]+\.html([?#].*)?$/.test(kembali) || kembali.indexOf("masuk.html") === 0) {
    return "index.html";
  }
  return kembali;
}

function isiIkonHalaman() {
  var tempat = document.querySelectorAll("[data-ikon]");
  for (var i = 0; i < tempat.length; i++) {
    tempat[i].innerHTML = ikon(tempat[i].getAttribute("data-ikon"), 20);
  }
  var sajian = document.querySelectorAll(".sajian-sambut [data-ilus]");
  for (var k = 0; k < sajian.length; k++) {
    sajian[k].innerHTML = ilustrasiMakanan(sajian[k].getAttribute("data-ilus"));
  }
}

function tampilkanKutipan() {
  var k = daftarKutipan[nomorKutipan];
  var kotak = document.getElementById("kutipan");
  kotak.innerHTML = "<p>&ldquo;" + aman(k[0]) + "&rdquo;</p><span>" + aman(k[1]) + " · contoh ilustratif</span>";
  kotak.classList.remove("ganti-kutipan");
  void kotak.offsetWidth;
  kotak.classList.add("ganti-kutipan");
}

function gantiMode(mode) {
  modeMasuk = mode;
  var daftar = mode === "daftar";
  var tabMasuk = document.getElementById("tabMasuk");
  var tabDaftar = document.getElementById("tabDaftar");
  tabMasuk.setAttribute("aria-selected", daftar ? "false" : "true");
  tabDaftar.setAttribute("aria-selected", daftar ? "true" : "false");
  tabMasuk.tabIndex = daftar ? -1 : 0;
  tabDaftar.tabIndex = daftar ? 0 : -1;
  document.querySelector(".tab-masuk").classList.toggle("kanan", daftar);
  document.getElementById("panelMasuk").setAttribute("aria-labelledby", daftar ? "tabDaftar" : "tabMasuk");
  document.getElementById("judulMasuk").textContent = daftar ? "Buat akun FoodFinder" : "Selamat datang kembali";
  document.getElementById("subMasuk").textContent = daftar ? "Gratis, cuma butuh 30 detik. Jurnal dan rekapmu langsung aktif." : "Masuk untuk lanjut mencatat makan dan melihat rekapmu.";
  document.getElementById("bidangNama").hidden = !daftar;
  document.getElementById("kekuatan").hidden = !daftar;
  document.getElementById("labelSetuju").hidden = !daftar;
  document.getElementById("labelIngat").hidden = daftar;
  document.getElementById("tombolLupa").hidden = daftar;
  document.getElementById("infoLupa").hidden = true;
  document.getElementById("tombolLupa").setAttribute("aria-expanded", "false");
  document.getElementById("sandiAkun").setAttribute("autocomplete", daftar ? "new-password" : "current-password");
  document.getElementById("teksKirim").textContent = daftar ? "Daftar sekarang" : "Masuk";
  if (daftar) {
    document.getElementById("ajakGanti").innerHTML = 'Sudah punya akun? <button type="button" class="tombol-teks" onclick="gantiMode(\'masuk\')">Masuk di sini</button>';
  } else {
    document.getElementById("ajakGanti").innerHTML = 'Belum punya akun? <button type="button" class="tombol-teks" onclick="gantiMode(\'daftar\')">Daftar gratis</button>';
  }
  var semua = ["namaAkun", "emailAkun", "sandiAkun", "setujuSyarat"];
  for (var i = 0; i < semua.length; i++) {
    bersihkanError(semua[i]);
  }
  document.getElementById("pesanUmum").hidden = true;
  ketikSandi();
  var param = new URLSearchParams(location.search);
  if (daftar) {
    param.set("mode", "daftar");
  } else {
    param.delete("mode");
  }
  var baru = param.toString();
  history.replaceState(null, "", "masuk.html" + (baru ? "?" + baru : ""));
}

function tombolTab(event) {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    var tujuan = modeMasuk === "masuk" ? "daftar" : "masuk";
    gantiMode(tujuan);
    document.getElementById(tujuan === "daftar" ? "tabDaftar" : "tabMasuk").focus();
  }
}

function idError(id) {
  var peta = { namaAkun: "errNama", emailAkun: "errEmail", sandiAkun: "errSandi", setujuSyarat: "errSetuju" };
  return peta[id];
}

function tandaiError(id, pesan) {
  var input = document.getElementById(id);
  var err = document.getElementById(idError(id));
  input.setAttribute("aria-invalid", "true");
  err.innerHTML = ikon("alert", 16) + "<span>" + aman(pesan) + "</span>";
  err.hidden = false;
  var bidang = input.closest(".bidang");
  if (bidang) {
    bidang.classList.add("salah");
  }
}

function bersihkanError(id) {
  var input = document.getElementById(id);
  input.removeAttribute("aria-invalid");
  document.getElementById(idError(id)).hidden = true;
  var bidang = input.closest(".bidang");
  if (bidang) {
    bidang.classList.remove("salah");
  }
}

function nilaiSandi(sandi) {
  var syarat = {
    panjang: sandi.length >= 8,
    angka: /[0-9]/.test(sandi),
    huruf: /[a-z]/.test(sandi) && /[A-Z]/.test(sandi)
  };
  var skor = 0;
  if (sandi.length > 0) {
    skor = 1;
  }
  if (syarat.panjang) {
    skor++;
  }
  if (syarat.angka) {
    skor++;
  }
  if (syarat.huruf && syarat.panjang) {
    skor++;
  }
  syarat.skor = Math.min(4, skor);
  return syarat;
}

function ketikSandi() {
  bersihkanError("sandiAkun");
  var sandi = document.getElementById("sandiAkun").value;
  var hasil = nilaiSandi(sandi);
  var kotak = document.getElementById("kekuatan");
  kotak.className = "kekuatan skor-" + hasil.skor;
  var nama = ["belum diisi", "lemah", "cukup", "kuat", "sangat kuat"];
  document.getElementById("teksKuat").textContent = "Kekuatan kata sandi: " + nama[hasil.skor];
  var daftar = [["syaratPanjang", hasil.panjang], ["syaratAngka", hasil.angka], ["syaratHuruf", hasil.huruf]];
  for (var i = 0; i < daftar.length; i++) {
    var li = document.getElementById(daftar[i][0]);
    li.classList.toggle("lolos", daftar[i][1]);
    li.innerHTML = ikon(daftar[i][1] ? "check" : "minus", 14) + li.textContent;
  }
}

function cekCaps(event) {
  if (!event.getModifierState) {
    return;
  }
  var caps = event.getModifierState("CapsLock");
  var kotak = document.getElementById("capsSandi");
  kotak.hidden = !caps;
  kotak.innerHTML = caps ? ikon("alert", 16) + "<span>Caps Lock sedang aktif</span>" : "";
}

function gantiLihatSandi() {
  var input = document.getElementById("sandiAkun");
  var tombol = document.getElementById("lihatSandi");
  var lihat = input.type === "password";
  input.type = lihat ? "text" : "password";
  tombol.setAttribute("aria-pressed", lihat ? "true" : "false");
  tombol.setAttribute("aria-label", lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
  tombol.innerHTML = ikon(lihat ? "eyeOff" : "eye", 20);
}

function lupaSandi() {
  var info = document.getElementById("infoLupa");
  var tombol = document.getElementById("tombolLupa");
  var buka = info.hidden;
  info.hidden = !buka;
  tombol.setAttribute("aria-expanded", buka ? "true" : "false");
  info.innerHTML = ikon("info", 18) + "<span>Atur ulang kata sandi lewat email akan tersedia setelah FoodFinder tersambung ke server. Untuk sekarang, kamu bisa daftar ulang dengan email lain atau pakai akun demo.</span>";
}

function getarkan() {
  var kartu = document.querySelector(".kartu-masuk");
  kartu.classList.remove("getar");
  void kartu.offsetWidth;
  kartu.classList.add("getar");
}

function tampilkanPesanUmum(html) {
  var kotak = document.getElementById("pesanUmum");
  kotak.innerHTML = ikon("alert", 18) + "<div>" + html + "</div>";
  kotak.hidden = false;
}

function kirimMasuk(event) {
  event.preventDefault();
  if (sedangKirim) {
    return;
  }
  document.getElementById("pesanUmum").hidden = true;
  var daftar = modeMasuk === "daftar";
  var nama = document.getElementById("namaAkun").value.trim();
  var email = document.getElementById("emailAkun").value.trim().toLowerCase();
  var sandi = document.getElementById("sandiAkun").value;
  var pertamaSalah = null;
  if (daftar && nama.length < 2) {
    tandaiError("namaAkun", "Isi nama panggilan minimal 2 huruf.");
    pertamaSalah = pertamaSalah || "namaAkun";
  }
  if (!email) {
    tandaiError("emailAkun", "Email belum diisi.");
    pertamaSalah = pertamaSalah || "emailAkun";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    tandaiError("emailAkun", "Format email belum benar, contoh: nama@kampus.ac.id");
    pertamaSalah = pertamaSalah || "emailAkun";
  }
  if (!sandi) {
    tandaiError("sandiAkun", "Kata sandi belum diisi.");
    pertamaSalah = pertamaSalah || "sandiAkun";
  } else if (daftar) {
    var nilai = nilaiSandi(sandi);
    if (!nilai.panjang || !nilai.angka) {
      tandaiError("sandiAkun", "Kata sandi minimal 8 karakter dan ada angkanya.");
      pertamaSalah = pertamaSalah || "sandiAkun";
    }
  }
  if (daftar && !document.getElementById("setujuSyarat").checked) {
    tandaiError("setujuSyarat", "Centang persetujuan dulu supaya rekapmu bisa disimpan.");
    pertamaSalah = pertamaSalah || "setujuSyarat";
  }
  if (!pertamaSalah) {
    var akun = cariAkun(email);
    if (daftar && akun) {
      tandaiError("emailAkun", "Email ini sudah terdaftar.");
      tampilkanPesanUmum('Email sudah punya akun. <button type="button" class="tombol-teks" onclick="gantiMode(\'masuk\')">Masuk saja</button>');
      pertamaSalah = "emailAkun";
    } else if (!daftar && !akun) {
      tandaiError("emailAkun", "Email ini belum terdaftar.");
      tampilkanPesanUmum('Belum punya akun? <button type="button" class="tombol-teks" onclick="gantiMode(\'daftar\')">Daftar dengan email ini</button>');
      pertamaSalah = "emailAkun";
    } else if (!daftar && !cocokSandi(akun, sandi)) {
      salahSandi++;
      tandaiError("sandiAkun", salahSandi >= 3 ? "Kata sandi masih salah. Cek Caps Lock atau tekan Lupa kata sandi." : "Kata sandi salah, coba lagi.");
      pertamaSalah = "sandiAkun";
    }
  }
  if (pertamaSalah) {
    getarkan();
    document.getElementById(pertamaSalah).focus();
    return;
  }
  sedangKirim = true;
  var tombol = document.getElementById("tombolKirim");
  tombol.classList.add("memuat");
  tombol.setAttribute("aria-busy", "true");
  document.getElementById("teksKirim").textContent = daftar ? "Membuat akun..." : "Memeriksa...";
  setTimeout(function () {
    selesaiMasuk(daftar, nama, email);
  }, 650);
}

function selesaiMasuk(daftar, nama, email) {
  try {
    if (daftar) {
      var simpan = JSON.parse(localStorage.getItem(KUNCI_AKUN) || "[]");
      if (!Array.isArray(simpan)) {
        simpan = [];
      }
      var garam = buatGaram();
      simpan.push({ nama: nama, email: email, garam: garam, hash: hashSandi(garam, document.getElementById("sandiAkun").value) });
      localStorage.setItem(KUNCI_AKUN, JSON.stringify(simpan));
    }
    if (!daftar) {
      upgradeSandiLama(email, document.getElementById("sandiAkun").value);
    }
    var ingat = daftar || document.getElementById("ingatSaya").checked;
    if (ingat) {
      localStorage.setItem(KUNCI_SESI, email);
      sessionStorage.removeItem(KUNCI_SESI);
    } else {
      localStorage.setItem(KUNCI_SESI, "");
      sessionStorage.setItem(KUNCI_SESI, email);
    }
    var akun = cariAkun(email);
    var sapa = akun ? akun.nama.split(" ")[0] : "";
    sessionStorage.setItem("foodfinder-pesan", daftar ? "Akun jadi! Selamat datang, " + sapa + "." : "Halo lagi, " + sapa + "! Kamu sudah masuk.");
  } catch (e) {
    sedangKirim = false;
    tampilkanPesanUmum("Browser ini tidak mengizinkan penyimpanan, jadi belum bisa masuk. Coba matikan mode privat.");
    return;
  }
  var tombol = document.getElementById("tombolKirim");
  tombol.classList.remove("memuat");
  tombol.classList.add("berhasil");
  document.getElementById("teksKirim").innerHTML = ikon("check", 20) + (daftar ? "Akun dibuat" : "Berhasil masuk");
  setTimeout(function () {
    location.href = alamatKembali();
  }, 500);
}

function isiDemo() {
  if (modeMasuk !== "masuk") {
    gantiMode("masuk");
  }
  var email = document.getElementById("emailAkun");
  var sandi = document.getElementById("sandiAkun");
  bersihkanError("emailAkun");
  bersihkanError("sandiAkun");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    email.value = AKUN_DEMO.email;
    sandi.value = AKUN_DEMO.sandi;
    document.getElementById("tombolKirim").focus();
    return;
  }
  email.value = "";
  sandi.value = "";
  var teks = AKUN_DEMO.email;
  var i = 0;
  var ketik = setInterval(function () {
    i++;
    if (i <= teks.length) {
      email.value = teks.slice(0, i);
    } else if (i - teks.length <= AKUN_DEMO.sandi.length) {
      sandi.value = AKUN_DEMO.sandi.slice(0, i - teks.length);
    } else {
      clearInterval(ketik);
      document.getElementById("tombolKirim").focus();
    }
  }, 28);
}

function tampilkanHalaman() {
}

function siapkanMasuk() {
  isiIkonHalaman();
  tampilkanKutipan();
  setInterval(function () {
    if (!document.hidden) {
      nomorKutipan = (nomorKutipan + 1) % daftarKutipan.length;
      tampilkanKutipan();
    }
  }, 5000);
  document.getElementById("lihatSandi").innerHTML = ikon("eye", 20);
  document.getElementById("tabMasuk").addEventListener("keydown", tombolTab);
  document.getElementById("tabDaftar").addEventListener("keydown", tombolTab);
  document.getElementById("lanjutTamu").href = alamatKembali();
  if (sudahMasuk()) {
    document.getElementById("isiForm").hidden = true;
    var info = document.getElementById("sudahMasukInfo");
    info.hidden = false;
    info.innerHTML = '<div class="kunci-hias" aria-hidden="true">' + ikon("check", 30) + '</div><h1 id="judulMasuk" tabindex="-1">Kamu sudah masuk</h1><p class="redup">Sebagai ' + aman(data.profil.nama) + " (" + aman(sesi) + ').</p><div class="baris"><a class="tombol utama" href="' + alamatKembali() + '">Lanjut</a><button type="button" class="tombol" onclick="keluarAkun()">Keluar</button></div>';
    return;
  }
  gantiMode(new URLSearchParams(location.search).get("mode") === "daftar" ? "daftar" : "masuk");
}

mulaiHalaman("masuk");
siapkanMasuk();
