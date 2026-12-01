// ============================================================
// WaterWaste — SCRIPT UTAMA (VANILLA JAVASCRIPT)
// Proyek STEM (Sains, Teknologi, Rekayasa, dan Matematika)
// ============================================================

// ============================================================
// 1. STRUKTUR DATA AWAL (ARRAY OF OBJECTS)
// Sesuai dengan rancangan skema tugas Informatika & PPLG:
// PENTING: Nilai-nilai berikut merupakan data placeholder awal
// yang wajib diganti dengan data pengukuran lapangan riil
// menggunakan botol/gelas ukur dan stopwatch.
// ============================================================

let nextId = 5;

// Array of Objects: wadah tunggal untuk seluruh fasilitas air
let dataFasilitasAir = [
  {
    id: 1,
    namaFasilitas: "Keran Wudhu (Masjid Lantai 1)",
    kategori: "Ibadah",
    volumeUkurLiter: 1.5, // Liter (diukur dengan botol/gelas ukur)
    waktuUkurDetik: 10, // Detik (diukur dengan stopwatch)
    debitLiterPerMenit: 9.0, // Q = (1.5 / 10) * 60 = 9.0 L/menit
    durasiDetik: 120, // t dalam detik
    durasiMenit: 2.0, // t dalam menit (120 / 60)
    frekuensiHarian: 5, // f: kali per hari per pengguna
    jumlahPengguna: 200, // n: jumlah siswa/jamaah
  },
  {
    id: 2,
    namaFasilitas: "Keran Toilet Siswa (Gedung B)",
    kategori: "Sanitasi",
    volumeUkurLiter: 2.0,
    waktuUkurDetik: 12,
    debitLiterPerMenit: 10.0, // Q = (2.0 / 12) * 60 = 10.0 L/menit
    durasiDetik: 30,
    durasiMenit: 0.5,
    frekuensiHarian: 4,
    jumlahPengguna: 500,
  },
  {
    id: 3,
    namaFasilitas: "Keran Kantin (Area Pujasera)",
    kategori: "Konsumsi",
    volumeUkurLiter: 1.0,
    waktuUkurDetik: 8,
    debitLiterPerMenit: 7.5, // Q = (1.0 / 8) * 60 = 7.5 L/menit
    durasiDetik: 15,
    durasiMenit: 0.25,
    frekuensiHarian: 3,
    jumlahPengguna: 300,
  },
  {
    id: 4,
    namaFasilitas: "Keran Taman (Halaman Utama)",
    kategori: "Kebersihan",
    volumeUkurLiter: 3.0,
    waktuUkurDetik: 10,
    debitLiterPerMenit: 18.0, // Q = (3.0 / 10) * 60 = 18.0 L/menit
    durasiDetik: 600,
    durasiMenit: 10.0,
    frekuensiHarian: 2,
    jumlahPengguna: 5,
  },
];

// ---- Helper aman antar-halaman & penyimpanan localStorage ----
function setText(id, teks) {
  var el = document.getElementById(id);
  if (el) el.textContent = teks;
}
function pasang(id, evt, fn) {
  var el = document.getElementById(id);
  if (el) el.addEventListener(evt, fn);
}
function simpanData() {
  try {
    localStorage.setItem("audit-air-data", JSON.stringify(dataFasilitasAir));
  } catch (err) {}
}
function muatData() {
  try {
    var raw = localStorage.getItem("audit-air-data");
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) dataFasilitasAir = arr;
    }
  } catch (err) {}
  var maxId = 0;
  for (var i = 0; i < dataFasilitasAir.length; i++) {
    if (dataFasilitasAir[i].id > maxId) maxId = dataFasilitasAir[i].id;
  }
  nextId = maxId + 1;
}

function bukaModal() {
  var m = document.getElementById("modal-tambah");
  if (!m) return;
  m.classList.add("open");
  m.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  var first = document.getElementById("input-nama");
  if (first)
    setTimeout(function () {
      first.focus();
    }, 50);
}
function tutupModal() {
  var m = document.getElementById("modal-tambah");
  if (!m) return;
  m.classList.remove("open");
  m.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  var err = document.getElementById("form-error");
  if (err) err.style.display = "none";
}

// ============================================================
// 2. FUNGSI UTILITAS & FORMATTER
// ============================================================

/**
 * Sanitasi string masukan untuk mencegah serangan XSS
 */
function escapeHTML(str) {
  var el = document.createElement("span");
  el.textContent = String(str);
  return el.innerHTML;
}

/**
 * Format angka desimal sesuai standar Indonesia (maksimal 2 desimal)
 * Menjamin tidak pernah menampilkan NaN atau Infinity
 */
function formatAngka(angka) {
  if (typeof angka !== "number" || isNaN(angka) || !isFinite(angka)) {
    return "0";
  }
  return angka.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

/**
 * Format angka ke mata uang Rupiah
 */
function formatRupiah(angka) {
  if (typeof angka !== "number" || isNaN(angka) || !isFinite(angka)) {
    return "Rp 0";
  }
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

// ============================================================
// 3. FUNGSI PERHITUNGAN MATEMATIKA & NERACA AIR
// ============================================================

/**
 * Menghitung Debit Alir Q (Liter/menit)
 * Rumus: Q = (Volume / Waktu) * 60
 */
function hitungDebit(volumeLiter, waktuDetik) {
  if (!waktuDetik || waktuDetik <= 0 || !volumeLiter || volumeLiter <= 0) {
    return 0;
  }
  return (volumeLiter / waktuDetik) * 60;
}

/**
 * Menghitung Volume Harian V (Liter/hari)
 * Rumus: V = Q (L/menit) * durasi (menit/orang) * frekuensi (kali/hari) * pengguna (orang/hari)
 */
function hitungVolumeHarian(Q, durasiMenit, f, n) {
  if (Q <= 0 || durasiMenit < 0 || f < 0 || n < 0) {
    return 0;
  }
  return Q * durasiMenit * f * n;
}

/**
 * Konversi volume harian ke volume bulanan dalam m³
 * Asumsi: 22 hari sekolah efektif per bulan
 * Rumus: m³/bulan = (V * 22) / 1000
 */
function hitungVolumeBulanan(volumeHarian) {
  if (volumeHarian <= 0) return 0;
  return (volumeHarian * 22) / 1000;
}

/**
 * Estimasi tagihan air bulanan (Rupiah)
 * Rumus: Tagihan = m³ bulanan * tarif per m³
 */
function hitungTagihan(volumeM3, tarif) {
  if (volumeM3 <= 0 || tarif <= 0) return 0;
  return volumeM3 * tarif;
}

/**
 * Menghitung metrik lengkap untuk satu objek fasilitas
 */
function kalkulasiMetrikFasilitas(f) {
  var Q = f.debitLiterPerMenit;
  if (!Q || Q <= 0) {
    Q = hitungDebit(f.volumeUkurLiter, f.waktuUkurDetik);
  }
  var tMenit = typeof f.durasiMenit === "number" ? f.durasiMenit : f.durasiDetik ? f.durasiDetik / 60 : 0;
  var V = hitungVolumeHarian(Q, tMenit, f.frekuensiHarian, f.jumlahPengguna);
  var bulananM3 = hitungVolumeBulanan(V);
  return {
    debit: Q,
    durasiMenit: tMenit,
    volumeHarian: V,
    volumeBulananM3: bulananM3,
  };
}

/**
 * Menghitung total volume harian dari seluruh fasilitas menggunakan looping
 */
function hitungTotalHarian() {
  var total = 0;
  for (var i = 0; i < dataFasilitasAir.length; i++) {
    var m = kalkulasiMetrikFasilitas(dataFasilitasAir[i]);
    total += m.volumeHarian;
  }
  return total;
}

/**
 * Deteksi otomatis 1 fasilitas paling boros (volume harian terbesar)
 * Menggunakan algoritma pencarian nilai maksimum dengan perulangan for
 */
function cariFasilitasPalingBoros() {
  if (dataFasilitasAir.length === 0) return null;

  var terpilih = null;
  var maksV = -1;

  for (var i = 0; i < dataFasilitasAir.length; i++) {
    var item = dataFasilitasAir[i];
    var m = kalkulasiMetrikFasilitas(item);
    if (m.volumeHarian > maksV) {
      maksV = m.volumeHarian;
      terpilih = item;
    }
  }
  return terpilih;
}

/**
 * Evaluasi status efisiensi berdasarkan kontribusi persentase terhadap total
 * Kondisional:
 * - < 20%  : Aman (hijau)
 * - 20-35% : Waspada (kuning/oranye)
 * - >= 35% : Boros (merah)
 */
function evaluasiStatusEfisiensi(persentase) {
  if (persentase >= 35) {
    return { label: "Boros", kelas: "pill-boros", kodeWarna: "#c53030" };
  } else if (persentase >= 20) {
    return { label: "Waspada", kelas: "pill-waspada", kodeWarna: "#b7791f" };
  } else {
    return { label: "Aman", kelas: "pill-aman", kodeWarna: "#1e824c" };
  }
}

/**
 * Rekomendasi tindakan penghematan berbasis kategori fasilitas
 */
function buatRekomendasiHemat(f) {
  if (f.kategori === "Ibadah") {
    return "Pasang nozzle aerator pada setiap keran wudhu untuk membatasi debit alir tanpa mengurangi kenyamanan berwudu. Pertimbangkan penggunaan keran otomatis berpegas atau sensor.";
  } else if (f.kategori === "Sanitasi") {
    return "Periksa berkala kebocoran katup pelampung tangki toilet. Pasang tombol dual-flush untuk memisahkan bilasan air besar dan air kecil.";
  } else if (f.kategori === "Konsumsi") {
    return "Pastikan pengelola kantin mencuci peralatan secara bertahap menggunakan baskom rendaman, bukan membiarkan keran mengalir tanpa henti.";
  } else if (f.kategori === "Kebersihan") {
    return "Ganti penyiraman selang terbuka dengan teknik irigasi tetes (drip) atau gunakan penampungan air hujan (rainwater harvesting) untuk menyiram taman.";
  } else {
    return "Lakukan edukasi durasi pemakaian yang bijak, pastikan keran tertutup rapat setelah digunakan, dan pasang meteran sub-zona untuk pemantauan rutin.";
  }
}

// ============================================================
// 4. RENDERING TAMPILAN USER INTERFACE
// ============================================================

/**
 * Mengambil nilai tarif air yang dimasukkan pengguna
 */
function ambilTarifInput() {
  var input = document.getElementById("input-tarif");
  var sumber = input ? input.value : null;
  if (!input) {
    try {
      sumber = localStorage.getItem("audit-air-tarif");
    } catch (err) {}
  }
  var val = parseFloat(sumber);
  if (isNaN(val) || val < 0) return 7000;
  return val;
}

/**
 * Menghasilkan daftar kategori unik untuk filter
 */
function dapatkanKategoriUnik() {
  var setKategori = new Set();
  for (var i = 0; i < dataFasilitasAir.length; i++) {
    setKategori.add(dataFasilitasAir[i].kategori);
  }
  return Array.from(setKategori);
}

/**
 * Render Kartu Ringkasan Metrik Utama
 */
function renderKartuRingkasan() {
  var totalV = hitungTotalHarian();
  var totalM3 = hitungVolumeBulanan(totalV);
  var tarif = ambilTarifInput();
  var estimasiBiaya = hitungTagihan(totalM3, tarif);
  var palingBoros = cariFasilitasPalingBoros();

  setText("total-harian", formatAngka(totalV) + " L");
  setText("total-bulanan", formatAngka(totalM3) + " m\u00B3");
  setText("estimasi-tagihan", formatRupiah(estimasiBiaya));
  setText("label-tarif-info", "Tarif: " + formatRupiah(tarif) + " / m\u00B3");

  // Panel Breakdown Konversi Biaya Tagihan
  var convHarian = document.getElementById("conv-harian");
  var convBulanan = document.getElementById("conv-bulanan");
  var convBiayaBulan = document.getElementById("conv-biaya-bulan");
  var convBiayaTahun = document.getElementById("conv-biaya-tahun");

  if (convHarian) convHarian.textContent = formatAngka(totalV) + " L/hari";
  if (convBulanan) convBulanan.textContent = formatAngka(totalM3) + " m\u00B3";
  if (convBiayaBulan) convBiayaBulan.textContent = formatRupiah(estimasiBiaya);
  if (convBiayaTahun) convBiayaTahun.textContent = formatRupiah(estimasiBiaya * 12);

  var borosEl = document.getElementById("paling-boros");
  var borosDetailEl = document.getElementById("paling-boros-detail");
  var recBox = document.getElementById("rekomendasi");
  var recTeks = document.getElementById("rekomendasi-teks");
  if (!borosEl || !borosDetailEl || !recBox || !recTeks) return;

  if (palingBoros && totalV > 0) {
    var mBoros = kalkulasiMetrikFasilitas(palingBoros);
    var persenBoros = (mBoros.volumeHarian / totalV) * 100;
    borosEl.textContent = palingBoros.namaFasilitas;
    borosDetailEl.textContent = formatAngka(mBoros.volumeHarian) + " L/hari (" + formatAngka(persenBoros) + "%)";

    recTeks.innerHTML = "<strong>Fasilitas Terboros: " + escapeHTML(palingBoros.namaFasilitas) + "</strong> (" + formatAngka(persenBoros) + "% total konsumsi sekolah). " + escapeHTML(buatRekomendasiHemat(palingBoros));
    recBox.style.display = "flex";
  } else {
    borosEl.textContent = "-";
    borosDetailEl.textContent = "Belum ada data";
    recBox.style.display = "none";
  }
}

/**
 * Render Opsi Dropdown Kategori dan Simulasi
 */
function renderDropdownKategori() {
  var katList = dapatkanKategoriUnik();

  var filterEl = document.getElementById("filter-kategori");
  if (filterEl) {
    var valFilter = filterEl.value;
    var htmlFilter = '<option value="">Semua Kategori</option>';
    for (var i = 0; i < katList.length; i++) {
      htmlFilter += '<option value="' + escapeHTML(katList[i]) + '">' + escapeHTML(katList[i]) + "</option>";
    }
    filterEl.innerHTML = htmlFilter;
    if (valFilter) filterEl.value = valFilter;
  }

  var cakupanEl = document.getElementById("simulasi-cakupan");
  if (cakupanEl) {
    var valCakupan = cakupanEl.value;
    var htmlCakupan = '<option value="semua">Semua Fasilitas</option>';
    for (var j = 0; j < katList.length; j++) {
      htmlCakupan += '<option value="' + escapeHTML(katList[j]) + '">Hanya Kategori ' + escapeHTML(katList[j]) + "</option>";
    }
    cakupanEl.innerHTML = htmlCakupan;
    if (valCakupan) cakupanEl.value = valCakupan;
  }
}

/**
 * Render Dropdown Pilihan Fasilitas untuk Analisis Fungsi Linear
 */
function renderDropdownLinear() {
  var selectEl = document.getElementById("pilih-fasilitas-linear");
  if (!selectEl) return;
  var prev = selectEl.value;
  var html = "";

  if (dataFasilitasAir.length === 0) {
    html = '<option value="">(Tidak ada fasilitas tersedia)</option>';
  } else {
    for (var i = 0; i < dataFasilitasAir.length; i++) {
      var f = dataFasilitasAir[i];
      html += '<option value="' + f.id + '">' + escapeHTML(f.namaFasilitas) + " (" + escapeHTML(f.kategori) + ")</option>";
    }
  }
  selectEl.innerHTML = html;

  var exists = dataFasilitasAir.some(function (item) {
    return item.id === parseInt(prev);
  });
  if (prev && exists) {
    selectEl.value = prev;
  }
  renderFungsiLinear();
}

/**
 * Render Pemodelan Matematika: Fungsi Linear f(x) = mx + c
 * x: durasi pakai (detik)
 * f(x): volume air yang dikeluarkan per kali pemakaian (Liter)
 * Gradien m = Q / 60 (L/detik)
 * Konstanta c = 0 (karena saat keran tidak dibuka / x=0, volume = 0 L)
 */
function renderFungsiLinear() {
  var selectEl = document.getElementById("pilih-fasilitas-linear");
  var container = document.getElementById("fungsi-linear-output");

  if (dataFasilitasAir.length === 0 || !selectEl.value) {
    container.innerHTML = '<p class="helper-text">Tambahkan data fasilitas terlebih dahulu untuk mengaktifkan pemodelan linear.</p>';
    return;
  }

  var idTarget = parseInt(selectEl.value);
  var fasilitasPilihan = dataFasilitasAir.find(function (item) {
    return item.id === idTarget;
  });

  if (!fasilitasPilihan) {
    container.innerHTML = '<p class="helper-text">Fasilitas tidak ditemukan.</p>';
    return;
  }

  var mMetrics = kalkulasiMetrikFasilitas(fasilitasPilihan);
  var Q = mMetrics.debit; // L/menit
  var gradienMenit = Q; // L/menit
  var gradienDetik = Q / 60; // L/detik

  // Tabel nilai sampel f(x) untuk durasi x dalam menit
  var sampleMenit = [0.5, 1, 2, 3, 5, 10];
  var barisTabel = "";
  for (var k = 0; k < sampleMenit.length; k++) {
    var x = sampleMenit[k];
    var fx = gradienMenit * x;
    barisTabel += "<tr><td>" + x + " mnt (" + x * 60 + " s)</td><td>" + formatAngka(fx) + " Liter</td></tr>";
  }

  container.innerHTML =
    '<div class="linear-card">' +
    '<div class="linear-formula-display">f(x) = ' +
    formatAngka(gradienMenit) +
    "x</div>" +
    '<div class="linear-explanation">' +
    "<strong>Variabel Terikat f(x):</strong> Volume air yang keluar per sesi (Liter).<br>" +
    "<strong>Variabel Bebas x:</strong> Durasi keran mengalir per sesi pemakaian (menit).<br>" +
    "<strong>Gradien m = " +
    formatAngka(gradienMenit) +
    " L/menit (" +
    formatAngka(gradienDetik) +
    " L/detik):</strong> Setiap bertambah <strong>1 menit</strong> pemakaian, volume air bertambah tepat sebesar debit <strong>" +
    formatAngka(gradienMenit) +
    " Liter</strong>.<br>" +
    "<strong>Konstanta c = 0:</strong> Berada di titik (0,0), saat durasi 0 menit maka air yang keluar adalah 0 Liter." +
    "</div>" +
    '<table class="sample-table">' +
    "<thead><tr><th>Durasi Pakai (x)</th><th>Volume Keluar f(x)</th></tr></thead>" +
    "<tbody>" +
    barisTabel +
    "</tbody>" +
    "</table>" +
    "</div>";
}

/**
 * Filter data fasilitas berdasarkan pencarian nama dan filter kategori
 */
function saringFasilitas() {
  var q = document.getElementById("cari-nama").value.toLowerCase().trim();
  var kat = document.getElementById("filter-kategori").value;

  return dataFasilitasAir.filter(function (item) {
    var matchNama = !q || item.namaFasilitas.toLowerCase().includes(q);
    var matchKat = !kat || item.kategori === kat;
    return matchNama && matchKat;
  });
}

/**
 * Render Tabel Data Fasilitas Air
 */
function renderTabelFasilitas() {
  var tbody = document.getElementById("tbody-fasilitas");
  if (!tbody) return;
  var tabel = document.getElementById("tabel-fasilitas");
  var emptyBox = document.getElementById("empty-state");
  var emptyText = document.getElementById("empty-text");

  var dataTerfilter = saringFasilitas();
  var totalV = hitungTotalHarian();
  var palingBoros = cariFasilitasPalingBoros();

  if (dataFasilitasAir.length === 0) {
    tbody.innerHTML = "";
    tabel.style.display = "none";
    emptyBox.style.display = "block";
    emptyText.textContent = "Belum ada data fasilitas. Silakan masukkan data pengukuran pada formulir di atas.";
    return;
  }

  if (dataTerfilter.length === 0) {
    tbody.innerHTML = "";
    tabel.style.display = "none";
    emptyBox.style.display = "block";
    emptyText.textContent = "Tidak ditemukan fasilitas yang sesuai dengan kriteria pencarian / filter.";
    return;
  }

  tabel.style.display = "table";
  emptyBox.style.display = "none";

  var tarif = ambilTarifInput();
  var htmlRows = "";
  for (var i = 0; i < dataTerfilter.length; i++) {
    var f = dataTerfilter[i];
    var m = kalkulasiMetrikFasilitas(f);
    var persen = totalV > 0 ? (m.volumeHarian / totalV) * 100 : 0;
    var status = evaluasiStatusEfisiensi(persen);
    var isBoros = palingBoros && f.id === palingBoros.id;
    var biayaBulan = hitungTagihan(m.volumeBulananM3, tarif);

    htmlRows +=
      '<tr class="' +
      (isBoros ? "row-boros" : "") +
      '">' +
      "<td>" +
      (i + 1) +
      "</td>" +
      "<td>" +
      "<strong>" +
      escapeHTML(f.namaFasilitas) +
      "</strong>" +
      (isBoros ? ' <span class="tag-boros">Terboros</span>' : "") +
      "</td>" +
      "<td>" +
      escapeHTML(f.kategori) +
      "</td>" +
      "<td>" +
      formatAngka(m.debit) +
      "</td>" +
      "<td>" +
      formatAngka(m.durasiMenit) +
      " mnt</td>" +
      "<td>" +
      f.frekuensiHarian +
      "x</td>" +
      "<td>" +
      formatAngka(f.jumlahPengguna) +
      "</td>" +
      "<td><strong>" +
      formatAngka(m.volumeHarian) +
      "</strong></td>" +
      "<td>" +
      formatRupiah(biayaBulan) +
      "</td>" +
      "<td>" +
      formatAngka(persen) +
      "%</td>" +
      '<td><span class="status-pill ' +
      status.kelas +
      '">' +
      status.label +
      "</span></td>" +
      '<td><button class="btn-delete" data-id="' +
      f.id +
      '" title="Hapus data fasilitas ini">Hapus</button></td>' +
      "</tr>";
  }

  tbody.innerHTML = htmlRows;

  // Pasang event listener untuk tombol hapus
  var tombolHapus = tbody.querySelectorAll(".btn-delete");
  for (var b = 0; b < tombolHapus.length; b++) {
    tombolHapus[b].addEventListener("click", function () {
      var idHapus = parseInt(this.getAttribute("data-id"));
      hapusFasilitas(idHapus);
    });
  }
}

/**
 * Render Diagram Batang (Bar Chart) Perbandingan Penggunaan Air
 * Menggunakan elemen visual div murni tanpa pustaka eksternal
 */
function renderDiagramBatang() {
  var container = document.getElementById("grafik-batang");
  if (!container) return;

  if (dataFasilitasAir.length === 0) {
    container.innerHTML = '<p class="helper-text">Diagram batang akan tampil secara otomatis setelah ada data fasilitas terdaftar.</p>';
    return;
  }

  var totalV = hitungTotalHarian();
  var palingBoros = cariFasilitasPalingBoros();
  var maxV = 0;

  var chartData = [];
  for (var i = 0; i < dataFasilitasAir.length; i++) {
    var f = dataFasilitasAir[i];
    var m = kalkulasiMetrikFasilitas(f);
    if (m.volumeHarian > maxV) maxV = m.volumeHarian;
    chartData.push({
      id: f.id,
      nama: f.namaFasilitas,
      kategori: f.kategori,
      volume: m.volumeHarian,
    });
  }

  var htmlChart = "";
  for (var j = 0; j < chartData.length; j++) {
    var c = chartData[j];
    var rasio = maxV > 0 ? (c.volume / maxV) * 100 : 0;
    var porsi = totalV > 0 ? (c.volume / totalV) * 100 : 0;
    var isMax = palingBoros && c.id === palingBoros.id;

    htmlChart +=
      '<div class="chart-row">' +
      '<div class="chart-facility-name" title="' +
      escapeHTML(c.nama) +
      " (" +
      escapeHTML(c.kategori) +
      ')">' +
      escapeHTML(c.nama) +
      "</div>" +
      '<div class="chart-track">' +
      '<div class="chart-fill ' +
      (isMax ? "fill-boros" : "") +
      '" style="width:' +
      rasio +
      '%;" aria-label="' +
      formatAngka(c.volume) +
      ' Liter per hari"></div>' +
      "</div>" +
      '<div class="chart-stats">' +
      "<span>" +
      formatAngka(c.volume) +
      " L</span>" +
      '<span class="chart-percentage">(' +
      formatAngka(porsi) +
      "%)</span>" +
      "</div>" +
      "</div>";
  }

  container.innerHTML = htmlChart;
}

/**
 * Render Fitur Inovatif: Simulasi What-If Penghematan Air
 * Menghitung perubahan secara real-time saat slider digeser
 */
function renderSimulasiWhatIf() {
  if (!document.getElementById("slider-durasi")) return;
  var reduksiDurasi = parseInt(document.getElementById("slider-durasi").value) || 0;
  var bukaanKeran = parseInt(document.getElementById("slider-bukaan").value) || 100;
  var cakupan = document.getElementById("simulasi-cakupan").value;
  var tarif = ambilTarifInput();

  document.getElementById("label-durasi").textContent = reduksiDurasi + "%";
  document.getElementById("label-bukaan").textContent = bukaanKeran + "%";

  var baselineHarian = 0;
  var pascaSimulasiHarian = 0;

  for (var i = 0; i < dataFasilitasAir.length; i++) {
    var f = dataFasilitasAir[i];
    var m = kalkulasiMetrikFasilitas(f);
    baselineHarian += m.volumeHarian;

    var masukCakupan = cakupan === "semua" || f.kategori === cakupan;

    if (masukCakupan) {
      // Pengurangan durasi t
      var tBaru = m.durasiMenit * (1 - reduksiDurasi / 100);
      // Penyesuaian debit Q karena bukaan keran
      var qBaru = m.debit * (bukaanKeran / 100);
      var vBaru = hitungVolumeHarian(qBaru, tBaru, f.frekuensiHarian, f.jumlahPengguna);
      pascaSimulasiHarian += vBaru;
    } else {
      pascaSimulasiHarian += m.volumeHarian;
    }
  }

  var selisihHematL = baselineHarian - pascaSimulasiHarian;
  var selisihHematM3 = hitungVolumeBulanan(selisihHematL);
  var selisihBiayaRp = hitungTagihan(selisihHematM3, tarif);
  var persenHemat = baselineHarian > 0 ? (selisihHematL / baselineHarian) * 100 : 0;

  var container = document.getElementById("simulasi-output");
  container.innerHTML =
    '<div class="sim-results-grid">' +
    '<div class="sim-box">' +
    '<div class="sim-box-label">Hemat Air / Hari</div>' +
    '<div class="sim-box-val">' +
    formatAngka(selisihHematL) +
    " L</div>" +
    "</div>" +
    '<div class="sim-box">' +
    '<div class="sim-box-label">Hemat Air / Bulan</div>' +
    '<div class="sim-box-val">' +
    formatAngka(selisihHematM3) +
    " m\u00B3</div>" +
    "</div>" +
    '<div class="sim-box">' +
    '<div class="sim-box-label">Hemat Biaya / Bulan</div>' +
    '<div class="sim-box-val">' +
    formatRupiah(selisihBiayaRp) +
    "</div>" +
    "</div>" +
    '<div class="sim-box">' +
    '<div class="sim-box-label">Penurunan Total</div>' +
    '<div class="sim-box-val val-highlight">' +
    formatAngka(persenHemat) +
    "%</div>" +
    "</div>" +
    "</div>";
}

// ============================================================
// 5. VALIDASI FORMULIR & OPERASI CRUD
// ============================================================

/**
 * Validasi ketat untuk mencegah bug NaN, pembagian dengan nol, dan nilai negatif
 */
function validasiInputFormulir(data) {
  var errorList = [];

  if (!data.nama || data.nama.trim() === "") {
    errorList.push("Nama fasilitas dan lokasi tidak boleh kosong.");
  }
  if (!data.kategori || data.kategori.trim() === "") {
    errorList.push("Kategori fasilitas tidak boleh kosong.");
  }
  if (isNaN(data.debit) || data.debit <= 0) {
    errorList.push("Debit Q harus berupa angka lebih besar dari 0 L/menit.");
  }
  if (isNaN(data.durasiMenit) || data.durasiMenit < 0) {
    errorList.push("Durasi pemakaian t (menit) tidak boleh bernilai negatif.");
  }
  if (isNaN(data.frekuensi) || data.frekuensi < 0) {
    errorList.push("Frekuensi pemakaian harian (f) tidak boleh bernilai negatif.");
  }
  if (isNaN(data.jumlahPengguna) || data.jumlahPengguna < 0) {
    errorList.push("Jumlah pengguna n (orang/hari) tidak boleh bernilai negatif.");
  }

  return errorList;
}

/**
 * Hitung live preview volume harian saat pengguna mengetik parameter
 * Rumus: V = Q (L/menit) * t (menit/orang) * f (kali/hari) * n (orang)
 */
function updateLivePreviewVolume() {
  var debitEl = document.getElementById("input-debit");
  var durasiEl = document.getElementById("input-durasi");
  var frekEl = document.getElementById("input-frekuensi");
  var pengEl = document.getElementById("input-pengguna");
  var previewEl = document.getElementById("input-volume-harian-preview");

  if (!previewEl || !debitEl || !durasiEl || !frekEl || !pengEl) return;

  var Q = parseFloat(debitEl.value) || 0;
  var t = parseFloat(durasiEl.value) || 0; // dalam menit/orang
  var f = parseFloat(frekEl.value) || 0;
  var n = parseFloat(pengEl.value) || 0;

  if (Q > 0 && t > 0 && f > 0 && n > 0) {
    var vol = Q * t * f * n; // V = Q * t * f * n
    previewEl.value = formatAngka(vol) + " L/hari (" + formatAngka(hitungVolumeBulanan(vol)) + " m\u00B3/bulan)";
  } else {
    previewEl.value = "";
  }
}

/**
 * Event Handler: Submit Form Penambahan Fasilitas
 */
function prosesTambahFasilitas(e) {
  e.preventDefault();

  var payload = {
    nama: document.getElementById("input-nama").value,
    kategori: document.getElementById("input-kategori").value,
    debit: parseFloat(document.getElementById("input-debit").value),
    durasiMenit: parseFloat(document.getElementById("input-durasi").value),
    frekuensi: parseFloat(document.getElementById("input-frekuensi").value),
    jumlahPengguna: parseFloat(document.getElementById("input-pengguna").value),
  };

  var errors = validasiInputFormulir(payload);
  var errBox = document.getElementById("form-error");

  if (errors.length > 0) {
    errBox.innerHTML = errors
      .map(function (err) {
        return escapeHTML(err);
      })
      .join("<br>");
    errBox.style.display = "block";
    return;
  }

  errBox.style.display = "none";

  // Tambahkan data baru ke dalam Array of Objects
  dataFasilitasAir.push({
    id: nextId++,
    namaFasilitas: payload.nama.trim(),
    kategori: payload.kategori.trim(),
    debitLiterPerMenit: payload.debit,
    durasiMenit: payload.durasiMenit,
    durasiDetik: payload.durasiMenit * 60,
    frekuensiHarian: payload.frekuensi,
    jumlahPengguna: payload.jumlahPengguna,
  });

  simpanData();
  e.target.reset();
  updateLivePreviewVolume();
  renderSeluruhAplikasi();
  tutupModal();
}

/**
 * Menghapus fasilitas dari Array of Objects berdasarkan ID
 */
function hapusFasilitas(idFasilitas) {
  dataFasilitasAir = dataFasilitasAir.filter(function (item) {
    return item.id !== idFasilitas;
  });
  simpanData();
  renderSeluruhAplikasi();
}

/**
 * Pembaruan terpusat seluruh komponen UI
 */
function renderSeluruhAplikasi() {
  renderKartuRingkasan();
  renderDropdownKategori();
  renderTabelFasilitas();
  renderDiagramBatang();
  renderDropdownLinear();
  renderSimulasiWhatIf();
}

// ============================================================
// 6. KARTU SAPAAN: GELOMBANG AIR BERSIH + SCROLLSPY NAVBAR
// ============================================================

function inisialisasiSapaan() {
  var el = document.getElementById("greeting-text");
  if (el) {
    var jam = new Date().getHours();
    var waktu = jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam";
    el.textContent = "Selamat " + waktu + ", mari hemat air hari ini";
  }
}

function inisialisasiGelombangAir() {
  var canvas = document.getElementById("wave-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var W,
    H,
    dpr = window.devicePixelRatio || 1;

  function resize() {
    var r = canvas.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  var layers = [
    { amp: 14, len: 0.012, speed: 0.6, base: 0.62, alpha: 0.16 },
    { amp: 11, len: 0.018, speed: -0.9, base: 0.7, alpha: 0.2 },
    { amp: 8, len: 0.025, speed: 1.2, base: 0.8, alpha: 0.26 },
  ];

  function draw(t) {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 6) {
        var y = H * L.base + Math.sin(x * L.len + t * 0.001 * L.speed) * L.amp + Math.sin(x * L.len * 0.5 + t * 0.0007 * L.speed) * L.amp * 0.5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255," + L.alpha + ")";
      ctx.fill();
    }
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    draw(0);
    return;
  }
  function loop(t) {
    draw(t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// ============================================================
// 8. PENGATURAN TEMA (GELAP / TERANG)
// ============================================================

function toggleTemaTampilan() {
  var html = document.documentElement;
  var saatIni = html.getAttribute("data-theme");
  var baru = saatIni === "dark" ? "light" : "dark";

  html.setAttribute("data-theme", baru);

  var iconSvg = document.getElementById("icon-tema");
  if (baru === "dark") {
    iconSvg.innerHTML =
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  } else {
    iconSvg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
  }

  try {
    localStorage.setItem("tema-audit-air", baru);
  } catch (err) {}
}

function inisialisasiTema() {
  var tersimpan = null;
  try {
    tersimpan = localStorage.getItem("tema-audit-air");
  } catch (err) {}

  var targetTema = "light";
  if (tersimpan === "dark" || tersimpan === "light") {
    targetTema = tersimpan;
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    targetTema = "dark";
  }

  document.documentElement.setAttribute("data-theme", targetTema);
  var iconSvg = document.getElementById("icon-tema");
  if (targetTema === "dark" && iconSvg) {
    iconSvg.innerHTML =
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  }
}

// ============================================================
// 9. EVENT LISTENER & INISIALISASI SAAT DOM SIAP
// ============================================================

document.addEventListener("DOMContentLoaded", function () {
  muatData();
  inisialisasiTema();
  inisialisasiSapaan();
  inisialisasiGelombangAir();

  // Event listener formulir & live preview volume harian
  pasang("form-fasilitas", "submit", prosesTambahFasilitas);
  pasang("input-debit", "input", updateLivePreviewVolume);
  pasang("input-durasi", "input", updateLivePreviewVolume);
  pasang("input-frekuensi", "input", updateLivePreviewVolume);
  pasang("input-pengguna", "input", updateLivePreviewVolume);

  // Event listener tarif
  var tarifEl = document.getElementById("input-tarif");
  if (tarifEl) {
    try {
      var tTersimpan = localStorage.getItem("audit-air-tarif");
      if (tTersimpan) tarifEl.value = tTersimpan;
    } catch (err) {}
  }
  pasang("input-tarif", "input", function () {
    try {
      localStorage.setItem("audit-air-tarif", document.getElementById("input-tarif").value);
    } catch (err) {}
    renderKartuRingkasan();
    renderTabelFasilitas();
    renderSimulasiWhatIf();
  });

  // Event listener tombol tema
  pasang("btn-tema", "click", toggleTemaTampilan);

  // Event listener pencarian & filter tabel
  pasang("cari-nama", "input", renderTabelFasilitas);
  pasang("filter-kategori", "change", renderTabelFasilitas);

  // Event listener pilihan fungsi linear
  pasang("pilih-fasilitas-linear", "change", renderFungsiLinear);

  // Event listener kontrol simulasi What-If
  pasang("slider-durasi", "input", renderSimulasiWhatIf);
  pasang("slider-bukaan", "input", renderSimulasiWhatIf);
  pasang("simulasi-cakupan", "change", renderSimulasiWhatIf);

  // Modal tambah data
  pasang("btn-buka-modal", "click", bukaModal);
  pasang("btn-tutup-modal", "click", tutupModal);
  pasang("btn-batal", "click", tutupModal);
  pasang("modal-tambah", "click", function (e) {
    if (e.target === this) tutupModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") tutupModal();
  });

  // Render pertama kali
  renderSeluruhAplikasi();

  if (window.location.hash === "#tambah") bukaModal();
});
