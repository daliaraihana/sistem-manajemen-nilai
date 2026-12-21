// File: js/services/ApiStore.js
// Fungsi: Penyimpanan data di database MySQL lewat api.php
// Butuh: -

class ApiStore {
  constructor(url) { this.url = url; }
  // Request dibuat sinkron agar AcademicManager tidak perlu diubah
  request(method, body) {
    const x = new XMLHttpRequest();
    x.open(method, this.url, false);
    if (body) x.setRequestHeader("Content-Type", "application/json");
    x.send(body);
    if (x.status !== 200) throw new Error(x.responseText || "Status " + x.status);
    return JSON.parse(x.responseText);
  }
  load() {
    // Jika gagal, aplikasi harus berhenti agar isi database tidak tertimpa data kosong
    try { return this.request("GET"); }
    catch (e) { alert("Gagal membaca database. Pastikan Apache dan MySQL aktif, lalu buka lewat http://localhost\n\n" + e.message); throw e; }
  }
  save(d) {
    try { this.request("POST", JSON.stringify(d)); return true; }
    catch (e) { alert("Data GAGAL disimpan ke database.\n\n" + e.message); return false; }
  }
}
