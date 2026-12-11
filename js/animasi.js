var KURANG_GERAK = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

var BANNER_HALAMAN = {
  warung: { utama: "Rumahan", hias: ["Pempek", "Soto & Bakso", "Martabak"], teks: "20 warung di sekitar kampus" },
  jurnal: { utama: "Sayuran", hias: ["Bubur", "Nasi Goreng & Bowl", "Pindang"], teks: "Catat makan, pantau budget" },
  peta: { utama: "Pempek", hias: ["Ayam & Lele", "Bubur", "Sarapan"], teks: "Lihat warung terdekat dari kos" },
  profil: { utama: "Bubur", hias: ["Martabak", "Sayuran", "Pempek"], teks: "Atur budget, kos, dan selera" },
  saran: { utama: "Martabak", hias: ["Lakso & Burgo", "Rumahan", "Soto & Bakso"], teks: "Bantu teman menemukan warung enak" },
  about: { utama: "Soto & Bakso", hias: ["Pempek", "Pindang", "Nasi Goreng & Bowl"], teks: "Cara pakai & cerita FoodFinder" }
};

function pasangBannerHalaman(halaman) {
  var atur = BANNER_HALAMAN[halaman];
  var h1 = document.querySelector("#konten h1");
  if (!atur || !h1 || h1.closest(".banner-halaman") || h1.closest(".layar-kunci")) {
    return;
  }
  var induk = h1.parentNode;
  var wadah;
  var hanyaJudul = induk.id !== "konten" && Array.prototype.every.call(induk.children, function (el) {
    return el.tagName === "H1" || el.tagName === "P";
  });
  if (hanyaJudul) {
    wadah = induk;
  } else {
    wadah = document.createElement("div");
    induk.insertBefore(wadah, h1);
    wadah.appendChild(h1);
    var berikut = wadah.nextElementSibling;
    if (berikut && berikut.tagName === "P") {
      wadah.appendChild(berikut);
    }
  }
  wadah.classList.add("banner-halaman");
  var hias = '<div class="hias-banner" aria-hidden="true"><span class="ikon-banner">' + ilustrasiMakanan(atur.utama) + "</span>";
  for (var i = 0; i < atur.hias.length; i++) {
    hias += '<span class="hias-kecil h' + i + '">' + ilustrasiMakanan(atur.hias[i]) + "</span>";
  }
  hias += "</div>";
  wadah.insertAdjacentHTML("beforeend", hias);
  wadah.insertAdjacentHTML("afterbegin", '<p class="label-banner">' + ikon("bowl", 14) + aman(atur.teks) + "</p>");
}

function pitaMenu() {
  var hero = document.querySelector(".hero-makanan");
  if (!hero || document.getElementById("pitaMenu")) {
    return;
  }
  var urut = daftarWarung.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 12);
  var isi = "";
  for (var i = 0; i < urut.length; i++) {
    var dasar = "assets/img/warung/" + urut[i].id;
    isi += '<a class="item-pita" href="detail.html?id=' + urut[i].id + '">' + '<span class="ilus-pita">' + ilustrasiMakanan(urut[i].kategori, 26) +
      '<img class="foto-pita" data-dasar="' + dasar + '" alt="" decoding="async">' +
      "</span>" + "<span>" + aman(urut[i].menuAndalan) + "</span><strong>" + ribu(urut[i].harga) + "</strong></a>";
  }
  var pita = document.createElement("section");
  pita.id = "pitaMenu";
  pita.className = "pita-menu";
  pita.setAttribute("aria-label", "Menu andalan warung terpopuler");
  var salinan = isi.replace(/<a /g, '<a tabindex="-1" ').replace(/<img class="foto-pita"[^>]*>/g, "");
  pita.innerHTML = '<div class="jalur-pita"><div class="isi-pita">' + isi + '</div><div class="isi-pita" aria-hidden="true">' + salinan + "</div></div>";
  hero.parentNode.insertBefore(pita, hero.nextSibling);
  if (document.readyState === "complete") {
    muatFotoPita(pita);
  } else {
    window.addEventListener("load", function () {
      muatFotoPita(pita);
    });
  }
}

function muatFotoPita(pita) {
  var isi = pita.querySelectorAll(".isi-pita");
  var foto = isi[0].querySelectorAll(".foto-pita");
  Array.prototype.forEach.call(foto, function (img, n) {
    img.onload = function () {
      img.parentNode.classList.add("ada-foto");
      var kembar = isi[1] && isi[1].querySelectorAll(".ilus-pita")[n];
      if (kembar) {
        var salin = img.cloneNode(false);
        salin.removeAttribute("data-dasar");
        kembar.appendChild(salin);
        kembar.classList.add("ada-foto");
      }
    };
    img.onerror = function () {
      if (!cobaFotoLain(img)) {
        img.remove();
      }
    };
    img.src = img.getAttribute("data-dasar") + "." + EKSTENSI_FOTO[0];
  });
}

function ledakanHati(tombol) {
  if (KURANG_GERAK || !tombol) {
    return;
  }
  var warna = ["#7A3E1D", "#F2A516", "#276B3F", "#E0A040", "#F2A516", "#7A3E1D"];
  for (var i = 0; i < 8; i++) {
    var p = document.createElement("span");
    p.className = "partikel";
    p.setAttribute("aria-hidden", "true");
    var sudut = (i / 8) * Math.PI * 2;
    p.style.setProperty("--dx", Math.round(Math.cos(sudut) * 26) + "px");
    p.style.setProperty("--dy", Math.round(Math.sin(sudut) * 26) + "px");
    p.style.background = warna[i % warna.length];
    tombol.appendChild(p);
    setTimeout(function (el) {
      return function () {
        el.remove();
      };
    }(p), 700);
  }
}

function mesinAcak(semuaNama, pilihan, selesai) {
  if (KURANG_GERAK) {
    selesai();
    return;
  }
  var lama = document.getElementById("mesinAcak");
  if (lama) {
    lama.remove();
  }
  var kotak = document.createElement("div");
  kotak.id = "mesinAcak";
  kotak.className = "mesin-acak";
  kotak.setAttribute("aria-hidden", "true");
  kotak.innerHTML = '<div class="kartu-mesin"><span class="mangkuk-mesin">' + ikon("bowl", 40) + '</span><p class="judul-mesin">Lagi diacak…</p><div class="jendela-mesin"><span class="nama-mesin"></span></div></div>';
  document.body.appendChild(kotak);
  var nama = kotak.querySelector(".nama-mesin");
  var langkah = 0;
  var total = 16;
  function putar() {
    langkah++;
    if (langkah >= total) {
      nama.textContent = pilihan;
      nama.classList.add("dapat");
      kotak.querySelector(".judul-mesin").textContent = "Hari ini makan di…";
      kotak.classList.add("selesai");
      setTimeout(function () {
        kotak.classList.add("tutup");
        setTimeout(function () {
          kotak.remove();
          selesai();
        }, 260);
      }, 900);
      return;
    }
    nama.textContent = semuaNama[Math.floor(Math.random() * semuaNama.length)];
    nama.classList.remove("gulir");
    void nama.offsetWidth;
    nama.classList.add("gulir");
    setTimeout(putar, 40 + langkah * langkah * 1.2);
  }
  putar();
}

function uapDetail() {
  var foto = document.querySelector(".foto-besar");
  if (!foto || foto.querySelector(".uap")) {
    return;
  }
  foto.insertAdjacentHTML("beforeend", '<span class="uap uap-detail" aria-hidden="true"><svg viewBox="0 0 120 60" focusable="false"><path d="M30 58 C20 46 40 38 30 24 C22 14 34 8 30 2"/><path d="M60 58 C50 46 70 38 60 24 C52 14 64 8 60 2"/><path d="M90 58 C80 46 100 38 90 24 C82 14 94 8 90 2"/></svg></span>');
}

var SEBARAN_BADAN = [
  ["Pempek", 20, 16, 70, -14], ["Bubur", 200, 40, 60, 10], ["Soto & Bakso", 110, 150, 64, -6],
  ["Martabak", 290, 190, 56, 16], ["Sayuran", 24, 250, 58, 8], ["Nasi Goreng & Bowl", 190, 290, 66, -12],
  ["Pindang", 300, 10, 52, -20], ["Ayam & Lele", 120, 40, 48, 22]
];
var SEBARAN_HEADER = [
  ["Pempek", 10, 6, 46, -12], ["Bubur", 150, 70, 40, 14], ["Martabak", 260, 8, 42, -8],
  ["Soto & Bakso", 370, 60, 44, 10], ["Nasi Goreng & Bowl", 480, 4, 44, -16], ["Pindang", 590, 66, 40, 8]
];

function ubinPola(sebaran, lebar, tinggi, keburaman) {
  var isi = "";
  for (var i = 0; i < sebaran.length; i++) {
    var s = sebaran[i];
    var svg = (ILUSTRASI[s[0]] || ILUSTRASI.Rumahan)();
    var skala = s[3] / 120;
    isi += '<g transform="translate(' + s[1] + " " + s[2] + ") rotate(" + s[4] + " " + s[3] / 2 + " " + s[3] / 2 + ") scale(" + skala + ')">' + svg + "</g>";
  }
  var ubin = '<svg xmlns="http://www.w3.org/2000/svg" width="' + lebar + '" height="' + tinggi + '" viewBox="0 0 ' + lebar + " " + tinggi + '"><g opacity="' + keburaman + '">' + isi + "</g></svg>";
  return 'url("data:image/svg+xml,' + encodeURIComponent(ubin) + '")';
}

function pasangPolaLatar() {
  if (typeof ilustrasiMakanan !== "function") {
    return;
  }
  var akar = document.documentElement.style;
  akar.setProperty("--pola-badan", ubinPola(SEBARAN_BADAN, 380, 380, 0.17));
  akar.setProperty("--pola-badan-gelap", ubinPola(SEBARAN_BADAN, 380, 380, 0.1));
  akar.setProperty("--pola-header", ubinPola(SEBARAN_HEADER, 680, 120, 0.3));
  akar.setProperty("--pola-header-hp", ubinPola(SEBARAN_HEADER, 680, 120, 0.14));
}

pasangPolaLatar();

function namaBerkas() {
  var nama = location.pathname.split("/").pop().replace(/\.html$/, "");
  return nama === "" || nama === "index" ? "beranda" : nama;
}

function mulaiAnimasi() {
  var halaman = namaBerkas();
  document.documentElement.classList.add("tema-makanan");
  pasangBannerHalaman(halaman);
  if (halaman === "beranda") {
    pitaMenu();
  }
  if (halaman === "detail") {
    uapDetail();
  }
  pasangHitung();
  pasangTandaChip();
  if (typeof mulaiGerak === "function") {
    mulaiGerak(halaman);
  }
}

function formatHitung(nilai, format) {
  if (format === "rp") {
    return rupiah(nilai);
  }
  return Math.round(nilai) + "×";
}

function jalankanHitung(el) {
  var akhir = Number(el.getAttribute("data-hitung"));
  var format = el.getAttribute("data-format");
  var mulai = null;
  var lama = 900;
  function langkah(waktu) {
    if (mulai === null) {
      mulai = waktu;
    }
    var t = Math.min(1, (waktu - mulai) / lama);
    var halus = 1 - Math.pow(1 - t, 3);
    el.textContent = formatHitung(akhir * halus, format);
    if (t < 1) {
      requestAnimationFrame(langkah);
    } else {
      el.textContent = formatHitung(akhir, format);
    }
  }
  requestAnimationFrame(langkah);
}

function pasangHitung() {
  if (KURANG_GERAK || !("IntersectionObserver" in window)) {
    return;
  }
  var pengamat = new IntersectionObserver(function (daftar) {
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].isIntersecting) {
        pengamat.unobserve(daftar[i].target);
        if (Number(daftar[i].target.getAttribute("data-hitung")) > 0) {
          jalankanHitung(daftar[i].target);
        }
      }
    }
  }, { threshold: 0.6 });
  function pindai() {
    var baru = document.querySelectorAll("[data-hitung]:not([data-hitung-sudah])");
    for (var i = 0; i < baru.length; i++) {
      baru[i].setAttribute("data-hitung-sudah", "ya");
      pengamat.observe(baru[i]);
    }
  }
  pindai();
  var akar = document.getElementById("konten") || document.body;
  new MutationObserver(pindai).observe(akar, { childList: true, subtree: true });
}

function pasangTandaChip() {
  document.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest(".chip") : null;
    if (!chip || !chip.parentElement) {
      return;
    }
    var wadah = chip.parentElement;
    var indeks = Array.prototype.indexOf.call(wadah.children, chip);
    setTimeout(function () {
      var baru = wadah.children[indeks];
      if (!baru || baru.getAttribute("aria-pressed") !== "true") {
        return;
      }
      var tanda = baru.querySelector("svg");
      if (tanda) {
        tanda.classList.add("tanda-baru");
        setTimeout(function () {
          tanda.classList.remove("tanda-baru");
        }, 500);
      }
    }, 30);
  }, true);
}
