// File: js/models/Subject.js
// Fungsi: Model mata pelajaran, KKM, dan bobot nilai
// Butuh: -

class Subject {
  static BOBOT = { tugas: 0.2, kuis: 0.2, uts: 0.25, uas: 0.35 };
  constructor(id, nama, guruId, kkm = 75) { Object.assign(this, { id, nama, guruId, kkm: +kkm }); }
}
