// File: js/services/Account.js
// Fungsi: Akun pengguna dan hak akses per peran
// Butuh: -

class Account {
  static IZIN = {
    admin: ["dasbor", "siswa", "mapel", "nilai", "absensi", "rapor", "peringkat", "kegiatan", "unggah", "kelola"],
    guru: ["dasbor", "siswa", "nilai", "absensi", "rapor", "peringkat", "kegiatan", "unggah"],
    siswa: ["rapor", "kegiatan"]
  };
  constructor(username, hash, role, nama, studentId = "") { Object.assign(this, { username, hash, role, nama, studentId }); }
  get peran() { return { admin: "Admin", guru: "Guru", siswa: "Siswa" }[this.role]; }
  get allowed() { return Account.IZIN[this.role].filter(x => x !== "kelola"); }
  can(a) { return Account.IZIN[this.role].includes(a); }
}
