// File: js/models/Notice.js
// Fungsi: Model pengumuman untuk papan pengumuman
// Butuh: -

class Notice {
  constructor(id, judul, tanggal, ikon = "cal") { Object.assign(this, { id, judul, tanggal, ikon }); }
  get tanggalIndo() { return new Date(this.tanggal + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); }
}
