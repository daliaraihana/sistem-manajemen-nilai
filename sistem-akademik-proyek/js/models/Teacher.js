// File: js/models/Teacher.js
// Fungsi: Model guru (turunan Person)
// Butuh: Person.js

class Teacher extends Person {
  constructor(id, nama, nip) { super(id, nama); this.nip = nip; }
  get peran() { return "Guru"; }
  toJSON() { return { ...super.toJSON(), nip: this.nip }; }
}
