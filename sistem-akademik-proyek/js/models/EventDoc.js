// File: js/models/EventDoc.js
// Fungsi: Model kegiatan sekolah dan foto dokumentasinya
// Butuh: -

class EventDoc {
  constructor(id, judul, tanggal, deskripsi = "", foto = [], oleh = "") { Object.assign(this, { id, judul, tanggal, deskripsi, foto, oleh }); }
  get tanggalIndo() { return new Date(this.tanggal + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
  get cover() { return this.foto[0] || ""; }
}
