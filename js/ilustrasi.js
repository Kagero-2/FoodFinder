var WARNA_ILUS = {
  piring: "#FFFFFF", tepi: "#E9DCC7", tepiDalam: "#F3EADB", bayang: "rgba(60,35,15,0.10)",
  kunyit: "#F2A516", cabai: "#D9442E", daun: "#3E9A4E", daunTua: "#2E7A3C", uap: "#CDB89A"
};

function piringAtas(isi) {
  var w = WARNA_ILUS;
  return '<circle cx="62" cy="66" r="50" fill="' + w.bayang + '"/>' +
    '<circle cx="60" cy="62" r="50" fill="' + w.piring + '" stroke="' + w.tepi + '" stroke-width="3"/>' +
    '<circle cx="60" cy="62" r="38" fill="none" stroke="' + w.tepiDalam + '" stroke-width="2"/>' + isi;
}

function mangkuk(kuah, isi, uap) {
  var w = WARNA_ILUS;
  var h = '<ellipse cx="60" cy="106" rx="34" ry="5" fill="' + w.bayang + '"/>';
  if (uap) {
    h += '<g class="uap-ilus" fill="none" stroke="' + w.uap + '" stroke-width="3" stroke-linecap="round">' +
      '<path d="M44 34c-4-5 4-8 0-14s4-8 0-12"/><path d="M60 30c-4-5 4-8 0-14s4-8 0-12"/><path d="M76 34c-4-5 4-8 0-14s4-8 0-12"/></g>';
  }
  h += '<rect x="46" y="94" width="28" height="7" rx="3.5" fill="' + w.tepi + '"/>';
  h += '<path d="M16 58h88a44 42 0 0 1-88 0Z" fill="' + w.piring + '"/>';
  h += '<path d="M22 72q38 12 76 0" fill="none" stroke="' + w.kunyit + '" stroke-width="3.5" stroke-linecap="round"/>';
  h += '<path d="M28 82q32 9 64 0" fill="none" stroke="' + w.cabai + '" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>';
  h += '<ellipse cx="60" cy="58" rx="44" ry="12" fill="' + w.tepiDalam + '"/>';
  h += '<ellipse cx="60" cy="58" rx="39" ry="9.5" fill="' + kuah + '"/>';
  return h + isi;
}

var ILUSTRASI = {
  "Pempek": function () {
    return piringAtas(
      '<path d="M28 72q30-34 62-8q-26 26-62 8Z" fill="#E8B45A"/>' +
      '<path d="M40 66q20-16 42-6" fill="none" stroke="#F6D28E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="46" cy="74" r="1.6" fill="#C98B34"/><circle cx="60" cy="72" r="1.6" fill="#C98B34"/><circle cx="72" cy="68" r="1.6" fill="#C98B34"/>' +
      '<circle cx="36" cy="46" r="8" fill="#EFC77A" stroke="#C98B34" stroke-width="2"/>' +
      '<circle cx="52" cy="38" r="7" fill="#EFC77A" stroke="#C98B34" stroke-width="2"/>' +
      '<circle cx="86" cy="40" r="14" fill="#FFFFFF" stroke="' + WARNA_ILUS.tepi + '" stroke-width="2"/>' +
      '<circle cx="86" cy="40" r="10.5" fill="#5A2E12"/>' +
      '<circle cx="82" cy="37" r="1.7" fill="#E5482E"/><circle cx="89" cy="43" r="1.7" fill="#E5482E"/><circle cx="88" cy="36" r="1.2" fill="#F2A516"/>' +
      '<rect x="74" y="78" width="7" height="7" rx="1.8" fill="#7CC36B"/><rect x="84" y="74" width="6" height="6" rx="1.6" fill="#9BD58A"/>' +
      '<path d="M40 88q10 4 20 0" fill="none" stroke="#F2D27A" stroke-width="3" stroke-linecap="round"/>'
    );
  },
  "Pindang": function () {
    return mangkuk("#E58A2E",
      '<path d="M40 56q16-13 32 0q-16 8-32 0Z" fill="#F4E3C8" stroke="#D9B98A" stroke-width="1.5"/>' +
      '<circle cx="78" cy="55" r="5.5" fill="#E5482E"/><circle cx="78" cy="55" r="2.5" fill="#F58A6E"/>' +
      '<circle cx="32" cy="59" r="4.5" fill="#E5482E"/>' +
      '<path d="M84 50q8-6 12 2q-8 4-12-2Z" fill="' + WARNA_ILUS.daun + '"/>' +
      '<path d="M48 61q6-5 10 1q-6 3-10-1Z" fill="' + WARNA_ILUS.daun + '"/>' +
      '<path d="M62 50l14-4" stroke="#C0321E" stroke-width="3" stroke-linecap="round"/>', true);
  },
  "Bubur": function () {
    return mangkuk("#FFF1D6",
      '<path d="M30 59q10-6 20 0t20 0t18 0" fill="none" stroke="#F2C14E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="44" y="51" width="10" height="3" rx="1.5" fill="#E2B27A" transform="rotate(-20 49 52)"/>' +
      '<rect x="56" y="54" width="9" height="3" rx="1.5" fill="#E2B27A" transform="rotate(15 60 55)"/>' +
      '<rect x="68" y="40" width="24" height="7" rx="3.5" fill="#D98A2B" transform="rotate(-28 80 43)"/>' +
      '<rect x="74" y="46" width="22" height="7" rx="3.5" fill="#E6A24A" transform="rotate(-18 85 49)"/>' +
      '<circle cx="38" cy="55" r="1.8" fill="#5DBB63"/><circle cx="62" cy="61" r="1.8" fill="#5DBB63"/><circle cx="50" cy="60" r="1.6" fill="#5DBB63"/>' +
      '<circle cx="66" cy="52" r="2" fill="#B5652A"/>', true);
  },
  "Lakso & Burgo": function () {
    var gulung = function (x, y) {
      return '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="#FFFDF5" stroke="#E8D9B5" stroke-width="1.5"/><path d="M' + (x - 3) + " " + y + "a3 3 0 1 1 3 3" + '" fill="none" stroke="#E8D9B5" stroke-width="1.5"/>';
    };
    return mangkuk("#F5C451",
      gulung(44, 55) + gulung(60, 52) + gulung(74, 57) +
      '<circle cx="36" cy="60" r="1.8" fill="#A0612A"/><circle cx="54" cy="62" r="1.8" fill="#A0612A"/><circle cx="84" cy="54" r="1.8" fill="#A0612A"/><circle cx="66" cy="62" r="1.5" fill="#A0612A"/>' +
      '<path d="M82 48q7-5 11 2q-7 3-11-2Z" fill="' + WARNA_ILUS.daun + '"/>', true);
  },
  "Martabak": function () {
    return piringAtas(
      '<rect x="26" y="32" width="56" height="52" rx="9" fill="#D9963C"/>' +
      '<rect x="30" y="36" width="48" height="44" rx="7" fill="#EFBE6A"/>' +
      '<path d="M46 36v44M62 36v44M30 58h48" stroke="#C98B34" stroke-width="2.5"/>' +
      '<circle cx="38" cy="46" r="2" fill="#5DBB63"/><circle cx="70" cy="68" r="2" fill="#5DBB63"/><circle cx="54" cy="70" r="1.8" fill="#E5482E"/>' +
      '<circle cx="90" cy="84" r="14" fill="#FFFFFF" stroke="' + WARNA_ILUS.tepi + '" stroke-width="2"/>' +
      '<circle cx="90" cy="84" r="10.5" fill="#E07A2E"/>' +
      '<rect x="85" y="80" width="5" height="5" rx="1.2" fill="#F5D27A"/><rect x="91" y="85" width="5" height="5" rx="1.2" fill="#F5D27A"/>'
    );
  },
  "Sayuran": function () {
    return piringAtas(
      '<circle cx="46" cy="56" r="14" fill="#6DBE5A"/><circle cx="64" cy="50" r="13" fill="#5AAE4A"/><circle cx="72" cy="68" r="13" fill="#7CC36B"/><circle cx="50" cy="74" r="12" fill="#5AAE4A"/>' +
      '<ellipse cx="58" cy="62" rx="9" ry="7" fill="#FFFFFF"/><circle cx="58" cy="62" r="4" fill="#F2B533"/>' +
      '<rect x="36" y="64" width="9" height="9" rx="2" fill="#E9C07A"/><rect x="74" y="54" width="9" height="9" rx="2" fill="#E9C07A"/>' +
      '<path d="M34 50q10 8 18 0t18 2t16 6" fill="none" stroke="#9A5A23" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="90" cy="34" r="12" fill="#FFF6E0" stroke="#EAD9B5" stroke-width="2" stroke-dasharray="3 2"/>'
    );
  },
  "Rumahan": function () {
    return piringAtas(
      '<circle cx="44" cy="58" r="19" fill="#FFFFFF" stroke="#EFE6D6" stroke-width="2"/>' +
      '<path d="M36 52h4M44 50h4M40 60h4M48 58h4M36 66h4" stroke="#EFE6D6" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M66 46q20-8 24 10q2 14-17 14q-11-2-7-24Z" fill="#C9762B"/>' +
      '<path d="M70 50q10-4 14 4" fill="none" stroke="#E39A4A" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="60" y="68" width="14" height="5" rx="2.5" fill="#F6EBD7" transform="rotate(30 67 70)"/>' +
      '<circle cx="52" cy="84" r="8" fill="#5AAE4A"/><circle cx="62" cy="86" r="7" fill="#6DBE5A"/>' +
      '<path d="M78 82q6-6 10 0q-5 5-10 0Z" fill="' + WARNA_ILUS.cabai + '"/>'
    );
  },
  "Sarapan": function () {
    return '<ellipse cx="62" cy="68" rx="52" ry="40" fill="' + WARNA_ILUS.bayang + '"/>' +
      '<path d="M10 62Q58 6 110 58Q60 114 10 62Z" fill="' + WARNA_ILUS.daun + '"/>' +
      '<path d="M14 62Q60 58 106 58" fill="none" stroke="' + WARNA_ILUS.daunTua + '" stroke-width="2.5"/>' +
      '<circle cx="48" cy="60" r="17" fill="#FFFFFF"/>' +
      '<path d="M42 54h4M50 52h4M46 62h4" stroke="#EFE6D6" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="76" cy="52" rx="11" ry="8" fill="#FFFFFF"/><ellipse cx="76" cy="53" rx="9" ry="6" fill="#D9442E"/>' +
      '<path d="M66 70q6-4 10 0t10 0M64 76q6-4 10 0t10 0" fill="none" stroke="#F2D27A" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="34" cy="76" r="2.5" fill="#C98B34"/><circle cx="40" cy="80" r="2.5" fill="#C98B34"/>';
  },
  "Ayam & Lele": function () {
    return piringAtas(
      '<path d="M24 60q30-22 58-4l12-8v24l-12-8q-28 18-58-4Z" fill="#8A5A2E"/>' +
      '<path d="M40 56l6 8M52 52l6 10M64 52l5 9" stroke="#6E4421" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="32" cy="58" r="3" fill="#FFFFFF"/><circle cx="32" cy="58" r="1.5" fill="#2B1A10"/>' +
      '<path d="M28 80q8-8 16 0q-8 7-16 0Z" fill="' + WARNA_ILUS.cabai + '"/>' +
      '<circle cx="34" cy="80" r="1.3" fill="#F2A516"/>' +
      '<circle cx="70" cy="84" r="8" fill="#B9E3A8" stroke="#5AAE4A" stroke-width="2"/>' +
      '<circle cx="84" cy="80" r="8" fill="#B9E3A8" stroke="#5AAE4A" stroke-width="2"/>' +
      '<path d="M50 84q8-10 14 0q-7 5-14 0Z" fill="' + WARNA_ILUS.daun + '"/>'
    );
  },
  "Soto & Bakso": function () {
    var bakso = function (x, y) {
      return '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="#9A6A3E"/><circle cx="' + (x - 2.5) + '" cy="' + (y - 2.5) + '" r="2" fill="#C49466"/>';
    };
    return mangkuk("#F2C14E",
      '<path d="M30 58q6-4 12 0t12 0t12 0t12 0t10 0" fill="none" stroke="#F7E3A0" stroke-width="2.5" stroke-linecap="round"/>' +
      bakso(46, 53) + bakso(62, 50) + bakso(76, 56) +
      '<ellipse cx="34" cy="55" rx="6" ry="4" fill="#FFFFFF"/><circle cx="34" cy="55" r="2.5" fill="#F2B533"/>' +
      '<circle cx="54" cy="60" r="1.8" fill="#5DBB63"/><circle cx="70" cy="61" r="1.8" fill="#5DBB63"/><circle cx="86" cy="53" r="1.6" fill="#5DBB63"/>', true);
  },
  "Nasi Goreng & Bowl": function () {
    return piringAtas(
      '<path d="M28 66q2-26 30-28q28 0 34 24q-6 16-32 16q-28 0-32-12Z" fill="#D98A3D"/>' +
      '<circle cx="40" cy="60" r="1.6" fill="#A85F1E"/><circle cx="52" cy="70" r="1.6" fill="#A85F1E"/><circle cx="70" cy="68" r="1.6" fill="#A85F1E"/><circle cx="80" cy="58" r="1.6" fill="#A85F1E"/>' +
      '<circle cx="46" cy="66" r="1.5" fill="#5DBB63"/><circle cx="74" cy="62" r="1.5" fill="#E5482E"/>' +
      '<path d="M48 44q12-10 24-2q10 8 0 16q-14 6-24-2q-6-6 0-12Z" fill="#FFFFFF"/>' +
      '<circle cx="60" cy="50" r="6" fill="#F2B533"/>' +
      '<circle cx="88" cy="84" r="7" fill="#B9E3A8" stroke="#5AAE4A" stroke-width="2"/>' +
      '<circle cx="32" cy="86" r="11" fill="#F6D7C3" stroke="#E9B99A" stroke-width="2" stroke-dasharray="3 2"/>'
    );
  }
};

ILUSTRASI["Rumahan (umum)"] = ILUSTRASI.Rumahan;

function ilustrasiMakanan(kategori, ukuran, label) {
  var gambar = ILUSTRASI[kategori] || ILUSTRASI.Rumahan;
  return '<svg class="ilustrasi" viewBox="0 0 120 120"' + (ukuran ? ' width="' + ukuran + '" height="' + ukuran + '"' : "") + (label ? ' role="img" aria-label="' + aman(label) + '"' : ' aria-hidden="true"') + ' focusable="false">' + gambar() + "</svg>";
}
