var GERAK_AKTIF = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

if (GERAK_AKTIF) {
  gsap.registerPlugin(ScrollTrigger);
  PEMILIH_MUNCUL = "main > .bagian, main > .kotak, main > section:not(.hero-makanan):not(.pita-menu), .sesi-filter, .baris-riwayat";
}

var mmGerak = null;

function bolehBergerak() {
  return GERAK_AKTIF && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function gerakBatch(el, wadah) {
  if (wadah && wadah.pemicuGerak) {
    for (var j = 0; j < wadah.pemicuGerak.length; j++) {
      wadah.pemicuGerak[j].kill();
    }
  }
  if (!el.length) {
    return [];
  }
  for (var i = 0; i < el.length; i++) {
    el[i].sudahMuncul = true;
  }
  gsap.killTweensOf(el);
  gsap.set(el, { opacity: 0, y: 32, scale: 0.97 });
  var pemicu = ScrollTrigger.batch(el, {
    start: "top 94%",
    once: true,
    onEnter: function (kelompok) {
      gsap.to(kelompok, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out", stagger: 0.07, overwrite: true, clearProps: "transform,opacity" });
    }
  });
  if (wadah) {
    wadah.pemicuGerak = pemicu;
  }
  return pemicu;
}

function gerakMunculBertahap(pemilih) {
  gerakBatch(gsap.utils.toArray(pemilih), null);
}

function gerakKartu(wadah) {
  if (!bolehBergerak() || !wadah) {
    return false;
  }
  var kartu = wadah.querySelectorAll(".kartu-warung:not(.kartu-skeleton)");
  gerakBatch(Array.prototype.slice.call(kartu), wadah);
  return kartu.length > 0;
}

function gerakBanner() {
  var banner = document.querySelector(".banner-halaman");
  if (!banner) {
    return;
  }
  var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(banner.querySelector(".label-banner"), { x: -20, opacity: 0, duration: 0.5 })
    .from(banner.querySelector("h1"), { y: 26, opacity: 0, duration: 0.7 }, "-=0.25");
  var p = banner.querySelector(":scope > p:not(.label-banner)");
  if (p) {
    tl.from(p, { y: 14, opacity: 0, duration: 0.5 }, "-=0.4");
  }
  tl.from(banner.querySelector(".ikon-banner .ilustrasi"), { scale: 0, rotate: -60, transformOrigin: "50% 50%", duration: 0.9, ease: "back.out(1.8)" }, 0.1)
    .from(banner.querySelectorAll(".hias-kecil .ilustrasi"), { scale: 0, transformOrigin: "50% 50%", stagger: 0.12, duration: 0.5, ease: "back.out(2.2)" }, 0.45);
}

function gerakMagnet() {
  if (!window.matchMedia("(pointer: fine)").matches) {
    return;
  }
  var tombol = document.querySelectorAll(".rek-aksi .tombol.utama, .tombol-filter-utama, #tombolAcak, .slide-tombol");
  for (var i = 0; i < tombol.length; i++) {
    pasangMagnet(tombol[i]);
  }
}

function pasangMagnet(el) {
  if (el.adaMagnet) {
    return;
  }
  el.adaMagnet = true;
  var keX = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
  var keY = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
  el.addEventListener("pointermove", function (e) {
    var r = el.getBoundingClientRect();
    keX((e.clientX - r.left - r.width / 2) * 0.22);
    keY((e.clientY - r.top - r.height / 2) * 0.35);
  });
  el.addEventListener("pointerleave", function () {
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  });
}

function gerakSponsor() {
  var s = document.getElementById("bannerSponsor");
  if (!s) {
    return;
  }
  s.sudahMuncul = true;
  gsap.from(s, { scale: 0.92, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: s, start: "top 90%", once: true } });
}

function gerakParalaks() {
  var banner = document.querySelector(".banner-halaman");
  if (!banner) {
    return;
  }
  var kecil = window.matchMedia("(max-width: 640px)").matches;
  var k = kecil ? 0.5 : 1;
  var lapisan = [
    [banner, "--par-bg", -18, 18],
    [banner.querySelector(".ikon-banner"), "--par-y", -8, 22],
    [banner.querySelector(".hias-kecil.h0"), "--par-y", 16, -24],
    [banner.querySelector(".hias-kecil.h1"), "--par-y", -4, 30],
    [banner.querySelector(".hias-kecil.h2"), "--par-y", 6, -26]
  ];
  for (var i = 0; i < lapisan.length; i++) {
    var el = lapisan[i][0];
    if (!el) {
      continue;
    }
    var dari = {};
    var ke = { ease: "none", scrollTrigger: { trigger: banner, start: "top bottom", end: "bottom top", scrub: 0.6 } };
    dari[lapisan[i][1]] = lapisan[i][2] * k + "px";
    ke[lapisan[i][1]] = lapisan[i][3] * k + "px";
    gsap.fromTo(el, dari, ke);
  }
}

function gerakDetail() {
  var atas = document.getElementById("atasDetail");
  if (!atas) {
    return;
  }
  var k = window.matchMedia("(max-width: 640px)").matches ? 0.6 : 1;
  gsap.fromTo(atas, { "--par-y": "0px" }, { "--par-y": 70 * k + "px", ease: "none", scrollTrigger: { trigger: atas, start: "top top", end: "bottom top", scrub: 0.5 } });
  gsap.fromTo(atas, { "--par-teks": "0px" }, { "--par-teks": -36 * k + "px", ease: "none", scrollTrigger: { trigger: atas, start: "top top", end: "bottom top", scrub: 0.5 } });
}

function mulaiGerak(halaman) {
  if (!GERAK_AKTIF) {
    return;
  }
  mmGerak = gsap.matchMedia();
  mmGerak.add("(prefers-reduced-motion: no-preference)", function () {
    if (halaman === "beranda") {
      gerakMunculBertahap("#kategori .ubin-kategori");
      gerakSponsor();
    } else {
      gerakBanner();
    }
    gerakMagnet();
    if (halaman === "detail") {
      gerakDetail();
    } else if (halaman !== "beranda") {
      gerakParalaks();
    }
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
  });
}
