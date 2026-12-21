// File: js/models/Attendance.js
// Fungsi: Model absensi: hitung persentase kehadiran
// Butuh: -

class Attendance {
  constructor(studentId, hadir = 0, izin = 0, sakit = 0, alpha = 0) { Object.assign(this, { studentId, hadir: +hadir, izin: +izin, sakit: +sakit, alpha: +alpha }); }
  get total() { return this.hadir + this.izin + this.sakit + this.alpha; }
  get persen() { return this.total ? Math.round(this.hadir / this.total * 100) : 0; }
}
