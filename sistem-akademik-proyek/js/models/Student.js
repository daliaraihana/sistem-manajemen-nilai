// File: js/models/Student.js
// Fungsi: Model siswa (turunan Person)
// Butuh: Person.js

class Student extends Person {
  constructor(id, nama, nis, kelas, gender) { super(id, nama); this.nis = nis; this.kelas = kelas; this.gender = gender; }
  get peran() { return "Siswa"; }
  toJSON() { return { ...super.toJSON(), nis: this.nis, kelas: this.kelas, gender: this.gender }; }
}
