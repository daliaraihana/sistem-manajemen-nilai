// File: js/models/Person.js
// Fungsi: Kelas dasar (induk) untuk Siswa dan Guru
// Butuh: -

class Person {
  #id; #nama;
  constructor(id, nama) { this.#id = id; this.#nama = nama; }
  get id() { return this.#id; }
  get nama() { return this.#nama; }
  set nama(v) { this.#nama = v; }
  get peran() { return "Orang"; }
  toJSON() { return { id: this.#id, nama: this.#nama }; }
}
