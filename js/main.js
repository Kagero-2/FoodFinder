var KUNCI_SESI = "foodfinder-sesi";
var KUNCI_AKUN = "foodfinder-akun";
var AKUN_DEMO = { nama: "Budi Santoso", email: "budi@kampus.ac.id", sandi: "foodfinder123" };

function ambilSesi() {
  try {
    return localStorage.getItem(KUNCI_SESI) || sessionStorage.getItem(KUNCI_SESI) || "";
  } catch (e) {
    return "";
  }
}

var sesi = ambilSesi();
var KUNCI_DATA = "foodfinder-data-tamu";
if (sesi === AKUN_DEMO.email) {
  KUNCI_DATA = "foodfinder-data";
} else if (sesi) {
  KUNCI_DATA = "foodfinder-data-" + sesi;
}

function sudahMasuk() {
  return sesi !== "";
}

function semuaAkun() {
  var list = [AKUN_DEMO];
  try {
    var simpan = JSON.parse(localStorage.getItem(KUNCI_AKUN) || "[]");
    if (Array.isArray(simpan)) {
      for (var i = 0; i < simpan.length; i++) {
        if (simpan[i] && typeof simpan[i].email === "string") {
          list.push(simpan[i]);
        }
      }
    }
  } catch (e) {
  }
  return list;
}

function cariAkun(email) {
  var list = semuaAkun();
  for (var i = 0; i < list.length; i++) {
    if (list[i].email.toLowerCase() === email.toLowerCase()) {
      return list[i];
    }
  }
  return null;
}

function sha256(teks) {
  var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var bita = unescape(encodeURIComponent(String(teks)));
  var bytes = [];
  for (var i = 0; i < bita.length; i++) {
    bytes.push(bita.charCodeAt(i));
  }
  var panjangBit = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) {
    bytes.push(0);
  }
  for (var g = 7; g >= 0; g--) {
    bytes.push(g >= 4 ? 0 : (panjangBit >>> (g * 8)) & 0xff);
  }
  function putar(x, n) {
    return (x >>> n) | (x << (32 - n));
  }
  for (var blok = 0; blok < bytes.length; blok += 64) {
    var w = [];
    for (var t = 0; t < 64; t++) {
      if (t < 16) {
        w[t] = (bytes[blok + t * 4] << 24) | (bytes[blok + t * 4 + 1] << 16) | (bytes[blok + t * 4 + 2] << 8) | bytes[blok + t * 4 + 3];
      } else {
        var s0 = putar(w[t - 15], 7) ^ putar(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = putar(w[t - 2], 17) ^ putar(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], h0 = H[6], h = H[7];
    for (var r = 0; r < 64; r++) {
      var S1 = putar(e, 6) ^ putar(e, 11) ^ putar(e, 25);
      var ch = (e & f) ^ (~e & h0);
      var t1 = (h + S1 + ch + K[r] + w[r]) | 0;
      var S0 = putar(a, 2) ^ putar(a, 13) ^ putar(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var t2 = (S0 + maj) | 0;
      h = h0; h0 = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + h0) | 0; H[7] = (H[7] + h) | 0;
  }
  var hasil = "";
  for (var k = 0; k < 8; k++) {
    hasil += ("00000000" + (H[k] >>> 0).toString(16)).slice(-8);
  }
  return hasil;
}

function buatGaram() {
  var huruf = "";
  for (var i = 0; i < 16; i++) {
    huruf += Math.floor(Math.random() * 16).toString(16);
  }
  return huruf;
}

function hashSandi(garam, sandi) {
  return sha256(garam + ":" + sandi);
}

function cocokSandi(akun, sandi) {
  if (akun.hash && akun.garam) {
    return hashSandi(akun.garam, sandi) === akun.hash;
  }
  return akun.sandi === sandi;
}

function upgradeSandiLama(email, sandi) {
  try {
    var simpan = JSON.parse(localStorage.getItem(KUNCI_AKUN) || "[]");
    var berubah = false;
    for (var i = 0; i < simpan.length; i++) {
      if (simpan[i] && simpan[i].email && simpan[i].email.toLowerCase() === email.toLowerCase() && simpan[i].sandi !== undefined) {
        simpan[i].garam = buatGaram();
        simpan[i].hash = hashSandi(simpan[i].garam, sandi);
        delete simpan[i].sandi;
        berubah = true;
      }
    }
    if (berubah) {
      localStorage.setItem(KUNCI_AKUN, JSON.stringify(simpan));
    }
  } catch (e) {
  }
}

function akunAktif() {
  return cariAkun(sesi);
}
var SATU_HARI = 86400000;
var MAKS_BANDING = 3;

var daftarIkon = {
  search: "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>",
  x: "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  menu: "<path d=\"M4 6h16\"/><path d=\"M4 12h16\"/><path d=\"M4 18h16\"/>",
  heart: "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/>",
  pin: "<path d=\"M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
  check: "<path d=\"M20 6 9 17l-5-5\"/>",
  home: "<path d=\"m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M9 22V12h6v10\"/>",
  bookmark: "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>",
  map: "<path d=\"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z\"/><path d=\"M9 3v15\"/><path d=\"M15 6v15\"/>",
  user: "<circle cx=\"12\" cy=\"7\" r=\"4\"/><path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/>",
  leaf: "<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\"/><path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\"/>",
  info: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>",
  help: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>",
  message: "<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>",
  chevR: "<path d=\"m9 18 6-6-6-6\"/>",
  chevL: "<path d=\"m15 18-6-6 6-6\"/>",
  minus: "<path d=\"M5 12h14\"/>",
  plus: "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>",
  clock: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>",
  image: "<path d=\"M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21\"/>",
  share: "<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"M8.59 13.51l6.83 3.98\"/><path d=\"M15.41 6.51l-6.82 3.98\"/>",
  edit: "<path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z\"/>",
  trash: "<path d=\"M3 6h18\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>",
  rotate: "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>",
  star: "<path d=\"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z\"/>",
  sun: "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>",
  moon: "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>",
  utensils: "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\"/>",
  bowl: "<path d=\"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z\"/><path d=\"M7 21h10\"/><path d=\"M19.5 12 22 6\"/><path d=\"M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62\"/><path d=\"M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62\"/><path d=\"M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62\"/>",
  fish: "<path d=\"M2 16s9-15 20-4C11 23 2 8 2 8\"/><path d=\"M16 11h.01\"/>",
  sparkle: "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/>",
  shuffle: "<path d=\"m18 14 4 4-4 4\"/><path d=\"m18 2 4 4-4 4\"/><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22\"/><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>",
  wallet: "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>",
  compass: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"/>",
  banknote: "<path d=\"M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>",
  qr: "<path d=\"M3 3h7v7H3z\"/><path d=\"M14 3h7v7h-7z\"/><path d=\"M3 14h7v7H3z\"/><path d=\"M14 14h3v3h-3z\"/><path d=\"M21 14v.01\"/><path d=\"M14 21h.01\"/><path d=\"M17 21h4\"/>",
  card: "<path d=\"M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z\"/><path d=\"M2 10h20\"/>",
  chair: "<path d=\"M6 21v-6\"/><path d=\"M18 21v-6\"/><path d=\"M5 15h14\"/><path d=\"M7 15V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10\"/>",
  mat: "<path d=\"M3 8h18v8H3z\"/><path d=\"M7 8v8\"/><path d=\"M12 8v8\"/><path d=\"M17 8v8\"/>",
  plug: "<path d=\"M12 22v-5\"/><path d=\"M9 8V2\"/><path d=\"M15 8V2\"/><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"/>",
  wifi: "<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.86a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.43a5 5 0 0 1 7 0\"/>",
  snow: "<path d=\"M2 12h20\"/><path d=\"M12 2v20\"/><path d=\"m20 16-4-4 4-4\"/><path d=\"m4 8 4 4-4 4\"/><path d=\"m16 4-4 4-4-4\"/><path d=\"m8 20 4-4 4 4\"/>",
  dome: "<path d=\"M4 21V12a8 8 0 0 1 16 0v9\"/><path d=\"M2 21h20\"/><path d=\"M12 4V2\"/><path d=\"M10 21v-4a2 2 0 0 1 4 0v4\"/>",
  coffee: "<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M6 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/>",
  pot: "<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>",
  bike: "<circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><path d=\"M12 17.5V14l-3-3 4-3 2 3h2\"/>",
  contrast: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 18a6 6 0 0 0 0-12v12z\"/>",
  locate: "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3\"/><path d=\"M12 19v3\"/><path d=\"M2 12h3\"/><path d=\"M19 12h3\"/><circle cx=\"12\" cy=\"12\" r=\"7\"/>",
  filter: "<path d=\"M3 6h18\"/><path d=\"M7 12h10\"/><path d=\"M10 18h4\"/>",
  upload: "<path d=\"M12 15V3\"/><path d=\"m7 8 5-5 5 5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>",
  download: "<path d=\"M12 3v12\"/><path d=\"m7 10 5 5 5-5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>",
  bag: "<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\"/><path d=\"M3 6h18\"/><path d=\"M16 10a4 4 0 0 1-8 0\"/>",
  flag: "<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><path d=\"M4 22v-7\"/>",
  columns: "<path d=\"M4 3h6v18H4z\"/><path d=\"M14 3h6v18h-6z\"/>",
  copy: "<path d=\"M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>",
  pause: "<rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/><rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/>",
  play: "<path d=\"M7 4v16l13-8z\"/>",
  lock: "<rect x=\"4\" y=\"11\" width=\"16\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/>",
  mail: "<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m22 7-10 6L2 7\"/>",
  eye: "<path d=\"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  eyeOff: "<path d=\"M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2\"/><path d=\"M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6\"/><path d=\"M9.9 9.9a3 3 0 0 0 4.2 4.2\"/><path d=\"m2 2 20 20\"/>",
  logout: "<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/>",
  alert: "<path d=\"m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>",
  flame: "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>",
  chevD: "<path d=\"m6 9 6 6 6-6\"/>"
};

function ikonLogo(ukuran) {
  return '<svg class="ikon-logo" width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<g transform="rotate(-8 16 16)">' +
    '<path d="M16 30.6c-1.2 0-10.8-8.7-10.8-16.8C5.2 7.7 10 2.6 16 2.6s10.8 5.1 10.8 11.2c0 8.1-9.6 16.8-10.8 16.8Z" fill="#7A3E1D"/>' +
    '<path d="M19.4 13.4l4.6-7M21.1 13.4l4.4-6" stroke="#FFD27A" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M9.4 13.4h13.2a6.6 6.6 0 0 1-13.2 0Z" fill="#FFFFFF"/>' +
    '<circle cx="13.6" cy="15.3" r="0.95" fill="#2B1A10"/><circle cx="18.4" cy="15.3" r="0.95" fill="#2B1A10"/>' +
    '<path d="M14 17.4q2 1.6 4 0" fill="none" stroke="#2B1A10" stroke-width="1.1" stroke-linecap="round"/>' +
    '<circle cx="12.2" cy="17" r="0.9" fill="#F7A9A0"/><circle cx="19.8" cy="17" r="0.9" fill="#F7A9A0"/>' +
    '<g class="uap-logo" fill="none" stroke="#F2A516" stroke-width="1.7" stroke-linecap="round"><path d="M12.4 11c0-1.3 1.2-1.3 1.2-2.6s-1.2-1.3-1.2-2.6"/><path d="M16.2 11c0-1.3 1.2-1.3 1.2-2.6s-1.2-1.3-1.2-2.6"/></g>' +
    "</g></svg>";
}

function ikon(nama, ukuran) {
  if (!ukuran) {
    ukuran = 20;
  }
  var isi = daftarIkon[nama] || "";
  return '<svg class="ikon" width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + isi + "</svg>";
}

function buatKunci(awalan) {
  return awalan + "-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
}

function aman(teks) {
  return String(teks == null ? "" : teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function rupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function ribu(angka) {
  return (angka / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "rb";
}

function ambilAngka(teks) {
  var hanyaAngka = String(teks || "").replace(/[^0-9]/g, "");
  if (hanyaAngka === "") {
    return NaN;
  }
  return Number(hanyaAngka);
}

function jamTeks(jam) {
  var j = Math.floor(jam) % 24;
  var m = Math.round((jam - Math.floor(jam)) * 60);
  return String(j).padStart(2, "0") + "." + String(m).padStart(2, "0");
}

function awalHari(waktu) {
  var d = new Date(waktu);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function hariLalu(waktu) {
  return Math.round((awalHari(Date.now()) - awalHari(waktu)) / SATU_HARI);
}

function namaHari(n) {
  if (n <= 0) {
    return "Hari ini";
  }
  if (n === 1) {
    return "Kemarin";
  }
  return n + " hari lalu";
}

function pukul(waktu) {
  var d = new Date(waktu);
  return String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
}

function tanggalPanjang(waktu) {
  return new Date(waktu).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" });
}

function tanggalPendek(waktu) {
  return new Date(waktu).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function waktuMakan(nHariLalu, jam, menit) {
  var d = new Date();
  d.setDate(d.getDate() - nHariLalu);
  d.setHours(jam, menit, 0, 0);
  return d.getTime();
}

function riwayatContoh() {
  return [
    { kunci: "contoh-1", id: "warung-nasi-bu-yanti", waktu: waktuMakan(1, 12, 15), harga: 12000, contoh: true, isi: { sayur: true, protein: true, berminyak: false } },
    { kunci: "contoh-2", id: "warung-nasi-bu-yanti", waktu: waktuMakan(2, 12, 40), harga: 12000, contoh: true, isi: { sayur: false, protein: true, berminyak: true } },
    { kunci: "contoh-3", id: "bubur-ayam-mang-udin", waktu: waktuMakan(3, 7, 10), harga: 12000, contoh: true, isi: { sayur: false, protein: true, berminyak: false } }
  ];
}

var JENIS_MASUKAN = ["Saran fitur", "Info warung berubah", "Ada yang error", "Lainnya"];

function gabungInfo(bagian) {
  return bagian.filter(function (x) {
    return typeof x === "string" && x.trim() !== "";
  }).join(" · ");
}

function dataAwal() {
  var profil = { nama: "Tamu", kampus: "", prodi: "", angkatan: "" };
  var riwayat = [];
  if (sesi === AKUN_DEMO.email) {
    profil = { nama: "Budi", kampus: "Politeknik Negeri Sriwijaya", prodi: "Manajemen Informatika", angkatan: "2023" };
    riwayat = riwayatContoh();
  } else if (sesi) {
    var akun = cariAkun(sesi);
    profil = { nama: akun ? akun.nama : "Teman", kampus: "", prodi: "", angkatan: "" };
  }
  return {
    profil: profil,
    budget: 15000,
    jatahMingguan: null,
    kosId: "kos-srijaya",
    kosSendiri: [],
    riwayat: riwayat,
    tersimpan: [],
    ulasanSaya: {},
    catatanPribadi: {},
    diet: [],
    tanggalTua: false,
    ttOtomatis: false,
    rentangJurnal: 7,
    saran: [],
    masukan: [],
    variasi: "seimbang",
    disembunyikan: {},
    bandingkan: [],
    tema: "terang",
    sudahPaham: false,
    terakhirDilihat: [],
    modeRekomendasi: "sekali",
    urutanRekomendasi: 0,
    putaranPaket: 0
  };
}

function bisaPakaiPenyimpanan() {
  try {
    localStorage.setItem("cek-foodfinder", "1");
    localStorage.removeItem("cek-foodfinder");
    return true;
  } catch (e) {
    return false;
  }
}

var penyimpananAman = bisaPakaiPenyimpanan();

function rapikanData(mentah) {
  var hasil = dataAwal();
  if (!mentah || typeof mentah !== "object") {
    return hasil;
  }
  if (mentah.profil && typeof mentah.profil === "object") {
    hasil.profil.nama = String(mentah.profil.nama || hasil.profil.nama).slice(0, 40);
    hasil.profil.kampus = String(mentah.profil.kampus || hasil.profil.kampus).slice(0, 60);
    hasil.profil.prodi = String(mentah.profil.prodi || hasil.profil.prodi).slice(0, 60);
    hasil.profil.angkatan = String(mentah.profil.angkatan || hasil.profil.angkatan).slice(0, 4);
  }
  if (Number.isFinite(mentah.budget) && mentah.budget >= 10000 && mentah.budget <= 30000) {
    hasil.budget = Math.round(mentah.budget / 1000) * 1000;
  }
  if (Number.isFinite(mentah.jatahMingguan) && mentah.jatahMingguan >= 50000 && mentah.jatahMingguan <= 5000000) {
    hasil.jatahMingguan = Math.round(mentah.jatahMingguan);
  }
  if (Array.isArray(mentah.kosSendiri)) {
    for (var i = 0; i < mentah.kosSendiri.length && i < 10; i++) {
      var k = mentah.kosSendiri[i];
      if (k && typeof k.nama === "string" && Number.isFinite(k.lat) && Number.isFinite(k.lng)) {
        hasil.kosSendiri.push({ id: String(k.id || "kos-" + i), nama: k.nama.slice(0, 40), alamat: String(k.alamat || "").slice(0, 80), lat: k.lat, lng: k.lng });
      }
    }
  }
  if (typeof mentah.kosId === "string") {
    hasil.kosId = mentah.kosId;
  }
  if (Array.isArray(mentah.riwayat)) {
    hasil.riwayat = [];
    for (var r = 0; r < mentah.riwayat.length && r < 500; r++) {
      var e = mentah.riwayat[r];
      if (e && Number.isFinite(e.waktu) && Number.isFinite(e.harga) && e.harga >= 0 && e.harga <= 1000000) {
        var bersih = { kunci: String(e.kunci || "h-" + r), waktu: e.waktu, harga: Math.round(e.harga) };
        if (e.id && cariWarung(e.id)) {
          bersih.id = e.id;
        } else {
          bersih.manual = true;
          bersih.nama = String(e.nama || "Makan").slice(0, 40);
          bersih.kategori = String(e.kategori || "luar");
        }
        if (e.contoh) {
          bersih.contoh = true;
        }
        if (e.isi && typeof e.isi === "object") {
          bersih.isi = { sayur: e.isi.sayur === true, protein: e.isi.protein === true, berminyak: e.isi.berminyak === true };
        }
        hasil.riwayat.push(bersih);
      }
    }
  }
  if (Array.isArray(mentah.tersimpan)) {
    hasil.tersimpan = mentah.tersimpan.filter(function (id) { return cariWarung(id); });
  }
  if (mentah.ulasanSaya && typeof mentah.ulasanSaya === "object") {
    hasil.ulasanSaya = mentah.ulasanSaya;
  }
  if (mentah.catatanPribadi && typeof mentah.catatanPribadi === "object") {
    hasil.catatanPribadi = mentah.catatanPribadi;
  }
  if (Array.isArray(mentah.diet)) {
    hasil.diet = mentah.diet.filter(function (d) {
      for (var i = 0; i < pilihanDiet.length; i++) {
        if (pilihanDiet[i].id === d) {
          return true;
        }
      }
      return false;
    });
  }
  hasil.tanggalTua = mentah.tanggalTua === true;
  hasil.ttOtomatis = mentah.ttOtomatis === true;
  if (mentah.ttSudahOtomatis) {
    hasil.ttSudahOtomatis = mentah.ttSudahOtomatis;
  }
  if (mentah.rentangJurnal === 30) {
    hasil.rentangJurnal = 30;
  }
  if (Array.isArray(mentah.saran)) {
    for (var s = 0; s < mentah.saran.length && s < 50; s++) {
      var sr = mentah.saran[s];
      if (sr && typeof sr.nama === "string" && sr.nama.trim() !== "") {
        hasil.saran.push({
          kunci: String(sr.kunci || "saran-" + s),
          nama: sr.nama.slice(0, 60),
          kategori: kategoriSaran.indexOf(sr.kategori) >= 0 ? sr.kategori : "Lainnya",
          menu: String(sr.menu || "").slice(0, 60),
          harga: Number.isFinite(sr.harga) ? sr.harga : 0,
          tempat: String(sr.tempat || "").slice(0, 100),
          buka: Number.isInteger(sr.buka) ? sr.buka : null,
          tutup: Number.isInteger(sr.tutup) ? sr.tutup : null,
          catatan: String(sr.catatan || "").slice(0, 200),
          waktu: Number.isFinite(sr.waktu) ? sr.waktu : Date.now(),
          status: ["menunggu", "disetujui", "ditolak"].indexOf(sr.status) >= 0 ? sr.status : "menunggu",
          catatanPeninjau: String(sr.catatanPeninjau || "").slice(0, 200)
        });
      }
    }
  }
  if (Array.isArray(mentah.masukan)) {
    for (var m = 0; m < mentah.masukan.length && m < 50; m++) {
      var mk = mentah.masukan[m];
      if (mk && typeof mk.isi === "string" && mk.isi.trim() !== "") {
        hasil.masukan.push({
          kunci: String(mk.kunci || "masukan-" + m),
          jenis: JENIS_MASUKAN.indexOf(mk.jenis) >= 0 ? mk.jenis : "Lainnya",
          isi: mk.isi.slice(0, 300),
          waktu: Number.isFinite(mk.waktu) ? mk.waktu : Date.now()
        });
      }
    }
  }
  if (["aman", "seimbang", "baru"].indexOf(mentah.variasi) >= 0) {
    hasil.variasi = mentah.variasi;
  }
  if (mentah.disembunyikan && typeof mentah.disembunyikan === "object") {
    for (var idW in mentah.disembunyikan) {
      if (cariWarung(idW) && Number.isFinite(mentah.disembunyikan[idW])) {
        hasil.disembunyikan[idW] = mentah.disembunyikan[idW];
      }
    }
  }
  if (Array.isArray(mentah.bandingkan)) {
    hasil.bandingkan = mentah.bandingkan.filter(function (id) { return cariWarung(id); }).slice(0, MAKS_BANDING);
  }
  if (["terang", "gelap"].indexOf(mentah.tema) >= 0) {
    hasil.tema = mentah.tema;
  }
  hasil.sudahPaham = mentah.sudahPaham === true;
  if (Array.isArray(mentah.terakhirDilihat)) {
    hasil.terakhirDilihat = mentah.terakhirDilihat.filter(function (id) { return cariWarung(id); }).slice(0, 5);
  }
  if (mentah.modeRekomendasi === "paket") {
    hasil.modeRekomendasi = "paket";
  }
  if (Number.isInteger(mentah.urutanRekomendasi)) {
    hasil.urutanRekomendasi = mentah.urutanRekomendasi;
  }
  if (Number.isInteger(mentah.putaranPaket)) {
    hasil.putaranPaket = mentah.putaranPaket;
  }
  return hasil;
}

function muatData() {
  if (!penyimpananAman) {
    return dataAwal();
  }
  try {
    var teks = localStorage.getItem(KUNCI_DATA);
    if (!teks) {
      return dataAwal();
    }
    return rapikanData(JSON.parse(teks));
  } catch (e) {
    return dataAwal();
  }
}

function perbaruiNamaKos() {
  var teks = document.getElementById("namaKosHeader");
  if (teks) {
    teks.textContent = "Dari " + kosAktif().nama;
  }
  var ringkas = document.querySelector("#header .nama-kos");
  if (ringkas) {
    ringkas.textContent = kosAktif().nama;
  }
}

function simpanData() {
  perbaruiNamaKos();
  if (!penyimpananAman) {
    return;
  }
  try {
    localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
  } catch (e) {
    penyimpananAman = false;
    tampilkanPeringatanPenyimpanan();
  }
}

function cariWarung(id) {
  for (var i = 0; i < daftarWarung.length; i++) {
    if (daftarWarung[i].id === id) {
      return daftarWarung[i];
    }
  }
  return null;
}

var data = muatData();

function semuaKos() {
  return daftarKos.concat(data.kosSendiri);
}

function kosAktif() {
  var list = semuaKos();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === data.kosId) {
      return list[i];
    }
  }
  return daftarKos[0];
}

var METER_PER_DERAJAT_LAT = 110574;
var METER_PER_DERAJAT_LNG = 111320 * Math.cos(daftarKos[0].lat * Math.PI / 180);

var CATATAN_ESTIMASI = "Jarak, menit jalan, arah, dan posisi warung adalah perkiraan ilustratif untuk prototipe, bukan lokasi GPS terverifikasi.";

function posisiWarung(w) {
  if (!Number.isFinite(w.lat) || !Number.isFinite(w.lng)) {
    var acuan = daftarKos[0];
    var sudut = w.arah * Math.PI / 180;
    w.lat = acuan.lat + (w.jarak * Math.cos(sudut)) / METER_PER_DERAJAT_LAT;
    w.lng = acuan.lng + (w.jarak * Math.sin(sudut)) / METER_PER_DERAJAT_LNG;
  }
  return { lat: w.lat, lng: w.lng };
}

function arahDari(dari, ke) {
  var s = selisihMeter(dari, ke);
  var derajat = Math.atan2(s.x, s.y) * 180 / Math.PI;
  return Math.round((derajat + 360) % 360);
}

function namaArah(derajat) {
  var mataAngin = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];
  return mataAngin[Math.round(((derajat % 360) + 360) % 360 / 45) % 8];
}

function tautanCariMaps(w) {
  var jalan = w.alamat.split(",")[0].trim();
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(w.nama + ", " + jalan + ", Palembang");
}

function selisihMeter(dari, ke) {
  return {
    x: (ke.lng - dari.lng) * METER_PER_DERAJAT_LNG,
    y: (ke.lat - dari.lat) * METER_PER_DERAJAT_LAT
  };
}

function jarakMeter(dari, ke) {
  var s = selisihMeter(dari, ke);
  return Math.round(Math.sqrt(s.x * s.x + s.y * s.y));
}

function sedangBuka(w, sekarang) {
  var jam = sekarang.getHours() + sekarang.getMinutes() / 60;
  var tutup = w.tutup % 24;
  if (tutup <= w.buka) {
    return jam >= w.buka || jam < tutup;
  }
  return jam >= w.buka && jam < tutup;
}

function jamDesimal(teks) {
  var bagian = teks.split(".");
  return Number(bagian[0]) + Number(bagian[1] || 0) / 60;
}

function sedangRamai(w, jam) {
  var bagian = w.jamRamai.split("-");
  return jam >= jamDesimal(bagian[0]) && jam < jamDesimal(bagian[1]);
}

function semuaWarung() {
  var kos = kosAktif();
  var sekarang = new Date();
  var hasil = [];
  for (var i = 0; i < daftarWarung.length; i++) {
    var w = daftarWarung[i];
    var salinan = Object.assign({}, w);
    var pos = posisiWarung(w);
    salinan.lat = pos.lat;
    salinan.lng = pos.lng;
    salinan.jarakKos = jarakMeter(kos, pos);
    salinan.arah = arahDari(kos, pos);
    salinan.menit = Math.max(1, Math.ceil(salinan.jarakKos / 80));
    salinan.bukaSekarang = sedangBuka(w, sekarang);
    hasil.push(salinan);
  }
  return hasil;
}

function statusLangsung(w) {
  if (!w.bukaSekarang) {
    return null;
  }
  var sekarang = new Date();
  var jam = sekarang.getHours() + sekarang.getMinutes() / 60;
  if (jam - w.buka <= 1.5) {
    return { teks: "Baru matang", warna: "titik-hijau", ket: "Baru buka, lauk masih lengkap dan hangat" };
  }
  if (w.tutup - jam <= 1.5) {
    return { teks: "Rawan habis", warna: "titik-merah", ket: "Mendekati jam tutup, sebagian lauk biasanya sudah habis" };
  }
  if (sedangRamai(w, jam)) {
    return { teks: "Jam ramai", warna: "titik-kuning", ket: "Sedang jam padat mahasiswa, siap-siap antre sebentar" };
  }
  return { teks: "Suasana lega", warna: "titik-hijau", ket: "Di luar jam ramai, enak buat makan santai" };
}

function teksBuka(w) {
  if (w.bukaSekarang) {
    return "Buka · tutup " + jamTeks(w.tutup);
  }
  return "Tutup · buka " + jamTeks(w.buka);
}

function cocokDiet(w) {
  for (var i = 0; i < data.diet.length; i++) {
    if (w.diet.indexOf(data.diet[i]) < 0) {
      return false;
    }
  }
  return true;
}

function namaDiet(id) {
  for (var i = 0; i < pilihanDiet.length; i++) {
    if (pilihanDiet[i].id === id) {
      return pilihanDiet[i].nama;
    }
  }
  return id;
}

function teksDiet() {
  var nama = [];
  for (var i = 0; i < data.diet.length; i++) {
    nama.push(namaDiet(data.diet[i]));
  }
  return nama.join(", ");
}

function jatahMingguan() {
  if (data.jatahMingguan) {
    return data.jatahMingguan;
  }
  return data.budget * 21;
}

function totalBelanja(jumlahHari) {
  var total = 0;
  for (var i = 0; i < data.riwayat.length; i++) {
    if (hariLalu(data.riwayat[i].waktu) < jumlahHari) {
      total += data.riwayat[i].harga;
    }
  }
  return total;
}

function sisaJatah() {
  return Math.max(0, jatahMingguan() - totalBelanja(7));
}

function perkiraanHari() {
  var sisa = sisaJatah();
  var hariPakai = sisa / (data.budget * 3);
  return hariPakai;
}

function teksHari(x) {
  if (x >= 1) {
    return "±" + Math.floor(x) + " hari";
  }
  return "kurang dari 1 hari";
}

function catatanTerakhir(id) {
  var terbaru = null;
  for (var i = 0; i < data.riwayat.length; i++) {
    var e = data.riwayat[i];
    if (e.id === id && (terbaru === null || e.waktu > terbaru)) {
      terbaru = e.waktu;
    }
  }
  return terbaru;
}

function sudahPernah(id) {
  return catatanTerakhir(id) !== null;
}

function cekTanggalTuaOtomatis() {
  if (!data.ttOtomatis || data.tanggalTua) {
    return;
  }
  var persen = sisaJatah() / jatahMingguan();
  var senin = new Date(awalHari(Date.now()));
  senin.setDate(senin.getDate() - ((senin.getDay() + 6) % 7));
  var minggu = senin.getTime();
  if (persen < 0.25 && data.ttSudahOtomatis !== minggu) {
    data.tanggalTua = true;
    data.ttSudahOtomatis = minggu;
    simpanData();
    tampilkanToast("Sisa jatah di bawah 25%, mode Tanggal Tua dinyalakan otomatis", function () {
      data.tanggalTua = false;
      simpanData();
      gambarUlang();
    });
  }
}

window.addEventListener("pageshow", function (event) {
  if (event.persisted && (ambilSesi() !== sesi || JSON.stringify(muatData()) !== JSON.stringify(data))) {
    location.reload();
  }
});

function gambarUlang() {
  if (typeof tampilkanHalaman === "function") {
    tampilkanHalaman();
  }
  tampilkanBarBandingkan();
  perbaruiHeader();
}

function terapkanTema() {
  var akar = document.documentElement;
  akar.setAttribute("data-tema", data.tema);
  try {
    localStorage.setItem("foodfinder-tema", data.tema);
  } catch (e) {
  }
  var gelap = data.tema === "gelap";
  var meta = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < meta.length; i++) {
    meta[i].setAttribute("content", gelap ? "#1C1B19" : "#FFFFFF");
  }
  var tombol = document.getElementById("tombolTema");
  if (tombol) {
    tombol.innerHTML = gelap ? ikon("sun") : ikon("moon");
    tombol.setAttribute("aria-label", gelap ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  }
}

var waktuGantiTema = null;

function jalankanGantiTema(aksi) {
  var kurangiGerak = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (kurangiGerak) {
    aksi();
    return;
  }
  if (document.startViewTransition) {
    document.startViewTransition(aksi);
    return;
  }
  var akar = document.documentElement;
  akar.classList.add("ganti-tema");
  aksi();
  clearTimeout(waktuGantiTema);
  waktuGantiTema = setTimeout(function () {
    akar.classList.remove("ganti-tema");
  }, 500);
}

function gantiTema() {
  jalankanGantiTema(function () {
    var gelap = data.tema === "gelap";
    data.tema = gelap ? "terang" : "gelap";
    simpanData();
    terapkanTema();
    if (typeof tampilkanHalaman === "function") {
      tampilkanHalaman();
    }
  });
}

function buatHeader(halamanAktif) {
  var menu = [
    { id: "beranda", nama: "Beranda", link: "index.html", ikon: "home" },
    { id: "warung", nama: "Warung", link: "warung.html", ikon: "utensils" },
    { id: "jurnal", nama: "Jurnal", link: "jurnal.html", ikon: "bookmark" },
    { id: "peta", nama: "Peta", link: "peta.html", ikon: "map" },
    { id: "profil", nama: "Profil", link: "profil.html", ikon: "user", mobile: sudahMasuk() }
  ];
  var html = '<a class="lewati" href="#konten">Lewati ke konten</a>';
  if (halamanAktif === "masuk") {
    html += '<div class="header-isi header-minimal">';
    html += '<a class="logo" href="index.html"><span class="logo-ikon">' + ikonLogo(34) + "</span><span>Food<span style=\"color:var(--accent-ink)\">Finder</span><small class=\"tagline-logo\">Makan enak, kantong aman</small></span></a>";
    html += '<div class="header-aksi"><button type="button" id="tombolTema" class="tombol-ikon" onclick="gantiTema()"></button></div>';
    html += "</div>";
    document.getElementById("header").innerHTML = html;
    return;
  }
  html += '<div class="bar-atas"><div class="isi-atas">';
  html += '<a href="profil.html#kos" class="baris">' + ikon("pin", 16) + '<span id="namaKosHeader">Dari ' + aman(kosAktif().nama) + '</span> <span class="garis-bawah">ubah</span></a>';
  if (sudahMasuk()) {
    html += '<span class="baris sisa-atas">' + ikon("wallet", 16) + 'Sisa jatah 7 hari <strong id="sisaHeader">' + rupiah(sisaJatah()) + "</strong></span>";
  }
  html += '<span class="isi-kosong"></span><a href="saran.html">Sarankan warung</a><a href="about.html">Bantuan</a>';
  html += "</div></div>";
  html += '<div class="header-isi">';
  html += '<a class="logo" href="index.html"><span class="logo-ikon">' + ikonLogo(34) + "</span><span>Food<span style=\"color:var(--accent-ink)\">Finder</span><small class=\"tagline-logo\">Makan enak, kantong aman</small></span></a>";
  html += '<a class="lokasi-ringkas" href="profil.html#kos">' + ikon("pin", 16) + '<span class="sr">Lokasi: </span><span class="nama-kos">' + aman(kosAktif().nama) + '</span><span class="sr">, ubah</span></a>';
  html += '<form class="cari-wadah" role="search" onsubmit="kirimCari(event)">';
  html += '<label for="cari" class="sr">Cari warung, menu, atau jenis makanan</label>';
  html += '<input id="cari" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="saranCari" autocomplete="off" placeholder="Cari warung, menu, atau jenis makanan" oninput="ketikCari()" onfocus="bukaSaranCari()" onkeydown="tombolCari(event)">';
  html += '<button type="button" id="hapusCari" class="tombol-ikon hapus-cari" aria-label="Hapus pencarian" onclick="bersihkanCari()" hidden>' + ikon("x", 18) + "</button>";
  html += '<button type="submit" class="tombol-cari" aria-label="Cari">' + ikon("search", 22) + "</button>";
  html += '<div id="saranCari" class="saran-cari" role="listbox" aria-label="Saran pencarian" hidden></div>';
  html += "</form>";
  html += '<div class="header-aksi">';
  if (sudahMasuk()) {
    html += '<button type="button" class="tombol-header" onclick="bukaCatat()">' + ikon("plus", 20) + "<span>Catat makan</span></button>";
    html += '<a href="jurnal.html?tab=tersimpan" class="tombol-ikon tombol-lencana" aria-label="Tersimpan, ' + data.tersimpan.length + ' warung">' + ikon("heart", 22) + (data.tersimpan.length ? '<span class="lencana-angka" aria-hidden="true">' + data.tersimpan.length + "</span>" : "") + "</a>";
    html += '<button type="button" id="tombolTema" class="tombol-ikon" onclick="gantiTema()"></button>';
    html += '<div class="menu-akun">';
    html += '<button type="button" id="tombolAkun" class="tombol-avatar" aria-haspopup="true" aria-expanded="false" aria-controls="isiAkun" onclick="gantiMenuAkun()"><span class="sr">Menu akun </span><span aria-hidden="true">' + aman(data.profil.nama.charAt(0).toUpperCase()) + "</span></button>";
    html += '<div id="isiAkun" class="isi-akun" hidden>';
    html += '<div class="kepala-akun"><span class="avatar kecil" aria-hidden="true">' + aman(data.profil.nama.charAt(0).toUpperCase()) + '</span><div class="kolom"><span class="tebal">' + aman(data.profil.nama) + '</span><span class="kecil-teks">' + aman(sesi) + "</span></div></div>";
    html += '<button type="button" class="hanya-hp" onclick="gantiMenuAkun(false); bukaCatat()">' + ikon("plus", 18) + "Catat makan</button>";
    html += '<a class="hanya-hp" href="jurnal.html?tab=tersimpan">' + ikon("heart", 18) + "Tersimpan (" + data.tersimpan.length + ")</a>";
    html += '<a href="profil.html">' + ikon("user", 18) + "Profil & pengaturan</a>";
    html += '<a href="saran.html">' + ikon("plus", 18) + "Sarankan warung</a>";
    html += '<a href="about.html">' + ikon("help", 18) + "Bantuan</a>";
    html += '<button type="button" class="keluar" onclick="keluarAkun()">' + ikon("logout", 18) + "Keluar</button>";
    html += "</div></div>";
  } else {
    html += '<button type="button" id="tombolTema" class="tombol-ikon" onclick="gantiTema()"></button>';
    html += '<a class="tombol-header utama masuk-tamu" href="' + tautanMasuk("masuk") + '">' + ikon("user", 20) + "<span>Masuk</span></a>";
  }
  html += "</div></div>";
  html += '<nav class="nav-utama" aria-label="Navigasi utama"><div class="isi-nav"><ul>';
  for (var i = 0; i < menu.length; i++) {
    var aktif = menu[i].id === halamanAktif;
    html += "<li" + (menu[i].mobile ? ' class="hanya-mobile"' : "") + '><a href="' + menu[i].link + '" class="nav-link' + (aktif ? " aktif" : "") + '"' + (aktif ? ' aria-current="page"' : "") + ">" + ikon(menu[i].ikon, 22) + "<span>" + menu[i].nama + "</span></a></li>";
  }
  html += "</ul>" + infoLapar() + "</div></nav>";
  document.getElementById("header").innerHTML = html;
}

function infoLapar() {
  if (typeof ilustrasiMakanan !== "function") {
    return "";
  }
  var buka = semuaWarung().filter(function (w) { return w.bukaSekarang; }).length;
  return '<a class="info-lapar" href="warung.html?f=buka"><span class="tumpuk-hidangan" aria-hidden="true">' + ilustrasiMakanan("Pempek", 30) + ilustrasiMakanan("Bubur", 30) + ilustrasiMakanan("Nasi Goreng & Bowl", 30) + "</span><span>Lagi lapar? <strong>" + buka + " warung buka</strong> sekarang</span></a>";
}

function tautanMasuk(mode) {
  var sekarang = location.pathname.split("/").pop() || "index.html";
  if (sekarang === "masuk.html") {
    return "masuk.html" + (mode === "daftar" ? "?mode=daftar" : "");
  }
  var kembali = encodeURIComponent(sekarang + location.search);
  return "masuk.html?" + (mode === "daftar" ? "mode=daftar&" : "") + "kembali=" + kembali;
}

function gantiMenuAkun(paksa) {
  var tombol = document.getElementById("tombolAkun");
  var isi = document.getElementById("isiAkun");
  if (!tombol) {
    return;
  }
  var buka = paksa === undefined ? isi.hidden : paksa;
  isi.hidden = !buka;
  tombol.setAttribute("aria-expanded", buka ? "true" : "false");
  if (buka) {
    isi.querySelector("a").focus();
  }
}

document.addEventListener("click", function (event) {
  if (!event.target.closest(".menu-akun") && document.getElementById("isiAkun")) {
    document.getElementById("isiAkun").hidden = true;
    document.getElementById("tombolAkun").setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", function (event) {
  var isi = document.getElementById("isiAkun");
  if (event.key === "Escape" && isi && !isi.hidden) {
    gantiMenuAkun(false);
    document.getElementById("tombolAkun").focus();
  }
});

function keluarAkun() {
  try {
    localStorage.setItem(KUNCI_SESI, "");
    sessionStorage.removeItem(KUNCI_SESI);
    sessionStorage.setItem("foodfinder-pesan", "Kamu sudah keluar. Sampai jumpa lagi!");
  } catch (e) {
  }
  location.href = "index.html";
}

function buatDialogMasuk() {
  if (document.getElementById("dialogMasuk")) {
    return;
  }
  var html = '<dialog id="dialogMasuk" class="dialog dialog-masuk" aria-labelledby="judulDialogMasuk" aria-describedby="alasanMasuk">';
  html += '<div class="kunci-hias" aria-hidden="true">' + ikon("lock", 30) + "</div>";
  html += '<h2 id="judulDialogMasuk">Masuk dulu, yuk</h2>';
  html += '<p id="alasanMasuk" class="redup"></p>';
  html += '<ul class="daftar-untung">';
  html += "<li>" + ikon("check", 18) + "Simpan warung sehat favorit dekat kosmu</li>";
  html += "<li>" + ikon("check", 18) + "Pantau pola makan sehat lewat rekap 7 dan 30 hari</li>";
  html += "<li>" + ikon("check", 18) + "Catat riwayat makan dan sisa jatahmu</li>";
  html += "</ul>";
  html += '<div class="kolom">';
  html += '<a id="tautanMasukDialog" class="tombol utama lebar" href="masuk.html">Masuk</a>';
  html += '<a id="tautanDaftarDialog" class="tombol lebar" href="masuk.html?mode=daftar">Daftar gratis</a>';
  html += '<button type="button" class="tombol-teks" onclick="document.getElementById(\'dialogMasuk\').close()">Nanti saja, lanjut lihat-lihat</button>';
  html += "</div></dialog>";
  document.body.insertAdjacentHTML("beforeend", html);
}

function mintaMasuk(alasan) {
  buatDialogMasuk();
  document.getElementById("alasanMasuk").textContent = alasan;
  document.getElementById("tautanMasukDialog").href = tautanMasuk("masuk");
  document.getElementById("tautanDaftarDialog").href = tautanMasuk("daftar");
  document.getElementById("dialogMasuk").showModal();
}

function tampilkanKunci(judul, teks) {
  var html = '<section class="layar-kunci" aria-labelledby="judulKunci">';
  html += '<div class="pratinjau-kabur" aria-hidden="true">';
  for (var i = 0; i < 7; i++) {
    html += '<span style="height:' + [40, 65, 30, 80, 55, 90, 45][i] + '%"></span>';
  }
  html += "</div>";
  html += '<div class="isi-kunci">';
  html += '<div class="kunci-hias" aria-hidden="true">' + ikon("lock", 34) + "</div>";
  html += '<h1 id="judulKunci" tabindex="-1">' + aman(judul) + "</h1>";
  html += '<p class="redup">' + aman(teks) + "</p>";
  html += '<ul class="daftar-untung">';
  html += "<li>" + ikon("check", 18) + "Catat makan, sisa jatah selalu akurat</li>";
  html += "<li>" + ikon("check", 18) + "Rekap pola makan 7 dan 30 hari</li>";
  html += "<li>" + ikon("check", 18) + "Warung tersimpan dan lencana pencapaian</li>";
  html += "</ul>";
  html += '<div class="baris tengah">';
  html += '<a class="tombol utama" href="' + tautanMasuk("masuk") + '">Masuk</a>';
  html += '<a class="tombol" href="' + tautanMasuk("daftar") + '">Daftar gratis</a>';
  html += "</div>";
  html += '<a class="kecil-teks tautan-tamu" href="warung.html">Atau lanjut lihat-lihat warung sebagai tamu</a>';
  html += "</div></section>";
  document.getElementById("konten").innerHTML = html;
}

function tampilkanPesanSesi() {
  try {
    var pesan = sessionStorage.getItem("foodfinder-pesan");
    if (pesan) {
      sessionStorage.removeItem("foodfinder-pesan");
      tampilkanToast(pesan);
    }
  } catch (e) {
  }
}

function perbaruiHeader() {
  var sisa = document.getElementById("sisaHeader");
  if (sisa) {
    sisa.textContent = rupiah(sisaJatah());
  }
  var lencana = document.querySelector(".tombol-lencana");
  if (lencana) {
    lencana.setAttribute("aria-label", "Tersimpan, " + data.tersimpan.length + " warung");
    lencana.innerHTML = ikon("heart", 22) + (data.tersimpan.length ? '<span class="lencana-angka" aria-hidden="true">' + data.tersimpan.length + "</span>" : "");
  }
}

var daftarOpsiCari = [];
var opsiAktif = -1;

function tebalkan(teks, kata) {
  var aslinya = aman(teks);
  if (!kata) {
    return aslinya;
  }
  var posisi = teks.toLowerCase().indexOf(kata.toLowerCase());
  if (posisi < 0) {
    return aslinya;
  }
  return aman(teks.slice(0, posisi)) + "<mark>" + aman(teks.slice(posisi, posisi + kata.length)) + "</mark>" + aman(teks.slice(posisi + kata.length));
}

function opsiWarung(w, kata, ket) {
  daftarOpsiCari.push({ jenis: "warung", id: w.id });
  var nomor = daftarOpsiCari.length - 1;
  return '<div role="option" id="opsiCari' + nomor + '" class="opsi-cari" aria-selected="false" onmousedown="event.preventDefault()" onclick="pilihOpsiCari(' + nomor + ')">' + fotoWarung(w, "kotak kecil") + '<span class="kolom" style="gap:0"><span class="tebal">' + tebalkan(w.nama, kata) + '</span><span class="kecil-teks">' + (ket || w.kategori + " · mulai " + rupiah(w.harga) + " · ±" + w.menit + " mnt") + "</span></span></div>";
}

function grupCari(judul, isi) {
  if (!isi) {
    return "";
  }
  var id = "grupCari" + Math.random().toString(36).slice(2, 8);
  return '<div role="group" aria-labelledby="' + id + '"><p id="' + id + '" class="judul-saran" role="presentation">' + judul + "</p>" + isi + "</div>";
}

function tampilkanSaranCari() {
  var kotak = document.getElementById("saranCari");
  var input = document.getElementById("cari");
  var kata = input.value.trim();
  var semua = semuaWarung();
  daftarOpsiCari = [];
  opsiAktif = -1;
  var html = "";
  if (!kata) {
    var dilihat = "";
    for (var i = 0; i < data.terakhirDilihat.length && i < 3; i++) {
      for (var j = 0; j < semua.length; j++) {
        if (semua[j].id === data.terakhirDilihat[i]) {
          dilihat += opsiWarung(semua[j], "");
        }
      }
    }
    html += grupCari("Terakhir dilihat", dilihat);
    var populer = semua.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 3);
    var isiPopuler = "";
    for (var p = 0; p < populer.length; p++) {
      isiPopuler += opsiWarung(populer[p], "", populer[p].kategori + " · ★ " + populer[p].rating.toFixed(1).replace(".", ",") + " · mulai " + rupiah(populer[p].harga));
    }
    html += grupCari("Populer di sekitar kos", isiPopuler);
    html += grupCari("Jenis makanan", isiKategori(""));
  } else {
    var kecil = kata.toLowerCase();
    var isiWarung = "";
    var jumlahWarung = 0;
    for (var k = 0; k < semua.length && jumlahWarung < 4; k++) {
      if (semua[k].nama.toLowerCase().indexOf(kecil) >= 0) {
        isiWarung += opsiWarung(semua[k], kata);
        jumlahWarung++;
      }
    }
    html += grupCari("Warung", isiWarung);
    var isiMenu = "";
    var jumlahMenu = 0;
    for (var m = 0; m < semua.length && jumlahMenu < 4; m++) {
      for (var n = 0; n < semua[m].menu.length && jumlahMenu < 4; n++) {
        var menu = semua[m].menu[n];
        if (menu[0].toLowerCase().indexOf(kecil) >= 0) {
          daftarOpsiCari.push({ jenis: "warung", id: semua[m].id });
          var nomor = daftarOpsiCari.length - 1;
          isiMenu += '<div role="option" id="opsiCari' + nomor + '" class="opsi-cari" aria-selected="false" onmousedown="event.preventDefault()" onclick="pilihOpsiCari(' + nomor + ')"><span class="ikon-kotak">' + ikon("utensils", 22) + '</span><span class="kolom" style="gap:0"><span class="tebal">' + tebalkan(menu[0], kata) + '</span><span class="kecil-teks">' + aman(semua[m].nama) + " · " + rupiah(menu[1]) + "</span></span></div>";
          jumlahMenu++;
        }
      }
    }
    html += grupCari("Menu", isiMenu);
    html += grupCari("Jenis makanan", isiKategori(kata));
    if (daftarOpsiCari.length === 0) {
      html += '<p class="redup" style="padding:12px">Tidak ada yang cocok untuk "' + aman(kata) + '". Coba kata lain, misalnya pempek atau bubur.</p>';
    } else {
      daftarOpsiCari.push({ jenis: "semua", kata: kata });
      var akhir = daftarOpsiCari.length - 1;
      html += '<div role="option" id="opsiCari' + akhir + '" class="opsi-cari semua" aria-selected="false" onmousedown="event.preventDefault()" onclick="pilihOpsiCari(' + akhir + ')">' + ikon("search", 18) + 'Lihat semua hasil untuk "' + aman(kata) + '"</div>';
    }
  }
  kotak.innerHTML = html;
  kotak.hidden = html === "";
  input.setAttribute("aria-expanded", html === "" ? "false" : "true");
  input.removeAttribute("aria-activedescendant");
}

function isiKategori(kata) {
  var sudah = [];
  var html = "";
  for (var i = 0; i < daftarWarung.length; i++) {
    var kat = daftarWarung[i].kategori;
    if (sudah.indexOf(kat) >= 0) {
      continue;
    }
    if (kata && kat.toLowerCase().indexOf(kata.toLowerCase()) < 0) {
      continue;
    }
    sudah.push(kat);
    daftarOpsiCari.push({ jenis: "kategori", kata: kat });
    var nomor = daftarOpsiCari.length - 1;
    html += '<div role="option" id="opsiCari' + nomor + '" class="opsi-cari pendek" aria-selected="false" onmousedown="event.preventDefault()" onclick="pilihOpsiCari(' + nomor + ')"><span>' + tebalkan(kat, kata) + "</span></div>";
    if (!kata && sudah.length >= 4) {
      break;
    }
  }
  return html;
}

function bukaSaranCari() {
  tampilkanSaranCari();
}

function tutupSaranCari() {
  var kotak = document.getElementById("saranCari");
  if (!kotak) {
    return;
  }
  kotak.hidden = true;
  document.getElementById("cari").setAttribute("aria-expanded", "false");
  document.getElementById("cari").removeAttribute("aria-activedescendant");
  opsiAktif = -1;
}

function ketikCari() {
  perbaruiTombolHapus();
  tampilkanSaranCari();
}

function perbaruiTombolHapus() {
  document.getElementById("hapusCari").hidden = document.getElementById("cari").value === "";
}

function bersihkanCari() {
  var input = document.getElementById("cari");
  input.value = "";
  perbaruiTombolHapus();
  if (typeof setelahHapusCari === "function") {
    setelahHapusCari();
  }
  input.focus();
  tampilkanSaranCari();
}

function tandaiOpsi(nomor) {
  var semuaOpsi = document.querySelectorAll("#saranCari [role=option]");
  for (var i = 0; i < semuaOpsi.length; i++) {
    semuaOpsi[i].setAttribute("aria-selected", "false");
  }
  opsiAktif = nomor;
  var input = document.getElementById("cari");
  if (nomor < 0) {
    input.removeAttribute("aria-activedescendant");
    return;
  }
  var opsi = document.getElementById("opsiCari" + nomor);
  opsi.setAttribute("aria-selected", "true");
  opsi.scrollIntoView({ block: "nearest" });
  input.setAttribute("aria-activedescendant", opsi.id);
}

function tombolCari(event) {
  var kotak = document.getElementById("saranCari");
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (kotak.hidden) {
      tampilkanSaranCari();
    }
    if (daftarOpsiCari.length) {
      tandaiOpsi((opsiAktif + 1) % daftarOpsiCari.length);
    }
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (daftarOpsiCari.length) {
      tandaiOpsi(opsiAktif <= 0 ? daftarOpsiCari.length - 1 : opsiAktif - 1);
    }
  } else if (event.key === "Escape") {
    if (!kotak.hidden) {
      event.preventDefault();
      tutupSaranCari();
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (!kotak.hidden && opsiAktif >= 0) {
      pilihOpsiCari(opsiAktif);
    } else {
      jalankanCari(document.getElementById("cari").value.trim());
    }
  }
}

function pilihOpsiCari(nomor) {
  var opsi = daftarOpsiCari[nomor];
  if (!opsi) {
    return;
  }
  if (opsi.jenis === "warung") {
    location.href = "detail.html?id=" + opsi.id;
    return;
  }
  jalankanCari(opsi.kata);
}

function jalankanCari(kata) {
  location.href = "warung.html?q=" + encodeURIComponent(kata) + "&f=";
}

function kirimCari(event) {
  event.preventDefault();
  jalankanCari(document.getElementById("cari").value.trim());
}

document.addEventListener("click", function (event) {
  if (!event.target.closest(".cari-wadah")) {
    tutupSaranCari();
  }
});

document.addEventListener("keydown", function (e) {
  var tag = document.activeElement ? document.activeElement.tagName : "";
  if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && document.getElementById("cari")) {
    e.preventDefault();
    document.getElementById("cari").focus();
  }
});

function tautanKaki(link, nama, ikonNama) {
  return '<li><a href="' + link + '">' + ikon(ikonNama, 18) + "<span>" + nama + "</span></a></li>";
}

function kembaliKeAtas() {
  var halus = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  window.scrollTo({ top: 0, behavior: halus ? "smooth" : "auto" });
  var konten = document.getElementById("konten");
  if (konten) {
    konten.focus({ preventScroll: true });
  }
}

function kakiAtas(masuk) {
  var html = '<div class="kaki-atas"><div class="kaki-grid">';
  html += '<div class="kaki-merek"><a class="kaki-logo" href="index.html" aria-label="FoodFinder, ke Beranda"><span class="kaki-logo-ikon">' + ikonLogo(34) + "</span>";
  html += "<span><strong>FoodFinder</strong><small>Makan enak, kantong aman</small></span></a>";
  html += "<p>Membantu mahasiswa menemukan warung yang sehat, hemat, dan dekat kos.</p></div>";
  html += '<nav class="kaki-kolom kaki-jelajah" aria-labelledby="judulKakiJelajah"><h2 id="judulKakiJelajah">Jelajahi</h2><ul>';
  html += tautanKaki("index.html", "Beranda", "home") + tautanKaki("warung.html", "Warung", "utensils") + tautanKaki("peta.html", "Peta", "map") + tautanKaki("jurnal.html", "Jurnal", "bookmark");
  html += "</ul></nav>";
  html += '<nav class="kaki-kolom" aria-labelledby="judulKakiBantuan"><h2 id="judulKakiBantuan">Bantuan</h2><ul>';
  html += tautanKaki("about.html#bantuan", "Cara pakai", "help") + tautanKaki("about.html#tentang", "Tentang", "info") + tautanKaki("about.html#masukan", "Kirim masukan", "message") + tautanKaki("saran.html", "Sarankan warung", "plus");
  html += "</ul></nav>";
  html += '<div class="kaki-ajak"><h2>Lagi lapar?</h2><p>Lihat warung yang buka sekarang, dekat kosmu.</p>';
  html += '<a class="kaki-tombol" href="warung.html?f=buka">' + ikon("utensils", 18) + "<span>Cari yang buka</span></a>";
  html += masuk ? '<a class="kaki-tautan" href="jurnal.html">Lihat jurnal makanmu</a>' : '<a class="kaki-tautan" href="masuk.html">Masuk atau daftar untuk menyimpan favorit</a>';
  html += "</div></div></div>";
  return html;
}

function buatFooter() {
  var ringkas = document.body.getAttribute("data-halaman") === "masuk";
  var html = ringkas ? "" : kakiAtas(sudahMasuk());
  html += '<div class="kaki-bawah"><div class="kaki-bawah-isi"><p>&copy; ' + new Date().getFullYear() + " FoodFinder. Prototipe untuk membantu mahasiswa.</p>";
  html += '<button type="button" class="kaki-naik" aria-label="Kembali ke atas" onclick="kembaliKeAtas()"><span>Kembali ke atas</span>' + ikon("chevD", 16) + "</button>";
  html += '<p class="kecil-teks">' + CATATAN_ESTIMASI + "</p></div></div>";
  document.getElementById("footer").innerHTML = html;
}

function tampilkanPeringatanPenyimpanan() {
  if (penyimpananAman || document.getElementById("peringatanSimpan")) {
    return;
  }
  var konten = document.getElementById("konten");
  if (!konten) {
    return;
  }
  var kotak = document.createElement("div");
  kotak.id = "peringatanSimpan";
  kotak.className = "peringatan";
  kotak.setAttribute("role", "status");
  kotak.innerHTML = ikon("info") + '<div><p class="tebal">Penyimpanan browser diblokir di tampilan ini</p><p>Budget, jurnal, dan saran hanya bertahan sampai halaman ditutup. Buka file langsung di Chrome atau Edge, atau simpan lewat <a href="profil.html#data">Ekspor data</a>.</p></div><button type="button" class="tombol-ikon" aria-label="Tutup peringatan penyimpanan" onclick="this.parentNode.remove()">' + ikon("x") + "</button>";
  konten.insertBefore(kotak, konten.firstChild);
}

var waktuToast = null;
var DURASI_TOAST = 3000;
var fungsiBatal = null;

function tampilkanToast(pesan, batal) {
  var toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.addEventListener("mouseenter", function () {
      clearTimeout(waktuToast);
    });
    toast.addEventListener("focusin", function () {
      clearTimeout(waktuToast);
    });
    toast.addEventListener("mouseleave", function () {
      clearTimeout(waktuToast);
      waktuToast = setTimeout(tutupToast, DURASI_TOAST);
    });
    toast.addEventListener("focusout", function () {
      clearTimeout(waktuToast);
      waktuToast = setTimeout(tutupToast, DURASI_TOAST);
    });
    document.body.appendChild(toast);
  }
  fungsiBatal = batal || null;
  var html = "<span>" + aman(pesan) + "</span>";
  if (batal) {
    html += '<button type="button" onclick="jalankanBatal()">Batal</button>';
  }
  html += '<button type="button" class="tombol-ikon kecil" aria-label="Tutup pesan" onclick="tutupToast()">' + ikon("x", 18) + "</button>";
  toast.innerHTML = html;
  toast.classList.add("muncul");
  clearTimeout(waktuToast);
  waktuToast = setTimeout(tutupToast, DURASI_TOAST);
}

function jalankanBatal() {
  if (fungsiBatal) {
    fungsiBatal();
  }
  fungsiBatal = null;
  tutupToast();
}

function tutupToast() {
  var toast = document.getElementById("toast");
  if (toast) {
    toast.classList.remove("muncul");
  }
}

function toggleSimpan(id) {
  if (!sudahMasuk()) {
    mintaMasuk("Warung favorit disimpan ke akunmu supaya gampang dicari lagi.");
    return;
  }
  var w = cariWarung(id);
  var posisi = data.tersimpan.indexOf(id);
  if (posisi >= 0) {
    data.tersimpan.splice(posisi, 1);
    simpanData();
    tampilkanToast(w.nama + " dihapus dari Tersimpan", function () {
      data.tersimpan.splice(posisi, 0, id);
      simpanData();
      gambarUlang();
    });
  } else {
    data.tersimpan.push(id);
    simpanData();
    tampilkanToast(w.nama + " disimpan");
  }
  gambarUlang();
  if (posisi < 0) {
    var tombol = document.querySelectorAll('.tombol-hati[onclick="toggleSimpan(\'' + id + '\')"]');
    for (var i = 0; i < tombol.length; i++) {
      tombol[i].classList.add("pop");
      if (typeof ledakanHati === "function") {
        ledakanHati(tombol[i]);
      }
    }
  }
}

function toggleBanding(id) {
  var posisi = data.bandingkan.indexOf(id);
  if (posisi >= 0) {
    data.bandingkan.splice(posisi, 1);
  } else {
    if (data.bandingkan.length >= MAKS_BANDING) {
      tampilkanToast("Maksimal " + MAKS_BANDING + " warung. Hapus salah satu dulu");
      return;
    }
    data.bandingkan.push(id);
  }
  simpanData();
  gambarUlang();
}

function inisialNama(nama) {
  var kata = nama.split(" ");
  var huruf = "";
  for (var i = 0; i < kata.length && huruf.length < 2; i++) {
    if (kata[i].toLowerCase() === "warung" || kata[i].charAt(0) === "&") {
      continue;
    }
    huruf += kata[i].charAt(0).toUpperCase();
  }
  return huruf || nama.charAt(0).toUpperCase();
}

function warnaFoto(nama) {
  var jumlah = 0;
  for (var i = 0; i < nama.length; i++) {
    jumlah += nama.charCodeAt(i);
  }
  return jumlah % 4;
}

var JEDA_MUAT = 260;

function animasiMasuk(el) {
  if (typeof gerakKartu === "function" && gerakKartu(el)) {
    return;
  }
  el.classList.remove("masuk");
  void el.offsetWidth;
  el.classList.add("masuk");
  el.addEventListener("animationend", function selesai(e) {
    if (e.target === el) {
      el.classList.remove("masuk");
      el.removeEventListener("animationend", selesai);
    }
  });
}

function fotoMuat(img) {
  var bingkai = img.parentNode;
  if (bingkai) {
    bingkai.classList.remove("memuat");
    bingkai.classList.add("siap");
  }
}

var EKSTENSI_FOTO = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];

function cobaFotoLain(img) {
  var dasar = img.getAttribute("data-dasar");
  if (!dasar) {
    return false;
  }
  var ke = Number(img.getAttribute("data-ke") || 0) + 1;
  if (ke >= EKSTENSI_FOTO.length) {
    return false;
  }
  img.setAttribute("data-ke", ke);
  img.src = dasar + "." + EKSTENSI_FOTO[ke];
  return true;
}

function fotoCadangan(img) {
  if (cobaFotoLain(img)) {
    return;
  }
  var cadangan = img.getAttribute("data-cadangan");
  if (cadangan) {
    img.removeAttribute("data-cadangan");
    img.setAttribute("data-dasar", cadangan);
    img.setAttribute("data-ke", "0");
    img.src = cadangan + "." + EKSTENSI_FOTO[0];
    return;
  }
  img.remove();
}

function fotoGagal(img) {
  if (cobaFotoLain(img)) {
    return;
  }
  var bingkai = img.parentNode;
  if (bingkai) {
    bingkai.classList.remove("memuat");
    bingkai.classList.add("tanpa-foto");
  }
  img.remove();
}

function imgFoto(dasar, kelas, onload, onerrorAkhir) {
  return '<img' + (kelas ? ' class="' + kelas + '"' : "") + ' src="' + dasar + "." + EKSTENSI_FOTO[0] + '" data-dasar="' + dasar + '" alt="" loading="lazy" decoding="async" onload="' + onload + '" onerror="if(!cobaFotoLain(this)){' + onerrorAkhir + '}">';
}

function kerangkaKartu(jumlah) {
  var html = "";
  for (var i = 0; i < jumlah; i++) {
    html += '<article class="kartu-warung kartu-skeleton" aria-hidden="true"><div class="foto skeleton"></div><div class="isi"><span class="baris-skel judul skeleton"></span><span class="baris-skel sedang skeleton"></span><span class="baris-skel pendek skeleton"></span></div></article>';
  }
  return html;
}

var IKON_KATEGORI = { Pempek: "fish", Pindang: "pot", Bubur: "bowl", "Lakso & Burgo": "bowl", Martabak: "dome", Sayuran: "leaf", Rumahan: "utensils", Sarapan: "coffee", "Ayam & Lele": "utensils", "Soto & Bakso": "bowl", "Nasi Goreng & Bowl": "pot" };

function fotoTile(nama, berkas, kelas, ikonNama, kategori) {
  var dasar = berkas ? berkas.replace(/\.(jpe?g|png|webp)$/i, "") : "";
  var pengganti = kategori && typeof ilustrasiMakanan === "function" ? ilustrasiMakanan(kategori) : ikon(ikonNama || "utensils", 30);
  var html = '<span class="bingkai-foto warna-' + warnaFoto(nama) + " " + kelas + (berkas ? " memuat" : " tanpa-foto") + '"><span class="inisial' + (kategori ? " berilustrasi" : "") + '" aria-hidden="true">' + pengganti + "</span>";
  if (berkas) {
    html += '<img src="' + dasar + "." + EKSTENSI_FOTO[0] + '" data-dasar="' + dasar + '" alt="" loading="lazy" decoding="async" onload="fotoMuat(this)" onerror="fotoGagal(this)">';
  }
  return html + "</span>";
}

function fotoWarung(w, kelas) {
  return fotoTile(w.nama, "assets/img/warung/" + w.id + ".jpg", kelas, IKON_KATEGORI[w.kategori], w.kategori);
}

var PEMILIH_MUNCUL = "main > .bagian, main > .kotak, main > section, .kartu-warung:not(.kartu-skeleton), .ubin-kategori, .sesi-filter, .kartu-dekat, .baris-riwayat";
var pengamatMuncul = null;

function siapkanMuncul() {
  if (!("IntersectionObserver" in window) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    return;
  }
  document.documentElement.classList.add("animasi-gulir");
  pengamatMuncul = new IntersectionObserver(function (entri) {
    for (var i = 0; i < entri.length; i++) {
      if (entri[i].isIntersecting) {
        selesaiMuncul(entri[i].target);
        pengamatMuncul.unobserve(entri[i].target);
      }
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  daftarkanMuncul(document);
  var konten = document.getElementById("konten");
  if (konten && "MutationObserver" in window) {
    new MutationObserver(function () {
      daftarkanMuncul(konten);
    }).observe(konten, { childList: true, subtree: true });
  }
}

function selesaiMuncul(el) {
  el.classList.add("terlihat");
  var jeda = parseInt(el.style.getPropertyValue("--jeda"), 10) || 0;
  setTimeout(function () {
    el.removeAttribute("data-muncul");
    el.classList.remove("terlihat");
    el.style.removeProperty("--jeda");
  }, 600 + jeda);
}

function daftarkanMuncul(akar) {
  if (!pengamatMuncul) {
    return;
  }
  var el = akar.querySelectorAll(PEMILIH_MUNCUL);
  var urutan = 0;
  for (var i = 0; i < el.length; i++) {
    if (el[i].sudahMuncul) {
      continue;
    }
    el[i].sudahMuncul = true;
    if (el[i].closest(".gulir-samping")) {
      continue;
    }
    el[i].setAttribute("data-muncul", "");
    el[i].style.setProperty("--jeda", Math.min(urutan, 6) * 60 + "ms");
    urutan++;
    pengamatMuncul.observe(el[i]);
  }
}

function gantiTanggalTua() {
  data.tanggalTua = !data.tanggalTua;
  data.urutanRekomendasi = 0;
  simpanData();
  tampilkanHalaman();
  tampilkanToast(data.tanggalTua ? "Mode Tanggal Tua aktif" : "Mode Tanggal Tua dimatikan");
}

function lencanaProgres() {
  var html = isiLencanaProgres();
  if (document.body.getAttribute("data-halaman") === "jurnal") {
    html = html.replace(/^<a ([^>]*) href="jurnal.html">/, "<p $1>").replace(/<\/a>$/, "</p>");
  }
  return html;
}

function isiLencanaProgres() {
  var streak = hitungStreakHemat();
  if (streak >= 1) {
    return '<a class="lencana-progres api" href="jurnal.html">' + ikon("flame", 18) + "<span><strong>Streak hemat " + streak + " hari</strong> · pengeluaran harian di bawah batas " + ribu(data.budget * 3) + "</span></a>";
  }
  var mingguan = hitungSeimbangMingguan();
  if (mingguan.total >= 1) {
    var persen = Math.round(mingguan.seimbang / mingguan.total * 100);
    return '<a class="lencana-progres daun" href="jurnal.html">' + ikon("leaf", 18) + "<span><strong>Isi Piringku " + mingguan.seimbang + " dari " + mingguan.total + " makan</strong> minggu ini</span>" + '<span class="mini-bar" aria-hidden="true"><span style="width:' + persen + '%"></span></span></a>';
  }
  return '<a class="lencana-progres mulai" href="jurnal.html">' + ikon("sparkle", 18) + "<span><strong>Catat makan pertamamu</strong> untuk mulai streak hemat</span></a>";
}

function hitungStreakHemat() {
  var batas = data.budget * 3;
  var perHari = {};
  for (var i = 0; i < data.riwayat.length; i++) {
    var n = hariLalu(data.riwayat[i].waktu);
    if (n >= 0) {
      perHari[n] = (perHari[n] || 0) + data.riwayat[i].harga;
    }
  }
  var hari = perHari[0] !== undefined ? 0 : 1;
  var streak = 0;
  while (perHari[hari] !== undefined && perHari[hari] <= batas) {
    streak++;
    hari++;
  }
  return streak;
}

function hitungSeimbangMingguan() {
  var total = 0;
  var seimbang = 0;
  for (var i = 0; i < data.riwayat.length; i++) {
    var e = data.riwayat[i];
    if (hariLalu(e.waktu) >= 0 && hariLalu(e.waktu) < 7) {
      total++;
      var isi = isiPiring(e);
      if (isi && isi.sayur && isi.protein) {
        seimbang++;
      }
    }
  }
  return { total: total, seimbang: seimbang };
}

function kartuWarung(w, opsi) {
  if (!opsi) {
    opsi = {};
  }
  var disimpan = data.tersimpan.indexOf(w.id) >= 0;
  var dibanding = data.bandingkan.indexOf(w.id) >= 0;
  var langsung = statusLangsung(w);
  var html = '<article class="kartu-warung">';
  html += '<div class="foto">' + fotoWarung(w, "penuh");
  if (opsi.pilMenit) {
    html += '<span class="pil">' + (w.bukaSekarang ? '<span class="titik titik-hijau"></span>±' + w.menit + " mnt jalan" : "±" + w.menit + " mnt jalan · tutup") + "</span>";
  } else if (w.bukaSekarang) {
    html += '<span class="pil"><span class="titik titik-hijau"></span>' + teksBuka(w) + "</span>";
  } else {
    html += '<span class="pil gelap">' + ikon("clock", 14) + teksBuka(w) + "</span>";
  }
  html += '<button type="button" class="tombol-hati" aria-pressed="' + disimpan + '" aria-label="' + (disimpan ? "Hapus " + aman(w.nama) + " dari Tersimpan" : "Simpan " + aman(w.nama)) + '" onclick="toggleSimpan(\'' + w.id + '\')">' + ikon("heart") + "</button>";
  var lencana = "";
  if (opsi.peringkat) {
    lencana += '<span class="badge badge-top">#' + opsi.peringkat + " Top pick</span>";
  }
  if (w.baru) {
    lencana += '<span class="badge badge-baru">' + ikon("sparkle", 13) + "Baru</span>";
  }
  if (lencana) {
    html += '<div class="baris-badge">' + lencana + "</div>";
  }
  html += "</div>";
  html += '<div class="isi">';
  html += '<h3><a href="detail.html?id=' + w.id + '">' + aman(w.nama) + "</a></h3>";
  html += '<p class="meta">' + (opsi.peringkat ? '<span class="meta-kat">' + w.kategori + "</span> · " : w.kategori + " · ") + '<span class="meta-rating"><span class="bintang">' + ikon("star", 14) + "</span>" + w.rating.toFixed(1).replace(".", ",") + '</span> <span class="nowrap">· ±' + w.menit + " mnt jalan</span></p>";
  html += '<p class="status-ringkas"><span class="titik ' + (w.bukaSekarang ? "titik-hijau" : "") + '"></span>' + teksBuka(w) + "</p>";
  html += '<p class="menu">' + aman(w.menuAndalan) + "</p>";
  html += '<p class="harga">Mulai <strong>' + rupiah(w.harga) + "</strong></p>";
  html += '<div class="tag-list">';
  if (langsung) {
    html += '<span class="tag"><span class="titik ' + langsung.warna + '"></span>' + langsung.teks + "</span>";
  }
  if (w.tag.indexOf("isiPiringku") >= 0) {
    html += '<span class="tag hijau">' + ikon("leaf", 14) + "Isi Piringku</span>";
  }
  html += "</div>";
  if (!opsi.tanpaBanding) {
    html += '<div class="kartu-aksi"><button type="button" class="tombol kecil" aria-pressed="' + dibanding + '" onclick="toggleBanding(\'' + w.id + '\')">' + ikon(dibanding ? "check" : "columns", 18) + (dibanding ? "Dibandingkan" : "Bandingkan") + "</button></div>";
  }
  html += "</div></article>";
  return html;
}

function tampilkanBarBandingkan() {
  var bar = document.getElementById("barBanding");
  if (!bar) {
    return;
  }
  if (data.bandingkan.length === 0) {
    bar.hidden = true;
    document.body.classList.remove("ada-bar");
    return;
  }
  bar.hidden = false;
  document.body.classList.add("ada-bar");
  var nama = [];
  for (var i = 0; i < data.bandingkan.length; i++) {
    nama.push(cariWarung(data.bandingkan[i]).nama);
  }
  var html = '<div class="bar-isi"><p><strong>' + data.bandingkan.length + "/" + MAKS_BANDING + " dipilih</strong> · " + aman(nama.join(", ")) + "</p>";
  html += '<div class="baris"><button type="button" class="tombol" onclick="kosongkanBanding()">Kosongkan</button>';
  if (data.bandingkan.length >= 2) {
    html += '<button type="button" class="tombol utama" onclick="bukaBanding()">' + ikon("columns", 18) + "Bandingkan sekarang</button>";
  } else {
    html += '<button type="button" class="tombol utama" aria-disabled="true" onclick="tampilkanToast(\'Pilih minimal 2 warung untuk dibandingkan\')">Pilih 1 lagi</button>';
  }
  html += "</div></div>";
  bar.innerHTML = html;
  document.documentElement.style.setProperty("--tinggi-bar", bar.offsetHeight + "px");
}

function kosongkanBanding() {
  var lama = data.bandingkan.slice();
  data.bandingkan = [];
  simpanData();
  gambarUlang();
  tampilkanToast("Daftar bandingkan dikosongkan", function () {
    data.bandingkan = lama;
    simpanData();
    gambarUlang();
  });
}

function bukaBanding() {
  var dialog = document.getElementById("dialogBanding");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "dialogBanding";
    dialog.className = "dialog lebar";
    dialog.setAttribute("aria-labelledby", "judulBanding");
    document.body.appendChild(dialog);
  }
  var list = semuaWarung().filter(function (w) { return data.bandingkan.indexOf(w.id) >= 0; });
  var termurah = Math.min.apply(null, list.map(function (w) { return w.harga; }));
  var terdekat = Math.min.apply(null, list.map(function (w) { return w.jarakKos; }));
  var html = '<div class="dialog-kepala"><h2 id="judulBanding">Bandingkan warung</h2><button type="button" class="tombol-ikon" aria-label="Tutup" onclick="document.getElementById(\'dialogBanding\').close()">' + ikon("x") + "</button></div>";
  html += '<div class="dialog-isi"><div class="tabel-gulir"><table class="tabel-banding"><caption class="sr">Perbandingan ' + list.length + " warung</caption><thead><tr><th scope=\"col\">Aspek</th>";
  for (var i = 0; i < list.length; i++) {
    html += '<th scope="col"><div class="kepala-banding"><a class="tautan-besar" href="detail.html?id=' + list[i].id + '">' + aman(list[i].nama) + '</a><button type="button" class="tombol-teks" aria-label="Hapus ' + aman(list[i].nama) + ' dari perbandingan" onclick="hapusDariBanding(\'' + list[i].id + '\')">Hapus</button></div></th>';
  }
  html += "</tr></thead><tbody>";
  html += '<tr><th scope="row">Harga mulai</th>';
  for (var a = 0; a < list.length; a++) {
    html += '<td><span class="nowrap">' + rupiah(list[a].harga) + "</span>" + (list[a].harga === termurah ? ' <span class="tag hijau">Termurah</span>' : "") + "</td>";
  }
  html += '</tr><tr><th scope="row">Perkiraan jalan kaki</th>';
  for (var b = 0; b < list.length; b++) {
    html += '<td><span class="nowrap">±' + list[b].menit + ' mnt</span> <span class="nowrap">(±' + list[b].jarakKos + " m)</span>" + (list[b].jarakKos === terdekat ? ' <span class="tag hijau">Terdekat</span>' : "") + "</td>";
  }
  html += '</tr><tr><th scope="row">Rating</th>';
  for (var c = 0; c < list.length; c++) {
    html += "<td>★ " + list[c].rating.toFixed(1).replace(".", ",") + "</td>";
  }
  html += '</tr><tr><th scope="row">Isi Piringku</th>';
  for (var d = 0; d < list.length; d++) {
    html += "<td>" + (list[d].tag.indexOf("isiPiringku") >= 0 ? "Ya" : "Tidak") + "</td>";
  }
  html += '</tr><tr><th scope="row">Pembayaran</th>';
  for (var e = 0; e < list.length; e++) {
    html += "<td>" + list[e].bayar.map(function (k) { return namaBayar[k]; }).join(", ") + "</td>";
  }
  html += '</tr><tr><th scope="row">Fasilitas</th>';
  for (var f = 0; f < list.length; f++) {
    html += "<td>" + list[f].fasilitas.map(function (k) { return namaFasilitas[k]; }).join(", ") + "</td>";
  }
  html += "</tr></tbody></table></div>";
  html += '<p class="kecil-teks">' + CATATAN_ESTIMASI + "</p></div>";
  dialog.innerHTML = html;
  if (!dialog.open) {
    dialog.showModal();
  }
}

function hapusDariBanding(id) {
  data.bandingkan.splice(data.bandingkan.indexOf(id), 1);
  simpanData();
  gambarUlang();
  var dialog = document.getElementById("dialogBanding");
  if (data.bandingkan.length < 2) {
    dialog.close();
  } else {
    bukaBanding();
  }
}

var catatEdit = null;
var catatHapusTanya = false;

function buatDialogCatat() {
  if (document.getElementById("dialogCatat")) {
    return;
  }
  var dialog = document.createElement("dialog");
  dialog.id = "dialogCatat";
  dialog.className = "dialog";
  dialog.setAttribute("aria-labelledby", "judulCatat");
  var pilihan = "";
  var list = semuaWarung();
  for (var i = 0; i < list.length; i++) {
    pilihan += '<option value="' + list[i].id + '">' + aman(list[i].nama) + " (" + rupiah(list[i].harga) + ")</option>";
  }
  var kategori = "";
  for (var k = 0; k < kategoriManual.length; k++) {
    kategori += '<option value="' + kategoriManual[k].id + '">' + kategoriManual[k].nama + "</option>";
  }
  var html = '<div class="dialog-kepala"><h2 id="judulCatat">Catat makan</h2><button type="button" class="tombol-ikon" aria-label="Tutup" onclick="tutupCatat()">' + ikon("x") + "</button></div>";
  html += '<div class="form" onkeydown="enterSimpan(event, simpanCatat)">';
  html += '<fieldset class="grup"><legend>Makan di</legend><div class="segmen">';
  html += '<label class="segmen-item"><input type="radio" name="catatJenis" value="warung" checked onchange="gantiJenisCatat()"><span>Warung di FoodFinder</span></label>';
  html += '<label class="segmen-item"><input type="radio" name="catatJenis" value="lain" onchange="gantiJenisCatat()"><span>Lainnya</span></label>';
  html += "</div></fieldset>";
  html += '<div id="bagianWarung" class="field"><label for="catatWarung">Warung</label><select id="catatWarung" onchange="isiHargaWarung()">' + pilihan + "</select></div>";
  html += '<div id="bagianLain" hidden><div class="field"><label for="catatKategori">Jenis</label><select id="catatKategori">' + kategori + '</select></div><div class="field"><label for="catatNama">Keterangan <span class="redup">(opsional)</span></label><input id="catatNama" type="text" maxlength="40" placeholder="Mis. Indomie telur"></div></div>';
  html += '<div class="field"><label for="catatHarga">Harga</label><div class="input-awalan"><span aria-hidden="true">Rp</span><input id="catatHarga" type="text" inputmode="numeric" autocomplete="off" oninput="ketikHargaCatat()"></div>';
  html += '<input id="catatGeser" type="range" min="1000" max="50000" step="500" aria-label="Geser harga" oninput="geserHargaCatat()">';
  html += '<div class="baris-chip" role="group" aria-label="Harga cepat">';
  var cepat = [10000, 12000, 15000, 20000];
  for (var c = 0; c < cepat.length; c++) {
    html += '<button type="button" class="chip" onclick="pilihHargaCatat(' + cepat[c] + ')">' + rupiah(cepat[c]) + "</button>";
  }
  html += '</div><p id="catatError" class="error" hidden></p></div>';
  html += '<fieldset class="grup"><legend>Isi piringmu <span class="redup">(opsional, untuk rekap pola makan)</span></legend><div class="baris-chip">';
  html += '<label class="chip"><input type="checkbox" id="isiSayur" style="width:18px;height:18px;accent-color:var(--accent)">Ada sayur/buah</label>';
  html += '<label class="chip"><input type="checkbox" id="isiProtein" style="width:18px;height:18px;accent-color:var(--accent)">Ada lauk protein</label>';
  html += '<label class="chip"><input type="checkbox" id="isiBerminyak" style="width:18px;height:18px;accent-color:var(--accent)">Gorengan/bersantan</label>';
  html += '</div><p id="catatanIsi" class="kecil-teks"></p></fieldset>';
  html += '<fieldset class="grup"><legend>Kapan</legend><div class="segmen">';
  var hari = ["Hari ini", "Kemarin", "2 hari lalu"];
  for (var h = 0; h < hari.length; h++) {
    html += '<label class="segmen-item"><input type="radio" name="catatHari" value="' + h + '"' + (h === 0 ? " checked" : "") + "><span>" + hari[h] + "</span></label>";
  }
  html += "</div></fieldset>";
  html += '<div id="konfirmasiHapus" class="konfirmasi" role="alertdialog" aria-labelledby="tanyaHapus" hidden><p id="tanyaHapus" class="tebal">Yakin hapus catatan ini?</p><div class="baris"><button type="button" class="tombol" onclick="batalHapusCatat()">Batal</button><button type="button" class="tombol bahaya" onclick="hapusCatat()">Ya, hapus</button></div></div>';
  html += '<div class="dialog-kaki"><button type="button" id="tombolHapusCatat" class="tombol-ikon bahaya" aria-label="Hapus catatan" onclick="tanyaHapusCatat()" hidden>' + ikon("trash") + '</button><span class="isi-kosong"></span><button type="button" class="tombol" onclick="tutupCatat()">Batal</button><button type="button" class="tombol utama" onclick="simpanCatat()">Simpan</button></div>';
  html += "</div>";
  dialog.innerHTML = html;
  document.body.appendChild(dialog);
  siapkanDropdown(dialog);
}

var pilihTerbuka = null;
var deskripsiNilai = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");

function jadikanDropdown(select) {
  if (!select || select.getAttribute("data-pilih") === "ya") {
    return;
  }
  select.setAttribute("data-pilih", "ya");
  var id = select.id;
  var pembungkus = document.createElement("div");
  pembungkus.className = "pilih";
  var tombol = document.createElement("button");
  tombol.type = "button";
  tombol.id = id + "Tombol";
  tombol.className = "tombol-urut pilih-tombol";
  tombol.setAttribute("aria-haspopup", "listbox");
  tombol.setAttribute("aria-expanded", "false");
  tombol.setAttribute("aria-controls", id + "Daftar");
  tombol.innerHTML = '<span class="pilih-teks"></span><span class="panah" aria-hidden="true">' + ikon("chevD", 18) + "</span>";
  var daftar = document.createElement("ul");
  daftar.id = id + "Daftar";
  daftar.className = "daftar-urut pilih-daftar";
  daftar.setAttribute("role", "listbox");
  daftar.tabIndex = -1;
  daftar.hidden = true;
  var label = document.querySelector('label[for="' + id + '"]');
  if (label) {
    if (!label.id) {
      label.id = id + "Label";
    }
    label.htmlFor = tombol.id;
    tombol.setAttribute("aria-labelledby", label.id + " " + tombol.id);
    daftar.setAttribute("aria-labelledby", label.id);
  } else if (select.getAttribute("aria-label")) {
    tombol.setAttribute("aria-label", select.getAttribute("aria-label"));
    daftar.setAttribute("aria-label", select.getAttribute("aria-label"));
  }
  select.parentNode.insertBefore(pembungkus, select);
  pembungkus.appendChild(tombol);
  pembungkus.appendChild(daftar);
  pembungkus.appendChild(select);
  select.classList.add("pilih-asli");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  select.focus = function () {
    tombol.focus();
  };
  Object.defineProperty(select, "value", {
    configurable: true,
    get: function () {
      return deskripsiNilai.get.call(select);
    },
    set: function (nilai) {
      deskripsiNilai.set.call(select, nilai);
      segarkanPilih(select);
    }
  });
  tombol.addEventListener("click", function () {
    if (daftar.hidden) {
      bukaPilih(select);
    } else {
      tutupPilih(select, true);
    }
  });
  tombol.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      if (daftar.hidden) {
        bukaPilih(select);
      }
    }
  });
  daftar.addEventListener("keydown", function (event) {
    kunciPilih(event, select);
  });
  daftar.addEventListener("mousedown", function (event) {
    event.preventDefault();
  });
  daftar.addEventListener("click", function (event) {
    var item = event.target.closest("li");
    if (item) {
      pilihItem(select, Number(item.getAttribute("data-nomor")));
    }
  });
  new MutationObserver(function () {
    segarkanPilih(select);
  }).observe(select, { childList: true });
  new MutationObserver(function () {
    salinAtributPilih(select);
  }).observe(select, { attributes: true, attributeFilter: ["aria-invalid", "aria-describedby", "disabled"] });
  if (select.form) {
    select.form.addEventListener("reset", function () {
      setTimeout(function () {
        segarkanPilih(select);
      }, 0);
    });
  }
  segarkanPilih(select);
  salinAtributPilih(select);
}

function siapkanDropdown(akar) {
  var semua = (akar || document).querySelectorAll("select");
  for (var i = 0; i < semua.length; i++) {
    jadikanDropdown(semua[i]);
  }
}

function salinAtributPilih(select) {
  var tombol = document.getElementById(select.id + "Tombol");
  var nama = ["aria-invalid", "aria-describedby"];
  for (var i = 0; i < nama.length; i++) {
    if (select.hasAttribute(nama[i])) {
      tombol.setAttribute(nama[i], select.getAttribute(nama[i]));
    } else {
      tombol.removeAttribute(nama[i]);
    }
  }
  tombol.disabled = select.disabled;
}

function segarkanPilih(select) {
  var tombol = document.getElementById(select.id + "Tombol");
  var daftar = document.getElementById(select.id + "Daftar");
  var html = "";
  for (var i = 0; i < select.options.length; i++) {
    var dipilih = i === select.selectedIndex;
    html += '<li role="option" id="' + select.id + "Opsi" + i + '" data-nomor="' + i + '" aria-selected="' + dipilih + '">' + (dipilih ? ikon("check", 18) : '<span style="width:18px;flex-shrink:0"></span>') + "<span>" + aman(select.options[i].text) + "</span></li>";
  }
  daftar.innerHTML = html;
  var teks = select.selectedIndex >= 0 ? select.options[select.selectedIndex].text : "";
  tombol.querySelector(".pilih-teks").textContent = teks;
  tombol.classList.toggle("kosong", select.selectedIndex < 0 || select.value === "");
}

function bukaPilih(select) {
  if (pilihTerbuka && pilihTerbuka !== select) {
    tutupPilih(pilihTerbuka, false);
  }
  var tombol = document.getElementById(select.id + "Tombol");
  var daftar = document.getElementById(select.id + "Daftar");
  pilihTerbuka = select;
  daftar.hidden = false;
  tombol.setAttribute("aria-expanded", "true");
  letakkanPilih(select);
  sorotPilih(select, Math.max(select.selectedIndex, 0));
  daftar.focus({ preventScroll: true });
}

function letakkanPilih(select) {
  var tombol = document.getElementById(select.id + "Tombol");
  var daftar = document.getElementById(select.id + "Daftar");
  var kotak = tombol.getBoundingClientRect();
  var ruangBawah = window.innerHeight - kotak.bottom - 12;
  var ruangAtas = kotak.top - 12;
  daftar.style.width = kotak.width + "px";
  daftar.style.left = kotak.left + "px";
  daftar.style.maxHeight = "280px";
  var tinggi = Math.min(daftar.scrollHeight, 280);
  if (tinggi > ruangBawah && ruangAtas > ruangBawah) {
    daftar.style.top = "auto";
    daftar.style.bottom = window.innerHeight - kotak.top + 6 + "px";
    daftar.style.maxHeight = Math.min(280, ruangAtas) + "px";
  } else {
    daftar.style.bottom = "auto";
    daftar.style.top = kotak.bottom + 6 + "px";
    daftar.style.maxHeight = Math.min(280, Math.max(ruangBawah, 120)) + "px";
  }
}

function sorotPilih(select, nomor) {
  var daftar = document.getElementById(select.id + "Daftar");
  var item = daftar.querySelectorAll("li");
  for (var i = 0; i < item.length; i++) {
    item[i].classList.toggle("disorot", i === nomor);
  }
  daftar.setAttribute("data-sorot", nomor);
  if (item[nomor]) {
    daftar.setAttribute("aria-activedescendant", item[nomor].id);
    if (item[nomor].offsetTop < daftar.scrollTop) {
      daftar.scrollTop = item[nomor].offsetTop - 6;
    } else if (item[nomor].offsetTop + item[nomor].offsetHeight > daftar.scrollTop + daftar.clientHeight) {
      daftar.scrollTop = item[nomor].offsetTop + item[nomor].offsetHeight - daftar.clientHeight + 6;
    }
  }
}

function tutupPilih(select, kembalikanFokus) {
  var tombol = document.getElementById(select.id + "Tombol");
  var daftar = document.getElementById(select.id + "Daftar");
  daftar.hidden = true;
  tombol.setAttribute("aria-expanded", "false");
  if (pilihTerbuka === select) {
    pilihTerbuka = null;
  }
  if (kembalikanFokus) {
    tombol.focus();
  }
}

function pilihItem(select, nomor) {
  var berubah = select.selectedIndex !== nomor;
  select.selectedIndex = nomor;
  segarkanPilih(select);
  tutupPilih(select, true);
  if (berubah) {
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function kunciPilih(event, select) {
  var daftar = document.getElementById(select.id + "Daftar");
  var jumlah = select.options.length;
  var sorot = Number(daftar.getAttribute("data-sorot"));
  if (event.key === "ArrowDown") {
    event.preventDefault();
    sorotPilih(select, (sorot + 1) % jumlah);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    sorotPilih(select, (sorot - 1 + jumlah) % jumlah);
  } else if (event.key === "Home") {
    event.preventDefault();
    sorotPilih(select, 0);
  } else if (event.key === "End") {
    event.preventDefault();
    sorotPilih(select, jumlah - 1);
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    event.stopPropagation();
    pilihItem(select, sorot);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    tutupPilih(select, true);
  } else if (event.key === "Tab") {
    tutupPilih(select, false);
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    for (var k = 1; k <= jumlah; k++) {
      var kandidat = (sorot + k) % jumlah;
      if (select.options[kandidat].text.toLowerCase().indexOf(event.key.toLowerCase()) === 0) {
        sorotPilih(select, kandidat);
        break;
      }
    }
  }
}

document.addEventListener("click", function (event) {
  if (pilihTerbuka && !event.target.closest(".pilih")) {
    tutupPilih(pilihTerbuka, false);
  }
});

document.addEventListener("scroll", function (event) {
  if (pilihTerbuka && event.target !== document.getElementById(pilihTerbuka.id + "Daftar")) {
    tutupPilih(pilihTerbuka, false);
  }
}, true);

window.addEventListener("resize", function () {
  if (pilihTerbuka) {
    tutupPilih(pilihTerbuka, false);
  }
});

function enterSimpan(event, fungsi) {
  if (event.key === "Enter" && event.target.tagName === "INPUT" && event.target.type !== "checkbox" && event.target.type !== "radio") {
    event.preventDefault();
    fungsi();
  }
}

function gantiJenisCatat() {
  var lain = document.querySelector('input[name="catatJenis"]:checked').value === "lain";
  document.getElementById("bagianWarung").hidden = lain;
  document.getElementById("bagianLain").hidden = !lain;
  if (lain) {
    pasangIsi(null);
    document.getElementById("catatanIsi").textContent = "Centang yang sesuai supaya rekap pola makan lebih akurat.";
  } else {
    isiHargaWarung();
  }
}

function isiHargaWarung() {
  var w = cariWarung(document.getElementById("catatWarung").value);
  if (w) {
    pilihHargaCatat(w.harga);
    pasangIsi(tebakIsi(w));
    document.getElementById("catatanIsi").textContent = "Ditebak dari menu andalan warung. Ubah kalau yang kamu makan beda.";
  }
}

function tebakIsi(w) {
  return {
    sayur: w.tag.indexOf("isiPiringku") >= 0 || w.diet.indexOf("nabati") >= 0,
    protein: w.tag.indexOf("isiPiringku") >= 0 || w.tag.indexOf("protein") >= 0,
    berminyak: w.tag.indexOf("berminyak") >= 0
  };
}

function isiPiring(e) {
  if (e.isi) {
    return { sayur: e.isi.sayur, protein: e.isi.protein, berminyak: e.isi.berminyak, tebakan: false };
  }
  if (e.manual) {
    return null;
  }
  var hasil = tebakIsi(cariWarung(e.id));
  hasil.tebakan = true;
  return hasil;
}

function pasangIsi(isi) {
  document.getElementById("isiSayur").checked = isi ? isi.sayur : false;
  document.getElementById("isiProtein").checked = isi ? isi.protein : false;
  document.getElementById("isiBerminyak").checked = isi ? isi.berminyak : false;
}

function pilihHargaCatat(harga) {
  document.getElementById("catatHarga").value = harga.toLocaleString("id-ID");
  document.getElementById("catatGeser").value = harga;
  sembunyikanErrorCatat();
}

function ketikHargaCatat() {
  var input = document.getElementById("catatHarga");
  var angka = ambilAngka(input.value);
  if (!isNaN(angka)) {
    input.value = angka.toLocaleString("id-ID");
    document.getElementById("catatGeser").value = Math.min(50000, angka);
  }
  sembunyikanErrorCatat();
}

function geserHargaCatat() {
  var nilai = Number(document.getElementById("catatGeser").value);
  document.getElementById("catatHarga").value = nilai.toLocaleString("id-ID");
  sembunyikanErrorCatat();
}

function sembunyikanErrorCatat() {
  var error = document.getElementById("catatError");
  error.hidden = true;
  var input = document.getElementById("catatHarga");
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");
}

function bukaCatat(idWarung, kunciEdit) {
  if (!sudahMasuk()) {
    mintaMasuk("Catatan makan disimpan ke jurnal pribadimu, jadi perlu akun dulu.");
    return;
  }
  buatDialogCatat();
  catatEdit = kunciEdit || null;
  catatHapusTanya = false;
  document.getElementById("konfirmasiHapus").hidden = true;
  document.getElementById("tombolHapusCatat").hidden = !catatEdit;
  document.getElementById("judulCatat").textContent = catatEdit ? "Ubah catatan" : "Catat makan";
  var jenis = document.querySelectorAll('input[name="catatJenis"]');
  var hariRadio = document.querySelectorAll('input[name="catatHari"]');
  hariRadio[0].checked = true;
  document.getElementById("catatNama").value = "";
  if (catatEdit) {
    var e = null;
    for (var i = 0; i < data.riwayat.length; i++) {
      if (data.riwayat[i].kunci === catatEdit) {
        e = data.riwayat[i];
      }
    }
    if (!e) {
      return;
    }
    if (e.manual) {
      jenis[1].checked = true;
      document.getElementById("catatKategori").value = e.kategori;
      document.getElementById("catatNama").value = e.nama === namaKategoriManual(e.kategori) ? "" : e.nama;
    } else {
      jenis[0].checked = true;
      document.getElementById("catatWarung").value = e.id;
    }
    var n = Math.min(2, Math.max(0, hariLalu(e.waktu)));
    hariRadio[n].checked = true;
    gantiJenisCatat();
    pilihHargaCatat(e.harga);
    var isiLama = isiPiring(e);
    pasangIsi(isiLama);
    document.getElementById("catatanIsi").textContent = isiLama && isiLama.tebakan ? "Ditebak dari menu andalan warung. Ubah kalau yang kamu makan beda." : "";
  } else {
    jenis[0].checked = true;
    if (idWarung) {
      document.getElementById("catatWarung").value = idWarung;
    }
    gantiJenisCatat();
  }
  sembunyikanErrorCatat();
  document.getElementById("dialogCatat").showModal();
  document.getElementById("catatHarga").focus();
}

function tutupCatat() {
  document.getElementById("dialogCatat").close();
}

function namaKategoriManual(id) {
  for (var i = 0; i < kategoriManual.length; i++) {
    if (kategoriManual[i].id === id) {
      return kategoriManual[i].nama;
    }
  }
  return "Makan";
}

function simpanCatat() {
  var input = document.getElementById("catatHarga");
  var harga = ambilAngka(input.value);
  var error = document.getElementById("catatError");
  if (isNaN(harga) || harga < 1000 || harga > 1000000) {
    error.textContent = isNaN(harga) ? "Isi harga dulu, misalnya 12.000" : "Harga antara Rp 1.000 dan Rp 1.000.000";
    error.id = "catatError";
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "catatError");
    input.focus();
    return;
  }
  var lain = document.querySelector('input[name="catatJenis"]:checked').value === "lain";
  var n = Number(document.querySelector('input[name="catatHari"]:checked').value);
  var catatan = { kunci: catatEdit || buatKunci("h"), harga: harga };
  var sekarang = new Date();
  catatan.waktu = waktuMakan(n, sekarang.getHours(), sekarang.getMinutes());
  var isi = {
    sayur: document.getElementById("isiSayur").checked,
    protein: document.getElementById("isiProtein").checked,
    berminyak: document.getElementById("isiBerminyak").checked
  };
  if (lain) {
    catatan.manual = true;
    catatan.kategori = document.getElementById("catatKategori").value;
    catatan.nama = document.getElementById("catatNama").value.trim() || namaKategoriManual(catatan.kategori);
    if (isi.sayur || isi.protein || isi.berminyak) {
      catatan.isi = isi;
    }
  } else {
    catatan.id = document.getElementById("catatWarung").value;
    catatan.isi = isi;
  }
  if (catatEdit) {
    for (var i = 0; i < data.riwayat.length; i++) {
      if (data.riwayat[i].kunci === catatEdit) {
        catatan.waktu = n === Math.min(2, hariLalu(data.riwayat[i].waktu)) ? data.riwayat[i].waktu : catatan.waktu;
        data.riwayat[i] = catatan;
        break;
      }
    }
  } else {
    data.riwayat.push(catatan);
  }
  simpanData();
  tutupCatat();
  if (catatEdit) {
    tampilkanToast("Catatan diperbarui");
  } else {
    var kunciBaru = catatan.kunci;
    tampilkanToast("Tercatat " + rupiah(harga) + ". Sisa jatah 7 hari " + rupiah(sisaJatah()), function () {
      data.riwayat = data.riwayat.filter(function (r) {
        return r.kunci !== kunciBaru;
      });
      simpanData();
      cekTanggalTuaOtomatis();
      gambarUlang();
    });
  }
  cekTanggalTuaOtomatis();
  gambarUlang();
}

function tanyaHapusCatat() {
  document.getElementById("konfirmasiHapus").hidden = false;
  document.getElementById("konfirmasiHapus").querySelector(".bahaya").focus();
}

function batalHapusCatat() {
  document.getElementById("konfirmasiHapus").hidden = true;
  document.getElementById("tombolHapusCatat").focus();
}

function hapusCatat() {
  var posisi = -1;
  for (var i = 0; i < data.riwayat.length; i++) {
    if (data.riwayat[i].kunci === catatEdit) {
      posisi = i;
    }
  }
  if (posisi < 0) {
    return;
  }
  var dihapus = data.riwayat.splice(posisi, 1)[0];
  simpanData();
  tutupCatat();
  gambarUlang();
  tampilkanToast("Catatan dihapus", function () {
    data.riwayat.splice(posisi, 0, dihapus);
    simpanData();
    gambarUlang();
  });
  var judul = document.getElementById("judulRiwayat");
  if (judul) {
    judul.focus();
  }
}

function buatDialogBudget() {
  if (document.getElementById("dialogBudget")) {
    return;
  }
  var dialog = document.createElement("dialog");
  dialog.id = "dialogBudget";
  dialog.className = "dialog";
  dialog.setAttribute("aria-labelledby", "judulBudget");
  var html = '<div class="dialog-kepala"><h2 id="judulBudget">Ubah budget</h2><button type="button" class="tombol-ikon" aria-label="Tutup" onclick="document.getElementById(\'dialogBudget\').close()">' + ikon("x") + "</button></div>";
  html += '<div class="form" onkeydown="enterSimpan(event, simpanBudget)">';
  html += '<div class="field"><label for="budgetMakan">Budget per makan</label><div class="input-awalan"><span aria-hidden="true">Rp</span><input id="budgetMakan" type="text" inputmode="numeric" autocomplete="off" oninput="ketikBudget()"></div>';
  html += '<input id="geserBudget" type="range" min="10000" max="30000" step="1000" aria-label="Geser budget per makan" oninput="geserBudget()">';
  html += '<div class="skala"><span>Rp 10.000</span><span>Rp 30.000</span></div>';
  html += '<div class="baris-chip" role="group" aria-label="Budget cepat">';
  var cepat = [12000, 15000, 20000, 25000];
  for (var i = 0; i < cepat.length; i++) {
    html += '<button type="button" class="chip" onclick="pilihBudget(' + cepat[i] + ')">' + rupiah(cepat[i]) + "</button>";
  }
  html += '</div><p id="budgetError" class="error" hidden></p></div>';
  html += '<fieldset class="grup"><legend>Jatah 7 hari</legend><div class="segmen">';
  html += '<label class="segmen-item"><input type="radio" name="jenisJatah" value="otomatis" onchange="gantiJenisJatah()"><span>Otomatis</span></label>';
  html += '<label class="segmen-item"><input type="radio" name="jenisJatah" value="sendiri" onchange="gantiJenisJatah()"><span>Atur sendiri</span></label>';
  html += '</div><p id="jatahOtomatisTeks" class="redup"></p>';
  html += '<div id="bagianJatah" class="field" hidden><label for="jatahInput">Jatah 7 hari</label><div class="input-awalan"><span aria-hidden="true">Rp</span><input id="jatahInput" type="text" inputmode="numeric" autocomplete="off" oninput="ketikJatah()"></div>';
  html += '<input id="geserJatah" type="range" min="50000" max="1000000" step="10000" aria-label="Geser jatah 7 hari" oninput="geserJatah()"><p id="jatahError" class="error" hidden></p></div></fieldset>';
  html += '<p id="perkiraanBudget" class="kotak-info" aria-live="polite"></p>';
  html += '<div class="dialog-kaki"><span class="isi-kosong"></span><button type="button" class="tombol" onclick="document.getElementById(\'dialogBudget\').close()">Batal</button><button type="button" class="tombol utama" onclick="simpanBudget()">Simpan budget</button></div>';
  html += "</div>";
  dialog.innerHTML = html;
  document.body.appendChild(dialog);
}

function bukaBudget() {
  buatDialogBudget();
  pilihBudget(data.budget);
  var radio = document.querySelectorAll('input[name="jenisJatah"]');
  radio[data.jatahMingguan ? 1 : 0].checked = true;
  var jatah = data.jatahMingguan || data.budget * 21;
  document.getElementById("jatahInput").value = jatah.toLocaleString("id-ID");
  document.getElementById("geserJatah").value = Math.min(1000000, jatah);
  gantiJenisJatah();
  document.getElementById("budgetError").hidden = true;
  document.getElementById("jatahError").hidden = true;
  document.getElementById("dialogBudget").showModal();
  document.getElementById("budgetMakan").focus();
}

function pilihBudget(nilai) {
  document.getElementById("budgetMakan").value = nilai.toLocaleString("id-ID");
  document.getElementById("geserBudget").value = nilai;
  perbaruiPerkiraanBudget();
}

function ketikBudget() {
  var input = document.getElementById("budgetMakan");
  var angka = ambilAngka(input.value);
  if (!isNaN(angka)) {
    input.value = angka.toLocaleString("id-ID");
    document.getElementById("geserBudget").value = angka;
  }
  document.getElementById("budgetError").hidden = true;
  input.removeAttribute("aria-invalid");
  perbaruiPerkiraanBudget();
}

function geserBudget() {
  pilihBudget(Number(document.getElementById("geserBudget").value));
}

function ketikJatah() {
  var input = document.getElementById("jatahInput");
  var angka = ambilAngka(input.value);
  if (!isNaN(angka)) {
    input.value = angka.toLocaleString("id-ID");
    document.getElementById("geserJatah").value = Math.min(1000000, angka);
  }
  document.getElementById("jatahError").hidden = true;
  perbaruiPerkiraanBudget();
}

function geserJatah() {
  var nilai = Number(document.getElementById("geserJatah").value);
  document.getElementById("jatahInput").value = nilai.toLocaleString("id-ID");
  perbaruiPerkiraanBudget();
}

function gantiJenisJatah() {
  var sendiri = document.querySelector('input[name="jenisJatah"]:checked').value === "sendiri";
  document.getElementById("bagianJatah").hidden = !sendiri;
  perbaruiPerkiraanBudget();
}

function perbaruiPerkiraanBudget() {
  var budget = ambilAngka(document.getElementById("budgetMakan").value);
  var teksOtomatis = document.getElementById("jatahOtomatisTeks");
  var kotak = document.getElementById("perkiraanBudget");
  if (isNaN(budget) || budget < 10000 || budget > 30000) {
    teksOtomatis.textContent = "";
    kotak.textContent = "Isi budget antara Rp 10.000 dan Rp 30.000 untuk melihat perkiraan";
    return;
  }
  teksOtomatis.textContent = "Otomatis: " + rupiah(budget) + " × 3 makan × 7 hari = " + rupiah(budget * 21);
  var pilihan = document.querySelector('input[name="jenisJatah"]:checked');
  var sendiri = pilihan !== null && pilihan.value === "sendiri";
  var jatah = sendiri ? ambilAngka(document.getElementById("jatahInput").value) : budget * 21;
  if (isNaN(jatah)) {
    kotak.textContent = "";
    return;
  }
  var sisa = Math.max(0, jatah - totalBelanja(7));
  var hari = sisa / (budget * 3);
  kotak.textContent = "Dengan budget ini, sisa jatah " + rupiah(sisa) + " cukup " + teksHari(hari) + " lagi (±" + Math.floor(sisa / budget) + "× makan)";
}

function simpanBudget() {
  var input = document.getElementById("budgetMakan");
  var budget = ambilAngka(input.value);
  var error = document.getElementById("budgetError");
  if (isNaN(budget) || budget < 10000 || budget > 30000) {
    error.textContent = "Budget per makan antara Rp 10.000 dan Rp 30.000";
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "budgetError");
    input.focus();
    return;
  }
  var sendiri = document.querySelector('input[name="jenisJatah"]:checked').value === "sendiri";
  var jatah = null;
  if (sendiri) {
    var inputJatah = document.getElementById("jatahInput");
    jatah = ambilAngka(inputJatah.value);
    if (isNaN(jatah) || jatah < 50000 || jatah > 5000000) {
      var errorJatah = document.getElementById("jatahError");
      errorJatah.textContent = "Jatah 7 hari antara Rp 50.000 dan Rp 5.000.000";
      errorJatah.hidden = false;
      inputJatah.setAttribute("aria-invalid", "true");
      inputJatah.setAttribute("aria-describedby", "jatahError");
      inputJatah.focus();
      return;
    }
  }
  var lamaBudget = data.budget;
  var lamaJatah = data.jatahMingguan;
  data.budget = Math.round(budget / 1000) * 1000;
  data.jatahMingguan = jatah;
  simpanData();
  document.getElementById("dialogBudget").close();
  tampilkanToast("Budget disimpan: " + rupiah(data.budget) + " per makan", function () {
    data.budget = lamaBudget;
    data.jatahMingguan = lamaJatah;
    simpanData();
    gambarUlang();
  });
  cekTanggalTuaOtomatis();
  gambarUlang();
}

function hitungRekomendasi(listWarung, abaikanBuka) {
  var riwayat30 = [];
  for (var i = 0; i < data.riwayat.length; i++) {
    var e = data.riwayat[i];
    if (!e.manual && hariLalu(e.waktu) <= 30) {
      riwayat30.push(e);
    }
  }
  var jumlah = riwayat30.length;
  var belumCukup = jumlah < 3;
  var jamSekarang = new Date().getHours();
  var waktuSekarang = jamSekarang < 11 ? "pagi" : jamSekarang < 16 ? "siang" : "malam";

  var bobotKategori = {};
  var jumlahKategori = {};
  var kategoriWaktu = {};
  for (var r = 0; r < riwayat30.length; r++) {
    var w = cariWarung(riwayat30[r].id);
    var bobot = Math.pow(0.5, hariLalu(riwayat30[r].waktu) / 10);
    bobotKategori[w.kategori] = (bobotKategori[w.kategori] || 0) + bobot;
    jumlahKategori[w.kategori] = (jumlahKategori[w.kategori] || 0) + 1;
    var jamMakan = new Date(riwayat30[r].waktu).getHours();
    var waktuMakanIni = jamMakan < 11 ? "pagi" : jamMakan < 16 ? "siang" : "malam";
    if (waktuMakanIni === waktuSekarang) {
      kategoriWaktu[w.kategori] = (kategoriWaktu[w.kategori] || 0) + 1;
    }
  }
  var bobotTerbesar = 0;
  for (var kat in bobotKategori) {
    if (bobotKategori[kat] > bobotTerbesar) {
      bobotTerbesar = bobotKategori[kat];
    }
  }

  var harga = [];
  for (var h = 0; h < riwayat30.length; h++) {
    harga.push(riwayat30[h].harga);
  }
  harga.sort(function (a, b) { return a - b; });
  var hargaBiasa = harga.length ? harga[Math.floor(harga.length / 2)] : data.budget;

  var terakhirKategori = {};
  for (var t = 0; t < data.riwayat.length; t++) {
    if (!data.riwayat[t].manual) {
      var wt = cariWarung(data.riwayat[t].id);
      if (!terakhirKategori[wt.kategori] || data.riwayat[t].waktu > terakhirKategori[wt.kategori]) {
        terakhirKategori[wt.kategori] = data.riwayat[t].waktu;
      }
    }
  }

  var beruntun = hitungBeruntun();
  var bonusBaru = data.variasi === "baru" ? 2.2 : data.variasi === "aman" ? 0 : 1;
  var faktorFavorit = data.variasi === "aman" ? 1.5 : data.variasi === "baru" ? 0.6 : 1;

  var hasil = [];
  for (var x = 0; x < listWarung.length; x++) {
    var s = listWarung[x];
    if (data.disembunyikan[s.id] && hariLalu(data.disembunyikan[s.id]) < 7) {
      continue;
    }
    var skor = 0;
    var alasan = [];
    var suka = bobotTerbesar ? (bobotKategori[s.kategori] || 0) / bobotTerbesar : 0;
    var terakhir = catatanTerakhir(s.id);
    var hariTerakhir = terakhir === null ? null : hariLalu(terakhir);
    var hariKategori = terakhirKategori[s.kategori] ? hariLalu(terakhirKategori[s.kategori]) : null;

    if (!belumCukup) {
      skor += 3 * suka * faktorFavorit;
      if (suka >= 0.5 && jumlahKategori[s.kategori] >= 2) {
        alasan.push({ b: 3 * suka, t: "Sesuai seleramu: " + s.kategori + " (" + jumlahKategori[s.kategori] + "× sebulan)" });
      }
      if (kategoriWaktu[s.kategori]) {
        skor += 1.2;
        alasan.push({ b: 1.2, t: "Biasa kamu makan " + s.kategori.toLowerCase() + " saat " + waktuSekarang });
      }
    }
    if (hariTerakhir !== null && hariTerakhir <= 1) {
      skor -= 8;
    } else if (hariTerakhir !== null && hariTerakhir <= 6) {
      skor -= 3 * (7 - hariTerakhir) / 6;
    }
    if (hariKategori !== null && hariKategori <= 1) {
      skor -= 2;
    }
    if (beruntun.jumlah >= 2 && beruntun.kategori) {
      if (s.kategori === beruntun.kategori) {
        skor -= 4;
      } else {
        alasan.push({ b: 2.5, t: "Selingan dari " + (frasaKategori[beruntun.kategori] || beruntun.kategori.toLowerCase()) + " biar ngga bosan" });
      }
    }
    if (hariTerakhir === null) {
      skor += bonusBaru;
      if (!belumCukup && suka >= 0.3) {
        alasan.push({ b: 2 + bonusBaru, t: "Belum pernah dicoba, mirip seleramu" });
      } else {
        alasan.push({ b: 0.6 + bonusBaru, t: "Belum pernah kamu coba" });
      }
    } else if (hariTerakhir >= 7) {
      alasan.push({ b: 1.1, t: "Terakhir ke sini " + hariTerakhir + " hari lalu" });
    }
    var ulasan = data.ulasanSaya[s.id] || [];
    if (ulasan.length) {
      var totalBintang = 0;
      for (var u = 0; u < ulasan.length; u++) {
        totalBintang += ulasan[u].bintang;
      }
      var rata = totalBintang / ulasan.length;
      skor += rata - 3;
      if (rata >= 4) {
        alasan.push({ b: rata - 2, t: "Kamu beri ★" + Math.round(rata) });
      }
    }
    if (data.tersimpan.indexOf(s.id) >= 0) {
      skor += 1;
      alasan.push({ b: 1, t: "Ada di Tersimpan" });
    }
    if (s.harga > data.budget) {
      skor -= 4;
    } else {
      var dekatHarga = 1 - Math.min(1, Math.abs(s.harga - hargaBiasa) / Math.max(hargaBiasa, 1));
      skor += dekatHarga;
      if (!belumCukup && dekatHarga >= 0.85) {
        alasan.push({ b: 0.9, t: "Pas dengan jajan biasamu (±" + rupiah(hargaBiasa) + ")" });
      }
    }
    if (!abaikanBuka && !s.bukaSekarang) {
      skor -= 6;
    }
    skor -= 0.8 * s.jarakKos / 1000;
    skor += 0.6 * (s.rating - 4);
    if (belumCukup && alasan.length === 0) {
      alasan.push({ b: 0.5, t: "Rating tinggi dan dekat" });
    }
    alasan.sort(function (a, b) { return b.b - a.b; });
    hasil.push({ warung: s, skor: skor, alasan: alasan, hariTerakhir: hariTerakhir });
  }
  hasil.sort(function (a, b) {
    if (b.skor !== a.skor) {
      return b.skor - a.skor;
    }
    return a.warung.jarakKos - b.warung.jarakKos;
  });
  return { daftar: hasil, jumlahCatatan: jumlah, belumCukup: belumCukup };
}

function buatBeragam(urutan, jumlah) {
  var sisa = urutan.slice();
  var hasil = [];
  while (hasil.length < jumlah && sisa.length > 0) {
    var terbaik = 0;
    var nilaiTerbaik = -Infinity;
    for (var i = 0; i < sisa.length; i++) {
      var sama = 0;
      for (var j = 0; j < hasil.length; j++) {
        if (hasil[j].warung.kategori === sisa[i].warung.kategori) {
          sama++;
        }
      }
      var nilai = sisa[i].skor - 1.5 * sama;
      if (nilai > nilaiTerbaik) {
        nilaiTerbaik = nilai;
        terbaik = i;
      }
    }
    hasil.push(sisa.splice(terbaik, 1)[0]);
  }
  if (data.variasi !== "aman" && hasil.length >= 3) {
    var adaBaru = false;
    for (var k = 0; k < 3; k++) {
      if (hasil[k].hariTerakhir === null) {
        adaBaru = true;
      }
    }
    if (!adaBaru) {
      for (var m = 0; m < urutan.length; m++) {
        if (urutan[m].hariTerakhir === null && urutan[m].warung.bukaSekarang && hasil.slice(0, 3).indexOf(urutan[m]) < 0) {
          var posisi = hasil.indexOf(urutan[m]);
          if (posisi >= 0) {
            hasil.splice(posisi, 1);
          }
          hasil.splice(2, 0, urutan[m]);
          hasil = hasil.slice(0, jumlah);
          break;
        }
      }
    }
  }
  return hasil;
}

function hitungBeruntun() {
  var perHari = [];
  for (var n = 0; n < 7; n++) {
    var hari = null;
    for (var i = 0; i < data.riwayat.length; i++) {
      var e = data.riwayat[i];
      if (!e.manual && hariLalu(e.waktu) === n && (hari === null || e.waktu > hari.waktu)) {
        hari = e;
      }
    }
    perHari.push(hari);
  }
  var mulai = perHari[0] ? 0 : 1;
  if (!perHari[mulai]) {
    return { jumlah: 0, kategori: null, warungSama: false };
  }
  var pertama = cariWarung(perHari[mulai].id);
  var jumlah = 0;
  var warungSama = true;
  for (var h = mulai; h < perHari.length; h++) {
    if (!perHari[h]) {
      break;
    }
    var w = cariWarung(perHari[h].id);
    if (w.kategori !== pertama.kategori) {
      break;
    }
    if (w.id !== pertama.id) {
      warungSama = false;
    }
    jumlah++;
  }
  return { jumlah: jumlah, kategori: pertama.kategori, warungSama: warungSama, warung: pertama };
}

function teksBeruntun() {
  var b = hitungBeruntun();
  if (b.jumlah < 2) {
    return "";
  }
  if (b.warungSama) {
    return "Udah " + b.jumlah + " hari makan di " + b.warung.nama;
  }
  return "Udah " + b.jumlah + " hari makan " + (frasaKategori[b.kategori] || b.kategori.toLowerCase());
}

function salinTeks(teks, pesan) {
  var berhasil = false;
  try {
    var area = document.createElement("textarea");
    area.value = teks;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    berhasil = document.execCommand("copy");
    area.remove();
  } catch (e) {
    berhasil = false;
  }
  if (navigator.clipboard && !berhasil) {
    navigator.clipboard.writeText(teks).then(function () {
      tampilkanToast(pesan);
    }).catch(function () {
      tampilkanToast("Gagal menyalin, silakan salin manual");
    });
    return;
  }
  tampilkanToast(berhasil ? pesan : "Gagal menyalin, silakan salin manual");
}

var kerangkaSiap = false;

function ukurHeader() {
  var header = document.getElementById("header");
  if (header) {
    document.documentElement.style.setProperty("--tinggi-header", header.offsetHeight + "px");
  }
}

function siapkanKerangka() {
  terapkanTema();
  buatHeader(document.body.getAttribute("data-halaman"));
  terapkanTema();
  ukurHeader();
  window.addEventListener("resize", ukurHeader);
  if (window.ResizeObserver) {
    new ResizeObserver(ukurHeader).observe(document.getElementById("header"));
  }
  kerangkaSiap = true;
}

function gulirKeAnchor() {
  if (!location.hash || location.hash.length < 2) {
    return;
  }
  var tujuan = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (tujuan) {
    ukurHeader();
    tujuan.scrollIntoView({ behavior: "instant", block: "start" });
  }
}

function siapkanFooter() {
  buatFooter();
}

var timerProgres = null;
var timerCadangan = null;

function barProgres() {
  var bar = document.getElementById("barProgres");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "barProgres";
    bar.className = "bar-progres";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
  }
  return bar;
}

function setelahProgres(ms, fungsi) {
  clearTimeout(timerProgres);
  timerProgres = setTimeout(fungsi, ms);
}

function mulaiProgres() {
  var bar = barProgres();
  clearTimeout(timerProgres);
  bar.className = "bar-progres";
  void bar.offsetWidth;
  bar.classList.add("jalan");
}

function resetProgres() {
  clearTimeout(timerProgres);
  clearTimeout(timerCadangan);
  barProgres().className = "bar-progres";
  var utama = document.querySelector("main");
  if (utama) {
    utama.classList.remove("keluar");
  }
}

function akhiriProgres() {
  var bar = barProgres();
  if (!bar.classList.contains("jalan") && !bar.classList.contains("lanjut")) {
    return;
  }
  bar.className = "bar-progres selesai";
  setelahProgres(220, function () {
    bar.classList.add("sembunyi");
    setelahProgres(260, function () {
      bar.className = "bar-progres";
    });
  });
}

function tautanInternal(a, e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return false;
  }
  var href = a.getAttribute("href");
  if (!href || href.charAt(0) === "#" || a.hasAttribute("download")) {
    return false;
  }
  if (a.target && a.target !== "_self") {
    return false;
  }
  if ((a.protocol !== "http:" && a.protocol !== "https:" && a.protocol !== "file:") || a.protocol !== location.protocol || a.host !== location.host) {
    return false;
  }
  if (a.hash && a.pathname === location.pathname && a.search === location.search) {
    return false;
  }
  return true;
}

function pasangProgresHalaman() {
  var bar = barProgres();
  var lanjut = false;
  try {
    lanjut = sessionStorage.getItem("foodfinder-pindah") === "1";
    sessionStorage.removeItem("foodfinder-pindah");
  } catch (err) {
    lanjut = false;
  }
  if (lanjut) {
    bar.className = "bar-progres lanjut";
  }
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      resetProgres();
    } else {
      akhiriProgres();
    }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || !tautanInternal(a, e)) {
      return;
    }
    try {
      sessionStorage.setItem("foodfinder-pindah", "1");
    } catch (err) {
      lanjut = false;
    }
    mulaiProgres();
    var utama = document.querySelector("main");
    if (utama) {
      utama.classList.add("keluar");
    }
    clearTimeout(timerCadangan);
    timerCadangan = setTimeout(function () {
      resetProgres();
      try {
        sessionStorage.removeItem("foodfinder-pindah");
      } catch (err) {
        lanjut = false;
      }
    }, 8000);
  });
}

function mulaiHalaman(halamanAktif) {
  if (!kerangkaSiap) {
    terapkanTema();
    buatHeader(halamanAktif);
    buatFooter();
    terapkanTema();
  }
  siapkanDropdown(document);
  tampilkanPeringatanPenyimpanan();
  if (typeof tampilkanHalaman === "function") {
    tampilkanHalaman();
  }
  tampilkanBarBandingkan();
  cekTanggalTuaOtomatis();
  tampilkanPesanSesi();
  document.getElementById("konten").classList.add("siap");
  if (typeof mulaiAnimasi === "function") {
    mulaiAnimasi(halamanAktif);
  }
  siapkanMuncul();
  pasangProgresHalaman();
  gulirKeAnchor();
  if (new URLSearchParams(location.search).get("cari") && document.getElementById("cari")) {
    document.getElementById("cari").focus();
  }
}

function bukaInfoPiring() {
  var dialog = document.getElementById("dialogPiring");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "dialogPiring";
    dialog.className = "dialog";
    dialog.setAttribute("aria-labelledby", "judulPiring");
    var porsi = [["sayur", "Sayuran", "2/3 dari setengah piring", "sumber vitamin dan mineral"], ["buah", "Buah", "1/3 dari setengah piring", "sumber vitamin dan mineral"], ["pokok", "Makanan pokok", "2/3 dari setengah piring", "nasi, lontong, mi, atau ubi"], ["lauk", "Lauk-pauk", "1/3 dari setengah piring", "ikan, ayam, telur, tahu, atau tempe"]];
    var daftar = "";
    for (var i = 0; i < porsi.length; i++) {
      daftar += '<li><span class="warna-porsi ' + porsi[i][0] + '" aria-hidden="true"></span><span><strong>' + porsi[i][1] + "</strong> · " + porsi[i][2] + '<br><span class="kecil-teks">' + porsi[i][3] + "</span></span></li>";
    }
    dialog.innerHTML = '<div class="dialog-kepala"><h2 id="judulPiring">Apa itu Isi Piringku?</h2><button type="button" class="tombol-ikon" aria-label="Tutup" onclick="document.getElementById(\'dialogPiring\').close()"><svg class="ikon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<div class="dialog-isi isi-piring"><p>Panduan porsi sekali makan dari Kementerian Kesehatan: setengah piring untuk sayur dan buah, setengahnya lagi untuk makanan pokok dan lauk.</p>' +
      '<div class="gambar-piring" aria-hidden="true"></div><ul class="daftar-porsi">' + daftar + "</ul>" +
      '<p class="kotak-info">Di FoodFinder, tanda <strong>Isi Piringku</strong> adalah data contoh untuk warung yang punya pilihan menu bersayur dan berlauk. Tanda ini belum diverifikasi ahli gizi, dan porsi serta buahnya tetap perlu kamu atur sendiri.</p>' +
      '<p><a href="https://kemkes.go.id/id/kemenkes-pecahkan-rekor-dunia-isi-piringku" target="_blank" rel="noopener">Sumber: Kementerian Kesehatan RI</a></p></div>';
    document.body.appendChild(dialog);
  }
  dialog.showModal();
}
