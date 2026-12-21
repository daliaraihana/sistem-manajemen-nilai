// File: js/models/GradeRecord.js
// Fungsi: Model nilai: hitung nilai akhir dan predikat
// Butuh: Subject.js

class GradeRecord {
  constructor(studentId, subjectId, tugas = 0, kuis = 0, uts = 0, uas = 0) {
    Object.assign(this, { studentId, subjectId, tugas: +tugas, kuis: +kuis, uts: +uts, uas: +uas });
  }
  get akhir() {
    const w = Subject.BOBOT;
    return +(this.tugas * w.tugas + this.kuis * w.kuis + this.uts * w.uts + this.uas * w.uas).toFixed(1);
  }
  get predikat() { const n = this.akhir; return n >= 90 ? "A" : n >= 80 ? "B" : n >= 70 ? "C" : n >= 60 ? "D" : "E"; }
}
